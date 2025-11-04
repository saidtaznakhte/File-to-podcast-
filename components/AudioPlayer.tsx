
import React, { useRef, useEffect, useState } from 'react';
import type { PodcastTrack } from '../types';
import { PlayIcon, PauseIcon, NextIcon, PrevIcon } from './icons';

interface AudioPlayerProps {
  track: PodcastTrack;
  isPlaying: boolean;
  onPlayPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  hasNext: boolean;
  hasPrev: boolean;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({
  track,
  isPlaying,
  onPlayPause,
  onNext,
  onPrev,
  hasNext,
  hasPrev,
}) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);

  // FIX: Refactored useEffects to correctly handle track changes and play/pause state.
  // This prevents the track from restarting every time the user pauses and resumes.
  
  // Handles track changes
  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.src = track.url;
      setProgress(0);
      setCurrentTime(0);
      if (isPlaying) {
        audio.play().catch(e => console.error("Error playing audio:", e));
      }
    }
  }, [track.url]);

  // Handles play/pause button clicks
  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      if (isPlaying) {
        audio.play().catch(e => console.error("Error playing audio:", e));
      } else {
        audio.pause();
      }
    }
  }, [isPlaying]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      if (audio.duration && isFinite(audio.duration)) {
        setCurrentTime(audio.currentTime);
        setProgress((audio.currentTime / audio.duration) * 100);
      }
    };
    const handleEnded = () => onNext();
    
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [onNext]);

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (audio && audio.duration && isFinite(audio.duration)) {
      const newTime = (Number(e.target.value) / 100) * audio.duration;
      audio.currentTime = newTime;
    }
  };
  
  const formatTime = (time: number) => {
    if (isNaN(time) || !isFinite(time)) {
      return '0:00';
    }
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="sticky bottom-0 left-0 right-0 bg-gray-800/80 backdrop-blur-md border-t border-gray-700 p-4 shadow-lg z-50">
      <audio ref={audioRef} />
      <div className="container mx-auto flex items-center gap-4">
        <div className="flex-grow flex items-center gap-4">
          <div className="w-12 h-12 bg-cyan-500 rounded-md flex-shrink-0"></div>
          <div>
            <p className="font-bold text-white truncate">{track.name}</p>
            <p className="text-sm text-gray-400">File to Podcast</p>
          </div>
        </div>

        <div className="flex items-center justify-center gap-4">
          <button onClick={onPrev} disabled={!hasPrev} className="text-gray-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
            <PrevIcon className="w-6 h-6" />
          </button>
          <button onClick={onPlayPause} className="w-12 h-12 bg-cyan-500 rounded-full flex items-center justify-center text-white hover:bg-cyan-600 transition-colors">
            {isPlaying ? <PauseIcon className="w-7 h-7" /> : <PlayIcon className="w-7 h-7" />}
          </button>
          <button onClick={onNext} disabled={!hasNext} className="text-gray-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
            <NextIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-grow flex items-center gap-2">
          <span className="text-xs text-gray-400 w-10 text-right">{formatTime(currentTime)}</span>
          <input
            type="range"
            value={progress && isFinite(progress) ? progress : 0}
            onChange={handleProgressChange}
            className="w-full h-1.5 bg-gray-600 rounded-lg appearance-none cursor-pointer range-sm accent-cyan-500"
          />
          <span className="text-xs text-gray-400 w-10">{formatTime(track.duration)}</span>
        </div>
      </div>
    </div>
  );
};
