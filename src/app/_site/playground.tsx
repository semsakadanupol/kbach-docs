import type { Metadata } from 'next';
import { getPage } from '../../lib/content';
import { docTitle, pageMetadata } from '../../lib/metadata';
import { PlaygroundPage } from '../../components/site/PlaygroundPage';

// One file per kind of page: Next.js loads every client component a route's server files import, so
// a shared file made every page download the others' code.

// --- the playground: /playground ---

export function playgroundMetadata(): Metadata {
  const page = getPage('playground')!;
  return pageMetadata({ title: docTitle(page.title), description: page.description, path: '/playground' });
}

export function PlaygroundRoute() {
  return <PlaygroundPage title={getPage('playground')?.title ?? 'Playground'} />;
}
