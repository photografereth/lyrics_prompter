import OpenAI from 'openai';

type Message = { role: 'user' | 'assistant'; content: string };
type Complete = (system: string, messages: Message[], json?: boolean) => Promise<string | null>;

async function post(url: string, body: object, headers: Record<string, string> = {}) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
    redirect: 'error',
    signal: AbortSignal.timeout(120_000),
  });
  if (!response.ok) throw new Error('Falha no provedor de IA');
  return response.json();
}

// Seleção exclusiva do servidor. Configuração incompleta nunca troca de provedor.
export function getProvider(): Complete | null {
  switch (process.env.AI_PROVIDER ?? 'openai') {
    case 'openai':
    case 'compatible': {
      const custom = process.env.AI_PROVIDER === 'compatible';
      const apiKey = custom ? process.env.COMPATIBLE_API_KEY : process.env.OPENAI_API_KEY;
      const model = custom ? process.env.COMPATIBLE_MODEL : process.env.OPENAI_MODEL || 'gpt-4o-mini';
      const baseURL = process.env.COMPATIBLE_BASE_URL?.trim();
      if (!apiKey || !model || (custom && !baseURL)) return null;
      const client = new OpenAI({
        apiKey,
        ...(custom && {
          baseURL, organization: null, project: null, maxRetries: 0,
          fetchOptions: { redirect: 'error' },
        }),
      });
      return async (system, messages, json) => {
        const result = await client.chat.completions.create({
          model,
          messages: [{ role: 'system', content: system }, ...messages],
          max_tokens: json ? 2000 : 1000,
          ...(!custom && {
            temperature: 0.8,
            response_format: json ? { type: 'json_object' as const } : undefined,
          }),
        });
        return result.choices[0]?.message?.content ?? null;
      };
    }
    case 'anthropic': {
      const key = process.env.ANTHROPIC_API_KEY;
      const model = process.env.ANTHROPIC_MODEL;
      if (!key || !model) return null;
      return async (system, messages, json) => {
        const result = await post('https://api.anthropic.com/v1/messages', {
          model, system, messages, max_tokens: json ? 2000 : 1000,
        }, { 'x-api-key': key, 'anthropic-version': '2023-06-01' });
        return result.content
          .filter((block: { type: string }) => block.type === 'text')
          .map((block: { text: string }) => block.text).join('');
      };
    }
    case 'ollama': {
      const model = process.env.OLLAMA_MODEL;
      if (!model) return null;
      const base = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
      return async (system, messages, json) => {
        const result = await post(base.replace(/\/+$/, '') + '/api/chat', {
          model, stream: false, options: { num_predict: json ? 2000 : 1000 },
          format: json ? 'json' : undefined,
          messages: [{ role: 'system', content: system }, ...messages],
        });
        return typeof result.message?.content === 'string' ? result.message.content : null;
      };
    }
    default:
      return null;
  }
}

// Alguns modelos locais acrescentam texto ou cercas Markdown mesmo no modo JSON.
export function parseLyrics(content: string) {
  const start = content.indexOf('{');
  const end = content.lastIndexOf('}');
  if (start < 0 || end <= start) return null;
  try {
    const data = JSON.parse(content.slice(start, end + 1));
    const verses = data.lyrics?.verses;
    const strings = (value: unknown) => Array.isArray(value) && value.every(s => typeof s === 'string');
    if (!Array.isArray(verses) || !verses.length) return null;
    if (data.lyrics.title != null && typeof data.lyrics.title !== 'string') return null;
    if (data.message != null && typeof data.message !== 'string') return null;
    if (data.suggestions != null && !strings(data.suggestions)) return null;
    for (const verse of verses) {
      if (!verse || !strings(verse.lines)) return null;
      if (verse.annotations != null && !strings(verse.annotations)) return null;
    }
    return data;
  } catch {
    return null;
  }
}
