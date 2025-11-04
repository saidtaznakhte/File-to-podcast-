import React, { useState, useCallback, useRef } from 'react';
import { UploadIcon } from './icons';

interface FileUploaderProps {
  onFilesSelected: (files: File[]) => void;
  disabled: boolean;
}

export const FileUploader: React.FC<FileUploaderProps> = ({ onFilesSelected, disabled }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFileNames, setSelectedFileNames] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragEnter = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) setIsDragging(true);
  }, [disabled]);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (!disabled) {
      const files = Array.from(e.dataTransfer.files);
      // Fix: Explicitly type 'f' as File to resolve TypeScript inference issue.
      setSelectedFileNames(files.map((f: File) => f.name));
      onFilesSelected(files);
    }
  }, [disabled, onFilesSelected]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      // Fix: Explicitly type 'f' as File to resolve TypeScript inference issue.
      setSelectedFileNames(files.map((f: File) => f.name));
      onFilesSelected(files);
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };
  
  const baseClasses = "border-2 border-dashed rounded-xl p-8 text-center transition-colors duration-300 ease-in-out";
  const idleClasses = "border-gray-600 hover:border-cyan-400 hover:bg-gray-700/50 cursor-pointer";
  const draggingClasses = "border-cyan-400 bg-cyan-900/30";
  const disabledClasses = "border-gray-700 bg-gray-800 cursor-not-allowed opacity-50";

  const getContainerClasses = () => {
    if (disabled) return `${baseClasses} ${disabledClasses}`;
    if (isDragging) return `${baseClasses} ${draggingClasses}`;
    return `${baseClasses} ${idleClasses}`;
  }

  return (
    <div
      className={getContainerClasses()}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={handleButtonClick}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        multiple
        accept=".txt,.pdf,.docx,.pptx"
        disabled={disabled}
      />
      <div className="flex flex-col items-center justify-center space-y-4">
        <UploadIcon className="w-12 h-12 text-gray-500" />
        <p className="text-gray-400">
          <span className="font-semibold text-cyan-400">Click to upload</span> or drag and drop
        </p>
        <p className="text-xs text-gray-500">Supported files: .txt, .pdf, .docx, .pptx</p>
        {selectedFileNames.length > 0 && (
          <div className="text-sm text-gray-300 mt-4 bg-gray-700 p-3 rounded-lg w-full max-w-md">
            <p className="font-semibold mb-2">Selected files:</p>
            <ul className="list-disc list-inside text-left">
              {selectedFileNames.map((name, index) => <li key={index}>{name}</li>)}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};
