
import React from 'react';
import { WarningIcon } from './icons';

interface ErrorDisplayProps {
  message: string;
}

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ message }) => {
  return (
    <div className="bg-red-900/50 border border-red-500 text-red-300 px-4 py-3 rounded-lg relative flex items-center" role="alert">
      <WarningIcon className="w-5 h-5 mr-3" />
      <span className="block sm:inline">{message}</span>
    </div>
  );
};
