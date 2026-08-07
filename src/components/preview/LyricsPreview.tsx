import { useLyricsStore } from '@/store/lyricsStore';
import { sunoService } from '@/services/sunoService';
import { GENRE_STYLE_LIBRARY } from '@/services/sunoStyleLibrary';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useState } from 'react';
import {
  Music,
  Copy,
  Check,
  ExternalLink,
  Download,
  AlertTriangle,
  Info,
  Sliders,
} from 'lucide-react';
import { MusicGenre, MusicMood, SUNO_LIMITS, VocalGender } from '@/types';

const MOODS: MusicMood[] = [
  'alegre', 'romântico', 'melancólico', 'energético', 'reflexivo',
  'nostálgico', 'esperançoso', 'rebelde', 'tranquilo', 'festivo',
];

function CharCounter({ length, limit }: { length: number; limit: number }) {
  const over = length > limit;
  const near = !over && length > limit * 0.9;
  return (
    <span
      className={`text-xs font-mono ${
        over ? 'text-red-600 font-bold' : near ? 'text-amber-600' : 'text-gray-500'
      }`}
    >
      {length}/{limit}
    </span>
  );
}

interface FieldCardProps {
  label: string;
  hint?: string;
  value: string;
  limit?: number;
  copied: string | null;
  onCopy: (value: string, key: string) => void;
  copyKey: string;
  mono?: boolean;
}

function FieldCard({ label, hint, value, limit, copied, onCopy, copyKey, mono }: FieldCardProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base">{label}</CardTitle>
            {hint && <p className="text-xs text-gray-500 mt-0.5">{hint}</p>}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {limit !== undefined && <CharCounter length={value.length} limit={limit} />}
            <Button
              variant="outline"
              size="sm"
              onClick={() => onCopy(value, copyKey)}
              disabled={!value}
            >
              {copied === copyKey ? (
                <Check size={16} className="text-green-600" />
              ) : (
                <Copy size={16} />
              )}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <pre
          className={`whitespace-pre-wrap text-sm bg-gray-50 p-3 rounded border max-h-64 overflow-y-auto ${
            mono ? 'font-mono' : 'font-sans'
          }`}
        >
          {value || <span className="text-gray-400">(vazio)</span>}
        </pre>
      </CardContent>
    </Card>
  );
}

