import {
  LyricsStructure,
  MusicGenre,
  MusicMood,
  SunoAdvancedFormat,
  SunoOptions,
  SunoValidationResult,
  SunoFieldValidation,
  SunoSectionType,
  Verse,
  VocalAnnotation,
  SUNO_LIMITS,
} from '@/types';
import {
  getGenreProfile,
  MOOD_STYLE_MAP,
  VOCAL_GENDER_STYLE,
} from './sunoStyleLibrary';

/** Human-readable Suno meta-tag for each section type */
const SECTION_TAGS: Record<SunoSectionType, string> = {
  intro: '[Intro]',
  verse: '[Verse]',
  'pre-chorus': '[Pre-Chorus]',
  chorus: '[Chorus]',
  'post-chorus': '[Post-Chorus]',
  bridge: '[Bridge]',
  hook: '[Hook]',
  break: '[Break]',
  'instrumental-break': '[Instrumental Break]',
  solo: '[Guitar Solo]',
  interlude: '[Interlude]',
  spoken: '[Spoken Word]',
  outro: '[Outro]',
  end: '[End]',
};

const ANNOTATION_TAGS: Record<VocalAnnotation, string> = {
  'female-vocal': '[Female Vocal]',
  'male-vocal': '[Male Vocal]',
  duet: '[Duet]',
  harmonies: '[Harmonies]',
  whisper: '[Whisper]',
  'spoken-word': '[Spoken Word]',
  'ad-libs': '[Ad-libs]',
  'powerful-vocals': '[Powerful Vocals]',
  'soft-vocals': '[Soft Vocals]',
};

const DEFAULT_OPTIONS: SunoOptions = {
  vocalGender: 'any',
  weirdness: 30,
  styleInfluence: 70,
};

class SunoService {
  /**
   * Builds the full Suno Custom Mode form: one value per real Suno field,
   * ready to be copied into the corresponding input.
   */
  buildAdvancedFormat(
    lyrics: LyricsStructure,
    genre?: MusicGenre,
    mood?: MusicMood,
    options?: Partial<SunoOptions>
  ): SunoAdvancedFormat {
    const opts: SunoOptions = { ...DEFAULT_OPTIONS, ...options };
    const profile = getGenreProfile(genre);

    return {
      title: this.buildTitle(lyrics),
      lyrics: this.formatLyrics(lyrics),
      style: this.buildStyle(genre, mood, opts),
      excludeStyles: this.buildExcludeStyles(genre, opts),
      vocalGender: opts.vocalGender,
      weirdness: profile && options?.weirdness === undefined ? profile.sliders.weirdness : opts.weirdness,
      styleInfluence:
        profile && options?.styleInfluence === undefined ? profile.sliders.styleInfluence : opts.styleInfluence,
      persona: opts.persona,
    };
  }

  /** Song title trimmed to Suno's 80-char limit */
  buildTitle(lyrics: LyricsStructure): string {
    return (lyrics.title ?? '').trim().slice(0, SUNO_LIMITS.title);
  }

  /**
   * "Style of Music" string in English (Suno responds best to English
   * descriptors even for Portuguese lyrics), capped at 1000 chars.
   */
  buildStyle(genre?: MusicGenre, mood?: MusicMood, options?: Partial<SunoOptions>): string {
    const parts: string[] = [];
    const profile = getGenreProfile(genre);

    if (profile) {
      parts.push(...profile.core);
      parts.push(...profile.instruments.slice(0, 4));
      const [minBpm, maxBpm] = profile.bpm;
      parts.push(`${Math.round((minBpm + maxBpm) / 2)} BPM`);
      parts.push(...profile.production.slice(0, 2));
    }

    if (mood && MOOD_STYLE_MAP[mood]) {
      parts.push(MOOD_STYLE_MAP[mood]);
    }

    const gender = options?.vocalGender ?? 'any';
    if (VOCAL_GENDER_STYLE[gender]) {
      parts.push(VOCAL_GENDER_STYLE[gender]);
    }

    parts.push('portuguese lyrics', 'brazilian portuguese vocals');

    if (options?.customStyle?.trim()) {
      parts.push(options.customStyle.trim());
    }

    return this.joinWithinLimit(parts, SUNO_LIMITS.style);
  }

  /** "Exclude Styles" negative tags, capped at 200 chars */
  buildExcludeStyles(genre?: MusicGenre, options?: Partial<SunoOptions>): string {
    if (options?.customExcludeStyles?.trim()) {
      return options.customExcludeStyles.trim().slice(0, SUNO_LIMITS.excludeStyles);
    }

    const profile = getGenreProfile(genre);
    if (!profile) return '';

    return this.joinWithinLimit(profile.exclude, SUNO_LIMITS.excludeStyles);
  }

