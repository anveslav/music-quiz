import React, { useState, useRef, useEffect } from 'react';
import { Play, Eye, EyeOff, Volume2, VolumeX, Square, Pause } from 'lucide-react';
import { Category, Song } from './types';
import songsData from './data/songs.json';

function App() {
  const [categories] = useState<Category[]>(songsData.categories);
  const [revealedAnswers, setRevealedAnswers] = useState<Set<number>>(new Set());
  const [playedSongs, setPlayedSongs] = useState<Set<number>>(new Set());
  const [currentlyPlaying, setCurrentlyPlaying] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.7);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(30); // Set to 30 seconds for demo
  const audioRef = useRef<HTMLAudioElement>(null);
  const playbackTimerRef = useRef<NodeJS.Timeout | null>(null);

  const handlePlaySong = async (song: Song) => {
    try {
      if (currentlyPlaying?.id === song.id) {
        // Toggle play/pause for current song
        if (isPlaying) {
          setIsPlaying(false);
          if (playbackTimerRef.current) {
            clearInterval(playbackTimerRef.current);
            playbackTimerRef.current = null;
          }
        } else {
          setIsPlaying(true);
          startPlaybackTimer();
        }
        return;
      }

      // Stop any current playback
      if (playbackTimerRef.current) {
        clearInterval(playbackTimerRef.current);
        playbackTimerRef.current = null;
      }

      // Play new song
      setCurrentlyPlaying(song);
      setPlayedSongs(prev => new Set([...prev, song.id]));
      setIsPlaying(true);
      setCurrentTime(0);
      setDuration(30); // 30 second demo clips
      
      // Create audio feedback
      try {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // Different frequencies for different songs to simulate variety
        const frequencies = [440, 523, 659, 784, 880]; // Musical notes
        const frequency = frequencies[song.id % frequencies.length];
        
        oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
        gainNode.gain.setValueAtTime(volume * 0.1, audioContext.currentTime);
        
        oscillator.start();
        oscillator.stop(audioContext.currentTime + 1); // 1 second beep
      } catch (error) {
        console.log('Audio context not available, continuing with visual feedback');
      }
      
      startPlaybackTimer();
      
    } catch (error) {
      console.error('Error playing audio:', error);
      // Fallback: just mark as playing for demo
      setCurrentlyPlaying(song);
      setPlayedSongs(prev => new Set([...prev, song.id]));
      setIsPlaying(true);
      setCurrentTime(0);
      startPlaybackTimer();
    }
  };

  const startPlaybackTimer = () => {
    if (playbackTimerRef.current) {
      clearInterval(playbackTimerRef.current);
    }
    
    playbackTimerRef.current = setInterval(() => {
      setCurrentTime(prev => {
        const newTime = prev + 1;
        if (newTime >= 30) { // Auto-stop after 30 seconds
          setIsPlaying(false);
          setCurrentlyPlaying(null);
          if (playbackTimerRef.current) {
            clearInterval(playbackTimerRef.current);
            playbackTimerRef.current = null;
          }
          return 0;
        }
        return newTime;
      });
    }, 1000);
  };

  const handleStopSong = () => {
    if (playbackTimerRef.current) {
      clearInterval(playbackTimerRef.current);
      playbackTimerRef.current = null;
    }
    setCurrentlyPlaying(null);
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const handleMuteToggle = () => {
    setIsMuted(!isMuted);
  };

  const handleVolumeChange = (newVolume: number) => {
    setVolume(newVolume);
  };

  const handleRevealAnswer = (songId: number) => {
    setRevealedAnswers(prev => new Set([...prev, songId]));
  };

  const handleHideAnswer = (songId: number) => {
    setRevealedAnswers(prev => {
      const newSet = new Set(prev);
      newSet.delete(songId);
      return newSet;
    });
  };

  const getPointValue = (index: number) => {
    if (index < 2) return 100; // Bronze: first 2 rows
    if (index < 4) return 200; // Silver: next 2 rows  
    return 300; // Gold: last row
  };

  const getButtonStyle = (index: number, isCurrentlyPlayingThis: boolean, isPlayed: boolean) => {
    if (isCurrentlyPlayingThis && isPlaying) {
      return 'bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-xl ring-4 ring-green-400/50 animate-pulse transform scale-105 border-2 border-green-300';
    }
    
    if (isCurrentlyPlayingThis && !isPlaying) {
      return 'bg-gradient-to-br from-yellow-500 to-orange-500 text-white shadow-xl ring-4 ring-yellow-400/50 transform scale-105 border-2 border-yellow-300';
    }
    
    if (isPlayed && !isCurrentlyPlayingThis) {
      return 'bg-gray-600 text-gray-400 border-2 border-gray-500 opacity-60';
    }

    // Bronze (100 points) - rows 0, 1 - Rich bronze/copper colors
    if (index < 2) {
      return 'bg-gradient-to-br from-orange-600 via-amber-700 to-orange-800 text-white hover:from-orange-500 hover:via-amber-600 hover:to-orange-700 hover:scale-105 shadow-xl border-2 border-orange-400/60 hover:border-orange-300 transition-all duration-300 font-bold';
    }
    
    // Silver (200 points) - rows 2, 3 - Bright silver/metallic
    if (index < 4) {
      return 'bg-gradient-to-br from-slate-400 via-gray-300 to-slate-500 text-gray-900 hover:from-slate-300 hover:via-gray-200 hover:to-slate-400 hover:scale-105 shadow-xl border-2 border-slate-300/80 hover:border-slate-200 transition-all duration-300 font-bold';
    }
    
    // Gold (300 points) - row 4 - Brilliant gold
    return 'bg-gradient-to-br from-yellow-400 via-yellow-500 to-amber-600 text-gray-900 hover:from-yellow-300 hover:via-yellow-400 hover:to-amber-500 hover:scale-105 shadow-xl border-2 border-yellow-300/80 hover:border-yellow-200 transition-all duration-300 font-black';
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (playbackTimerRef.current) {
        clearInterval(playbackTimerRef.current);
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 p-2 md:p-4">
      <div className="container mx-auto max-w-7xl">
        {/* Header */}
        <div className="text-center mb-4">
          <h1 className="text-2xl md:text-4xl font-bold text-white mb-2">
            Musical Quiz Game
          </h1>
          <p className="text-gray-400 text-sm">Click to play songs • Show/hide answers</p>
          
          {/* Point Legend */}
          <div className="flex justify-center space-x-6 mt-3 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 bg-gradient-to-br from-orange-600 via-amber-700 to-orange-800 rounded border-2 border-orange-400/60 shadow-lg"></div>
              <span className="text-orange-400 font-bold">🥉 Bronze: 100pts</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 bg-gradient-to-br from-slate-400 via-gray-300 to-slate-500 rounded border-2 border-slate-300/80 shadow-lg"></div>
              <span className="text-slate-300 font-bold">🥈 Silver: 200pts</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 bg-gradient-to-br from-yellow-400 via-yellow-500 to-amber-600 rounded border-2 border-yellow-300/80 shadow-lg"></div>
              <span className="text-yellow-400 font-bold">🥇 Gold: 300pts</span>
            </div>
          </div>
        </div>

        {/* Audio Controls */}
        {currentlyPlaying && (
          <div className="bg-gray-800/70 backdrop-blur-sm rounded-xl p-4 mb-4 border border-gray-600">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-3">
                <div className={`w-3 h-3 rounded-full ${isPlaying ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'}`}></div>
                <div>
                  <p className="text-white font-semibold text-sm">
                    {isPlaying ? 'Now Playing' : 'Paused'}
                  </p>
                  <p className="text-gray-400 text-xs">
                    {currentlyPlaying.title} - {currentlyPlaying.artist}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={handleMuteToggle}
                  className="p-2 text-gray-400 hover:text-white transition-colors rounded-lg hover:bg-gray-700"
                  title={isMuted ? 'Unmute' : 'Mute'}
                >
                  {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <button
                  onClick={handleStopSong}
                  className="p-2 text-red-400 hover:text-red-300 transition-colors rounded-lg hover:bg-gray-700"
                  title="Stop"
                >
                  <Square className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Volume Control */}
            <div className="flex items-center space-x-3">
              <Volume2 className="w-4 h-4 text-gray-400" />
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={volume}
                onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                className="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
              />
              <span className="text-gray-400 text-xs w-8">{Math.round(volume * 100)}%</span>
            </div>

            {/* Progress Bar */}
            <div className="mt-3">
              <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(currentTime / duration) * 100}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Game Grid */}
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-3 md:p-6 border border-gray-700">
          <div className="grid grid-cols-6 gap-2 md:gap-4">
            {categories.map((category) => (
              <div key={category.id} className="space-y-2">
                {/* Category Header - All same color now */}
                <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-2 md:p-3 rounded-lg text-center shadow-lg">
                  <div className="text-lg md:text-xl mb-1">{category.icon}</div>
                  <h3 className="text-white font-bold text-xs md:text-sm leading-tight">{category.name}</h3>
                </div>

                {/* Song Buttons */}
                {category.songs.slice(0, 5).map((song, index) => {
                  const points = getPointValue(index);
                  const isRevealed = revealedAnswers.has(song.id);
                  const isPlayed = playedSongs.has(song.id);
                  const isCurrentlyPlayingThis = currentlyPlaying?.id === song.id;

                  return (
                    <div key={song.id} className="space-y-1">
                      {/* Points/Play Button */}
                      <button
                        onClick={() => handlePlaySong(song)}
                        className={`w-full p-2 md:p-3 rounded-lg text-sm md:text-base transition-all duration-300 ${getButtonStyle(index, isCurrentlyPlayingThis, isPlayed)}`}
                      >
                        <div className="flex items-center justify-center space-x-1">
                          {isCurrentlyPlayingThis ? (
                            isPlaying ? <Pause className="w-3 h-3 md:w-4 md:h-4" /> : <Play className="w-3 h-3 md:w-4 md:h-4" />
                          ) : (
                            <Play className="w-3 h-3 md:w-4 md:h-4" />
                          )}
                          <span>{points}</span>
                        </div>
                      </button>

                      {/* Show/Hide Answer Button */}
                      <button
                        onClick={() => isRevealed ? handleHideAnswer(song.id) : handleRevealAnswer(song.id)}
                        className={`w-full p-1 md:p-2 rounded-md text-xs font-medium transition-all duration-300 ${
                          isRevealed
                            ? 'bg-green-600 text-white hover:bg-green-700 border border-green-500'
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600 border border-gray-600'
                        }`}
                      >
                        <div className="flex items-center justify-center space-x-1">
                          {isRevealed ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                          <span className="hidden md:inline">{isRevealed ? 'Hide' : 'Show'}</span>
                        </div>
                      </button>

                      {/* Answer Display */}
                      {isRevealed && (
                        <div className="bg-green-900/30 border border-green-500/50 rounded-md p-2 text-center">
                          <p className="text-green-400 font-semibold text-xs leading-tight">
                            {song.title}
                          </p>
                          <p className="text-green-300 text-xs">
                            {song.artist}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Hidden Audio Element */}
        <audio
          ref={audioRef}
          preload="metadata"
          volume={volume}
          muted={isMuted}
          style={{ display: 'none' }}
        />
      </div>
    </div>
  );
}

export default App;