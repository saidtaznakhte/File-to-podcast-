import React, { useState, useCallback, useRef } from 'react';
import { FileUploader } from './components/FileUploader';
import { Playlist } from './components/Playlist';
import { AudioPlayer } from './components/AudioPlayer';
import { Loader } from './components/Loader';
import { generateSpeech } from './services/geminiService';
import { pcmToWavBlob } from './utils/audioUtils';
import { extractTextFromFile } from './utils/fileProcessor';
import type { PodcastTrack } from './types';
import { Header } from './components/Header';
import { ErrorDisplay } from './components/ErrorDisplay';
import { VoiceSettings } from './components/VoiceSettings';
import { LanguageSettings } from './components/LanguageSettings';

const SUPPORTED_EXTENSIONS = ['txt', 'pdf', 'docx', 'pptx'];

const App: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [playlist, setPlaylist] = useState<PodcastTrack[]>([]);
  const [currentTrackIndex, setCurrentTrackIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [voice, setVoice] = useState<string>('Kore');
  const [language, setLanguage] = useState<string>('English');

  const audioRef = useRef<HTMLAudioElement>(null);

  const handleFilesSelected = (selectedFiles: File[]) => {
    const supportedFiles = selectedFiles.filter(file => {
      const extension = file.name.split('.').pop()?.toLowerCase() || '';
      return SUPPORTED_EXTENSIONS.includes(extension);
    });
    
    if (supportedFiles.length !== selectedFiles.length) {
      setError('Some files were ignored. Supported types are: .txt, .pdf, .docx, .pptx.');
    } else {
      setError(null);
    }
    setFiles(supportedFiles);
    setPlaylist([]);
    setCurrentTrackIndex(null);
    setIsPlaying(false);
  };

  const handleGeneratePodcast = useCallback(async () => {
    if (files.length === 0) {
      setError(`Please upload at least one supported file (${SUPPORTED_EXTENSIONS.map(e => '.'+e).join(', ')}).`);
      return;
    }

    setIsLoading(true);
    setError(null);
    setPlaylist([]);

    const newPlaylist: PodcastTrack[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        setLoadingMessage(`Extracting text from ${file.name} (${i + 1}/${files.length})...`);
        const text = await extractTextFromFile(file);
        
        setLoadingMessage(`Generating audio for ${file.name} (${i + 1}/${files.length})...`);
        const base64Audio = await generateSpeech(text, voice, language);
        const wavBlob = pcmToWavBlob(base64Audio);
        const url = URL.createObjectURL(wavBlob);
        
        // Use a temporary audio element to get duration
        const tempAudio = document.createElement('audio');
        tempAudio.src = url;
        const duration = await new Promise<number>((resolve, reject) => {
          tempAudio.onloadedmetadata = () => resolve(tempAudio.duration);
          tempAudio.onerror = () => reject(new Error("Could not load audio metadata."));
        });

        newPlaylist.push({ name: file.name, url, duration });
      } catch (err) {
        console.error('Error generating podcast track:', err);
        const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred';
        setError(`Failed to process ${file.name}. ${errorMessage}`);
        setIsLoading(false);
        return;
      }
    }

    setPlaylist(newPlaylist);
    if (newPlaylist.length > 0) {
      setCurrentTrackIndex(0);
    }
    setIsLoading(false);
    setLoadingMessage('');
  }, [files, voice, language]);

  const handleTrackSelect = (index: number) => {
    setCurrentTrackIndex(index);
    setIsPlaying(true);
  };

  const handlePlayPause = () => {
    if(currentTrackIndex !== null) {
      setIsPlaying(prev => !prev);
    }
  };

  const handleNext = () => {
    if (currentTrackIndex !== null && currentTrackIndex < playlist.length - 1) {
      setCurrentTrackIndex(prev => prev! + 1);
      setIsPlaying(true);
    } else if (currentTrackIndex === playlist.length - 1) {
      setIsPlaying(false);
    }
  };
  
  const handlePrev = () => {
    if (currentTrackIndex !== null && currentTrackIndex > 0) {
      setCurrentTrackIndex(prev => prev! - 1);
      setIsPlaying(true);
    }
  };


  const currentTrack = currentTrackIndex !== null ? playlist[currentTrackIndex] : null;

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 flex flex-col font-sans">
      <Header />
      <main className="flex-grow container mx-auto p-4 md:p-8 flex flex-col">
        <div className="bg-gray-800 rounded-2xl shadow-2xl p-6 md:p-8 flex-grow flex flex-col gap-8 transition-all duration-300">
          <div className="text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-cyan-400">Upload Your Documents</h2>
            <p className="text-gray-400 mt-2">Drag & drop or select files to begin.</p>
          </div>
          
          <FileUploader onFilesSelected={handleFilesSelected} disabled={isLoading} />
          
          {files.length > 0 && (
            <>
              <LanguageSettings
                currentLanguage={language}
                onLanguageChange={setLanguage}
                disabled={isLoading}
              />
              {language === 'English' && (
                <VoiceSettings
                  currentVoice={voice}
                  onVoiceChange={setVoice}
                  disabled={isLoading}
                />
              )}
            </>
          )}

          {error && <ErrorDisplay message={error} />}

          {files.length > 0 && (
            <div className="flex justify-center">
              <button
                onClick={handleGeneratePodcast}
                disabled={isLoading}
                className="bg-cyan-500 text-white font-bold py-3 px-8 rounded-full hover:bg-cyan-600 focus:outline-none focus:ring-4 focus:ring-cyan-300 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
              >
                {isLoading ? 'Generating...' : 'Create Podcast'}
              </button>
            </div>
          )}

          {isLoading && <Loader message={loadingMessage} />}
          
          {playlist.length > 0 && !isLoading && (
            <div className="flex-grow flex flex-col min-h-0">
              <h3 className="text-xl font-semibold mb-4 text-center text-gray-300">Your Playlist</h3>
              <Playlist 
                tracks={playlist} 
                currentTrackIndex={currentTrackIndex} 
                onTrackSelect={handleTrackSelect}
                isPlaying={isPlaying}
              />
            </div>
          )}
        </div>
      </main>
      
      {currentTrack && (
        <AudioPlayer
          track={currentTrack}
          isPlaying={isPlaying}
          onPlayPause={handlePlayPause}
          onNext={handleNext}
          onPrev={handlePrev}
          hasNext={currentTrackIndex !== null && currentTrackIndex < playlist.length - 1}
          hasPrev={currentTrackIndex !== null && currentTrackIndex > 0}
        />
      )}
    </div>
  );
};

export default App;