import type { Metadata } from 'next';
import { iconNames } from '@kbach/icons';
import { brandNames } from '@kbach/icons/brands';
import { docTitle, pageMetadata } from '../../lib/metadata';
import { IconsPage } from '../../components/site/IconsPage';

// One file per kind of page (see playground.tsx).

// --- the icon browser: /kbach-icons ---

export function iconsMetadata(): Metadata {
  return pageMetadata({
    title: docTitle('Kbach icons'),
    description: 'Every Kbach icon (' + iconNames.length + ') and brand logo (' + brandNames.length + '): search them, see each look and animation, and copy the code for React, React Native or HTML, or the SVG.',
    path: '/kbach-icons',
  });
}

export function IconsRoute() {
  return <IconsPage />;
}
