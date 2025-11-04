import React from 'react';
import { SpeakerIcon } from './icons';

interface VoiceSettingsProps {
  currentVoice: string;
  onVoiceChange: (voice: string) => void;
  disabled: boolean;
}

// Voices available in the Gemini API
const AVAILABLE_VOICES = [
  { id: 'Kore', name: 'Kore (Female)' },
  { id: 'Puck', name: 'Puck (Male)' },
  { id: 'Charon', name: 'Charon (Male, Deep)' },
  { id: 'Fenrir', name: 'Fenrir (Male, Youthful)' },
  { id: 'Zephyr', name: 'Zephyr (Female, Youthful)' },
];

export const VoiceSettings: React.FC<VoiceSettingsProps> = ({ currentVoice, onVoiceChange, disabled }) => {
  return (
    <div className="flex flex-col items-center justify-center gap-4 my-4">
      <label htmlFor="voice-select" className="flex items-center gap-2 text-lg font-semibold text-gray-300">
        <SpeakerIcon className="w-6 h-6 text-cyan-400" />
        <span>Choose a Voice</span>
      </label>
      <div className="relative">
        <select
          id="voice-select"
          value={currentVoice}
          onChange={(e) => onVoiceChange(e.target.value)}
          disabled={disabled}
          className="bg-gray-700 border border-gray-600 text-white text-sm rounded-lg focus:ring-cyan-500 focus:border-cyan-500 block w-64 p-2.5 appearance-none disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {AVAILABLE_VOICES.map(voice => (
            <option key={voice.id} value={voice.id}>
              {voice.name}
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
