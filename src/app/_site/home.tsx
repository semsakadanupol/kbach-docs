import type { Metadata } from 'next';
import { iconNames, iconSvg, type IconVariant } from '@kbach/icons';
import { brandNames, brandSvg, type BrandName } from '@kbach/icons/brands';
import type { IconRows } from '../../components/Landing';
import { HOME_META, pageMetadata } from '../../lib/metadata';
import { HomePage } from '../../components/site/HomePage';
import { JsonLd, siteJsonLd } from '../../lib/structuredData';

// One file per kind of page: Next.js loads every client component a route's server files import, so
// a shared file made every page download the others' code.

// --- the home page: / ---

export function homeMetadata(): Metadata {
  return pageMetadata({ ...HOME_META, path: '/' });
}

// The icons section's rows, the most telling first: a phone shows the first six.
const ICONS = ['heart', 'home', 'bell', 'camera', 'rocket', 'moon', 'shield-check', 'cloud', 'gift', 'cart', 'music', 'map-pin'] as const;
const LOGOS: BrandName[] = ['google', 'figma', 'spotify', 'youtube', 'discord', 'twitch', 'react', 'gitlab', 'reddit', 'netflix', 'telegram', 'hugging-face'];

/** Drawn here, while the site builds, and passed on as text: the page's script would otherwise carry every icon and logo. */
function iconRows(): IconRows {
  const look = (label: string, variant: IconVariant) => ({
    label,
    href: '/kbach-icons' + (variant === 'outline' ? '' : '?look=' + variant),
    svgs: ICONS.map((name) => iconSvg(name, { variant, size: 28 })!),
  });
  return {
    icons: iconNames.length,
    logos: brandNames.length,
    rows: [
      look('Outline', 'outline'),
      look('Solid', 'solid'),
      look('Duotone', 'duotone'),
      { label: 'Logos', href: '/kbach-icons?set=brands', svgs: LOGOS.map((name) => brandSvg(name, 'brand', { size: 28 })!) },
    ],
  };
}

export function HomeRoute() {
  return (
    <>
      <JsonLd data={siteJsonLd()} />
      <HomePage icons={iconRows()} />
    </>
  );
}
