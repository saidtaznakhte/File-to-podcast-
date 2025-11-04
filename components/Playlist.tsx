
import React from 'react';
import type { PodcastTrack } from '../types';
import { PlayIcon, PauseIcon, MusicNoteIcon } from './icons';

interface PlaylistProps {
  tracks: PodcastTrack[];
  currentTrackIndex: number | null;
  onTrackSelect: (index: number) => void;
  isPlaying: boolean;
}

export const Playlist: React.FC<PlaylistProps> = ({ tracks, currentTrackIndex, onTrackSelect, isPlaying }) => {
  
  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-gray-800/50 rounded-lg overflow-y-auto flex-grow p-2">
      <ul className="space-y-2">
        {tracks.map((track, index) => {
          const isActive = index === currentTrackIndex;
          const isCurrentlyPlaying = isActive && isPlaying;

          return (
            <li
              key={index}
              onClick={() => onTrackSelect(index)}
              className={`flex items-center p-3 rounded-lg cursor-pointer transition-all duration-200 ${
                isActive ? 'bg-cyan-500/20 text-cyan-300' : 'hover:bg-gray-700/70'
              }`}
            >
              <div className="flex-shrink-0 w-10 h-10 bg-gray-700 rounded-md flex items-center justify-center mr-4">
                {isCurrentlyPlaying ? (
                    <PauseIcon className="w-6 h-6 text-cyan-400" />
                ) : isActive ? (
                    <PlayIcon className="w-6 h-6 text-cyan-400" />
                ) : (
                    <MusicNoteIcon className="w-6 h-6 text-gray-400" />
                )}
              </div>
              <div className="flex-grow">
                <p className="font-medium truncate">{track.name}</p>
                {isCurrentlyPlaying && <div className="text-xs text-cyan-400">Now Playing...</div>}
              </div>
              <span className="text-sm text-gray-400">{formatDuration(track.duration)}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
