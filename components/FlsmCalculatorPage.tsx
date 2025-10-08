import React, { useState } from 'react';
import type { FlsmResult } from '../types';
import { calculateFLSM } from '../services/flsmService';
import { ExclamationTriangleIcon } from './icons/Icons';

export const FlsmCalculatorPage: React.FC = () => {
  const [majorNetwork, setMajorNetwork] = useState('192.168.10.0/24');
  const [requiredSubnets, setRequiredSubnets] = useState(6);
  const [results, setResults] = useState<FlsmResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCalculate = () => {
    setError(null);
    setResults(null);
    const result = calculateFLSM(majorNetwork, requiredSubnets);

    if (result.error) {
      setError(result.error);
    } else {
      setResults(result.results);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-stout-blue mb-2">FLSM Calculator</h2>
        <p className="text-gray-600">
          Enter a major network and the number of required subnets. The calculator will divide the network into equal-sized subnets.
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
            <label htmlFor="requiredSubnets" className="block text-sm font-medium text-gray-700">
              Number of Required Subnets
            </label>
             <input
              type="number"
              id="requiredSubnets"
              value={requiredSubnets}
              min="1"
              onChange={(e) => setRequiredSubnets(parseInt(e.target.value, 10) || 1)}
              className="mt-1 block w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-stout-light-blue focus:border-stout-light-blue sm:text-sm"
            />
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
          <h3 className="text-xl font-bold text-stout-blue mb-4">FLSM Subnet Table</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subnet #</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Network Address</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mask</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Hosts</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Usable Hosts</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Host Range</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Broadcast</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200 text-sm">
                {results.map((res) => (
                  <tr key={res.subnetNumber}>
                    <td className="px-4 py-3 whitespace-nowrap font-medium text-gray-900">{res.subnetNumber}</td>
                    <td className="px-4 py-3 whitespace-nowrap font-mono text-stout-blue">{res.networkAddress}/{res.cidr}</td>
                    <td className="px-4 py-3 whitespace-nowrap font-mono">{res.subnetMask}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{res.totalHosts}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{res.usableHosts}</td>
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