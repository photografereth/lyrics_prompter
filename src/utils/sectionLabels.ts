import { SunoSectionType } from '@/types';

/** Portuguese labels for every Suno section type */
export const SECTION_LABELS: Record<SunoSectionType, string> = {
  intro: 'Intro',
  verse: 'Verso',
  'pre-chorus': 'Pré-Refrão',
  chorus: 'Refrão',
  'post-chorus': 'Pós-Refrão',
  bridge: 'Ponte',
  hook: 'Hook',
  break: 'Break',
  'instrumental-break': 'Instrumental',
  solo: 'Solo',
  interlude: 'Interlúdio',
  spoken: 'Falado',
  outro: 'Outro',
  end: 'Final',
};

export const SECTION_COLORS: Record<SunoSectionType, string> = {
  intro: 'bg-orange-100 text-orange-800',
  verse: 'bg-blue-100 text-blue-800',
  'pre-chorus': 'bg-teal-100 text-teal-800',
  chorus: 'bg-green-100 text-green-800',
  'post-chorus': 'bg-emerald-100 text-emerald-800',
  bridge: 'bg-purple-100 text-purple-800',
  hook: 'bg-pink-100 text-pink-800',
  break: 'bg-gray-100 text-gray-800',
  'instrumental-break': 'bg-amber-100 text-amber-800',
  solo: 'bg-yellow-100 text-yellow-800',
  interlude: 'bg-cyan-100 text-cyan-800',
  spoken: 'bg-indigo-100 text-indigo-800',
  outro: 'bg-red-100 text-red-800',
  end: 'bg-slate-100 text-slate-800',
};
