import React from 'react';
import { WifiIcon, CogIcon } from './icons/Icons';

interface HeaderProps {
    onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSettings }) => {
  return (
    <header className="bg-stout-blue shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <WifiIcon className="h-8 w-8 text-stout-light-blue" />
            <span className="ml-3 text-2xl font-bold text-white tracking-wider">
              IPv4 Subnetting Tutor
            </span>
          </div>
          <div>
            <button 
              onClick={onOpenSettings}
              className="p-2 rounded-full text-white hover:bg-stout-blue/50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-stout-blue focus:ring-white"
              aria-label="Open settings"
            >
              <CogIcon className="h-6 w-6" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
