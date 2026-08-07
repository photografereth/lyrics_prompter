export interface LyricsStructure {
  id: string;
  title?: string;
  verses: Verse[];
  createdAt: Date;
  updatedAt: Date;
}

export type SunoSectionType =
  | 'intro'
  | 'verse'
  | 'pre-chorus'
  | 'chorus'
  | 'post-chorus'
  | 'bridge'
  | 'hook'
  | 'break'
  | 'instrumental-break'
  | 'solo'
  | 'interlude'
  | 'spoken'
  | 'outro'
  | 'end';

export type VocalAnnotation =
  | 'female-vocal'
  | 'male-vocal'
  | 'duet'
  | 'harmonies'
  | 'whisper'
  | 'spoken-word'
  | 'ad-libs'
  | 'powerful-vocals'
  | 'soft-vocals';

export interface Verse {
  id: string;
  type: SunoSectionType;
  lines: string[];
  order: number;
  /** Optional vocal/performance annotations rendered alongside the section tag */
  annotations?: VocalAnnotation[];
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

export type VocalGender = 'male' | 'female' | 'any';

/**
 * Mirrors the real Suno Custom Mode form (v5/v5.5).
 * Each field maps 1:1 to a field in the Suno UI, so users can copy
 * each value into the corresponding input.
 */
export interface SunoAdvancedFormat {
  /** Song title — Suno limit: 80 chars */
  title: string;
  /** Lyrics with [Section] meta-tags — Suno limit: 5000 chars */
  lyrics: string;
  /** "Style of Music" description in English — Suno limit: 1000 chars */
  style: string;
  /** "Exclude Styles" negative tags — Suno limit: 200 chars */
  excludeStyles: string;
  /** Advanced Options → Vocal Gender */
  vocalGender: VocalGender;
  /** Advanced Options → Weirdness slider (0-100) */
  weirdness: number;
  /** Advanced Options → Style Influence slider (0-100) */
  styleInfluence: number;
  /** Optional persona description for consistent vocals across songs */
  persona?: string;
}

/** Character limits of each Suno Custom Mode field (v5/v5.5) */
export const SUNO_LIMITS = {
  title: 80,
  lyrics: 5000,
  style: 1000,
  excludeStyles: 200,
} as const;

/** User-adjustable options that feed into SunoAdvancedFormat generation */
export interface SunoOptions {
  vocalGender: VocalGender;
  weirdness: number;
  styleInfluence: number;
  /** Extra style descriptors appended to the generated style string */
  customStyle?: string;
  /** Overrides the genre-suggested exclude list when set */
  customExcludeStyles?: string;
  persona?: string;
}

export interface SunoFieldValidation {
  field: keyof typeof SUNO_LIMITS;
  length: number;
  limit: number;
  isValid: boolean;
}

export interface SunoValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  fields: SunoFieldValidation[];
}

/** @deprecated legacy blob format kept for stored projects; use SunoAdvancedFormat */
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
  sunoOptions?: SunoOptions;
  genre?: MusicGenre;
  mood?: MusicMood;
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
