import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { POST as chat } from '@/app/api/chat/route';
import { POST as lyrics } from '@/app/api/lyrics/route';

const request = (body: object) => new NextRequest('http://localhost/', {
  method: 'POST', body: JSON.stringify(body),
});
const theme = '  São João 🎉 한글 '.repeat(100);
const prompt = { theme, genre: 'forró' };
const result = { lyrics: { verses: [{ lines: ['teste'] }] } };
const mock = vi.fn<typeof fetch>();
const body = () => JSON.parse(String(mock.mock.calls[0][1]?.body));
const headers = () => new Headers(mock.mock.calls[0][1]?.headers);

beforeEach(() => {
  vi.stubGlobal('fetch', mock);
  for (const key of ['AI_PROVIDER', 'OPENAI_BASE_URL', 'OPENAI_MODEL', 'ANTHROPIC_API_KEY',
    'ANTHROPIC_MODEL', 'OLLAMA_MODEL', 'OLLAMA_BASE_URL', 'COMPATIBLE_BASE_URL',
    'COMPATIBLE_MODEL', 'COMPATIBLE_API_KEY']) vi.stubEnv(key, undefined);
  vi.stubEnv('OPENAI_API_KEY', 'local-test');
});
afterEach(() => {
  mock.mockReset();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('Provedores nas rotas de IA', () => {
  it('mantém o modelo padrão e o modo JSON da OpenAI', async () => {
    mock.mockResolvedValue(Response.json({ choices: [{ message: { content: JSON.stringify(result) } }] }));
    expect(await (await lyrics(request(prompt))).json()).toEqual(result);
    expect(body()).toMatchObject({ model: 'gpt-4o-mini', response_format: { type: 'json_object' } });
  });

  it('usa o Ollama sem chave, aceita JSON cercado e mantém o tema intacto', async () => {
    vi.stubEnv('AI_PROVIDER', 'ollama');
    vi.stubEnv('OLLAMA_MODEL', 'local:8b');
    vi.stubEnv('OLLAMA_BASE_URL', 'http://localhost:11434/');
    mock.mockResolvedValue(Response.json({ message: { content: 'Segue:\n```json\n' + JSON.stringify(result) + '\n```' } }));
    expect(await (await lyrics(request(prompt))).json()).toEqual(result);
    expect(mock.mock.calls[0][0]).toBe('http://localhost:11434/api/chat');
    expect(headers().has('authorization')).toBe(false);
    expect(body()).toMatchObject({ model: 'local:8b', format: 'json', stream: false });
    expect(body().messages[1].content).toContain(theme);
  });

  it('separa o sistema, limita o histórico e reúne os blocos de texto do Claude', async () => {
    vi.stubEnv('AI_PROVIDER', 'anthropic');
    vi.stubEnv('ANTHROPIC_API_KEY', 'other-test');
    vi.stubEnv('ANTHROPIC_MODEL', 'teste');
    mock.mockResolvedValue(Response.json({ content: [
      { type: 'text', text: 'a' }, { type: 'thinking', thinking: 'x' }, { type: 'text', text: 'b' },
    ] }));
    const messages = Array.from({ length: 12 }, (_, i) => ({ role: 'user', content: String(i) }));
    expect(await (await chat(request({ messages, userMessage: theme }))).json()).toEqual({ content: 'ab' });
    expect(mock.mock.calls[0][0]).toBe('https://api.anthropic.com/v1/messages');
    expect(headers().get('x-api-key')).toBe('other-test');
    expect(headers().has('authorization')).toBe(false);
    expect(body()).toMatchObject({ system: expect.any(String), model: 'teste', max_tokens: 1000 });
    expect(body().messages).toEqual([...messages.slice(-10), { role: 'user', content: theme }]);
  });

  it('isola as credenciais do servidor compatível', async () => {
    vi.stubEnv('AI_PROVIDER', 'compatible');
    vi.stubEnv('COMPATIBLE_BASE_URL', 'https://example.org/v1/');
    vi.stubEnv('COMPATIBLE_MODEL', 'modelo');
    vi.stubEnv('COMPATIBLE_API_KEY', 'separate');
    vi.stubEnv('OPENAI_ORG_ID', 'outra');
    vi.stubEnv('OPENAI_PROJECT_ID', 'outro');
    mock.mockResolvedValue(Response.json({ choices: [{ message: { content: 'ok' } }] }));
    expect(await (await chat(request({ userMessage: theme }))).json()).toEqual({ content: 'ok' });
    expect(String(mock.mock.calls[0][0])).toBe('https://example.org/v1/chat/completions');
    expect(headers().get('authorization')).toBe('Bearer separate');
    expect(headers().has('openai-organization')).toBe(false);
    expect(headers().has('openai-project')).toBe(false);
    expect(body().model).toBe('modelo');
  });

  it.each(['errado', 'anthropic', 'compatible', 'ollama'])('não envia com configuração incompleta de %s', async id => {
    vi.stubEnv('AI_PROVIDER', id);
    expect((await chat(request({ userMessage: 'teste' }))).status).toBe(503);
    expect(mock).not.toHaveBeenCalled();
  });

  it.each([Response.json({}, { status: 503 }), Response.json({ message: { content: '{}' } }),
    Response.json({ message: { content: 'inválido' } })])('não repete nem troca de serviço em caso de falha', async response => {
    vi.stubEnv('AI_PROVIDER', 'ollama');
    vi.stubEnv('OLLAMA_MODEL', 'local');
    mock.mockResolvedValue(response);
    expect((await lyrics(request(prompt))).status).toBe(502);
    expect(mock).toHaveBeenCalledTimes(1);
    expect(String(mock.mock.calls[0][0])).toContain('localhost:11434/api/chat');
  });
});

it('não repete um pedido após erro do servidor compatível', async () => {
  vi.stubEnv('AI_PROVIDER', 'compatible');
  vi.stubEnv('COMPATIBLE_BASE_URL', 'https://example.org/v1');
  vi.stubEnv('COMPATIBLE_MODEL', 'modelo');
  vi.stubEnv('COMPATIBLE_API_KEY', 'separate');
  mock.mockResolvedValue(Response.json({ error: 'indisponível' }, { status: 503 }));
  expect((await lyrics(request(prompt))).status).toBe(502);
  expect(mock).toHaveBeenCalledTimes(1);
  expect(body().max_tokens).toBe(2000);
});

it('preserva o modo de demonstração sem chave', async () => {
  vi.stubEnv('OPENAI_API_KEY', undefined);
  expect((await lyrics(request(prompt))).status).toBe(503);
  expect(mock).not.toHaveBeenCalled();
});
