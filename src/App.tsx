import React, { useState, useRef, useEffect } from 'react';
import { Play, Eye, Square, Pause } from 'lucide-react';
import { Category, Song } from './types';
import songsData from './data/songs.json';

function App() {
  const [categories] = useState<Category[]>(songsData.categories);
  const [revealedAnswers, setRevealedAnswers] = useState<Set<number>>(new Set());
  const [playedSongs, setPlayedSongs] = useState<Set<number>>(new Set());
  const [currentlyPlaying, setCurrentlyPlaying] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [isYouTubeAPIReady, setIsYouTubeAPIReady] = useState(false);
  
  // Teams state
  const [team1Name, setTeam1Name] = useState('Team 1');
  const [team2Name, setTeam2Name] = useState('Team 2');
  const [team1Score, setTeam1Score] = useState(0);
  const [team2Score, setTeam2Score] = useState(0);
  const [currentTeam, setCurrentTeam] = useState<1 | 2>(1);
  const [showTeamSettings, setShowTeamSettings] = useState(false);
  const [currentSongPoints, setCurrentSongPoints] = useState(0);
  
  // Answer states
  const [correctAnswers, setCorrectAnswers] = useState<Set<number>>(new Set());
  const [incorrectAnswers, setIncorrectAnswers] = useState<Set<number>>(new Set());
  const [isLoaded, setIsLoaded] = useState(false); // Флаг для контроля загрузки
  const [showGameFinished, setShowGameFinished] = useState(false); // Для модального окна
  
  const youtubePlayerRef = useRef<any>(null);
  const playbackTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Функции для сохранения/загрузки состояния
  const saveGameState = () => {
    // Сохраняем только после полной загрузки
    if (!isLoaded) return;
    
    const gameState = {
      team1Name,
      team2Name,
      team1Score,
      team2Score,
      currentTeam,
      correctAnswers: Array.from(correctAnswers),
      incorrectAnswers: Array.from(incorrectAnswers),
      playedSongs: Array.from(playedSongs),
      revealedAnswers: Array.from(revealedAnswers)
    };
    try {
      localStorage.setItem('musicalQuizState', JSON.stringify(gameState));
      console.log('Game state saved:', gameState); // Для отладки
    } catch (error) {
      console.error('Error saving game state:', error);
    }
  };

  const loadGameState = () => {
    try {
      const savedState = localStorage.getItem('musicalQuizState');
      if (savedState) {
        const gameState = JSON.parse(savedState);
        console.log('Loading saved state:', gameState); // Для отладки
        
        setTeam1Name(gameState.team1Name || 'Team 1');
        setTeam2Name(gameState.team2Name || 'Team 2');
        setTeam1Score(gameState.team1Score || 0);
        setTeam2Score(gameState.team2Score || 0);
        setCurrentTeam(gameState.currentTeam || 1);
        setCorrectAnswers(new Set(gameState.correctAnswers || []));
        setIncorrectAnswers(new Set(gameState.incorrectAnswers || []));
        setPlayedSongs(new Set(gameState.playedSongs || []));
        setRevealedAnswers(new Set(gameState.revealedAnswers || []));
      }
      setIsLoaded(true); // Помечаем как загруженное
    } catch (error) {
      console.error('Error loading game state:', error);
      setIsLoaded(true); // В любом случае помечаем как загруженное
    }
  };

  // Загрузка состояния при монтировании компонента
  useEffect(() => {
    loadGameState();
  }, []);

  // Автосохранение при изменении состояния игры
  useEffect(() => {
    saveGameState();
  }, [team1Name, team2Name, team1Score, team2Score, currentTeam, correctAnswers, incorrectAnswers, playedSongs, revealedAnswers]);

  // Загрузка YouTube API
  useEffect(() => {
    if (window.YT && window.YT.Player) {
      setIsYouTubeAPIReady(true);
      return;
    }

    window.onYouTubeIframeAPIReady = () => {
      setIsYouTubeAPIReady(true);
    };

    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      document.head.appendChild(script);
    }

    return () => {
      window.onYouTubeIframeAPIReady = undefined;
    };
  }, []);

  // Создание скрытого YouTube плеера
  useEffect(() => {
    if (!isYouTubeAPIReady) return;

    let playerDiv = document.getElementById('youtube-player');
    if (!playerDiv) {
      playerDiv = document.createElement('div');
      playerDiv.id = 'youtube-player';
      playerDiv.style.position = 'fixed';
      playerDiv.style.top = '-9999px';
      playerDiv.style.left = '-9999px';
      playerDiv.style.width = '1px';
      playerDiv.style.height = '1px';
      playerDiv.style.opacity = '0';
      playerDiv.style.pointerEvents = 'none';
      document.body.appendChild(playerDiv);
    }

    // Создаем пустой плеер
    youtubePlayerRef.current = new window.YT.Player('youtube-player', {
      height: '1',
      width: '1',
      playerVars: {
        controls: 0,
        disablekb: 1,
        fs: 0,
        modestbranding: 1,
        playsinline: 1,
        rel: 0,
        showinfo: 0,
        autoplay: 0
      }
    });

    return () => {
      if (youtubePlayerRef.current) {
        youtubePlayerRef.current.destroy();
      }
    };
  }, [isYouTubeAPIReady]);

  const getYouTubeVideoId = (url: string): string | null => {
    // Для embed URLs
    if (url.includes('/embed/')) {
      const embedMatch = url.match(/\/embed\/([^?&]+)/);
      return embedMatch ? embedMatch[1] : null;
    }
    
    // Для обычных URLs
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return match && match[2].length === 11 ? match[2] : null;
  };

  const getStartTime = (url: string): number => {
    // Для embed URLs проверяем параметр start
    if (url.includes('/embed/')) {
      const startMatch = url.match(/[?&]start=(\d+)/);
      return startMatch ? parseInt(startMatch[1]) : 0;
    }
    
    // Для обычных URLs поддерживаем форматы: &t=1m30s, &t=90s, &t=90, #t=1m30s
    const timeMatch = url.match(/[&#]t=(\d+)([ms]?)(\d*)([ms]?)/);
    if (!timeMatch) return 0;
    
    const value1 = parseInt(timeMatch[1]);
    const unit1 = timeMatch[2];
    const value2 = parseInt(timeMatch[3] || 0);
    const unit2 = timeMatch[4];
    
    let totalSeconds = 0;
    
    if (unit1 === 'm') {
      totalSeconds += value1 * 60;
      if (unit2 === 's') totalSeconds += value2;
    } else if (unit1 === 's' || !unit1) {
      totalSeconds += value1;
    }
    
    return totalSeconds;
  };

  const getEndTime = (url: string): number => {
    // Для embed URLs проверяем параметр end
    if (url.includes('/embed/')) {
      const endMatch = url.match(/[?&]end=(\d+)/);
      return endMatch ? parseInt(endMatch[1]) : 0;
    }
    return 0;
  };

  const startPlaybackTimer = () => {
    if (playbackTimerRef.current) {
      clearInterval(playbackTimerRef.current);
    }

    playbackTimerRef.current = setInterval(() => {
      setCurrentTime(prev => {
        const newTime = prev + 1;
        if (newTime >= 30) {
          // Не закрываем плеер, только останавливаем воспроизведение
          if (youtubePlayerRef.current) {
            youtubePlayerRef.current.pauseVideo();
          }
          setIsPlaying(false);
          stopPlaybackTimer();
          return 30;
        }
        return newTime;
      });
    }, 1000);
  };

  const stopPlaybackTimer = () => {
    if (playbackTimerRef.current) {
      clearInterval(playbackTimerRef.current);
      playbackTimerRef.current = null;
    }
  };

  const handlePlaySong = async (song: Song) => {
    if (!isYouTubeAPIReady) {
      return;
    }

    try {
      if (currentlyPlaying?.id === song.id) {
        // Переключить play/pause
        if (isPlaying) {
          youtubePlayerRef.current.pauseVideo();
        } else {
          youtubePlayerRef.current.playVideo();
        }
        return;
      }

      // Остановить текущее воспроизведение
      if (isPlaying) {
        youtubePlayerRef.current.stopVideo();
        stopPlaybackTimer();
      }

      const videoId = getYouTubeVideoId(song.youtubeUrl);
      if (!videoId) {
        console.error('Invalid YouTube URL:', song.youtubeUrl);
        return;
      }

      const startTime = getStartTime(song.youtubeUrl);
      const endTime = getEndTime(song.youtubeUrl) || startTime + 30;
      
      console.log('Playing song:', song.title, 'from', startTime, 'to', endTime);

      // Пересоздаем плеер с новыми параметрами
      if (youtubePlayerRef.current) {
        youtubePlayerRef.current.destroy();
      }

      const playerDiv = document.getElementById('youtube-player');
      if (playerDiv) {
        youtubePlayerRef.current = new window.YT.Player('youtube-player', {
          height: '1',
          width: '1',
          videoId: videoId,
          playerVars: {
            controls: 0,
            disablekb: 1,
            fs: 0,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
            showinfo: 0,
            autoplay: 1,
            start: startTime,
            end: endTime
          },
          events: {
            onReady: (event) => {
              console.log('Player ready, starting playback');
              setIsPlaying(true);
              startPlaybackTimer();
            },
            onStateChange: (event) => {
              if (event.data === window.YT.PlayerState.PLAYING) {
                setIsPlaying(true);
                startPlaybackTimer();
              } else if (event.data === window.YT.PlayerState.PAUSED) {
                setIsPlaying(false);
                stopPlaybackTimer();
              } else if (event.data === window.YT.PlayerState.ENDED) {
                setIsPlaying(false);
                stopPlaybackTimer();
              }
            },
            onError: (event) => {
              console.error('YouTube player error:', event.data);
              setIsPlaying(false);
              setCurrentlyPlaying(null);
            }
          }
        });
      }

      // Найти индекс песни для определения очков
      let songIndex = 0;
      for (const category of categories) {
        const foundIndex = category.songs.findIndex(s => s.id === song.id);
        if (foundIndex !== -1) {
          songIndex = foundIndex;
          break;
        }
      }
      const points = getPointValue(songIndex);
      setCurrentSongPoints(points);
      
      // Обновить состояние
      setCurrentlyPlaying(song);
      setPlayedSongs(prev => new Set([...prev, song.id]));
      setCurrentTime(0);
      
    } catch (error) {
      console.error('Error playing song:', error);
    }
  };

  const handleStopSong = () => {
    if (youtubePlayerRef.current) {
      youtubePlayerRef.current.stopVideo();
    }
    setCurrentlyPlaying(null);
    setIsPlaying(false);
    setCurrentTime(0);
    stopPlaybackTimer();
  };

  const handleCorrectAnswer = (songId: number) => {
    // Найти песню и определить очки
    let points = 0;
    for (const category of categories) {
      const songIndex = category.songs.findIndex(s => s.id === songId);
      if (songIndex !== -1) {
        points = getPointValue(songIndex);
        break;
      }
    }
    
    if (currentTeam === 1) {
      setTeam1Score(prev => prev + points);
    } else {
      setTeam2Score(prev => prev + points);
    }
    
    // Добавить в правильные ответы
    setCorrectAnswers(prev => new Set([...prev, songId]));
    setIncorrectAnswers(prev => {
      const newSet = new Set(prev);
      newSet.delete(songId);
      return newSet;
    });
    
    // Переключить команду
    setCurrentTeam(prev => prev === 1 ? 2 : 1);
    
    // Остановить песню если играет
    if (currentlyPlaying?.id === songId) {
      handleStopSong();
    }
  };

  const handleIncorrectAnswer = (songId: number) => {
    // Добавить в неправильные ответы
    setIncorrectAnswers(prev => new Set([...prev, songId]));
    setCorrectAnswers(prev => {
      const newSet = new Set(prev);
      newSet.delete(songId);
      return newSet;
    });
    
    // Переключить команду
    setCurrentTeam(prev => prev === 1 ? 2 : 1);
    
    // Остановить песню если играет
    if (currentlyPlaying?.id === songId) {
      handleStopSong();
    }
  };

  const handleRevealAnswer = (songId: number) => {
    setRevealedAnswers(prev => new Set([...prev, songId]));
  };

  const handleSwitchTeam = () => {
    setCurrentTeam(prev => prev === 1 ? 2 : 1);
  };

  const handleResetGame = () => {
    // Сброс счета команд
    setTeam1Score(0);
    setTeam2Score(0);
    setCurrentTeam(1);
    
    // Сброс всех состояний карточек
    setRevealedAnswers(new Set());
    setPlayedSongs(new Set());
    setCorrectAnswers(new Set());
    setIncorrectAnswers(new Set());
    
    // Остановка текущего воспроизведения
    if (youtubePlayerRef.current && isPlaying) {
      youtubePlayerRef.current.stopVideo();
    }
    setCurrentlyPlaying(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setCurrentSongPoints(0);
    stopPlaybackTimer();
    
    // Скрыть модальное окно
    setShowGameFinished(false);
    
    // Очистка сохраненного состояния
    try {
      localStorage.removeItem('musicalQuizState');
      console.log('Game state cleared'); // Для отладки
    } catch (error) {
      console.error('Error clearing saved game state:', error);
    }
  };

  const handleFinishGame = () => {
    // Остановить текущую песню если играет
    if (youtubePlayerRef.current && isPlaying) {
      youtubePlayerRef.current.stopVideo();
    }
    setCurrentlyPlaying(null);
    setIsPlaying(false);
    setCurrentTime(0);
    stopPlaybackTimer();
    
    // Показать модальное окно с результатами
    setShowGameFinished(true);
  };

  const getWinner = () => {
    if (team1Score > team2Score) {
      return { name: team1Name, score: team1Score, color: 'text-blue-400' };
    } else if (team2Score > team1Score) {
      return { name: team2Name, score: team2Score, color: 'text-red-400' };
    } else {
      return { name: 'Tie Game', score: team1Score, color: 'text-yellow-400' };
    }
  };

  const getPointValue = (index: number) => {
    if (index < 3) return 100; // Bronze: первые 3 песни
    if (index < 6) return 200; // Silver: песни 4-6
    return 300; // Gold: песни 7-9
  };

  const getButtonStyle = (index: number, isCurrentlyPlayingThis: boolean, isPlayed: boolean, songId: number) => {
    // Если песня отвечена правильно
    if (correctAnswers.has(songId)) {
      return 'bg-green-600 text-white border-2 border-green-400 opacity-90';
    }
    
    // Если песня отвечена неправильно
    if (incorrectAnswers.has(songId)) {
      return 'bg-red-600 text-white border-2 border-red-400 opacity-90';
    }
    
    // Убираем специальную обработку для playing состояний
    if (index < 3) {
      return 'bg-gradient-to-br from-orange-600 via-amber-700 to-orange-800 text-white hover:from-orange-500 hover:via-amber-600 hover:to-orange-700 hover:scale-105 shadow-xl border-2 border-orange-400/60 hover:border-orange-300 transition-all duration-300 font-bold';
    }

    if (index < 6) {
      return 'bg-gradient-to-br from-slate-400 via-gray-300 to-slate-500 text-gray-900 hover:from-slate-300 hover:via-gray-200 hover:to-slate-400 hover:scale-105 shadow-xl border-2 border-slate-300/80 hover:border-slate-200 transition-all duration-300 font-bold';
    }

    return 'bg-gradient-to-br from-yellow-400 via-yellow-500 to-amber-600 text-gray-900 hover:from-yellow-300 hover:via-yellow-400 hover:to-amber-500 hover:scale-105 shadow-xl border-2 border-yellow-300/80 hover:border-yellow-200 transition-all duration-300 font-black';
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Cleanup
  useEffect(() => {
    return () => {
      stopPlaybackTimer();
      if (youtubePlayerRef.current) {
        youtubePlayerRef.current.destroy();
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 p-1 md:p-2">
      <div className="container mx-auto max-w-7xl">
        {/* Header */}
        <div className="text-center mb-2">
          <h1 className="text-xl md:text-2xl font-bold text-white mb-1">
            Musical Quiz Game
          </h1>
          <p className="text-gray-400 text-xs">
            Click to play songs in background
            {!isYouTubeAPIReady && <span className="text-yellow-400"> • Loading YouTube...</span>}
          </p>

          {/* Teams Score Bar */}
          <div className="flex justify-between items-start mt-2">
            {/* Team 1 */}
            <div className={`text-center px-6 py-4 rounded-lg border-2 transition-all ${
              currentTeam === 1 
                ? 'bg-blue-600 border-blue-400 text-white shadow-lg' 
                : 'bg-gray-800 border-gray-700 text-gray-400'
            }`}>
              <div className="font-bold text-lg">{team1Name}</div>
              <div className="text-2xl font-bold">{team1Score}</div>
            </div>

            {/* Current Team Indicator */}
            <div className="text-center">
              <div className="text-sm text-gray-400 mt-2">
                Current: <span className={`font-bold ${currentTeam === 1 ? 'text-blue-400' : 'text-red-400'}`}>
                  {currentTeam === 1 ? team1Name : team2Name}
                </span>
              </div>
            </div>

            {/* Team 2 */}
            <div className={`text-center px-6 py-4 rounded-lg border-2 transition-all ${
              currentTeam === 2 
                ? 'bg-red-600 border-red-400 text-white shadow-lg' 
                : 'bg-gray-800 border-gray-700 text-gray-400'
            }`}>
              <div className="font-bold text-lg">{team2Name}</div>
              <div className="text-2xl font-bold">{team2Score}</div>
            </div>
          </div>

          {/* System buttons - hidden by default */}
          <div className="mt-2 opacity-30 hover:opacity-100 transition-opacity">
            <div className="flex items-center justify-center space-x-1">
              <button
                onClick={() => setShowTeamSettings(!showTeamSettings)}
                className="px-2 py-1 bg-gray-800/50 text-gray-500 rounded text-xs hover:bg-gray-700/50 transition-colors"
              >
                Settings
              </button>
              <button
                onClick={handleSwitchTeam}
                className="px-2 py-1 bg-gray-800/50 text-gray-500 rounded text-xs hover:bg-gray-700/50 transition-colors"
              >
                Switch
              </button>
              <button
                onClick={handleResetGame}
                className="px-2 py-1 bg-gray-800/50 text-gray-500 rounded text-xs hover:bg-gray-700/50 transition-colors"
              >
                Reset
              </button>
            </div>
          </div>
            
          {showTeamSettings && (
            <div className="flex items-center justify-center space-x-2 p-2 bg-gray-800/50 rounded-lg mt-2">
              <div className="flex items-center space-x-1">
                <label className="text-white text-xs">Team 1:</label>
                <input
                  type="text"
                  value={team1Name}
                  onChange={(e) => setTeam1Name(e.target.value)}
                  className="px-1 py-0.5 bg-gray-600 text-white rounded text-xs border border-gray-500 w-16"
                  placeholder="Team 1"
                />
              </div>
              <div className="flex items-center space-x-1">
                <label className="text-white text-xs">Team 2:</label>
                <input
                  type="text"
                  value={team2Name}
                  onChange={(e) => setTeam2Name(e.target.value)}
                  className="px-1 py-0.5 bg-gray-600 text-white rounded text-xs border border-gray-500 w-16"
                  placeholder="Team 2"
                />
              </div>
            </div>
          )}
        </div>

        {/* Global Answer Panel */}
        {currentlyPlaying && (
          <div className="mb-2">
            {/* Progress Bar */}
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-2 mb-2 border border-gray-600">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center space-x-2">
                  <div className={`w-1.5 h-1.5 rounded-full ${isPlaying ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'}`}></div>
                  <span className="text-gray-400 text-xs">{formatTime(currentTime)} / 0:30</span>
                  <span className="text-gray-400 text-xs">•</span>
                  <span className={`text-xs font-bold ${currentTeam === 1 ? 'text-blue-400' : 'text-red-400'}`}>
                    {currentTeam === 1 ? team1Name : team2Name}
                  </span>
                  <span className="text-gray-400 text-xs">•</span>
                  <span className={`text-xs font-bold ${
                    currentSongPoints === 100 ? 'text-orange-400' : 
                    currentSongPoints === 200 ? 'text-slate-300' : 
                    'text-yellow-400'
                  }`}>
                    {currentSongPoints} pts
                  </span>
                </div>
                <button
                  onClick={handleStopSong}
                  className="p-1 text-red-400 hover:text-red-300 transition-colors rounded hover:bg-gray-700"
                  title="Stop"
                >
                  <Square className="w-2 h-2" />
                </button>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-1">
                <div
                  className="bg-gradient-to-r from-purple-500 to-pink-500 h-1 rounded-full transition-all duration-300"
                  style={{ width: `${(currentTime / 30) * 100}%` }}
                />
              </div>
            </div>

            {/* Show Answer Button */}
            {!revealedAnswers.has(currentlyPlaying.id) && !correctAnswers.has(currentlyPlaying.id) && !incorrectAnswers.has(currentlyPlaying.id) && (
              <button
                onClick={() => handleRevealAnswer(currentlyPlaying.id)}
                className="w-full p-2 rounded-lg text-xs font-medium transition-all duration-300 mb-2 bg-gray-700/80 text-gray-300 hover:bg-gray-600/80 border border-gray-600/50"
              >
                <div className="flex items-center justify-center space-x-2">
                  <Eye className="w-3 h-3" />
                  <span>Show Answer</span>
                </div>
              </button>
            )}

            {/* Answer Display with Correct/Incorrect buttons */}
            {revealedAnswers.has(currentlyPlaying.id) && !correctAnswers.has(currentlyPlaying.id) && !incorrectAnswers.has(currentlyPlaying.id) && (
              <div className="rounded-lg p-3 text-center space-y-2 border mb-2 bg-gray-700/30 border-gray-600/50">
                <div>
                  <p className="font-bold text-sm leading-tight text-gray-200">
                    {currentlyPlaying.title}
                  </p>
                  <p className="text-xs text-gray-400">
                    {currentlyPlaying.artist}
                  </p>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleCorrectAnswer(currentlyPlaying.id)}
                    className="flex-1 p-2 bg-green-600 hover:bg-green-500 text-white rounded-lg transition-all duration-300 font-bold text-sm"
                  >
                    ✓ Correct
                  </button>
                  <button
                    onClick={() => handleIncorrectAnswer(currentlyPlaying.id)}
                    className="flex-1 p-2 bg-red-600 hover:bg-red-500 text-white rounded-lg transition-all duration-300 font-bold text-sm"
                  >
                    ✗ Incorrect
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Game Finished Modal */}
        {showGameFinished && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-8 max-w-md w-full mx-4 border-2 border-gray-600/50 shadow-2xl">
              <div className="text-center space-y-6">
                {/* Trophy Icon */}
                <div className="text-6xl">🏆</div>
                
                {/* Game Over Title */}
                <h2 className="text-3xl font-bold text-white">Game Over!</h2>
                
                {/* Winner Announcement */}
                <div className="space-y-4">
                  {team1Score === team2Score ? (
                    <div>
                      <p className="text-xl text-yellow-400 font-bold">It's a Tie!</p>
                      <p className="text-gray-300">Both teams scored {team1Score} points</p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-xl text-gray-300">Winner:</p>
                      <p className={`text-3xl font-bold ${getWinner().color}`}>
                        {getWinner().name}
                      </p>
                      <p className="text-gray-400">
                        with {getWinner().score} points
                      </p>
                    </div>
                  )}
                </div>
                
                {/* Final Scores */}
                <div className="bg-gray-700/50 rounded-lg p-4 space-y-2">
                  <h3 className="text-white font-semibold">Final Scores:</h3>
                  <div className="flex justify-between items-center">
                    <span className="text-blue-400 font-bold">{team1Name}</span>
                    <span className="text-white text-xl font-bold">{team1Score}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-red-400 font-bold">{team2Name}</span>
                    <span className="text-white text-xl font-bold">{team2Score}</span>
                  </div>
                </div>
                
                {/* Action Buttons */}
                <div className="flex space-x-3">
                  <button
                    onClick={() => setShowGameFinished(false)}
                    className="flex-1 px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-lg transition-colors font-medium"
                  >
                    Continue Playing
                  </button>
                  <button
                    onClick={handleResetGame}
                    className="flex-1 px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg transition-colors font-medium"
                  >
                    New Game
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Game Grid */}
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-2 border border-gray-700">
          <div className="grid grid-cols-6 gap-1 md:gap-2">
            {categories.map((category) => (
              <div key={category.id} className="space-y-1">
                {/* Category Header */}
                <div className="bg-gray-700/80 p-1 rounded-lg text-center border border-gray-600/50">
                  <div className="text-sm md:text-base mb-0.5">{category.icon}</div>
                  <h3 className="text-gray-300 font-bold text-xs leading-tight">{category.name}</h3>
                </div>

                {/* Song Buttons */}
                {category.songs.slice(0, 9).map((song, index) => {
                  const points = getPointValue(index);
                  const isRevealed = revealedAnswers.has(song.id);
                  const isPlayed = playedSongs.has(song.id);
                  const isCurrentlyPlayingThis = currentlyPlaying?.id === song.id;
                  const isCorrect = correctAnswers.has(song.id);
                  const isIncorrect = incorrectAnswers.has(song.id);

                  return (
                    <div key={song.id}>
                      {/* Points/Play Button */}
                      <button
                        onClick={() => handlePlaySong(song)}
                        disabled={!isYouTubeAPIReady || isCorrect || isIncorrect}
                        className={`w-full p-2 rounded-lg text-xs transition-all duration-300 ${
                          !isYouTubeAPIReady 
                            ? 'bg-gray-600 text-gray-400 cursor-not-allowed' 
                            : getButtonStyle(index, isCurrentlyPlayingThis, isPlayed, song.id)
                        }`}
                      >
                        <div className="flex items-center justify-center space-x-1">
                          {isCorrect ? (
                            <div className="text-center">
                              <div className="text-base mb-1">✓</div>
                              <div className="text-xs">
                                <div className="font-semibold leading-tight">{song.title}</div>
                                <div className="opacity-80">{song.artist}</div>
                              </div>
                            </div>
                          ) : isIncorrect ? (
                            <div className="text-center">
                              <div className="text-base mb-1">✗</div>
                              <div className="text-xs">
                                <div className="font-semibold leading-tight">{song.title}</div>
                                <div className="opacity-80">{song.artist}</div>
                              </div>
                            </div>
                          ) : isCurrentlyPlayingThis ? (
                            isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />
                          ) : (
                            <Play className="w-4 h-4" />
                          )}
                          {!isCorrect && !isIncorrect && <span className="text-sm font-bold">{index + 1}</span>}
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        
        {/* Finish Game Button */}
        <div className="mt-4 text-center">
          <button
            onClick={handleFinishGame}
            className="px-6 py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-lg transition-colors font-bold text-sm shadow-lg hover:shadow-xl transform hover:scale-105 duration-200"
          >
            🏆 Finish Game
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;