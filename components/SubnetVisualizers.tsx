import React, { useState, useMemo } from 'react';

const Bit: React.FC<{ type: 'network' | 'subnet' | 'host' | 'z_host' }> = ({ type }) => {
  const baseClasses = 'w-5 h-5 flex-shrink-0 border border-gray-400';
  const typeClasses = {
    network: 'bg-stout-blue',
    subnet: 'bg-stout-light-blue',
    host: 'bg-green-300',
    z_host: 'bg-yellow-300',
  };
  return <div className={`${baseClasses} ${typeClasses[type]}`} />;
};


export const FLSMVisualizer: React.FC = () => {
  const [originalCidr, setOriginalCidr] = useState(24);
  const [borrowedBits, setBorrowedBits] = useState(2);

  const maxBorrowedBits = 30 - originalCidr;
  if (borrowedBits > maxBorrowedBits) {
      setBorrowedBits(maxBorrowedBits > 0 ? maxBorrowedBits : 0);
  }

  const { newCidr, hostBits, numSubnets, usableHosts } = useMemo(() => {
    const newCidr = originalCidr + borrowedBits;
    const hostBits = 32 - newCidr;
    const numSubnets = Math.pow(2, borrowedBits);
    const usableHosts = hostBits > 1 ? Math.pow(2, hostBits) - 2 : 0;
    return { newCidr, hostBits, numSubnets, usableHosts };
  }, [originalCidr, borrowedBits]);

  const bits = Array.from({ length: 32 }, (_, i) => {
    const newCidr = originalCidr + borrowedBits;
    // The last bit of the new subnet mask is at index (newCidr - 1)
    const lastSubnetBitIndex = newCidr - 1;
    // The octet where borrowing stops (and 'z' bits reside)
    const activeOctetIndex = lastSubnetBitIndex < 0 ? -1 : Math.floor(lastSubnetBitIndex / 8);
    const currentOctetIndex = Math.floor(i / 8);

    if (i < originalCidr) return 'network';
    if (i < newCidr) return 'subnet'; // These are the borrowed bits 'x'
    
    // Host bits start from here (i >= newCidr)
    // If a host bit is in the same octet where the mask ends, it's a 'z' bit
    if (currentOctetIndex === activeOctetIndex) {
        return 'z_host';
    }
    
    // All other host bits
    return 'host';
  });

  return (
    <div className="p-4 rounded-lg bg-gray-50 border border-gray-200">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="originalCidr" className="block text-sm font-medium text-gray-700">
            Original Network Mask: <span className="font-bold text-stout-blue">/{originalCidr}</span>
          </label>
          <input
            id="originalCidr"
            type="range"
            min="8"
            max="30"
            value={originalCidr}
            onChange={(e) => setOriginalCidr(parseInt(e.target.value, 10))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          />
        </div>
        <div>
          <label htmlFor="borrowedBits" className="block text-sm font-medium text-gray-700">
            Bits to Borrow (x): <span className="font-bold text-stout-light-blue">{borrowedBits}</span>
          </label>
          <input
            id="borrowedBits"
            type="range"
            min="0"
            max={maxBorrowedBits > 0 ? maxBorrowedBits : 0}
            value={borrowedBits}
            onChange={(e) => setBorrowedBits(parseInt(e.target.value, 10))}
            disabled={maxBorrowedBits <= 0}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          />
        </div>
      </div>
      
      <div className="mt-6">
        <h4 className="font-semibold text-gray-800">Bit Visualization:</h4>
        <div className="flex flex-wrap gap-1 mt-2">
          {bits.map((type, i) => (
            <React.Fragment key={i}>
              <Bit type={type as 'network' | 'subnet' | 'host' | 'z_host'} />
              {(i + 1) % 8 === 0 && i < 31 && <div className="w-2" />}
            </React.Fragment>
          ))}
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs">
          <div className="flex items-center"><div className="w-3 h-3 bg-stout-blue mr-1"></div>Network</div>
          <div className="flex items-center"><div className="w-3 h-3 bg-stout-light-blue mr-1"></div>Subnet (x)</div>
          <div className="flex items-center"><div className="w-3 h-3 bg-yellow-300 mr-1"></div>Host in borrowed octet (z)</div>
          <div className="flex items-center"><div className="w-3 h-3 bg-green-300 mr-1"></div>Other Host bits</div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 text-center">
        <div className="p-3 bg-white rounded shadow-sm border">
          <p className="text-sm text-gray-600">New Mask</p>
          <p className="text-xl font-bold text-stout-blue">/{newCidr}</p>
        </div>
        <div className="p-3 bg-white rounded shadow-sm border">
          <p className="text-sm text-gray-600">Total Host Bits (y)</p>
          <p className="text-xl font-bold text-stout-blue">{hostBits}</p>
        </div>
        <div className="p-3 bg-white rounded shadow-sm border">
          <p className="text-sm text-gray-600">Number of Subnets (2<sup>x</sup>)</p>
          <p className="text-xl font-bold text-stout-blue">{numSubnets.toLocaleString()}</p>
        </div>
        <div className="p-3 bg-white rounded shadow-sm border">
          <p className="text-sm text-gray-600">Usable Hosts (2<sup>y</sup>-2)</p>
          <p className="text-xl font-bold text-stout-blue">{usableHosts.toLocaleString()}</p>
        </div>
      </div>
    </div>
  );
};


export const VLSMCalculator: React.FC = () => {
    const [requiredHosts, setRequiredHosts] = useState(120);

    const { hostBits, cidr, maxHosts } = useMemo(() => {
        if (requiredHosts <= 0) return { hostBits: 0, cidr: 32, maxHosts: 0 };
        // We need 2^y >= requiredHosts + 2
        const hostBits = Math.ceil(Math.log2(requiredHosts + 2));
        const cidr = 32 - hostBits;
        const maxHosts = Math.pow(2, hostBits) - 2;
        return { hostBits, cidr, maxHosts };
    }, [requiredHosts]);

    return (
        <div className="p-4 rounded-lg bg-gray-50 border border-gray-200">
            <div>
                <label htmlFor="requiredHosts" className="block text-sm font-medium text-gray-700">
                    Required Usable Hosts: <span className="font-bold text-stout-blue">{requiredHosts}</span>
                </label>
                <input
                    id="requiredHosts"
                    type="range"
                    min="1"
                    max="1000"
                    step="1"
                    value={requiredHosts}
                    onChange={(e) => setRequiredHosts(parseInt(e.target.value, 10))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer mt-1"
                />
            </div>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                <div className="p-3 bg-white rounded shadow-sm border">
                    <p className="text-sm text-gray-600">Host Bits Needed (y)</p>
                    <p className="text-xl font-bold text-stout-blue">{hostBits}</p>
                </div>
                <div className="p-3 bg-white rounded shadow-sm border">
                    <p className="text-sm text-gray-600">Required Mask</p>
                    <p className="text-xl font-bold text-stout-blue">/{cidr}</p>
                </div>
                <div className="p-3 bg-white rounded shadow-sm border">
                    <p className="text-sm text-gray-600">Hosts Provided (2<sup>y</sup>-2)</p>
                    <p className="text-xl font-bold text-stout-blue">{maxHosts}</p>
                </div>
            </div>
        </div>
    );
}
