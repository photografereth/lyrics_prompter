import { LyricsPrompt, LyricsStructure, AIResponse, ChatMessage, MusicGenre, MusicMood, SunoSectionType, VocalAnnotation } from '@/types';

interface RawVerse {
  type?: string;
  lines?: string[];
  order?: number;
  annotations?: string[];
}

const VALID_SECTION_TYPES: SunoSectionType[] = [
  'intro', 'verse', 'pre-chorus', 'chorus', 'post-chorus', 'bridge', 'hook',
  'break', 'instrumental-break', 'solo', 'interlude', 'spoken', 'outro', 'end',
];

const VALID_ANNOTATIONS: VocalAnnotation[] = [
  'female-vocal', 'male-vocal', 'duet', 'harmonies', 'whisper',
  'spoken-word', 'ad-libs', 'powerful-vocals', 'soft-vocals',
];

/**
 * Client-side AI facade. All model calls go through the Next.js API
 * routes (/api/lyrics, /api/chat) so the OpenAI key never reaches the
 * browser.
 */
class AIService {
  async generateLyrics(prompt: LyricsPrompt): Promise<AIResponse> {
    try {
      const response = await fetch('/api/lyrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(prompt),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        return this.getFallbackResponse(prompt, data?.error);
      }

      const parsed = await response.json();
      return this.parseAIResponse(parsed, prompt);
    } catch (error) {
      console.error('Erro ao gerar letras:', error);
      return this.getFallbackResponse(prompt);
    }
  }

  async chatResponse(messages: ChatMessage[], userMessage: string): Promise<string> {
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: messages.slice(-10).map(msg => ({
            role: msg.role === 'system' ? 'assistant' : msg.role,
            content: msg.content,
          })),
          userMessage,
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        return data?.error ?? 'Ocorreu um erro ao processar sua mensagem. Tente novamente.';
      }

      const data = await response.json();
      return data.content ?? 'Desculpe, não consegui processar sua mensagem.';
    } catch (error) {
      console.error('Erro no chat:', error);
      return 'Ocorreu um erro ao processar sua mensagem. Verifique sua conexão e tente novamente.';
    }
  }

  private parseAIResponse(parsed: { lyrics?: { title?: string; verses?: RawVerse[] }; message?: string; suggestions?: string[] }, prompt: LyricsPrompt): AIResponse {
    if (parsed.lyrics?.verses?.length) {
      const lyrics: LyricsStructure = {
        id: crypto.randomUUID(),
        title: parsed.lyrics.title,
        verses: parsed.lyrics.verses.map((verse, index) => ({
          id: crypto.randomUUID(),
          type: this.sanitizeSectionType(verse.type),
          lines: Array.isArray(verse.lines) ? verse.lines : [],
          order: verse.order ?? index + 1,
          annotations: this.sanitizeAnnotations(verse.annotations),
        })),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      return {
        lyrics,
        message: parsed.message || 'Letra criada com sucesso!',
        suggestions: parsed.suggestions || [],
        metadata: {
          genre: prompt.genre as MusicGenre,
          mood: prompt.mood as MusicMood,
          confidence: 0.8,
        },
      };
    }

    return this.getFallbackResponse(prompt);
  }

  private sanitizeSectionType(type?: string): SunoSectionType {
    return VALID_SECTION_TYPES.includes(type as SunoSectionType)
      ? (type as SunoSectionType)
      : 'verse';
  }

  private sanitizeAnnotations(annotations?: string[]): VocalAnnotation[] | undefined {
    if (!Array.isArray(annotations)) return undefined;
    const valid = annotations.filter((a): a is VocalAnnotation =>
      VALID_ANNOTATIONS.includes(a as VocalAnnotation)
    );
    return valid.length ? valid : undefined;
  }

  private getFallbackResponse(prompt: LyricsPrompt, errorMessage?: string): AIResponse {
    const fallbackLyrics: LyricsStructure = {
      id: crypto.randomUUID(),
      title: `Música sobre ${prompt.theme}`,
      verses: [
        {
          id: crypto.randomUUID(),
          type: 'verse',
          lines: [
            'Esta é uma letra de demonstração',
            'Criada quando a IA não está disponível',
            'Configure OPENAI_API_KEY no .env.local',
            'Para ter acesso completo às funcionalidades',
          ],
          order: 1,
        },
      ],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    return {
      lyrics: fallbackLyrics,
      message: errorMessage ?? 'Letra de demonstração criada. Configure OPENAI_API_KEY no servidor para funcionalidade completa.',
      suggestions: [
        'Configure OPENAI_API_KEY no arquivo .env.local',
        'Edite manualmente a letra no editor',
        'Use o painel Suno para exportar mesmo sem IA',
      ],
      metadata: {
        genre: prompt.genre as MusicGenre,
        mood: prompt.mood as MusicMood,
        confidence: 0.1,
      },
    };
  }
}

export const aiService = new AIService();