export function LyricsPreview() {
  const {
    currentProject,
    updateSunoOptions,
    setProjectGenre,
    setProjectMood,
  } = useLyricsStore();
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

  const { lyrics, genre, mood, sunoOptions } = currentProject;
  const format = sunoService.buildAdvancedFormat(lyrics, genre, mood, sunoOptions);
  const validation = sunoService.validate(format);
  const structure = sunoService.buildStructureOverview(lyrics);

  const handleCopy = async (content: string, key: string) => {
    const success = await sunoService.copyToClipboard(content);
    if (success) {
      setCopied(key);
      setTimeout(() => setCopied(null), 2000);
    }
  };

  const exportAsText = () => {
    const content = sunoService.buildFullExport(format);
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${format.title || 'musica'}-suno.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-full overflow-y-auto space-y-4 pb-8">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <CardTitle className="flex items-center gap-2">
              <Music size={20} />
              Suno Custom Mode
            </CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={exportAsText}>
                <Download size={16} className="mr-2" />
                Exportar TXT
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleCopy(sunoService.buildFullExport(format), 'full')}
              >
                {copied === 'full' ? (
                  <Check size={16} className="mr-2 text-green-600" />
                ) : (
                  <Copy size={16} className="mr-2" />
                )}
                Copiar Tudo
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open(sunoService.generateSunoUrl(), '_blank')}
              >
                <ExternalLink size={16} className="mr-2" />
                Abrir Suno
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Validation */}
      {(validation.errors.length > 0 || validation.warnings.length > 0) && (
        <Card>
          <CardContent className="pt-4 space-y-2">
            {validation.errors.map((error, i) => (
              <div key={`e-${i}`} className="flex items-start gap-2 text-sm text-red-700">
                <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                {error}
              </div>
            ))}
            {validation.warnings.map((warning, i) => (
              <div key={`w-${i}`} className="flex items-start gap-2 text-sm text-amber-700">
                <Info size={16} className="mt-0.5 shrink-0" />
                {warning}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Genre / Mood / Advanced Options */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Sliders size={16} />
            Configuração
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="text-sm">
              <span className="block text-gray-600 mb-1">Gênero</span>
              <select
                className="w-full border rounded px-2 py-1.5 text-sm bg-white"
                value={genre ?? ''}
                onChange={e => setProjectGenre((e.target.value || undefined) as MusicGenre | undefined)}
              >
                <option value="">— selecione —</option>
                {(Object.keys(GENRE_STYLE_LIBRARY) as MusicGenre[]).map(g => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              <span className="block text-gray-600 mb-1">Mood</span>
              <select
                className="w-full border rounded px-2 py-1.5 text-sm bg-white"
                value={mood ?? ''}
                onChange={e => setProjectMood((e.target.value || undefined) as MusicMood | undefined)}
              >
                <option value="">— selecione —</option>
                {MOODS.map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              <span className="block text-gray-600 mb-1">Vocal Gender</span>
              <select
                className="w-full border rounded px-2 py-1.5 text-sm bg-white"
                value={format.vocalGender}
                onChange={e => updateSunoOptions({ vocalGender: e.target.value as VocalGender })}
              >
                <option value="any">Auto</option>
                <option value="female">Feminino</option>
                <option value="male">Masculino</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="text-sm">
              <span className="flex justify-between text-gray-600 mb-1">
                <span>Weirdness</span>
                <span className="font-mono">{format.weirdness}%</span>
              </span>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={format.weirdness}
                onChange={e => updateSunoOptions({ weirdness: Number(e.target.value) })}
                className="w-full"
              />
            </label>
            <label className="text-sm">
              <span className="flex justify-between text-gray-600 mb-1">
                <span>Style Influence</span>
                <span className="font-mono">{format.styleInfluence}%</span>
              </span>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={format.styleInfluence}
                onChange={e => updateSunoOptions({ styleInfluence: Number(e.target.value) })}
                className="w-full"
              />
            </label>
          </div>

          <label className="text-sm block">
            <span className="block text-gray-600 mb-1">
              Estilo adicional (descritores extras em inglês, opcional)
            </span>
            <input
              type="text"
              className="w-full border rounded px-2 py-1.5 text-sm"
              placeholder="ex: dreamy synth pads, gang vocals..."
              value={sunoOptions?.customStyle ?? ''}
              onChange={e => updateSunoOptions({ customStyle: e.target.value })}
            />
          </label>
        </CardContent>
      </Card>

      {/* Suno form fields */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-4">
          <FieldCard
            label="Title"
            hint="Campo Title do Suno"
            value={format.title}
            limit={SUNO_LIMITS.title}
            copied={copied}
            onCopy={handleCopy}
            copyKey="title"
          />
          <FieldCard
            label="Style of Music"
            hint="Em inglês — o Suno entende melhor descritores em inglês, mesmo com letra em português"
            value={format.style}
            limit={SUNO_LIMITS.style}
            copied={copied}
            onCopy={handleCopy}
            copyKey="style"
          />
          <FieldCard
            label="Exclude Styles"
            hint="Advanced Options → Exclude Styles"
            value={format.excludeStyles}
            limit={SUNO_LIMITS.excludeStyles}
            copied={copied}
            onCopy={handleCopy}
            copyKey="exclude"
          />
          {structure && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Estrutura</CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-sm bg-gray-50 p-3 rounded border font-mono">
                  {structure}
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        <FieldCard
          label="Lyrics"
          hint="Letra com meta-tags de seção"
          value={format.lyrics}
          limit={SUNO_LIMITS.lyrics}
          copied={copied}
          onCopy={handleCopy}
          copyKey="lyrics"
          mono
        />
      </div>
    </div>
  );
}
