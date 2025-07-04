export interface Song {
  id: number;
  title: string;
  artist: string;
  youtubeUrl: string;
  answer: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  songs: Song[];
}

export interface QuizData {
  categories: Category[];
}

export interface QuizState {
  currentCategory: Category | null;
  currentSong: Song | null;
  score: number;
  questionsAnswered: number;
  gameMode: 'categories' | 'playing' | 'quiz' | 'results';
  quizSongs: Song[];
  currentQuestionIndex: number;
  userAnswer: string;
  showAnswer: boolean;
  timeLeft: number;
}