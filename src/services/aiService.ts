import OpenAI from 'openai';
import { LyricsPrompt, LyricsStructure, AIResponse, ChatMessage, MusicGenre, MusicMood } from '@/types';

class AIService {
  private openai: OpenAI | null = null;

  constructor() {
    // Initialize OpenAI only if API key is available
    if (process.env.NEXT_PUBLIC_OPENAI_API_KEY) {
      this.openai = new OpenAI({
        apiKey: process.env.NEXT_PUBLIC_OPENAI_API_KEY,
        dangerouslyAllowBrowser: true, // Only for demo purposes
      });
    }
  }

  async generateLyrics(prompt: LyricsPrompt): Promise<AIResponse> {
    if (!this.openai) {
      return this.getFallbackResponse(prompt);
    }

    try {
      const systemPrompt = this.buildSystemPrompt();
      const userPrompt = this.buildUserPrompt(prompt);

      const completion = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.8,
        max_tokens: 1000,
      });

      const response = completion.choices[0]?.message?.content;
      if (!response) {
        throw new Error('Resposta vazia da API');
      }

      return this.parseAIResponse(response, prompt);
    } catch (error) {
      console.error('Erro ao gerar letras:', error);
      return this.getFallbackResponse(prompt);
    }
  }

  async improveVerse(verse: string, suggestion: string): Promise<string> {
    if (!this.openai) {
      return verse; // Return original if no AI
    }

    try {
      const completion = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'Você é um especialista em letras musicais em português. Melhore o verso fornecido seguindo a sugestão do usuário.',
          },
          {
            role: 'user',
            content: `Verso original:\n${verse}\n\nSugestão de melhoria:\n${suggestion}\n\nPor favor, reescreva o verso aplicando a sugestão.`,
          },
        ],
        temperature: 0.7,
        max_tokens: 200,
      });

      return completion.choices[0]?.message?.content || verse;
    } catch (error) {
      console.error('Erro ao melhorar verso:', error);
      return verse;
    }
  }

  async chatResponse(messages: ChatMessage[], userMessage: string): Promise<string> {
    if (!this.openai) {
      return 'Desculpe, o serviço de IA não está disponível no momento. Configure sua chave API do OpenAI para usar esta funcionalidade.';
    }

    try {
      const systemMessage = {
        role: 'system' as const,
        content: `Você é um assistente especializado em criação de letras musicais em português brasileiro.
        Ajude o usuário a criar, melhorar e refinar letras de música.
        Seja criativo, use linguagem natural e ofereça sugestões construtivas.
        Mantenha o foco na música brasileira e suas características culturais.`,
      };

      const conversationMessages = [
        systemMessage,
        ...messages.slice(-10).map(msg => ({
          role: msg.role as 'user' | 'assistant',
          content: msg.content,
        })),
        { role: 'user' as const, content: userMessage },
      ];

      const completion = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: conversationMessages,
        temperature: 0.8,
        max_tokens: 500,
      });

      return completion.choices[0]?.message?.content || 'Desculpe, não consegui processar sua mensagem.';
    } catch (error) {
      console.error('Erro no chat:', error);
      return 'Ocorreu um erro ao processar sua mensagem. Tente novamente.';
    }
  }

  private buildSystemPrompt(): string {
    return `Você é um especialista em criação de letras musicais em português brasileiro.
    Crie letras originais, criativas e bem estruturadas seguindo as características do gênero musical especificado.

    Diretrizes:
    - Use linguagem natural e fluida em português brasileiro
    - Respeite a métrica e rima adequadas ao gênero
    - Crie conteúdo original e autêntico
    - Adapte o vocabulário e estilo ao gênero musical
    - Estruture a letra conforme solicitado (versos, refrão, ponte, etc.)

    Formatar resposta como JSON:
    {
      "lyrics": {
        "title": "Título da música",
        "verses": [
          {
            "type": "verse",
            "lines": ["linha 1", "linha 2", "linha 3", "linha 4"],
            "order": 1
          }
        ]
      },
      "message": "Explicação sobre a letra criada",
      "suggestions": ["sugestão 1", "sugestão 2"]
    }`;
  }

  private buildUserPrompt(prompt: LyricsPrompt): string {
    return `Crie uma letra de música com as seguintes características:

    Tema: ${prompt.theme}
    Gênero: ${prompt.genre}
    Clima/Mood: ${prompt.mood}

    Estrutura desejada:
    - ${prompt.structure.verses} versos
    ${prompt.structure.hasChorus ? '- Refrão' : ''}
    ${prompt.structure.hasBridge ? '- Ponte' : ''}
    ${prompt.structure.hasIntro ? '- Introdução' : ''}
    ${prompt.structure.hasOutro ? '- Finalização' : ''}

    ${prompt.keywords && prompt.keywords.length > 0 ? `Palavras-chave para incluir: ${prompt.keywords.join(', ')}` : ''}

    Por favor, crie uma letra autêntica e original em português brasileiro.`;
  }

  private parseAIResponse(response: string, prompt: LyricsPrompt): AIResponse {
    try {
      const parsed = JSON.parse(response);

      if (parsed.lyrics && parsed.lyrics.verses) {
        // Add IDs to the structure
        const lyrics: LyricsStructure = {
          id: crypto.randomUUID(),
          title: parsed.lyrics.title,
          verses: parsed.lyrics.verses.map((verse: { type?: string; lines?: string[]; order?: number }, index: number) => ({
            id: crypto.randomUUID(),
            type: verse.type || 'verse',
            lines: verse.lines || [],
            order: verse.order || index + 1,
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
    } catch (error) {
      console.error('Erro ao analisar resposta da IA:', error);
    }

    return this.getFallbackResponse(prompt);
  }

  private getFallbackResponse(prompt: LyricsPrompt): AIResponse {
    // Fallback response when AI is not available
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
            'Configure sua chave API do OpenAI',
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
      message: 'Letra de demonstração criada. Configure a API do OpenAI para funcionalidade completa.',
      suggestions: [
        'Configure sua chave API do OpenAI',
        'Edite manualmente a letra',
        'Use o editor para personalizar',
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