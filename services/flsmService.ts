import type { FlsmResult } from '../types';

// Helper to convert an IP string to a 32-bit integer
function ipToInt(ip: string): number {
  return ip.split('.').reduce((int, octet) => (int << 8) + parseInt(octet, 10), 0) >>> 0;
}

// Helper to convert a 32-bit integer back to an IP string
function intToIp(int: number): string {
  return `${(int >>> 24)}.${(int >> 16) & 255}.${(int >> 8) & 255}.${int & 255}`;
}

interface CalculationResult {
  results: FlsmResult[];
  error: null;
}

interface CalculationError {
  results: null;
  error: string;
}

export function calculateFLSM(
  majorNetwork: string,
  requiredSubnets: number
): CalculationResult | CalculationError {
  // 1. Validate Inputs
  const [majorIpStr, majorCidrStr] = majorNetwork.split('/');
  const majorCidr = parseInt(majorCidrStr, 10);

  if (!majorIpStr || isNaN(majorCidr) || majorCidr < 0 || majorCidr > 30) {
    return { results: null, error: 'Invalid major network format. Use format like "192.168.0.0/24" with a CIDR between 0 and 30.' };
  }
  if (!/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(majorIpStr)) {
    return { results: null, error: 'Invalid IP address format in major network.' };
  }
  if (requiredSubnets <= 0) {
    return { results: null, error: 'Number of required subnets must be greater than 0.' };
  }

  const majorNetworkInt = ipToInt(majorIpStr);
  const majorNetworkMask = (-1 << (32 - majorCidr)) >>> 0;

  if (((majorNetworkInt & majorNetworkMask) >>> 0) !== majorNetworkInt) {
    const correctNetwork = intToIp(majorNetworkInt & majorNetworkMask);
    return { results: null, error: `The provided IP ${majorIpStr} is not a valid network address for a /${majorCidr} mask. The correct network address is ${correctNetwork}.` };
  }
  
  // 2. Calculate Borrowed Bits and New Mask
  const borrowedBits = Math.ceil(Math.log2(requiredSubnets));
  const newCidr = majorCidr + borrowedBits;

  if (newCidr > 30) {
    return { results: null, error: `Cannot create ${requiredSubnets} subnets from a /${majorCidr} network. It would require a /${newCidr} mask, leaving no room for hosts.` };
  }

  // 3. Calculate Subnet Properties
  const totalSubnets = Math.pow(2, borrowedBits);
  const hostBits = 32 - newCidr;
  const blockSize = Math.pow(2, hostBits);
  const newSubnetMask = intToIp((-1 << (32 - newCidr)) >>> 0);
  const totalHosts = blockSize;
  const usableHosts = totalHosts >= 2 ? totalHosts - 2 : 0;
  
  // 4. Generate Subnet Details
  const results: FlsmResult[] = [];
  for (let i = 0; i < totalSubnets; i++) {
    const networkAddressInt = majorNetworkInt + (i * blockSize);
    const broadcastAddressInt = networkAddressInt + blockSize - 1;
    
    const firstHostInt = networkAddressInt + 1;
    const lastHostInt = broadcastAddressInt - 1;

    const usableHostRange = usableHosts > 0 
      ? `${intToIp(firstHostInt)} - ${intToIp(lastHostInt)}`
      : 'N/A';

    results.push({
      subnetNumber: i + 1,
      networkAddress: intToIp(networkAddressInt),
      cidr: newCidr,
      subnetMask: newSubnetMask,
      totalHosts: totalHosts,
      usableHosts: usableHosts,
      usableHostRange: usableHostRange,
      broadcastAddress: intToIp(broadcastAddressInt),
    });
  }

  return { results, error: null };
}
