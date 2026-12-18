import type { Metadata } from 'next';
import { getPage } from '../../lib/content';
import { docTitle, pageMetadata } from '../../lib/metadata';
import { PlaygroundPage } from '../../components/site/PlaygroundPage';

// What one kind of page is (the files in app/ are small: each is one of these). One file per kind
// of page, on purpose: Next.js loads the code of every client component a route's server files
// import, shown or not, so while one file held all three the home page downloaded the docs
// pages' markdown and highlighter code and the playground's (2026-12-17, PageSpeed).

// --- the playground: /playground ---

export function playgroundMetadata(): Metadata {
  const page = getPage('playground')!;
  return pageMetadata({ title: docTitle(page.title), description: page.description, path: '/playground' });
}

export function PlaygroundRoute() {
  return <PlaygroundPage title={getPage('playground')?.title ?? 'Playground'} />;
}
