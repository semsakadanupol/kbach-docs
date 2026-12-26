// The playlist. art picks a cover (components/Cover.tsx).

export type Art = 'sunset' | 'ocean' | 'forest' | 'neon' | 'dusk' | 'citrus';

export interface Track {
  id: number;
  title: string;
  artist: string;
  album: string;
  /** seconds */
  length: number;
  art: Art;
  plays: number;
}

export const PLAYLIST = {
  title: 'Late Night Drive',
  owner: 'Tempo',
  blurb: 'Neon, rain on the windscreen and nowhere to be. Updated every Friday.',
  likes: 482_113,
  art: 'neon' as Art,
};

export const TRACKS: Track[] = [
  {
    id: 1,
    title: 'Afterglow Avenue',
    artist: 'Nova Lane',
    album: 'Chrome Hearts',
    length: 214,
    art: 'neon',
    plays: 18_204_331,
  },
  {
    id: 2,
    title: 'Salt and Static',
    artist: 'The Lighthouse Club',
    album: 'Coastal',
    length: 187,
    art: 'ocean',
    plays: 9_884_120,
  },
  {
    id: 3,
    title: 'Paper Moons',
    artist: 'Mira Okoye',
    album: 'Soft Hours',
    length: 241,
    art: 'dusk',
    plays: 22_510_007,
  },
  {
    id: 4,
    title: 'Overpass',
    artist: 'Kodama',
    album: 'Evergreen',
    length: 199,
    art: 'forest',
    plays: 4_302_998,
  },
  {
    id: 5,
    title: 'Lemon Haze',
    artist: 'Sunny Day Society',
    album: 'Citrus',
    length: 176,
    art: 'citrus',
    plays: 12_740_560,
  },
  {
    id: 6,
    title: 'Red Light, Slow Down',
    artist: 'Nova Lane',
    album: 'Chrome Hearts',
    length: 228,
    art: 'sunset',
    plays: 15_019_442,
  },
  {
    id: 7,
    title: 'Tidal',
    artist: 'The Lighthouse Club',
    album: 'Coastal',
    length: 205,
    art: 'ocean',
    plays: 7_115_903,
  },
];
