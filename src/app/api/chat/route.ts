import { NextRequest, NextResponse } from 'next/server';
import { getOpenAIClient, OPENAI_MODEL, CHAT_SYSTEM_PROMPT } from '@/lib/openaiServer';

interface ChatRequestBody {
  messages: { role: 'user' | 'assistant'; content: string }[];
  userMessage: string;
}

export async function POST(request: NextRequest) {
  const openai = getOpenAIClient();

  if (!openai) {
    return NextResponse.json(
      { error: 'IA não configurada. Defina OPENAI_API_KEY no arquivo .env.local.' },
      { status: 503 }
    );
  }

  let body: ChatRequestBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Corpo da requisição inválido' }, { status: 400 });
  }

  if (typeof body.userMessage !== 'string' || !body.userMessage.trim()) {
    return NextResponse.json({ error: 'Mensagem vazia' }, { status: 400 });
  }

  const history = Array.isArray(body.messages)
    ? body.messages
        .filter(m => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
        .slice(-10)
    : [];

  try {
    const completion = await openai.chat.completions.create({
      model: OPENAI_MODEL,
      messages: [
        { role: 'system', content: CHAT_SYSTEM_PROMPT },
        ...history,
        { role: 'user', content: body.userMessage },
      ],
      temperature: 0.8,
      max_tokens: 1000,
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      return NextResponse.json({ error: 'Resposta vazia do modelo' }, { status: 502 });
    }

    return NextResponse.json({ content });
  } catch (error) {
    console.error('Erro na API de chat:', error);
    return NextResponse.json({ error: 'Falha ao consultar o modelo de IA' }, { status: 502 });
  }
}
