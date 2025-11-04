import React from 'react';
import { GlobeIcon } from './icons';

interface LanguageSettingsProps {
  currentLanguage: string;
  onLanguageChange: (language: string) => void;
  disabled: boolean;
}

const SUPPORTED_LANGUAGES = [
  { id: 'English', name: 'English' },
  { id: 'French', name: 'French' },
  { id: 'Arabic', name: 'Arabic' },
];

export const LanguageSettings: React.FC<LanguageSettingsProps> = ({ currentLanguage, onLanguageChange, disabled }) => {
  return (
    <div className="flex flex-col items-center justify-center gap-4 my-4">
      <label htmlFor="language-select" className="flex items-center gap-2 text-lg font-semibold text-gray-300">
        <GlobeIcon className="w-6 h-6 text-cyan-400" />
        <span>Choose a Language</span>
      </label>
      <div className="relative">
        <select
          id="language-select"
          value={currentLanguage}
          onChange={(e) => onLanguageChange(e.target.value)}
          disabled={disabled}
          className="bg-gray-700 border border-gray-600 text-white text-sm rounded-lg focus:ring-cyan-500 focus:border-cyan-500 block w-64 p-2.5 appearance-none disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {SUPPORTED_LANGUAGES.map(lang => (
            <option key={lang.id} value={lang.id}>
              {lang.name}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
        </div>
      </div>
    </div>
  );
};