import { useState, useEffect } from 'react';
import { useLyricsStore } from '@/store/lyricsStore';
import { rhymeService } from '@/services/rhymeService';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { VerseEditor } from './VerseEditor';
import { RhymeAnalysis } from './RhymeAnalysis';
import { Plus, Music, Save, Eye } from 'lucide-react';
import { Verse } from '@/types';

export function LyricsEditor() {
  const {
    currentProject,
    updateLyrics,
    selectedVerse,
    selectVerse,
    setActiveTab,
  } = useLyricsStore();

  const [title, setTitle] = useState(currentProject?.lyrics.title || '');
  const [verses, setVerses] = useState(currentProject?.lyrics.verses || []);

  useEffect(() => {
    if (currentProject) {
      setTitle(currentProject.lyrics.title || '');
      setVerses(currentProject.lyrics.verses || []);
    }
  }, [currentProject]);

  const addVerse = (type: Verse['type'] = 'verse') => {
    const newVerse: Verse = {
      id: crypto.randomUUID(),
      type,
      lines: [''],
      order: verses.length + 1,
    };

    const updatedVerses = [...verses, newVerse];
    setVerses(updatedVerses);
    selectVerse(newVerse.id);
  };

  const updateVerse = (verseId: string, updatedVerse: Partial<Verse>) => {
    const updatedVerses = verses.map(verse =>
      verse.id === verseId ? { ...verse, ...updatedVerse } : verse
    );
    setVerses(updatedVerses);
  };

  const deleteVerse = (verseId: string) => {
    const updatedVerses = verses.filter(verse => verse.id !== verseId);
    setVerses(updatedVerses);
    if (selectedVerse === verseId) {
      selectVerse(null);
    }
  };

  const reorderVerses = (fromIndex: number, toIndex: number) => {
    const updatedVerses = [...verses];
    const [removed] = updatedVerses.splice(fromIndex, 1);
    updatedVerses.splice(toIndex, 0, removed);

    // Update order
    updatedVerses.forEach((verse, index) => {
      verse.order = index + 1;
    });

    setVerses(updatedVerses);
  };

  const saveLyrics = () => {
    if (!currentProject) return;

    const updatedLyrics = {
      ...currentProject.lyrics,
      title: title.trim() || undefined,
      verses,
      updatedAt: new Date(),
    };

    updateLyrics(updatedLyrics);
  };

  const selectedVerseData = verses.find(v => v.id === selectedVerse);
  const rhymeAnalysis = selectedVerseData
    ? rhymeService.analyzeRhyme(selectedVerseData.lines.filter(line => line.trim()))
    : null;

  if (!currentProject) {
    return (
      <Card className="h-full flex items-center justify-center">
        <CardContent>
          <div className="text-center">
            <Music size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600">Selecione ou crie um projeto para começar a editar</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="h-full flex gap-4">
      {/* Main Editor */}
      <div className="flex-1 flex flex-col">
        <Card className="flex-1">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Music size={20} />
                Editor de Letras
              </CardTitle>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setActiveTab('preview')}
                >
                  <Eye size={16} className="mr-2" />
                  Preview
                </Button>
                <Button size="sm" onClick={saveLyrics}>
                  <Save size={16} className="mr-2" />
                  Salvar
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="flex-1 flex flex-col">
            {/* Title Editor */}
            <div className="mb-6">
              <Input
                label="Título da Música"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Digite o título da música..."
              />
            </div>

            {/* Verses List */}
            <div className="flex-1 space-y-4">
              {verses.length === 0 ? (
                <div className="text-center py-12">
                  <Music size={48} className="mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600 mb-4">Nenhum verso criado ainda</p>
                  <Button onClick={() => addVerse()}>
                    <Plus size={16} className="mr-2" />
                    Adicionar Primeiro Verso
                  </Button>
                </div>
              ) : (
                verses
                  .sort((a, b) => a.order - b.order)
                  .map((verse, index) => (
                    <VerseEditor
                      key={verse.id}
                      verse={verse}
                      isSelected={selectedVerse === verse.id}
                      onSelect={() => selectVerse(verse.id)}
                      onUpdate={(updates) => updateVerse(verse.id, updates)}
                      onDelete={() => deleteVerse(verse.id)}
                      onMoveUp={index > 0 ? () => reorderVerses(index, index - 1) : undefined}
                      onMoveDown={index < verses.length - 1 ? () => reorderVerses(index, index + 1) : undefined}
                    />
                  ))
              )}

              {/* Add Verse Buttons */}
              <div className="flex flex-wrap gap-2 pt-4 border-t">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => addVerse('verse')}
                >
                  <Plus size={16} className="mr-2" />
                  Verso
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => addVerse('chorus')}
                >
                  <Plus size={16} className="mr-2" />
                  Refrão
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => addVerse('bridge')}
                >
                  <Plus size={16} className="mr-2" />
                  Ponte
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => addVerse('intro')}
                >
                  <Plus size={16} className="mr-2" />
                  Intro
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => addVerse('outro')}
                >
                  <Plus size={16} className="mr-2" />
                  Outro
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Rhyme Analysis Sidebar */}
      {selectedVerse && rhymeAnalysis && (
        <div className="w-80">
          <RhymeAnalysis
            analysis={rhymeAnalysis}
            verse={selectedVerseData!}
            onSuggestionApply={(suggestion) => {
              // Handle applying suggestions
              console.log('Applying suggestion:', suggestion);
            }}
          />
        </div>
      )}
    </div>
  );
}