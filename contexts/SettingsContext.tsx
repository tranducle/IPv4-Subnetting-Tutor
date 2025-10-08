import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';

export interface ApiSettings {
  geminiApiKey: string;
  openRouterApiKey: string;
  modelName: string;
}

interface SettingsContextType {
  settings: ApiSettings;
  updateSettings: (newSettings: ApiSettings) => void;
  isConfigured: boolean;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

// Fallback to environment variable if it exists, otherwise empty.
const defaultSettings: ApiSettings = {
  geminiApiKey: process.env.API_KEY || '',
  openRouterApiKey: '',
  modelName: 'gemini-2.5-flash',
};

export const SettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<ApiSettings>(defaultSettings);
  const [isConfigured, setIsConfigured] = useState(false);

  useEffect(() => {
    let activeSettings = defaultSettings;
    try {
      const storedSettings = localStorage.getItem('apiSettings');
      if (storedSettings) {
        // Merge stored settings with defaults, giving priority to stored settings.
        const parsedSettings = JSON.parse(storedSettings);
        activeSettings = { ...defaultSettings, ...parsedSettings };
      }
    } catch (error) {
      console.error("Failed to load settings from localStorage", error);
    }
    
    setSettings(activeSettings);
    if (activeSettings.openRouterApiKey || activeSettings.geminiApiKey) {
      setIsConfigured(true);
    }
  }, []);

  const updateSettings = (newSettings: ApiSettings) => {
    setSettings(newSettings);
    if (newSettings.openRouterApiKey || newSettings.geminiApiKey) {
      setIsConfigured(true);
    } else {
      setIsConfigured(false);
    }
    try {
      localStorage.setItem('apiSettings', JSON.stringify(newSettings));
    } catch (error) {
      console.error("Failed to save settings to localStorage", error);
    }
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, isConfigured }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = (): SettingsContextType => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
