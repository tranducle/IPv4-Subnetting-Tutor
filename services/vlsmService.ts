import type { VlsmResult } from '../types';

// Helper to convert an IP string to a 32-bit integer
function ipToInt(ip: string): number {
  return ip.split('.').reduce((int, octet) => (int << 8) + parseInt(octet, 10), 0) >>> 0;
}

// Helper to convert a 32-bit integer back to an IP string
function intToIp(int: number): string {
  return `${(int >>> 24)}.${(int >> 16) & 255}.${(int >> 8) & 255}.${int & 255}`;
}

// Finds the smallest power of 2 that is >= the required size
function getBlockSizeForHosts(hosts: number): number {
  if (hosts <= 0) return 0;
  // Need to accommodate hosts + network ID + broadcast address
  const requiredIps = hosts + 2;
  // Smallest power of 2 that fits requiredIps.
  return Math.pow(2, Math.ceil(Math.log2(requiredIps)));
}

interface CalculationResult {
  results: VlsmResult[];
  error: null;
}

interface CalculationError {
  results: null;
  error: string;
}

export function calculateVLSM(
  majorNetwork: string,
  subnets: { name: string; hosts: number }[]
): CalculationResult | CalculationError {
  // 1. Validate Major Network
  const [majorIpStr, majorCidrStr] = majorNetwork.split('/');
  const majorCidr = parseInt(majorCidrStr, 10);

  if (!majorIpStr || isNaN(majorCidr) || majorCidr < 0 || majorCidr > 32) {
    return { results: null, error: 'Invalid major network format. Use format like "192.168.0.0/24".' };
  }
  if (!/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(majorIpStr)) {
    return { results: null, error: 'Invalid IP address format in major network.' };
  }
  
  const majorNetworkInt = ipToInt(majorIpStr);
  const majorNetworkMask = (-1 << (32 - majorCidr)) >>> 0;

  if (((majorNetworkInt & majorNetworkMask) >>> 0) !== majorNetworkInt) {
      const correctNetwork = intToIp(majorNetworkInt & majorNetworkMask);
      return { results: null, error: `The provided IP ${majorIpStr} is not a valid network address for a /${majorCidr} mask. The correct network address is ${correctNetwork}.` };
  }

  // 2. Prepare and Sort Subnets by Size (Largest First)
  const sortedSubnets = subnets
    .map(s => ({ ...s, blockSize: getBlockSizeForHosts(s.hosts) }))
    .sort((a, b) => b.blockSize - a.blockSize);

  // 3. Check if total required space fits in the major network
  const majorNetworkSize = Math.pow(2, 32 - majorCidr);
  const totalRequiredSize = sortedSubnets.reduce((sum, s) => sum + s.blockSize, 0);

  if (totalRequiredSize > majorNetworkSize) {
    return { results: null, error: `The total required address space (${totalRequiredSize} IPs) exceeds the available space in the major network (${majorNetworkSize} IPs).` };
  }

  // 4. Allocate Subnets
  const results: VlsmResult[] = [];
  let currentIpInt = majorNetworkInt;

  for (const subnet of sortedSubnets) {
    if (subnet.blockSize === 0) continue; // Skip subnets with 0 hosts

    const networkAddressInt = currentIpInt;
    const cidr = 32 - Math.log2(subnet.blockSize);
    const subnetMask = intToIp((-1 << (32 - cidr)) >>> 0);
    const broadcastAddressInt = networkAddressInt + subnet.blockSize - 1;
    const allocatedHosts = subnet.blockSize >= 2 ? subnet.blockSize - 2 : 0;

    const firstHostInt = networkAddressInt + 1;
    const lastHostInt = broadcastAddressInt - 1;
    
    const usableHostRange = allocatedHosts > 0
      ? `${intToIp(firstHostInt)} - ${intToIp(lastHostInt)}`
      : 'N/A';

    results.push({
      name: subnet.name,
      requiredHosts: subnet.hosts,
      allocatedHosts: allocatedHosts,
      networkAddress: intToIp(networkAddressInt),
      cidr: cidr,
      subnetMask: subnetMask,
      usableHostRange: usableHostRange,
      broadcastAddress: intToIp(broadcastAddressInt),
    });

    // Move to the next available block
    currentIpInt += subnet.blockSize;
  }

  return { results, error: null };
}
