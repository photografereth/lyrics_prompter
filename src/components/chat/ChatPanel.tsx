import { useEffect, useRef } from 'react';
import { useLyricsStore } from '@/store/lyricsStore';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { aiService } from '@/services/aiService';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Trash2, MessageSquare } from 'lucide-react';

export function ChatPanel() {
  const {
    chatMessages,
    isGenerating,
    addMessage,
    clearChat,
    setGenerating,
  } = useLyricsStore();

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages]);

  const handleSendMessage = async (content: string) => {
    // Add user message
    addMessage({
      role: 'user',
      content,
    });

    setGenerating(true);

    try {
      // Get AI response
      const response = await aiService.chatResponse(chatMessages, content);

      // Add AI message
      addMessage({
        role: 'assistant',
        content: response,
      });

      // Check if the response contains lyrics
      if (response.includes('letra') || response.includes('música') || response.includes('verso')) {
        // Try to extract and update lyrics if possible
        // This could be enhanced to actually parse structured lyrics from the response
      }
    } catch (error) {
      console.error('Erro no chat:', error);
      addMessage({
        role: 'assistant',
        content: 'Desculpe, ocorreu um erro ao processar sua mensagem. Tente novamente.',
      });
    } finally {
      setGenerating(false);
    }
  };

  const handleClearChat = () => {
    if (window.confirm('Tem certeza que deseja limpar o histórico do chat?')) {
      clearChat();
    }
  };

  return (
    <Card className="flex flex-col h-full">
      <div className="border-b border-gray-200 p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare size={20} className="text-gray-600" />
          <h3 className="font-semibold text-gray-900">Chat de Criação</h3>
        </div>
        {chatMessages.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearChat}
            className="text-gray-500 hover:text-red-600"
          >
            <Trash2 size={16} />
          </Button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        {chatMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <MessageSquare size={48} className="text-gray-400 mb-4" />
            <h4 className="text-lg font-medium text-gray-600 mb-2">
              Comece uma conversa
            </h4>
            <p className="text-gray-500 max-w-sm">
              Descreva o tema, gênero ou estilo da música que você quer criar.
              Eu vou te ajudar a desenvolver letras incríveis!
            </p>
            <div className="mt-6 grid grid-cols-1 gap-2 w-full max-w-sm">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleSendMessage('Crie uma música de samba sobre saudade')}
                className="text-left justify-start"
              >
                💃 Música de samba sobre saudade
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleSendMessage('Quero fazer um rock romântico')}
                className="text-left justify-start"
              >
                🎸 Rock romântico
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleSendMessage('Me ajude com uma letra de MPB')}
                className="text-left justify-start"
              >
                🎵 Letra de MPB
              </Button>
            </div>
          </div>
        ) : (
          <div>
            {chatMessages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
            {isGenerating && (
              <div className="flex gap-3 p-4">
                <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                  <MessageSquare size={16} className="text-gray-600" />
                </div>
                <div className="flex-1">
                  <div className="bg-gray-100 rounded-lg px-4 py-2 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                      <span className="text-gray-600 ml-2">Pensando...</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <ChatInput
        onSend={handleSendMessage}
        disabled={isGenerating}
        placeholder={
          chatMessages.length === 0
            ? 'Descreva o tipo de música que você quer criar...'
            : 'Continue a conversa...'
        }
      />
    </Card>
  );
}