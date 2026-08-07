import { MusicGenre, MusicMood, VocalGender } from '@/types';

/**
 * Style profile for a genre, written in English because Suno's
 * "Style of Music" field responds best to English descriptors —
 * even when the lyrics themselves are in Portuguese.
 */
export interface GenreStyleProfile {
  /** Core style descriptors (genre, sub-genre, sonic identity) */
  core: string[];
  /** Typical instrumentation */
  instruments: string[];
  /** Typical BPM range [min, max] */
  bpm: [number, number];
  /** Production/arrangement descriptors */
  production: string[];
  /** Suggested "Exclude Styles" negative tags */
  exclude: string[];
  /** Recommended Advanced Options sliders (0-100) */
  sliders: {
    weirdness: number;
    styleInfluence: number;
  };
}

export const GENRE_STYLE_LIBRARY: Record<MusicGenre, GenreStyleProfile> = {
  samba: {
    core: ['brazilian samba', 'roda de samba', 'carioca groove'],
    instruments: ['cavaquinho', 'pandeiro', 'surdo drum', 'tamborim', 'acoustic guitar', 'cuica'],
    bpm: [95, 110],
    production: ['live acoustic feel', 'warm percussion ensemble', 'call and response vocals'],
    exclude: ['edm', 'trap', 'metal', 'autotune'],
    sliders: { weirdness: 30, styleInfluence: 70 },
  },
  'bossa-nova': {
    core: ['bossa nova', 'brazilian jazz', 'smooth latin'],
    instruments: ['nylon string guitar', 'soft brushed drums', 'upright bass', 'rhodes piano'],
    bpm: [70, 90],
    production: ['intimate late-night atmosphere', 'soft breathy vocals', 'minimalist arrangement'],
    exclude: ['distorted guitar', 'heavy drums', 'edm', 'shouting'],
    sliders: { weirdness: 25, styleInfluence: 75 },
  },
  mpb: {
    core: ['mpb', 'brazilian popular music', 'tropicalia influences'],
    instruments: ['acoustic guitar', 'piano', 'subtle strings', 'brazilian percussion'],
    bpm: [80, 110],
    production: ['organic arrangement', 'poetic vocal delivery', 'dynamic build'],
    exclude: ['edm', 'trap', 'metal'],
    sliders: { weirdness: 35, styleInfluence: 65 },
  },
  rock: {
    core: ['rock', 'brazilian rock', 'alternative rock'],
    instruments: ['electric guitar', 'bass guitar', 'drum kit', 'power chords'],
    bpm: [110, 140],
    production: ['energetic live band sound', 'anthemic chorus', 'guitar-driven'],
    exclude: ['edm', 'acoustic ballad', 'lo-fi'],
    sliders: { weirdness: 35, styleInfluence: 65 },
  },
  pop: {
    core: ['pop', 'brazilian pop', 'radio-friendly'],
    instruments: ['synths', 'punchy drums', 'electric bass', 'layered vocals'],
    bpm: [100, 125],
    production: ['polished modern production', 'catchy hooks', 'bright mix'],
    exclude: ['metal', 'grunge', 'lo-fi'],
    sliders: { weirdness: 25, styleInfluence: 70 },
  },
  funk: {
    core: ['brazilian funk', 'funk carioca', 'baile funk'],
    instruments: ['808 bass', 'tamborzão beat', 'electronic percussion', 'vocal chops'],
    bpm: [125, 135],
    production: ['heavy bass', 'club-ready mix', 'rhythmic vocal flow'],
    exclude: ['country', 'jazz', 'acoustic', 'ballad'],
    sliders: { weirdness: 35, styleInfluence: 70 },
  },
  rap: {
    core: ['brazilian hip-hop', 'rap nacional', 'boom bap influences'],
    instruments: ['sampled beats', 'deep bass', 'vinyl textures', 'scratches'],
    bpm: [85, 100],
    production: ['confident narrative flow', 'head-nodding groove', 'urban atmosphere'],
    exclude: ['country', 'edm drops', 'metal'],
    sliders: { weirdness: 30, styleInfluence: 70 },
  },
  sertanejo: {
    core: ['sertanejo', 'brazilian country', 'sertanejo universitario'],
    instruments: ['accordion', 'acoustic guitar', 'viola caipira', 'modern drums'],
    bpm: [95, 120],
    production: ['emotional duet-style vocals', 'sing-along chorus', 'arena country energy'],
    exclude: ['metal', 'trap', 'edm', 'punk'],
    sliders: { weirdness: 25, styleInfluence: 75 },
  },
  forró: {
    core: ['forro', 'brazilian northeastern folk', 'pe de serra accordion style'],
    instruments: ['accordion', 'zabumba', 'triangle', 'acoustic guitar'],
    bpm: [110, 130],
    production: ['festive dance groove', 'joyful energy', 'traditional trio sound'],
    exclude: ['metal', 'trap', 'lo-fi'],
    sliders: { weirdness: 25, styleInfluence: 75 },
  },
  axé: {
    core: ['axe music', 'brazilian carnival music', 'bahian pop'],
    instruments: ['timbau', 'surdo', 'brass section', 'electric guitar'],
    bpm: [125, 140],
    production: ['carnival street party energy', 'massive group vocals', 'percussion-driven'],
    exclude: ['ballad', 'lo-fi', 'jazz'],
    sliders: { weirdness: 30, styleInfluence: 70 },
  },
  pagode: {
    core: ['pagode', 'brazilian samba pop', 'romantic samba'],
    instruments: ['cavaquinho', 'banjo', 'tantã', 'pandeiro', 'repique de mão'],
    bpm: [90, 105],
    production: ['backyard party warmth', 'smooth romantic vocals', 'group backing vocals'],
    exclude: ['metal', 'edm', 'trap'],
    sliders: { weirdness: 25, styleInfluence: 75 },
  },
  reggae: {
    core: ['reggae', 'roots reggae', 'brazilian reggae'],
    instruments: ['skank guitar', 'deep dub bass', 'organ bubble', 'one drop drums'],
    bpm: [70, 90],
    production: ['laid-back groove', 'spacious dub-tinged mix', 'conscious vibe'],
    exclude: ['metal', 'edm', 'fast tempo'],
    sliders: { weirdness: 30, styleInfluence: 70 },
  },
  country: {
    core: ['country', 'modern country', 'americana'],
    instruments: ['acoustic guitar', 'pedal steel', 'banjo', 'fiddle'],
    bpm: [90, 120],
    production: ['storytelling vocals', 'warm organic band', 'open-road feel'],
    exclude: ['edm', 'trap', 'metal'],
    sliders: { weirdness: 25, styleInfluence: 75 },
  },
  blues: {
    core: ['blues', 'electric blues', 'soulful blues'],
    instruments: ['electric guitar with bends', 'hammond organ', 'walking bass', 'shuffle drums'],
    bpm: [70, 100],
    production: ['raw emotional delivery', 'vintage tube warmth', 'expressive guitar solos'],
    exclude: ['edm', 'pop polish', 'autotune'],
    sliders: { weirdness: 30, styleInfluence: 70 },
  },
  jazz: {
    core: ['jazz', 'vocal jazz', 'latin jazz'],
    instruments: ['piano trio', 'upright bass', 'brushed drums', 'saxophone'],
    bpm: [80, 130],
    production: ['sophisticated harmonies', 'improvised solos', 'smoky club atmosphere'],
    exclude: ['edm', 'distortion', 'trap'],
    sliders: { weirdness: 40, styleInfluence: 60 },
  },
};

/** English descriptors for each mood, appended to the style string */
export const MOOD_STYLE_MAP: Record<MusicMood, string> = {
  alegre: 'upbeat, joyful energy',
  romântico: 'romantic, heartfelt',
  melancólico: 'melancholic, emotional depth',
  energético: 'high energy, driving',
  reflexivo: 'introspective, contemplative',
  nostálgico: 'nostalgic, bittersweet',
  esperançoso: 'hopeful, uplifting',
  rebelde: 'rebellious, raw attitude',
  tranquilo: 'calm, relaxed',
  festivo: 'festive, celebratory party vibe',
};

export const VOCAL_GENDER_STYLE: Record<VocalGender, string> = {
  male: 'male vocals',
  female: 'female vocals',
  any: '',
};

export function getGenreProfile(genre?: MusicGenre): GenreStyleProfile | null {
  if (!genre) return null;
  return GENRE_STYLE_LIBRARY[genre] ?? null;
}
