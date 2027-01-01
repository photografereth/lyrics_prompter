import { NextRequest, NextResponse } from 'next/server';
import { getProvider } from '@/lib/aiProvider';
import { CHAT_SYSTEM_PROMPT } from '@/lib/prompts';

interface ChatRequestBody {
  messages: { role: 'user' | 'assistant'; content: string }[];
  userMessage: string;
}

export async function POST(request: NextRequest) {
  const complete = getProvider();

  if (!complete) {
    return NextResponse.json(
      { error: 'IA não configurada. Confira AI_PROVIDER e as variáveis do serviço escolhido no servidor.' },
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
    const content = await complete(CHAT_SYSTEM_PROMPT, [
      ...history,
      { role: 'user', content: body.userMessage },
    ]);
    if (!content) {
      return NextResponse.json({ error: 'Resposta vazia do modelo' }, { status: 502 });
    }

    return NextResponse.json({ content });
  } catch {
    return NextResponse.json({ error: 'Falha ao consultar o modelo de IA' }, { status: 502 });
  }
}
