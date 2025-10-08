import React, { useState } from 'react';
import { ChevronDownIcon } from './icons/Icons';
import { FLSMVisualizer, VLSMCalculator } from './SubnetVisualizers';

interface AccordionItemProps {
  title: string;
  children: React.ReactNode;
}

const AccordionItem: React.FC<AccordionItemProps> = ({ title, children }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border border-gray-200 rounded-lg mb-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex justify-between items-center p-4 bg-gray-50 hover:bg-gray-100 focus:outline-none"
      >
        <h3 className="text-lg font-semibold text-stout-blue">{title}</h3>
        <ChevronDownIcon className={`w-6 h-6 transform transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <div className="p-4 border-t border-gray-200 bg-white">
          {children}
        </div>
      )}
    </div>
  );
};

export const StudyGuide: React.FC = () => {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-stout-blue mb-4">Study Guide</h2>
      <p className="text-gray-600 mb-6">
        This guide covers the fundamental concepts of IPv4 subnetting. Expand the sections below to learn more.
      </p>

      <AccordionItem title="1. Fundamentals: Binary and IP Addresses">
        <div className="prose max-w-none">
          <h4>Binary to Decimal</h4>
          <p>Each octet in an IPv4 address is an 8-bit number. The positions of these bits represent powers of 2, from 2<sup>7</sup> (128) down to 2<sup>0</sup> (1).</p>
          <p>Example: <code>11011011</code> in binary is calculated as:
          (1*128) + (1*64) + (0*32) + (1*16) + (1*8) + (0*4) + (1*2) + (1*1) = 219.</p>

          <h4>IP Address Structure</h4>
          <p>An IPv4 address is 32 bits long, divided into a <strong>network portion</strong> and a <strong>host portion</strong>. The subnet mask determines where this division occurs.</p>

          <h4>IP Address Classes</h4>
          <ul className="list-disc pl-5">
            <li><strong>Class A:</strong> Starts with <code>0xxx...</code> (0-127). Default mask /8. For very large networks.</li>
            <li><strong>Class B:</strong> Starts with <code>10xx...</code> (128-191). Default mask /16. For medium to large networks.</li>
            <li><strong>Class C:</strong> Starts with <code>110x...</code> (192-223). Default mask /24. For small networks.</li>
          </ul>
        </div>
      </AccordionItem>

      <AccordionItem title="2. What is Subnetting?">
        <div className="prose max-w-none">
          <p>Subnetting is the process of dividing a single large network into multiple smaller networks, called "subnets." This is done to improve performance, manageability, and security.</p>
          
          <h4>Why Subnet?</h4>
          <p>Without subnetting, a large network (like a Class A) could have millions of devices. This creates excessive broadcast traffic, making the network slow and inefficient. Subnetting contains this traffic within smaller boundaries.</p>

          <h4>CIDR (Classless Inter-Domain Routing)</h4>
          <p>CIDR notation (e.g., <code>/24</code>) represents the number of bits in the network portion of the address. This is more flexible than classful addressing.</p>
          <ul>
            <li><code>/8</code> = 255.0.0.0</li>
            <li><code>/16</code> = 255.255.0.0</li>
            <li><code>/24</code> = 255.255.255.0</li>
            <li><code>/26</code> = 255.255.255.192</li>
          </ul>
          <p>The subnet mask is what "borrows" bits from the host portion to create subnets.</p>
        </div>
      </AccordionItem>

      <AccordionItem title="3. FLSM (Fixed-Length Subnet Masking)">
        <div className="prose max-w-none">
          <p>In FLSM, all subnets created from a network have the same size and the same subnet mask. Here is a step-by-step guide to performing FLSM calculations:</p>
          
          <ol className="list-decimal pl-5 space-y-4">
            <li>
              <strong>Determine the number of subnets required.</strong>
              <p className="mt-1">This is the first piece of information you need, usually stated in the problem (e.g., "create 4 subnets").</p>
            </li>
            <li>
              <strong>Calculate the number of subnet (borrowed) bits (x).</strong>
              <p className="mt-1">Use the formula <strong>2<sup>x</sup> &ge; number of subnets</strong>. Find the smallest value of 'x' that satisfies the requirement. 'x' is the number of bits you "borrow" from the host portion of the address.</p>
            </li>
            <li>
              <strong>Calculate the number of usable hosts per subnet.</strong>
               <p className="mt-1">Use the formula <strong>2<sup>y</sup> - 2</strong>, where 'y' is the number of host bits remaining after borrowing. We subtract 2 because the first address (Network ID) and the last address (Broadcast) cannot be assigned to devices.</p>
            </li>
            <li>
              <strong>Calculate the Increment (Step) to Find the Next Subnet ID.</strong>
              <p className="mt-1">The increment, or "block size", determines the starting address of each subsequent subnet. It's found by focusing <em>only on the octet where the bits were borrowed</em>.</p>
              <p className="mt-2">The formula is <strong>2<sup>z</sup></strong>, where <strong>'z'</strong> is the number of host bits left over <em>within that specific octet</em>.</p>
              <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                  <p><strong>Important:</strong> Do not confuse 'z' with 'y' from the previous step. 'y' is the <em>total</em> number of host bits across all octets, while 'z' is <em>only</em> the host bits in the single octet being modified.</p>
              </div>
              <p className="mt-2 font-semibold">Example:</p>
              <ul className="list-disc pl-5 mt-1">
                  <li><strong>Original Network:</strong> 192.168.1.0/24</li>
                  <li><strong>Borrowed bits (x):</strong> 2 (making the new mask /26)</li>
                  <li><strong>Borrowing Octet:</strong> The 4th octet.</li>
                  <li>The 4th octet has 8 bits. We borrowed 2 bits, so there are <strong>6</strong> host bits left <em>in this octet</em>.</li>
                  <li>Therefore, <strong>z = 6</strong>.</li>
                  <li><strong>Increment = 2<sup>z</sup> = 2<sup>6</sup> = 64</strong>.</li>
                  <li>The subnets will start at 192.168.1.0, 192.168.1.64, 192.168.1.128, etc.</li>
              </ul>
            </li>
            <li>
              <strong>Determine the new subnet mask.</strong>
              <p className="mt-1">Add the number of borrowed bits ('x') to the original subnet mask. Example: Original mask /24 + 2 borrowed bits = New mask /26.</p>
            </li>
            <li>
              <strong>Determine the subnet addresses.</strong>
              <ul className="list-disc pl-5 mt-1">
                <li>The first subnet is the original network address.</li>
                <li>To find the next subnet ID, add the increment to the current subnet ID.</li>
                <li>Repeat this process until all subnets are identified. Example: 192.168.1.0, 192.168.1.64, 192.168.1.128, etc.</li>
              </ul>
            </li>
            <li>
              <strong>Calculate Hosts in Each Subnet.</strong>
              <p className="mt-1">For any given subnet:</p>
              <ul className="list-disc pl-5 mt-1">
                <li><strong>Network Address:</strong> The first address in the subnet (host bits are all 0s).</li>
                <li><strong>First Usable Host Address:</strong> Subnet ID + 1.</li>
                <li><strong>Broadcast Address:</strong> The address right before the next subnet starts (host bits are all 1s). It can be calculated as (Last Host + 1).</li>
                <li><strong>Last Usable Host Address:</strong> Subnet ID + Increment - 2 (or Broadcast Address - 1).</li>
              </ul>
            </li>
          </ol>
        </div>
        <div className="mt-6 pt-4 border-t border-gray-200">
           <h4 className="text-lg font-semibold text-stout-blue mb-4">Interactive Tool: FLSM Visualizer</h4>
           <FLSMVisualizer />
        </div>
      </AccordionItem>
      
      <AccordionItem title="4. VLSM (Variable-Length Subnet Masking)">
        <div className="prose max-w-none">
          <p>VLSM allows you to create subnets of different sizes from the same parent network. This is highly efficient for networks with varying needs (e.g., one department needs 100 hosts, another needs 10, and a point-to-point link needs only 2). This method minimizes wasted IP addresses by tailoring the subnet size to the specific requirement.</p>

          <h4 className="font-semibold mt-4">Detailed Steps for Calculating VLSM:</h4>
          <ol className="list-decimal pl-5 space-y-4">
            <li>
              <strong>Step 1: Determine the Requirements</strong>
              <ul className="list-disc pl-5 mt-1">
                <li>List the required number of hosts for each subnet, including any WAN links.</li>
                <li>Check that the total required address space is available within the given network block.</li>
              </ul>
            </li>
            <li>
              <strong>Step 2: Order the Subnets by Size</strong>
              <p className="mt-1">Always arrange the subnets from the largest (most hosts needed) to the smallest. This is the most critical rule in VLSM to ensure addresses can be allocated contiguously without overlap.</p>
            </li>
            <li>
              <strong>Step 3: Calculate the Subnet Mask for Each Subnet</strong>
              <ul className="list-disc pl-5 mt-1">
                <li>For each subnet (starting with the largest), determine the number of host bits (y) needed using the formula: <strong>2<sup>y</sup> - 2 &ge; number of hosts</strong>.</li>
                <li>Calculate the required subnet mask by subtracting the number of host bits (y) from 32. (New Mask = / (32 - y)).</li>
              </ul>
            </li>
            <li>
              <strong>Step 4: Calculate Block Size &amp; Find the Next Subnet ID</strong>
              <p className="mt-1">This is the core of VLSM allocation. For each subnet (starting with the largest), you'll assign it an address block and then determine where the next one begins.</p>

              <ol type="a" className="list-[lower-alpha] pl-5 mt-2 space-y-2">
                  <li>
                      <strong>Assign the first subnet:</strong> The first (largest) subnet always starts at the beginning of the major network block.
                  </li>
                  <li>
                      <strong>Calculate the Block Size:</strong> The "block size" (or increment) determines how many addresses a subnet occupies. The formula is <strong>2<sup>y</sup></strong>, where 'y' is the number of host bits for that specific subnet (calculated in Step 3).
                  </li>
                  <li>
                      <strong>Find the Next Subnet ID:</strong> To find the starting address of the <em>next</em> subnet, you add the block size of the <em>current</em> subnet to its network address.
                      <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-md">
                          <p className="font-semibold">Example:</p>
                          <ul className="list-disc pl-5 mt-1">
                              <li>Major Network: <code>192.168.1.0/24</code></li>
                              <li><strong>First Subnet (LAN A)</strong> needs 100 hosts:
                                  <ul className="list-disc pl-5">
                                      <li>Host bits (y) needed = 7 (since 2<sup>7</sup> - 2 = 126 &ge; 100).</li>
                                      <li>Block Size = 2<sup>y</sup> = 2<sup>7</sup> = <strong>128</strong>.</li>
                                      <li>First subnet is assigned <code>192.168.1.0/25</code>.</li>
                                  </ul>
                              </li>
                              <li>To find the next subnet ID: Add the block size (128) to the current subnet's start (192.168.1.0). The next available network address is <strong><code>192.168.1.128</code></strong>.</li>
                              <li><strong>Second Subnet (LAN B)</strong> needs 50 hosts:
                                  <ul className="list-disc pl-5">
                                      <li>Host bits (y) needed = 6 (since 2<sup>6</sup> - 2 = 62 &ge; 50).</li>
                                      <li>Block Size = 2<sup>y</sup> = 2<sup>6</sup> = <strong>64</strong>.</li>
                                      <li>Second subnet is assigned <code>192.168.1.128/26</code>.</li>
                                  </ul>
                              </li>
                              <li>To find the next subnet ID: Add the block size (64) to the current subnet's start (192.168.1.128). The next available network address is <strong><code>192.168.1.192</code></strong>.</li>
                          </ul>
                      </div>
                  </li>
                  <li>
                      <strong>Repeat for all subnets:</strong> Continue this process, allocating the next available block to the next-largest subnet until all requirements are met.
                  </li>
              </ol>
            </li>
            <li>
              <strong>Step 5: Verify Subnet Allocation</strong>
              <p className="mt-1">Ensure that each subnet is correctly allocated without any overlapping address space and that each allocation meets the required number of hosts.</p>
            </li>
          </ol>
        </div>
        <div className="mt-6 pt-4 border-t border-gray-200">
             <h4 className="text-lg font-semibold text-stout-blue mb-4">Interactive Tool: VLSM Calculator</h4>
             <p className="mb-4 text-gray-600">Use this tool to find the most efficient subnet mask for a specific number of hosts.</p>
             <VLSMCalculator />
        </div>
      </AccordionItem>
    </div>
  );
};