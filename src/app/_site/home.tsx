import type { Metadata } from 'next';
import { HOME_META, pageMetadata } from '../../lib/metadata';
import { HomePage } from '../../components/site/HomePage';
import { JsonLd, siteJsonLd } from '../../lib/structuredData';

// What one kind of page is (the files in app/ are small: each is one of these). One file per kind
// of page, on purpose: Next.js loads the code of every client component a route's server files
// import, shown or not, so while one file held all three the home page downloaded the docs
// pages' markdown and highlighter code and the playground's (2026-12-17, PageSpeed).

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
