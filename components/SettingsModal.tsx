import React, { useState, useEffect } from 'react';
import { useSettings, ApiSettings } from '../contexts/SettingsContext';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const { settings, updateSettings } = useSettings();
  const [localSettings, setLocalSettings] = useState<ApiSettings>(settings);

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings, isOpen]);

  const handleSave = () => {
    updateSettings(localSettings);
    onClose();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setLocalSettings(prev => ({ ...prev, [name]: value }));
  };
  
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center" 
      aria-modal="true" 
      role="dialog"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-lg shadow-xl w-full max-w-md m-4 p-6 space-y-4 animate-fade-in-up"
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside modal
      >
        <h2 className="text-2xl font-bold text-stout-blue">API Settings</h2>
        
        <p className="text-sm text-gray-600">
          Provide an API key for either Gemini or OpenRouter. If an OpenRouter key is provided, it will be used by default.
        </p>

        <div>
          <label htmlFor="geminiApiKey" className="block text-sm font-medium text-gray-700">Google Gemini API Key</label>
          <input
            type="password"
            name="geminiApiKey"
            id="geminiApiKey"
            value={localSettings.geminiApiKey}
            onChange={handleChange}
            className="mt-1 block w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-stout-light-blue focus:border-stout-light-blue sm:text-sm"
            placeholder="Enter your Gemini API Key"
          />
        </div>

        <div>
          <label htmlFor="openRouterApiKey" className="block text-sm font-medium text-gray-700">OpenRouter API Key</label>
          <input
            type="password"
            name="openRouterApiKey"
            id="openRouterApiKey"
            value={localSettings.openRouterApiKey}
            onChange={handleChange}
            className="mt-1 block w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-stout-light-blue focus:border-stout-light-blue sm:text-sm"
            placeholder="Enter your OpenRouter API Key"
          />
        </div>

        <div>
          <label htmlFor="modelName" className="block text-sm font-medium text-gray-700">AI Model Name</label>
          <input
            type="text"
            name="modelName"
            id="modelName"
            value={localSettings.modelName}
            onChange={handleChange}
            className="mt-1 block w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-stout-light-blue focus:border-stout-light-blue sm:text-sm"
            placeholder="e.g., gemini-2.5-flash"
          />
           <p className="mt-1 text-xs text-gray-500">
            For OpenRouter, use the full model identifier (e.g., google/gemini-flash-1.5). For Gemini, use 'gemini-2.5-flash'. Note: Free models may require adjusting your <a href="https://openrouter.ai/settings/privacy" target="_blank" rel="noopener noreferrer" className="text-stout-blue hover:underline">data policy settings</a>.
          </p>
        </div>

        <div className="flex justify-end space-x-2 pt-4">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-stout-blue"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 text-sm font-medium text-white bg-stout-blue border border-transparent rounded-md shadow-sm hover:bg-stout-blue/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-stout-light-blue"
          >
            Save Settings
          </button>
        </div>
      </div>
       <style>{`
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};