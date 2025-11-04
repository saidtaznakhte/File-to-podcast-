
import React from 'react';

interface LoaderProps {
  message?: string;
}

export const Loader: React.FC<LoaderProps> = ({ message }) => {
  return (
    <div className="flex flex-col items-center justify-center space-y-4 my-8">
      <div className="w-12 h-12 border-4 border-dashed rounded-full animate-spin border-cyan-400"></div>
      {message && <p className="text-gray-400">{message}</p>}
    </div>
  );
};
