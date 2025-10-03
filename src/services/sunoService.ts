import { LyricsStructure, SunoAIFormat, MusicGenre } from '@/types';

class SunoService {
  formatForSuno(lyrics: LyricsStructure, genre?: MusicGenre): SunoAIFormat {
    const structure = this.generateStructure(lyrics);
    const tags = this.generateTags(lyrics, genre);
    const prompt = this.generatePrompt(lyrics, genre);
    const formattedLyrics = this.formatLyrics(lyrics);

    return {
      structure,
      tags,
      prompt,
      lyrics: formattedLyrics,
    };
  }

  generateSunoPrompt(lyrics: LyricsStructure, genre?: MusicGenre, customTags?: string[]): string {
    const format = this.formatForSuno(lyrics, genre);

    if (customTags && customTags.length > 0) {
      format.tags = [...format.tags, ...customTags];
    }

    return `${format.prompt}

Tags: ${format.tags.join(', ')}

Estrutura: ${format.structure}

Letra:
${format.lyrics}`;
  }

  copyToClipboard(content: string): Promise<boolean> {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(content)
        .then(() => true)
        .catch(() => false);
    } else {
      // Fallback for older browsers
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
  }

  private generateStructure(lyrics: LyricsStructure): string {
    const parts: string[] = [];

    // Group verses by type
    const versesByType: { [key: string]: number } = {};

    lyrics.verses.forEach(verse => {
      versesByType[verse.type] = (versesByType[verse.type] || 0) + 1;
    });

    // Generate structure string
    lyrics.verses
      .sort((a, b) => a.order - b.order)
      .forEach(verse => {
        switch (verse.type) {
          case 'intro':
            parts.push('[Intro]');
            break;
          case 'verse':
            parts.push('[Verse]');
            break;
          case 'chorus':
            parts.push('[Chorus]');
            break;
          case 'bridge':
            parts.push('[Bridge]');
            break;
          case 'outro':
            parts.push('[Outro]');
            break;
          default:
            parts.push(`[${verse.type}]`);
        }
      });

    return parts.join(' → ');
  }

  private generateTags(lyrics: LyricsStructure, genre?: MusicGenre): string[] {
    const tags: string[] = [];

    // Always include Portuguese and original tags
    tags.push('português', 'original');

    // Add genre-specific tags
    if (genre) {
      tags.push(genre);
      tags.push(...this.getGenreTags(genre));
    }

    // Analyze lyrics content for additional tags
    const contentTags = this.analyzeContentForTags(lyrics);
    tags.push(...contentTags);

    // Remove duplicates and return
    return [...new Set(tags)];
  }

  private getGenreTags(genre: MusicGenre): string[] {
    const genreTags: { [key in MusicGenre]: string[] } = {
      'samba': ['brasileiro', 'percussão', 'tropical'],
      'bossa-nova': ['suave', 'jazz', 'sofisticado'],
      'mpb': ['brasileiro', 'popular', 'artístico'],
      'rock': ['guitarra', 'energia', 'alternativo'],
      'pop': ['comercial', 'mainstream', 'pegajoso'],
      'funk': ['batida', 'dança', 'urbano'],
      'rap': ['hip-hop', 'urbano', 'narrativo'],
      'sertanejo': ['country', 'brasileiro', 'rural'],
      'forró': ['nordestino', 'sanfona', 'festa'],
      'axé': ['carnaval', 'festa', 'bahiano'],
      'pagode': ['samba', 'festa', 'cavaquinho'],
      'reggae': ['relaxado', 'jamaicano', 'espiritual'],
      'country': ['rural', 'guitarra', 'narrativo'],
      'blues': ['emocional', 'guitarra', 'clássico'],
      'jazz': ['instrumental', 'improvisação', 'sofisticado'],
    };

    return genreTags[genre] || [];
  }

