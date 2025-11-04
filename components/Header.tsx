
import React from 'react';
import { MicIcon } from './icons';

export const Header: React.FC = () => {
  return (
    <header className="bg-gray-800/30 backdrop-blur-sm p-4 sticky top-0 z-10 border-b border-gray-700/50">
      <div className="container mx-auto flex items-center justify-center">
        <MicIcon className="w-8 h-8 text-cyan-400 mr-3" />
        <h1 className="text-2xl font-bold text-white tracking-wider">
          File to <span className="text-cyan-400">Podcast</span> Generator
        </h1>
      </div>
    </header>
  );
};
