import type { Metadata } from 'next';
import { HOME_META, pageMetadata } from '../../lib/metadata';
import { HomePage } from '../../components/site/HomePage';
import { JsonLd, siteJsonLd } from '../../lib/structuredData';

// One file per kind of page: Next.js loads every client component a route's server files import, so
// a shared file made every page download the others' code.

// --- the home page: / ---

export function homeMetadata(): Metadata {
  return pageMetadata({ ...HOME_META, path: '/' });
}

export function HomeRoute() {
  return (
    <>
      <JsonLd data={siteJsonLd()} />
      <HomePage />
    </>
  );
}