  /** Lyrics with [Section] meta-tags, the format Suno's lyrics field expects */
  formatLyrics(lyrics: LyricsStructure): string {
    const sortedVerses = [...lyrics.verses].sort((a, b) => a.order - b.order);

    const sections = sortedVerses.map(verse => {
      const header = this.buildSectionHeader(verse);
      const content = verse.lines.join('\n');
      return content ? `${header}\n${content}` : header;
    });

    return sections.join('\n\n');
  }

  /** Compact structure overview, e.g. "[Intro] → [Verse] → [Chorus]" */
  buildStructureOverview(lyrics: LyricsStructure): string {
    return [...lyrics.verses]
      .sort((a, b) => a.order - b.order)
      .map(verse => SECTION_TAGS[verse.type] ?? `[${verse.type}]`)
      .join(' → ');
  }

  /**
   * Validates every field against the real Suno Custom Mode limits.
   * Errors block export; warnings are recommendations.
   */
  validate(format: SunoAdvancedFormat): SunoValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    const fields: SunoFieldValidation[] = (
      Object.keys(SUNO_LIMITS) as (keyof typeof SUNO_LIMITS)[]
    ).map(field => {
      const length = format[field]?.length ?? 0;
      const limit = SUNO_LIMITS[field];
      return { field, length, limit, isValid: length <= limit };
    });

    for (const field of fields) {
      if (!field.isValid) {
        errors.push(
          `Campo "${field.field}" excede o limite do Suno (${field.length}/${field.limit} caracteres)`
        );
      }
    }

    if (!format.lyrics.trim()) {
      errors.push('A letra não pode estar vazia');
    } else if (!format.lyrics.includes('[')) {
      errors.push('A letra deve conter meta-tags de seção (ex: [Verse], [Chorus])');
    }

    if (!format.style.trim()) {
      errors.push('O campo Style of Music não pode estar vazio');
    }

    if (!format.title.trim()) {
      warnings.push('Título vazio — o Suno vai gerar um título automático');
    }

    if (format.weirdness < 0 || format.weirdness > 100) {
      errors.push('Weirdness deve estar entre 0 e 100');
    }
    if (format.styleInfluence < 0 || format.styleInfluence > 100) {
      errors.push('Style Influence deve estar entre 0 e 100');
    }

    if (format.weirdness > 60) {
      warnings.push('Weirdness acima de 60% tende a desestabilizar estrutura e vocais');
    }

    if (!format.excludeStyles.trim()) {
      warnings.push('Considere preencher Exclude Styles para evitar elementos indesejados');
    }

    const hasChorus = /\[(Chorus|Hook)\]/i.test(format.lyrics);
    if (!hasChorus) {
      warnings.push('Sem [Chorus] ou [Hook] — músicas com refrão marcado têm resultados mais consistentes');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      fields,
    };
  }

  /**
   * Single copy-paste summary of the whole form, for sharing or archiving.
   * Field-by-field copy (via the export panel) is the primary flow.
   */
  buildFullExport(format: SunoAdvancedFormat): string {
    const lines = [
      `Title: ${format.title || '(auto)'}`,
      '',
      `Style of Music:`,
      format.style,
      '',
      `Exclude Styles: ${format.excludeStyles || '(none)'}`,
      '',
      `Vocal Gender: ${format.vocalGender === 'any' ? 'Auto' : format.vocalGender}`,
      `Weirdness: ${format.weirdness}%`,
      `Style Influence: ${format.styleInfluence}%`,
    ];

    if (format.persona) {
      lines.push(`Persona: ${format.persona}`);
    }

    lines.push('', 'Lyrics:', format.lyrics);

    return lines.join('\n');
  }

  copyToClipboard(content: string): Promise<boolean> {
    if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(content)
        .then(() => true)
        .catch(() => false);
    }

    return new Promise((resolve) => {
      try {
        const textArea = document.createElement('textarea');
        textArea.value = content;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();

        const result = document.execCommand('copy');
        textArea.remove();
        resolve(result);
      } catch {
        resolve(false);
      }
    });
  }

  generateSunoUrl(): string {
    return 'https://suno.com/create';
  }

  private buildSectionHeader(verse: Verse): string {
    const tag = SECTION_TAGS[verse.type] ?? `[${verse.type}]`;
    if (!verse.annotations?.length) return tag;

    const annotationTags = verse.annotations
      .map(a => ANNOTATION_TAGS[a])
      .filter(Boolean)
      .join(' ');

    return annotationTags ? `${tag} ${annotationTags}` : tag;
  }

  /** Joins comma-separated parts, dropping items that would exceed the limit */
  private joinWithinLimit(parts: string[], limit: number): string {
    const unique = [...new Set(parts.map(p => p.trim()).filter(Boolean))];
    let result = '';

    for (const part of unique) {
      const candidate = result ? `${result}, ${part}` : part;
      if (candidate.length > limit) break;
      result = candidate;
    }

    return result;
  }
}

export const sunoService = new SunoService();
