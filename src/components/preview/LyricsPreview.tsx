import { useLyricsStore } from '@/store/lyricsStore';
import { sunoService } from '@/services/sunoService';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useState } from 'react';
import {
  Music,
  Copy,
  Check,
  ExternalLink,
  Download,
  Eye,
} from 'lucide-react';

export function LyricsPreview() {
  const { currentProject } = useLyricsStore();
  const [copied, setCopied] = useState<string | null>(null);

  if (!currentProject) {
    return (
      <Card className="h-full flex items-center justify-center">
        <CardContent>
          <div className="text-center">
            <Music size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600">Selecione um projeto para visualizar</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const { lyrics } = currentProject;
  const sunoFormat = sunoService.formatForSuno(lyrics);

  const handleCopy = async (content: string, type: string) => {
    const success = await sunoService.copyToClipboard(content);
    if (success) {
      setCopied(type);
      setTimeout(() => setCopied(null), 2000);
    }
  };

  const exportAsText = () => {
    const content = `${lyrics.title || 'Música Sem Título'}\n\n${sunoFormat.lyrics}`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${lyrics.title || 'musica'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-full space-y-4">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Eye size={20} />
              Preview da Música
            </CardTitle>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={exportAsText}
              >
                <Download size={16} className="mr-2" />
                Exportar TXT
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open(sunoService.generateSunoUrl(), '_blank')}
              >
                <ExternalLink size={16} className="mr-2" />
                Abrir Suno AI
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-[calc(100%-5rem)]">
        {/* Formatted Lyrics */}
        <Card className="flex flex-col">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">
                {lyrics.title || 'Música Sem Título'}
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleCopy(sunoFormat.lyrics, 'lyrics')}
              >
                {copied === 'lyrics' ? (
                  <Check size={16} className="text-green-600" />
                ) : (
                  <Copy size={16} />
                )}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto">
            <pre className="whitespace-pre-wrap text-sm leading-relaxed font-mono">
              {sunoFormat.lyrics}
            </pre>
          </CardContent>
        </Card>

        {/* Suno AI Format */}
        <div className="space-y-4">
          {/* Prompt */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Prompt para IA</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleCopy(sunoFormat.prompt, 'prompt')}
                >
                  {copied === 'prompt' ? (
                    <Check size={16} className="text-green-600" />
                  ) : (
                    <Copy size={16} />
                  )}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-sm bg-gray-50 p-3 rounded border">
                {sunoFormat.prompt}
              </p>
            </CardContent>
          </Card>

          {/* Tags */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Tags</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleCopy(sunoFormat.tags.join(', '), 'tags')}
                >
                  {copied === 'tags' ? (
                    <Check size={16} className="text-green-600" />
                  ) : (
                    <Copy size={16} />
                  )}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex flex-wrap gap-2">
                {sunoFormat.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Structure */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Estrutura</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleCopy(sunoFormat.structure, 'structure')}
                >
                  {copied === 'structure' ? (
                    <Check size={16} className="text-green-600" />
                  ) : (
                    <Copy size={16} />
                  )}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-sm bg-gray-50 p-3 rounded border font-mono">
                {sunoFormat.structure}
              </p>
            </CardContent>
          </Card>

          {/* Complete Suno Format */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Formato Completo</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const completeFormat = sunoService.generateSunoPrompt(lyrics);
                    handleCopy(completeFormat, 'complete');
                  }}
                >
                  {copied === 'complete' ? (
                    <Check size={16} className="text-green-600" />
                  ) : (
                    <Copy size={16} />
                  )}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="text-xs bg-gray-50 p-3 rounded border max-h-40 overflow-y-auto">
                <pre className="whitespace-pre-wrap">
                  {sunoService.generateSunoPrompt(lyrics)}
                </pre>
              </div>
            </CardContent>
          </Card>

          {/* Stats */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Estatísticas</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-gray-600">Versos</div>
                  <div className="font-medium">
                    {lyrics.verses.filter(v => v.type === 'verse').length}
                  </div>
                </div>
                <div>
                  <div className="text-gray-600">Refrões</div>
                  <div className="font-medium">
                    {lyrics.verses.filter(v => v.type === 'chorus').length}
                  </div>
                </div>
                <div>
                  <div className="text-gray-600">Total de Linhas</div>
                  <div className="font-medium">
                    {lyrics.verses.reduce((acc, verse) => acc + verse.lines.filter(line => line.trim()).length, 0)}
                  </div>
                </div>
                <div>
                  <div className="text-gray-600">Caracteres</div>
                  <div className="font-medium">
                    {sunoFormat.lyrics.length}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}