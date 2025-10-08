import React, { useState, useCallback, useEffect } from 'react';
import { generateSubnettingProblem } from '../services/aiService';
import { useSettings } from '../contexts/SettingsContext';
import { SparklesIcon, ExclamationTriangleIcon } from './icons/Icons';
import type { SubnettingProblem, UserAnswer } from '../types';

type PracticeMode = 'flsm' | 'vlsm';

export const PracticeEngine: React.FC = () => {
  const { settings, isConfigured } = useSettings();
  const [isLoading, setIsLoading] = useState(false);
  const [problem, setProblem] = useState<SubnettingProblem | null>(null);
  const [userAnswer, setUserAnswer] = useState<UserAnswer>({ networkAddress: '', broadcastAddress: '', hostRange: '' });
  const [result, setResult] = useState<{ isCorrect: boolean; feedback: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [practiceMode, setPracticeMode] = useState<PracticeMode>('flsm');

  // Reset state when practice mode changes
  useEffect(() => {
    setProblem(null);
    setResult(null);
    setError(null);
    setUserAnswer({ networkAddress: '', broadcastAddress: '', hostRange: '' });
  }, [practiceMode]);

  const handleGenerateProblem = useCallback(async () => {
    if (!isConfigured) {
      setError('API key is not configured. Please add an API key in the settings.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setProblem(null);
    setResult(null);
    setUserAnswer({ networkAddress: '', broadcastAddress: '', hostRange: '' });
    try {
      const generatedProblem = await generateSubnettingProblem(practiceMode, settings);
      setProblem(generatedProblem);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Failed to generate a problem: ${errorMessage} Please check your settings and try again.`);
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [practiceMode, settings, isConfigured]);

  const handleCheckAnswer = useCallback(() => {
    if (!problem) return;

    const isNetworkCorrect = userAnswer.networkAddress.trim() === problem.solution.networkAddress;
    const isBroadcastCorrect = userAnswer.broadcastAddress.trim() === problem.solution.broadcastAddress;
    const isHostRangeCorrect = userAnswer.hostRange.trim().replace(/\s/g, '') === problem.solution.hostRange.replace(/\s/g, '');

    if (isNetworkCorrect && isBroadcastCorrect && isHostRangeCorrect) {
      setResult({ isCorrect: true, feedback: 'Excellent! All answers are correct.' });
    } else {
      let feedback = 'Not quite right. Here is a breakdown:\n';
      feedback += `\n- Network Address: ${isNetworkCorrect ? 'Correct.' : `Incorrect. The correct answer is ${problem.solution.networkAddress}.`}`;
      feedback += `\n- Broadcast Address: ${isBroadcastCorrect ? 'Correct.' : `Incorrect. The correct answer is ${problem.solution.broadcastAddress}.`}`;
      feedback += `\n- Host Range: ${isHostRangeCorrect ? 'Correct.' : `Incorrect. The correct range is ${problem.solution.hostRange}.`}`;
      setResult({ isCorrect: false, feedback });
    }
  }, [problem, userAnswer]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setUserAnswer(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-stout-blue mb-4">Practice Engine</h2>
      
      <div className="mb-6 flex justify-center p-2 rounded-lg bg-gray-100 border border-gray-200">
        <div className="flex space-x-2">
            <button
                onClick={() => setPracticeMode('flsm')}
                className={`flex items-center justify-center w-48 px-4 py-2 text-sm font-semibold rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-stout-light-blue ${
                practiceMode === 'flsm' ? 'bg-stout-blue text-white shadow' : 'text-gray-600 hover:bg-gray-200'
                }`}
            >
                FLSM Practice
            </button>
            <button
                onClick={() => setPracticeMode('vlsm')}
                className={`flex items-center justify-center w-48 px-4 py-2 text-sm font-semibold rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-stout-light-blue ${
                practiceMode === 'vlsm' ? 'bg-stout-blue text-white shadow' : 'text-gray-600 hover:bg-gray-200'
                }`}
            >
                VLSM Practice
            </button>
        </div>
      </div>

      <div className="p-6 rounded-lg bg-stout-blue/5 border border-stout-blue/20">
        <button
          onClick={handleGenerateProblem}
          disabled={isLoading}
          className="w-full flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-stout-blue hover:bg-stout-blue/90 disabled:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-stout-light-blue transition"
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
          ) : (
            <SparklesIcon className="w-6 h-6 mr-2" />
          )}
          {isLoading ? 'Generating...' : `Generate New ${practiceMode.toUpperCase()} Problem`}
        </button>
      </div>

      {error && (
         <div className="mt-6 p-4 rounded-md bg-red-50 border border-red-200 text-red-800 flex items-start">
            <ExclamationTriangleIcon className="w-5 h-5 mr-3 mt-0.5"/>
            <div>
              <h3 className="font-semibold">Error</h3>
              <p>{error}</p>
            </div>
         </div>
      )}

      {problem && !isLoading && (
        <div className="mt-6 space-y-6 animate-fade-in">
          <div className="p-6 rounded-lg bg-white border border-gray-200 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800">Problem:</h3>
            <div className="mt-2 text-gray-600 prose max-w-none" dangerouslySetInnerHTML={{ __html: problem.question }}></div>
          </div>

          <div className="p-6 rounded-lg bg-white border border-gray-200 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800">Your Answer:</h3>
            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="networkAddress" className="block text-sm font-medium text-gray-700">Network Address</label>
                <input type="text" name="networkAddress" id="networkAddress" value={userAnswer.networkAddress} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 bg-gray-700 text-white border border-gray-500 rounded-md shadow-sm focus:outline-none focus:ring-stout-light-blue focus:border-stout-light-blue sm:text-sm placeholder-gray-400" placeholder="e.g., 192.168.1.64/26" />
              </div>
              <div>
                <label htmlFor="broadcastAddress" className="block text-sm font-medium text-gray-700">Broadcast Address</label>
                <input type="text" name="broadcastAddress" id="broadcastAddress" value={userAnswer.broadcastAddress} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 bg-gray-700 text-white border border-gray-500 rounded-md shadow-sm focus:outline-none focus:ring-stout-light-blue focus:border-stout-light-blue sm:text-sm placeholder-gray-400" placeholder="e.g., 192.168.1.127" />
              </div>
              <div>
                <label htmlFor="hostRange" className="block text-sm font-medium text-gray-700">Usable Host Range</label>
                <input type="text" name="hostRange" id="hostRange" value={userAnswer.hostRange} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 bg-gray-700 text-white border border-gray-500 rounded-md shadow-sm focus:outline-none focus:ring-stout-light-blue focus:border-stout-light-blue sm:text-sm placeholder-gray-400" placeholder="e.g., 192.168.1.65 - 192.168.1.126" />
              </div>
            </div>
            <button onClick={handleCheckAnswer} className="mt-6 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-stout-light-blue hover:bg-stout-light-blue/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-stout-light-blue">
              Check Answer
            </button>
          </div>
        </div>
      )}

      {result && (
        <div className={`mt-6 p-4 rounded-md animate-fade-in ${result.isCorrect ? 'bg-green-50 border border-green-200 text-green-800' : 'bg-red-50 border border-red-200 text-red-800'}`}>
          <h3 className="text-lg font-semibold">{result.isCorrect ? 'Correct!' : 'Needs Review'}</h3>
          <p className="mt-1 whitespace-pre-wrap">{result.feedback}</p>
        </div>
      )}

      {result && problem?.explanation && (
        <div className="mt-6 p-6 rounded-lg bg-white border border-gray-200 shadow-sm animate-fade-in">
          <h3 className="text-xl font-bold text-stout-blue mb-4">{problem.explanation.title}</h3>
          <div className="prose max-w-none">
            <ol className="list-decimal pl-5 space-y-4">
              {problem.explanation.steps.map((step, index) => (
                <li key={index} dangerouslySetInnerHTML={{ __html: step }}></li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </div>
  );
};
