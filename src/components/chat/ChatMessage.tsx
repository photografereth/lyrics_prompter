import { ChatMessage as ChatMessageType } from '@/types';
import { cn } from '@/utils/cn';
import { User, Bot, Copy, Check } from 'lucide-react';
import { useState } from 'react';

interface ChatMessageProps {
  message: ChatMessageType;
  onCopy?: (content: string) => void;
}

export function ChatMessage({ message, onCopy }: ChatMessageProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (onCopy) {
      onCopy(message.content);
    } else {
      try {
        await navigator.clipboard.writeText(message.content);
      } catch (error) {
        console.error('Erro ao copiar:', error);
      }
    }

    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isUser = message.role === 'user';
  const isSystem = message.role === 'system';

  if (isSystem) {
    return (
      <div className="flex justify-center my-4">
        <div className="bg-gray-100 text-gray-600 text-xs px-3 py-1 rounded-full">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className={cn('flex gap-3 p-4', isUser && 'flex-row-reverse')}>
      <div className={cn(
        'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center',
        isUser ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
      )}>
        {isUser ? <User size={16} /> : <Bot size={16} />}
      </div>

      <div className={cn('flex-1 max-w-[80%]', isUser && 'flex flex-col items-end')}>
        <div className={cn(
          'rounded-lg px-4 py-2 text-sm whitespace-pre-wrap',
          isUser
            ? 'bg-blue-600 text-white'
            : 'bg-gray-100 text-gray-900'
        )}>
          {message.content}
        </div>

        <div className={cn(
          'flex items-center gap-2 mt-1 text-xs text-gray-500',
          isUser && 'flex-row-reverse'
        )}>
          <span>
            {new Date(message.timestamp).toLocaleTimeString('pt-BR', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>

          {!isUser && (
            <button
              onClick={handleCopy}
              className="p-1 rounded hover:bg-gray-200 transition-colors"
              title="Copiar mensagem"
            >
              {copied ? (
                <Check size={12} className="text-green-600" />
              ) : (
                <Copy size={12} />
              )}
            </button>
          )}
        </div>

        {message.metadata?.lyricsGenerated && (
          <div className="mt-2 text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">
            ✨ Letra gerada
          </div>
        )}
      </div>
    </div>
  );
}