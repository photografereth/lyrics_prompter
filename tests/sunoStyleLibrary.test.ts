import { describe, it, expect } from 'vitest';
import {
  GENRE_STYLE_LIBRARY,
  MOOD_STYLE_MAP,
  getGenreProfile,
} from '@/services/sunoStyleLibrary';
import { MusicGenre } from '@/types';

describe('GENRE_STYLE_LIBRARY', () => {
  const genres = Object.keys(GENRE_STYLE_LIBRARY) as MusicGenre[];

  it('covers all 15 supported genres', () => {
    expect(genres).toHaveLength(15);
  });

  it.each(genres)('%s has a complete, sane profile', (genre) => {
    const profile = GENRE_STYLE_LIBRARY[genre];

    expect(profile.core.length).toBeGreaterThan(0);
    expect(profile.instruments.length).toBeGreaterThan(0);
    expect(profile.production.length).toBeGreaterThan(0);
    expect(profile.exclude.length).toBeGreaterThan(0);

    const [min, max] = profile.bpm;
    expect(min).toBeGreaterThan(40);
    expect(max).toBeLessThan(200);
    expect(min).toBeLessThanOrEqual(max);

    expect(profile.sliders.weirdness).toBeGreaterThanOrEqual(0);
    expect(profile.sliders.weirdness).toBeLessThanOrEqual(100);
    expect(profile.sliders.styleInfluence).toBeGreaterThanOrEqual(0);
    expect(profile.sliders.styleInfluence).toBeLessThanOrEqual(100);
  });

  it.each(genres)('%s descriptors are in English (no accented chars)', (genre) => {
    const profile = GENRE_STYLE_LIBRARY[genre];
    const allDescriptors = [...profile.core, ...profile.production, ...profile.exclude].join(' ');
    // English style descriptors should not contain Portuguese accented characters
    expect(allDescriptors).not.toMatch(/[áéíóúâêôãõç]/i);
  });
});

describe('MOOD_STYLE_MAP', () => {
  it('maps every mood to an English descriptor', () => {
    for (const descriptor of Object.values(MOOD_STYLE_MAP)) {
      expect(descriptor.length).toBeGreaterThan(0);
      expect(descriptor).not.toMatch(/[áéíóúâêôãõç]/i);
    }
  });
});

describe('getGenreProfile', () => {
  it('returns the profile for a known genre', () => {
    expect(getGenreProfile('samba')).toBe(GENRE_STYLE_LIBRARY.samba);
  });

  it('returns null without a genre', () => {
    expect(getGenreProfile(undefined)).toBeNull();
  });
});
