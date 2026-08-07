import { NextRequest, NextResponse } from 'next/server';
import { getOpenAIClient, OPENAI_MODEL, LYRICS_SYSTEM_PROMPT } from '@/lib/openaiServer';
import { LyricsPrompt } from '@/types';

export async function POST(request: NextRequest) {
  const openai = getOpenAIClient();

  if (!openai) {
    return NextResponse.json(
      { error: 'IA não configurada. Defina OPENAI_API_KEY no arquivo .env.local.' },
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
    const completion = await openai.chat.completions.create({
      model: OPENAI_MODEL,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: LYRICS_SYSTEM_PROMPT },
        { role: 'user', content: buildUserPrompt(prompt) },
      ],
      temperature: 0.8,
      max_tokens: 2000,
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      return NextResponse.json({ error: 'Resposta vazia do modelo' }, { status: 502 });
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(content);
    } catch {
      return NextResponse.json({ error: 'O modelo retornou um formato inválido' }, { status: 502 });
    }

    return NextResponse.json(parsed);
  } catch (error) {
    console.error('Erro na API de geração de letras:', error);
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
