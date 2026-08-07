import { describe, it, expect } from 'vitest';
import { sunoService } from '@/services/sunoService';
import { LyricsStructure, SUNO_LIMITS, SunoAdvancedFormat } from '@/types';

function makeLyrics(overrides?: Partial<LyricsStructure>): LyricsStructure {
  return {
    id: 'test-id',
    title: 'Coração na Estrada',
    verses: [
      { id: 'v1', type: 'intro', lines: [], order: 1 },
      { id: 'v2', type: 'verse', lines: ['Primeira linha do verso', 'Segunda linha do verso'], order: 2 },
      { id: 'v3', type: 'pre-chorus', lines: ['Subindo para o refrão'], order: 3 },
      { id: 'v4', type: 'chorus', lines: ['Refrão pegajoso aqui', 'Todo mundo canta junto'], order: 4, annotations: ['harmonies'] },
      { id: 'v5', type: 'outro', lines: ['Fim da canção'], order: 5 },
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

describe('buildAdvancedFormat', () => {
  it('generates every Suno Custom Mode field', () => {
    const format = sunoService.buildAdvancedFormat(makeLyrics(), 'sertanejo', 'romântico');

    expect(format.title).toBe('Coração na Estrada');
    expect(format.lyrics).toContain('[Verse]');
    expect(format.style.length).toBeGreaterThan(0);
    expect(format.excludeStyles.length).toBeGreaterThan(0);
    expect(format.vocalGender).toBe('any');
    expect(format.weirdness).toBeGreaterThanOrEqual(0);
    expect(format.styleInfluence).toBeGreaterThanOrEqual(0);
  });

  it('uses genre-recommended sliders when no override is given', () => {
    const format = sunoService.buildAdvancedFormat(makeLyrics(), 'jazz');
    expect(format.weirdness).toBe(40);
    expect(format.styleInfluence).toBe(60);
  });

  it('respects user slider overrides', () => {
    const format = sunoService.buildAdvancedFormat(makeLyrics(), 'jazz', undefined, {
      weirdness: 55,
      styleInfluence: 80,
    });
    expect(format.weirdness).toBe(55);
    expect(format.styleInfluence).toBe(80);
  });
});

describe('formatLyrics', () => {
  it('renders Suno meta-tags for every section type', () => {
    const formatted = sunoService.formatLyrics(makeLyrics());

    expect(formatted).toContain('[Intro]');
    expect(formatted).toContain('[Verse]');
    expect(formatted).toContain('[Pre-Chorus]');
    expect(formatted).toContain('[Chorus]');
    expect(formatted).toContain('[Outro]');
  });

  it('renders vocal annotations next to the section tag', () => {
    const formatted = sunoService.formatLyrics(makeLyrics());
    expect(formatted).toContain('[Chorus] [Harmonies]');
  });

  it('sorts sections by order', () => {
    const lyrics = makeLyrics({
      verses: [
        { id: 'b', type: 'chorus', lines: ['refrão'], order: 2 },
        { id: 'a', type: 'verse', lines: ['verso'], order: 1 },
      ],
    });
    const formatted = sunoService.formatLyrics(lyrics);
    expect(formatted.indexOf('[Verse]')).toBeLessThan(formatted.indexOf('[Chorus]'));
  });

  it('renders instrumental sections without lines as tag only', () => {
    const lyrics = makeLyrics({
      verses: [{ id: 'i', type: 'instrumental-break', lines: [], order: 1 }],
    });
    expect(sunoService.formatLyrics(lyrics)).toBe('[Instrumental Break]');
  });
});

describe('buildStyle', () => {
  it('writes the style in English with genre descriptors and BPM', () => {
    const style = sunoService.buildStyle('samba', 'festivo');

    expect(style).toContain('brazilian samba');
    expect(style).toContain('BPM');
    expect(style).toContain('portuguese lyrics');
    expect(style).toContain('festive');
  });

  it('includes vocal gender when set', () => {
    const style = sunoService.buildStyle('pop', undefined, { vocalGender: 'female' });
    expect(style).toContain('female vocals');
  });

  it('appends custom style descriptors', () => {
    const style = sunoService.buildStyle('rock', undefined, { customStyle: 'dreamy synth pads' });
    expect(style).toContain('dreamy synth pads');
  });

  it('never exceeds the 1000 char Suno limit', () => {
    const style = sunoService.buildStyle('mpb', 'nostálgico', {
      customStyle: 'x'.repeat(2000),
    });
    expect(style.length).toBeLessThanOrEqual(SUNO_LIMITS.style);
  });
});

describe('buildExcludeStyles', () => {
  it('suggests genre-appropriate negative tags', () => {
    const exclude = sunoService.buildExcludeStyles('bossa-nova');
    expect(exclude).toContain('distorted guitar');
    expect(exclude.length).toBeLessThanOrEqual(SUNO_LIMITS.excludeStyles);
  });

  it('prefers user-provided exclude list', () => {
    const exclude = sunoService.buildExcludeStyles('rock', { customExcludeStyles: 'accordion, edm' });
    expect(exclude).toBe('accordion, edm');
  });

  it('returns empty string without a genre', () => {
    expect(sunoService.buildExcludeStyles(undefined)).toBe('');
  });
});

describe('buildTitle', () => {
  it('trims the title to the 80 char Suno limit', () => {
    const lyrics = makeLyrics({ title: 'x'.repeat(120) });
    expect(sunoService.buildTitle(lyrics).length).toBe(SUNO_LIMITS.title);
  });
});

describe('validate', () => {
  function validFormat(): SunoAdvancedFormat {
    return sunoService.buildAdvancedFormat(makeLyrics(), 'samba', 'alegre');
  }

  it('accepts a well-formed format', () => {
    const result = sunoService.validate(validFormat());
    expect(result.errors).toEqual([]);
    expect(result.isValid).toBe(true);
  });

  it('rejects lyrics above 5000 chars', () => {
    const format = { ...validFormat(), lyrics: '[Verse]\n' + 'x'.repeat(5100) };
    const result = sunoService.validate(format);
    expect(result.isValid).toBe(false);
    expect(result.errors.some(e => e.includes('lyrics'))).toBe(true);
  });

  it('rejects empty lyrics and missing section tags', () => {
    expect(sunoService.validate({ ...validFormat(), lyrics: '' }).isValid).toBe(false);
    expect(sunoService.validate({ ...validFormat(), lyrics: 'sem tags' }).isValid).toBe(false);
  });

  it('rejects out-of-range sliders', () => {
    const result = sunoService.validate({ ...validFormat(), weirdness: 150 });
    expect(result.isValid).toBe(false);
  });

  it('warns when there is no chorus or hook', () => {
    const lyrics = makeLyrics({
      verses: [{ id: 'v', type: 'verse', lines: ['linha'], order: 1 }],
    });
    const format = sunoService.buildAdvancedFormat(lyrics, 'samba');
    const result = sunoService.validate(format);
    expect(result.warnings.some(w => w.includes('[Chorus]'))).toBe(true);
  });

  it('warns on high weirdness', () => {
    const result = sunoService.validate({ ...validFormat(), weirdness: 80 });
    expect(result.warnings.some(w => w.includes('Weirdness'))).toBe(true);
  });

  it('reports per-field lengths and limits', () => {
    const result = sunoService.validate(validFormat());
    const fieldNames = result.fields.map(f => f.field);
    expect(fieldNames).toContain('title');
    expect(fieldNames).toContain('lyrics');
    expect(fieldNames).toContain('style');
    expect(fieldNames).toContain('excludeStyles');
  });
});

describe('buildFullExport', () => {
  it('includes every field in the copy-paste summary', () => {
    const format = sunoService.buildAdvancedFormat(makeLyrics(), 'forró', 'festivo', {
      vocalGender: 'female',
      persona: 'Voz feminina jovem e alegre',
    });
    const output = sunoService.buildFullExport(format);

    expect(output).toContain('Title: Coração na Estrada');
    expect(output).toContain('Style of Music:');
    expect(output).toContain('Exclude Styles:');
    expect(output).toContain('Vocal Gender: female');
    expect(output).toContain('Weirdness:');
    expect(output).toContain('Style Influence:');
    expect(output).toContain('Persona: Voz feminina jovem e alegre');
    expect(output).toContain('[Chorus]');
  });
});

describe('buildStructureOverview', () => {
  it('builds the arrow-separated structure string', () => {
    const overview = sunoService.buildStructureOverview(makeLyrics());
    expect(overview).toBe('[Intro] → [Verse] → [Pre-Chorus] → [Chorus] → [Outro]');
  });
});
