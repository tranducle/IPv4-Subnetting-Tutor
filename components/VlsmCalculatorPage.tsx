
import React, { useState } from 'react';
import type { VlsmSubnetInput, VlsmResult } from '../types';
import { calculateVLSM } from '../services/vlsmService';
import { TrashIcon, ExclamationTriangleIcon } from './icons/Icons';

export const VlsmCalculatorPage: React.FC = () => {
  const [majorNetwork, setMajorNetwork] = useState('192.168.10.0/24');
  const [subnets, setSubnets] = useState<VlsmSubnetInput[]>([
    { id: 1, name: 'LAN A', hosts: 50 },
    { id: 2, name: 'LAN B', hosts: 25 },
    { id: 3, name: 'LAN C', hosts: 12 },
    { id: 4, name: 'WAN 1', hosts: 2 },
  ]);
  const [results, setResults] = useState<VlsmResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const addSubnet = () => {
    const newSubnet: VlsmSubnetInput = {
      id: Date.now(),
      name: `Subnet ${subnets.length + 1}`,
      hosts: 10,
    };
    setSubnets([...subnets, newSubnet]);
  };

  const removeSubnet = (id: number) => {
    setSubnets(subnets.filter((s) => s.id !== id));
  };

  const updateSubnet = (id: number, field: 'name' | 'hosts', value: string) => {
    setSubnets(
      subnets.map((s) => {
        if (s.id === id) {
          if (field === 'hosts') {
            return { ...s, [field]: parseInt(value, 10) || 0 };
          }
          return { ...s, [field]: value };
        }
        return s;
      })
    );
  };

  const handleCalculate = () => {
    setError(null);
    setResults(null);
    const subnetInputs = subnets.map(({ name, hosts }) => ({ name, hosts })).filter(s => s.hosts > 0);
    if (subnetInputs.length === 0) {
        setError("Please add at least one subnet with required hosts.");
        return;
    }
    const result = calculateVLSM(majorNetwork, subnetInputs);

    if (result.error) {
      setError(result.error);
    } else {
      setResults(result.results);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-stout-blue mb-2">VLSM Calculator</h2>
        <p className="text-gray-600">
          Enter a major network and define your required subnets. The calculator will allocate address space efficiently, starting with the largest subnets first.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Input Section */}
        <div className="p-6 rounded-lg bg-white border border-gray-200 shadow-sm space-y-6">
          <div>
            <label htmlFor="majorNetwork" className="block text-sm font-medium text-gray-700">
              Major Network Address
            </label>
            <input
              type="text"
              id="majorNetwork"
              value={majorNetwork}
              onChange={(e) => setMajorNetwork(e.target.value)}
              className="mt-1 block w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-stout-light-blue focus:border-stout-light-blue sm:text-sm"
              placeholder="e.g., 192.168.0.0/24"
            />
          </div>

          <div>
            <h3 className="text-lg font-medium text-gray-800 mb-2">Required Subnets</h3>
            <div className="space-y-3">
              {subnets.map((subnet, index) => (
                <div key={subnet.id} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={subnet.name}
                    onChange={(e) => updateSubnet(subnet.id, 'name', e.target.value)}
                    className="flex-grow px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm text-sm"
                    placeholder={`Subnet ${index + 1}`}
                  />
                  <input
                    type="number"
                    value={subnet.hosts}
                    min="1"
                    onChange={(e) => updateSubnet(subnet.id, 'hosts', e.target.value)}
                    className="w-24 px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm text-sm"
                    placeholder="Hosts"
                  />
                  <button onClick={() => removeSubnet(subnet.id)} className="p-2 text-gray-500 hover:text-red-600 rounded-md hover:bg-red-50 transition">
                    <TrashIcon className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
            <button onClick={addSubnet} className="mt-4 text-sm font-semibold text-stout-blue hover:text-stout-light-blue">
              + Add Subnet
            </button>
          </div>
          
          <button
            onClick={handleCalculate}
            className="w-full px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-stout-blue hover:bg-stout-blue/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-stout-light-blue transition"
          >
            Calculate
          </button>
        </div>

        {/* Results Placeholder/Error Section */}
        <div className="space-y-4">
          {error && (
            <div className="p-4 rounded-md bg-red-50 border border-red-200 text-red-800 flex items-start">
                <ExclamationTriangleIcon className="w-5 h-5 mr-3 mt-0.5"/>
                <div>
                    <h3 className="font-semibold">Calculation Error</h3>
                    <p>{error}</p>
                </div>
            </div>
          )}
          
          {!results && !error && (
             <div className="p-6 rounded-lg bg-gray-50 border border-gray-200 text-center text-gray-500 h-full flex flex-col justify-center">
                <h3 className="text-lg font-semibold">Results will be displayed here</h3>
                <p>Configure your network and click "Calculate".</p>
             </div>
          )}
        </div>
      </div>

      {/* Full-width Results Table */}
      {results && (
        <div className="p-4 rounded-lg bg-white border border-gray-200 shadow-sm animate-fade-in">
          <h3 className="text-xl font-bold text-stout-blue mb-4">VLSM Allocation Table</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Required</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Allocated</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Network Address</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mask</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Host Range</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Broadcast</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200 text-sm">
                {results.map((res) => (
                  <tr key={res.networkAddress}>
                    <td className="px-4 py-3 whitespace-nowrap font-medium text-gray-900">{res.name}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{res.requiredHosts}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{res.allocatedHosts}</td>
                    <td className="px-4 py-3 whitespace-nowrap font-mono text-stout-blue">{res.networkAddress}/{res.cidr}</td>
                    <td className="px-4 py-3 whitespace-nowrap font-mono">{res.subnetMask}</td>
                    <td className="px-4 py-3 whitespace-nowrap font-mono text-xs">{res.usableHostRange}</td>
                    <td className="px-4 py-3 whitespace-nowrap font-mono">{res.broadcastAddress}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
