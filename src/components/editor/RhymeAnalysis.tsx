import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { RhymeAnalysis as RhymeAnalysisType, Verse } from '@/types';
import { rhymeService } from '@/services/rhymeService';
import { Target, Lightbulb, BarChart3, Hash } from 'lucide-react';

interface RhymeAnalysisProps {
  analysis: RhymeAnalysisType;
  verse: Verse;
  onSuggestionApply: (suggestion: string) => void;
}

export function RhymeAnalysis({ analysis, verse, onSuggestionApply }: RhymeAnalysisProps) {
  const metrics = rhymeService.analyzeMetrics(verse.lines.filter(line => line.trim()));

  const lastWord = verse.lines[verse.lines.length - 1]?.trim().split(/\s+/).pop();
  const rhymeSuggestions = lastWord ? rhymeService.findRhymes(lastWord) : [];

  const getQualityColor = (quality: number) => {
    if (quality >= 80) return 'text-green-600';
    if (quality >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getQualityLabel = (quality: number) => {
    if (quality >= 80) return 'Excelente';
    if (quality >= 60) return 'Boa';
    if (quality >= 40) return 'Regular';
    return 'Precisa melhorar';
  };

  return (
    <div className="space-y-4">
      {/* Rhyme Quality */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Target size={16} />
            Qualidade das Rimas
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-3">
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm text-gray-600">Qualidade Geral</span>
                <span className={`text-sm font-medium ${getQualityColor(analysis.quality)}`}>
                  {analysis.quality.toFixed(0)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all ${
                    analysis.quality >= 80
                      ? 'bg-green-500'
                      : analysis.quality >= 60
                      ? 'bg-yellow-500'
                      : 'bg-red-500'
                  }`}
                  style={{ width: `${Math.min(analysis.quality, 100)}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {getQualityLabel(analysis.quality)}
              </p>
            </div>

            {analysis.scheme && (
              <div>
                <span className="text-sm text-gray-600">Esquema de Rimas:</span>
                <span className="text-sm font-mono font-medium ml-2">
                  {analysis.scheme}
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Metrics */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <BarChart3 size={16} />
            Métricas
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-3">
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm text-gray-600">Consistência</span>
                <span className="text-sm font-medium">
                  {metrics.consistency.toFixed(0)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="h-2 bg-blue-500 rounded-full transition-all"
                  style={{ width: `${Math.min(metrics.consistency, 100)}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              {metrics.syllableCount.map((count, index) => (
                <div key={index} className="flex justify-between">
                  <span className="text-gray-600">Linha {index + 1}:</span>
                  <span className="font-medium">{count} sílabas</span>
                </div>
              ))}
            </div>

            {metrics.rhythm && (
              <div className="text-xs">
                <span className="text-gray-600">Ritmo:</span>
                <span className="font-medium ml-1">{metrics.rhythm}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Rhyme Suggestions */}
      {rhymeSuggestions.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Hash size={16} />
              Rimas para &quot;{lastWord}&quot;
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-2 gap-1">
              {rhymeSuggestions.slice(0, 8).map((word, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  onClick={() => onSuggestionApply(word)}
                  className="text-xs h-7 justify-start"
                >
                  {word}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Suggestions */}
      {analysis.suggestions.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Lightbulb size={16} />
              Sugestões
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-2">
              {analysis.suggestions.map((suggestion, index) => (
                <div
                  key={index}
                  className="text-xs p-2 bg-blue-50 rounded border-l-2 border-blue-200"
                >
                  {suggestion}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}