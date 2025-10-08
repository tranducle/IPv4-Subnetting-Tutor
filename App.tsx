import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { StudyGuide } from './components/StudyGuide';
import { PracticeEngine } from './components/PracticeEngine';
import { SettingsProvider } from './contexts/SettingsContext';
import { SettingsModal } from './components/SettingsModal';
import { VlsmCalculatorPage } from './components/VlsmCalculatorPage';
import { FlsmCalculatorPage } from './components/FlsmCalculatorPage';
import { BookOpenIcon, PencilSquareIcon, CalculatorIcon } from './components/icons/Icons';

type AppMode = 'study' | 'practice' | 'flsm-calculator' | 'vlsm-calculator';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>('practice');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const renderContent = useCallback(() => {
    switch (mode) {
      case 'study':
        return <StudyGuide />;
      case 'practice':
        return <PracticeEngine />;
      case 'flsm-calculator':
        return <FlsmCalculatorPage />;
      case 'vlsm-calculator':
        return <VlsmCalculatorPage />;
      default:
        return <PracticeEngine />;
    }
  }, [mode]);

  return (
    <SettingsProvider>
      <div className="min-h-screen bg-gray-50 font-sans text-gray-800">
        <Header onOpenSettings={() => setIsSettingsOpen(true)} />
        <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h1 className="text-3xl font-bold text-stout-blue">Subnetting IPv4 Networks</h1>
              <p className="mt-2 text-gray-600">Your interactive guide to mastering network subnetting. Choose a mode below to get started.</p>
            </div>
            
            <div className="flex justify-center bg-gray-50 p-2 border-b border-gray-200">
              <div className="flex flex-wrap justify-center gap-2 rounded-lg p-1 bg-gray-200">
                <button
                  onClick={() => setMode('practice')}
                  className={`flex items-center justify-center min-w-[10rem] px-4 py-2 text-sm font-semibold rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-stout-light-blue ${
                    mode === 'practice' ? 'bg-stout-blue text-white shadow' : 'text-gray-600 hover:bg-gray-300'
                  }`}
                >
                  <PencilSquareIcon className="w-5 h-5 mr-2" />
                  Practice Engine
                </button>
                <button
                  onClick={() => setMode('study')}
                  className={`flex items-center justify-center min-w-[10rem] px-4 py-2 text-sm font-semibold rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-stout-light-blue ${
                    mode === 'study' ? 'bg-stout-blue text-white shadow' : 'text-gray-600 hover:bg-gray-300'
                  }`}
                >
                  <BookOpenIcon className="w-5 h-5 mr-2" />
                  Study Guide
                </button>
                 <button
                  onClick={() => setMode('flsm-calculator')}
                  className={`flex items-center justify-center min-w-[10rem] px-4 py-2 text-sm font-semibold rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-stout-light-blue ${
                    mode === 'flsm-calculator' ? 'bg-stout-blue text-white shadow' : 'text-gray-600 hover:bg-gray-300'
                  }`}
                >
                  <CalculatorIcon className="w-5 h-5 mr-2" />
                  FLSM Calculator
                </button>
                 <button
                  onClick={() => setMode('vlsm-calculator')}
                  className={`flex items-center justify-center min-w-[10rem] px-4 py-2 text-sm font-semibold rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-stout-light-blue ${
                    mode === 'vlsm-calculator' ? 'bg-stout-blue text-white shadow' : 'text-gray-600 hover:bg-gray-300'
                  }`}
                >
                  <CalculatorIcon className="w-5 h-5 mr-2" />
                  VLSM Calculator
                </button>
              </div>
            </div>
            
            <div className="p-6 md:p-8">
              {renderContent()}
            </div>
          </div>
          <footer className="text-center text-sm text-gray-500 mt-8 pb-4">
            <p>Author: Tran Duc Le - UWStout</p>
          </footer>
        </main>
      </div>
    </SettingsProvider>
  );
};

export default App;