  private analyzeContentForTags(lyrics: LyricsStructure): string[] {
    const tags: string[] = [];
    const allText = lyrics.verses
      .flatMap(verse => verse.lines)
      .join(' ')
      .toLowerCase();

    // Emotional tags based on content
    const emotionalKeywords = {
      'romântico': ['amor', 'coração', 'paixão', 'beijar', 'casar', 'amar'],
      'melancólico': ['saudade', 'tristeza', 'solidão', 'chorar', 'partir'],
      'alegre': ['feliz', 'festa', 'dançar', 'sorrir', 'celebrar'],
      'nostálgico': ['lembrar', 'tempo', 'passado', 'memória', 'antigamente'],
      'esperançoso': ['sonho', 'futuro', 'esperança', 'conquistar', 'vencer'],
    };

    for (const [tag, keywords] of Object.entries(emotionalKeywords)) {
      if (keywords.some(keyword => allText.includes(keyword))) {
        tags.push(tag);
      }
    }

    // Theme-based tags
    const themeKeywords = {
      'amor': ['amor', 'coração', 'paixão', 'namorado', 'namorada'],
      'família': ['mãe', 'pai', 'filho', 'família', 'casa'],
      'amizade': ['amigo', 'companheiro', 'junto', 'união'],
      'natureza': ['mar', 'sol', 'lua', 'estrela', 'vento', 'flor'],
      'cidade': ['cidade', 'rua', 'prédio', 'urbano', 'metrópole'],
    };

    for (const [tag, keywords] of Object.entries(themeKeywords)) {
      if (keywords.some(keyword => allText.includes(keyword))) {
        tags.push(tag);
      }
    }

    return tags;
  }

  private generatePrompt(lyrics: LyricsStructure, genre?: MusicGenre): string {
    let prompt = 'Música em português brasileiro';

    if (genre) {
      prompt += ` no estilo ${genre}`;
    }

    if (lyrics.title) {
      prompt += ` intitulada "${lyrics.title}"`;
    }

    // Add structural information
    const verseCount = lyrics.verses.filter(v => v.type === 'verse').length;
    const hasChorus = lyrics.verses.some(v => v.type === 'chorus');
    const hasBridge = lyrics.verses.some(v => v.type === 'bridge');

    const structureInfo: string[] = [];
    if (verseCount > 0) structureInfo.push(`${verseCount} verso(s)`);
    if (hasChorus) structureInfo.push('refrão');
    if (hasBridge) structureInfo.push('ponte');

    if (structureInfo.length > 0) {
      prompt += ` com ${structureInfo.join(', ')}`;
    }

    return prompt;
  }

  private formatLyrics(lyrics: LyricsStructure): string {
    const formattedSections: string[] = [];

    // Sort verses by order
    const sortedVerses = [...lyrics.verses].sort((a, b) => a.order - b.order);

    sortedVerses.forEach(verse => {
      // Add section header
      let header = '';
      switch (verse.type) {
        case 'intro':
          header = '[Intro]';
          break;
        case 'verse':
          header = '[Verse]';
          break;
        case 'chorus':
          header = '[Chorus]';
          break;
        case 'bridge':
          header = '[Bridge]';
          break;
        case 'outro':
          header = '[Outro]';
          break;
      }

      // Format the verse content
      const content = verse.lines.join('\n');
      formattedSections.push(`${header}\n${content}`);
    });

    return formattedSections.join('\n\n');
  }

  validateSunoFormat(format: SunoAIFormat): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Check required fields
    if (!format.lyrics || format.lyrics.trim().length === 0) {
      errors.push('Letra não pode estar vazia');
    }

    if (!format.tags || format.tags.length === 0) {
      errors.push('Tags são obrigatórias');
    }

    if (!format.prompt || format.prompt.trim().length === 0) {
      errors.push('Prompt não pode estar vazio');
    }

    // Check lyrics length (Suno has limits)
    if (format.lyrics.length > 3000) {
      errors.push('Letra muito longa (máximo 3000 caracteres)');
    }

    // Check for proper section formatting
    if (!format.lyrics.includes('[')) {
      errors.push('Letra deve incluir seções formatadas (ex: [Verse], [Chorus])');
    }

    // Check tags format
    const invalidTags = format.tags.filter(tag =>
      tag.includes(' ') || tag.length > 20 || !/^[a-zA-ZáéíóúâêôãõçÁÉÍÓÚÂÊÔÃÕÇ0-9-]+$/.test(tag)
    );

    if (invalidTags.length > 0) {
      errors.push(`Tags inválidas: ${invalidTags.join(', ')} (use apenas letras, números e hífens, sem espaços)`);
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  generateSunoUrl(): string {
    // This would generate a URL to Suno AI with pre-filled content
    // For now, just return the Suno AI create page
    return 'https://app.suno.ai/create';
  }
}

export const sunoService = new SunoService();