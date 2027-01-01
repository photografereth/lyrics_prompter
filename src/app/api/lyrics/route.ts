import { NextRequest, NextResponse } from 'next/server';
import { getProvider, parseLyrics } from '@/lib/aiProvider';
import { LYRICS_SYSTEM_PROMPT } from '@/lib/prompts';
import { LyricsPrompt } from '@/types';

export async function POST(request: NextRequest) {
  const complete = getProvider();

  if (!complete) {
    return NextResponse.json(
      { error: 'IA não configurada. Confira AI_PROVIDER e as variáveis do serviço escolhido no servidor.' },
      { status: 503 }
    );
  }

  let prompt: LyricsPrompt;
  try {
    prompt = await request.json();
  } catch {
    return NextResponse.json({ error: 'Corpo da requisição inválido' }, { status: 400 });
  }

  if (!prompt.theme || !prompt.genre) {
    return NextResponse.json({ error: 'Tema e gênero são obrigatórios' }, { status: 400 });
  }

  try {
    const content = await complete(LYRICS_SYSTEM_PROMPT, [
      { role: 'user', content: buildUserPrompt(prompt) },
    ], true);
    if (!content) {
      return NextResponse.json({ error: 'Resposta vazia do modelo' }, { status: 502 });
    }

    const parsed = parseLyrics(content);
    if (!parsed) {
      return NextResponse.json({ error: 'O modelo retornou um formato inválido' }, { status: 502 });
    }

    return NextResponse.json(parsed);
  } catch {
    return NextResponse.json({ error: 'Falha ao consultar o modelo de IA' }, { status: 502 });
  }
}

function buildUserPrompt(prompt: LyricsPrompt): string {
  const structureParts: string[] = [`${prompt.structure?.verses ?? 2} versos`];
  if (prompt.structure?.hasChorus) structureParts.push('refrão');
  if (prompt.structure?.hasBridge) structureParts.push('ponte');
  if (prompt.structure?.hasIntro) structureParts.push('introdução');
  if (prompt.structure?.hasOutro) structureParts.push('finalização');

  const lines = [
    'Crie uma letra de música com as seguintes características:',
    '',
    `Tema: ${prompt.theme}`,
    `Gênero: ${prompt.genre}`,
    `Clima/Mood: ${prompt.mood}`,
    '',
    `Estrutura desejada: ${structureParts.join(', ')}`,
  ];

  if (prompt.keywords?.length) {
    lines.push(`Palavras-chave para incluir: ${prompt.keywords.join(', ')}`);
  }

  lines.push('', 'Crie uma letra autêntica e original em português brasileiro, estruturada para o Suno AI.');

  return lines.join('\n');
}
