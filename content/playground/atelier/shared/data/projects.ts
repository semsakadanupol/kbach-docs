// The studio's work. Each building is drawn from its shape and sky, never a photo.
// The sizes fill three rows of three: two wide or tall cards take two cells each.

export type Kind = 'houses' | 'culture' | 'workplace';
export type Shape = 'tower' | 'arch' | 'stair' | 'dome' | 'slab';
export type Sky = 'dawn' | 'day' | 'dusk' | 'night';

export interface Project {
  title: string;
  place: string;
  year: number;
  kind: Kind;
  shape: Shape;
  sky: Sky;
  size: 'wide' | 'tall' | 'square';
}

export const PROJECTS: Project[] = [
  {
    title: 'Casa Alba',
    place: 'Porto',
    year: 2026,
    kind: 'houses',
    shape: 'slab',
    sky: 'dawn',
    size: 'wide',
  },
  {
    title: 'Torre Sul',
    place: 'Lisbon',
    year: 2025,
    kind: 'workplace',
    shape: 'tower',
    sky: 'day',
    size: 'tall',
  },
  {
    title: 'The Reading Room',
    place: 'Bergen',
    year: 2025,
    kind: 'culture',
    shape: 'arch',
    sky: 'dusk',
    size: 'tall',
  },
  {
    title: 'Stepwell House',
    place: 'Seville',
    year: 2024,
    kind: 'houses',
    shape: 'stair',
    sky: 'day',
    size: 'square',
  },
  {
    title: 'Pavilion of Rain',
    place: 'Oslo',
    year: 2024,
    kind: 'culture',
    shape: 'dome',
    sky: 'night',
    size: 'square',
  },
  {
    title: 'Atlas Studios',
    place: 'Rotterdam',
    year: 2023,
    kind: 'workplace',
    shape: 'slab',
    sky: 'dusk',
    size: 'square',
  },
];
