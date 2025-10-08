export interface SubnettingProblem {
  question: string;
  solution: {
    networkAddress: string;
    broadcastAddress: string;
    hostRange: string;
  };
  explanation: {
    title: string;
    steps: string[];
  }
}

export interface UserAnswer {
    networkAddress: string;
    broadcastAddress: string;
    hostRange: string;
}

// FIX: Added missing VlsmSubnetInput interface.
export interface VlsmSubnetInput {
  id: number;
  name: string;
  hosts: number;
}

// FIX: Added missing VlsmResult interface.
export interface VlsmResult {
  name: string;
  requiredHosts: number;
  allocatedHosts: number;
  networkAddress: string;
  cidr: number;
  subnetMask: string;
  usableHostRange: string;
  broadcastAddress: string;
}

// FIX: Added missing FlsmResult interface.
export interface FlsmResult {
  subnetNumber: number;
  networkAddress: string;
  cidr: number;
  subnetMask: string;
  totalHosts: number;
  usableHosts: number;
  usableHostRange: string;
  broadcastAddress: string;
}
