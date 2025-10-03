import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Verse } from '@/types';
import { cn } from '@/utils/cn';
import {
  ChevronUp,
  ChevronDown,
  Trash2,
  Plus,
  Minus,
  Music2,
} from 'lucide-react';
import TextareaAutosize from 'react-textarea-autosize';

interface VerseEditorProps {
  verse: Verse;
  isSelected: boolean;
  onSelect: () => void;
  onUpdate: (updates: Partial<Verse>) => void;
  onDelete: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}

const verseTypeLabels: Record<Verse['type'], string> = {
  verse: 'Verso',
  chorus: 'Refrão',
  bridge: 'Ponte',
  intro: 'Intro',
  outro: 'Outro',
};

const verseTypeColors: Record<Verse['type'], string> = {
  verse: 'bg-blue-100 text-blue-800',
  chorus: 'bg-green-100 text-green-800',
  bridge: 'bg-purple-100 text-purple-800',
  intro: 'bg-orange-100 text-orange-800',
  outro: 'bg-red-100 text-red-800',
};

export function VerseEditor({
  verse,
  isSelected,
  onSelect,
  onUpdate,
  onDelete,
  onMoveUp,
  onMoveDown,
}: VerseEditorProps) {

  const updateLine = (lineIndex: number, content: string) => {
    const updatedLines = [...verse.lines];
    updatedLines[lineIndex] = content;
    onUpdate({ lines: updatedLines });
  };

  const addLine = (afterIndex: number) => {
    const updatedLines = [...verse.lines];
    updatedLines.splice(afterIndex + 1, 0, '');
    onUpdate({ lines: updatedLines });
  };

  const removeLine = (lineIndex: number) => {
    if (verse.lines.length <= 1) return;
    const updatedLines = verse.lines.filter((_, index) => index !== lineIndex);
    onUpdate({ lines: updatedLines });
  };

  const changeType = (type: Verse['type']) => {
    onUpdate({ type });
  };

  const handleCardClick = () => {
    if (!isSelected) {
      onSelect();
    }
  };

  const handleDelete = () => {
    if (window.confirm(`Tem certeza que deseja excluir este ${verseTypeLabels[verse.type].toLowerCase()}?`)) {
      onDelete();
    }
  };

  return (
    <Card
      className={cn(
        'transition-all duration-200 cursor-pointer',
        isSelected
          ? 'ring-2 ring-blue-500 shadow-md'
          : 'hover:shadow-sm hover:border-gray-300'
      )}
      onClick={handleCardClick}
    >
      <CardContent className="p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Music2 size={16} className="text-gray-500" />
            <select
              value={verse.type}
              onChange={(e) => changeType(e.target.value as Verse['type'])}
              className="text-sm font-medium bg-transparent border-none focus:outline-none cursor-pointer"
              onClick={(e) => e.stopPropagation()}
            >
              {Object.entries(verseTypeLabels).map(([type, label]) => (
                <option key={type} value={type}>
                  {label}
                </option>
              ))}
            </select>
            <span
              className={cn(
                'px-2 py-1 text-xs font-medium rounded-full',
                verseTypeColors[verse.type]
              )}
            >
              {verseTypeLabels[verse.type]}
            </span>
          </div>

          <div className="flex items-center gap-1">
            {onMoveUp && (
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onMoveUp();
                }}
                className="p-1 h-auto"
              >
                <ChevronUp size={16} />
              </Button>
            )}
            {onMoveDown && (
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onMoveDown();
                }}
                className="p-1 h-auto"
              >
                <ChevronDown size={16} />
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                handleDelete();
              }}
              className="p-1 h-auto text-red-500 hover:text-red-700 hover:bg-red-50"
            >
              <Trash2 size={16} />
            </Button>
          </div>
        </div>

        {/* Lines */}
        <div className="space-y-2">
          {verse.lines.map((line, lineIndex) => (
            <div key={lineIndex} className="flex items-center gap-2 group">
              <div className="flex-1">
                <TextareaAutosize
                  value={line}
                  onChange={(e) => updateLine(lineIndex, e.target.value)}
                  placeholder={`Linha ${lineIndex + 1}...`}
                  className="w-full resize-none border-0 bg-transparent p-2 rounded
                    focus:bg-gray-50 focus:outline-none focus:ring-1 focus:ring-blue-500
                    placeholder:text-gray-400"
                  minRows={1}
                  maxRows={3}
                  onClick={(e) => e.stopPropagation()}
                />
              </div>

              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    addLine(lineIndex);
                  }}
                  className="p-1 h-auto text-green-600 hover:text-green-700 hover:bg-green-50"
                  title="Adicionar linha abaixo"
                >
                  <Plus size={14} />
                </Button>
                {verse.lines.length > 1 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeLine(lineIndex);
                    }}
                    className="p-1 h-auto text-red-500 hover:text-red-700 hover:bg-red-50"
                    title="Remover linha"
                  >
                    <Minus size={14} />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Add Line Button */}
        <div className="mt-3 pt-2 border-t border-gray-100">
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              addLine(verse.lines.length - 1);
            }}
            className="text-gray-500 hover:text-gray-700"
          >
            <Plus size={16} className="mr-1" />
            Adicionar linha
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}