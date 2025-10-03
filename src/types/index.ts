export interface LyricsStructure {
  id: string;
  title?: string;
  verses: Verse[];
  chorus?: Verse;
  bridge?: Verse;
  outro?: Verse;
  createdAt: Date;
  updatedAt: Date;
}

export interface Verse {
  id: string;
  type: 'verse' | 'chorus' | 'bridge' | 'intro' | 'outro';
  lines: string[];
  order: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  metadata?: {
    lyricsGenerated?: boolean;
    genre?: string;
    theme?: string;
  };
}

export interface LyricsPrompt {
  theme: string;
  genre: string;
  mood: string;
  structure: VerseStructure;
  keywords?: string[];
  language: 'pt-BR';
}

export interface VerseStructure {
  verses: number;
  hasChorus: boolean;
  hasBridge: boolean;
  hasIntro: boolean;
  hasOutro: boolean;
}

export interface RhymeAnalysis {
  scheme: string;
  quality: number;
  suggestions: string[];
}

export interface MetricsAnalysis {
  syllableCount: number[];
  rhythm: string;
  consistency: number;
}

export interface SunoAIFormat {
  structure: string;
  tags: string[];
  prompt: string;
  lyrics: string;
}

export interface LyricsEditor {
  content: string;
  cursorPosition: number;
  selectedText?: string;
  suggestions: string[];
}

export interface UserSession {
  id: string;
  createdAt: Date;
  lastActivity: Date;
  projects: LyricsProject[];
}

export interface LyricsProject {
  id: string;
  name: string;
  lyrics: LyricsStructure;
  chatHistory: ChatMessage[];
  sunoFormat?: SunoAIFormat;
  createdAt: Date;
  updatedAt: Date;
}

export type MusicGenre =
  | 'samba'
  | 'bossa-nova'
  | 'mpb'
  | 'rock'
  | 'pop'
  | 'funk'
  | 'rap'
  | 'sertanejo'
  | 'forró'
  | 'axé'
  | 'pagode'
  | 'reggae'
  | 'country'
  | 'blues'
  | 'jazz';

export type MusicMood =
  | 'alegre'
  | 'romântico'
  | 'melancólico'
  | 'energético'
  | 'reflexivo'
  | 'nostálgico'
  | 'esperançoso'
  | 'rebelde'
  | 'tranquilo'
  | 'festivo';

export interface AIResponse {
  lyrics?: LyricsStructure;
  message: string;
  suggestions?: string[];
  metadata?: {
    genre?: MusicGenre;
    mood?: MusicMood;
    confidence?: number;
  };
}