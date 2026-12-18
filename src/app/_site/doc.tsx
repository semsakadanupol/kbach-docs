import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { REDIRECTS, hrefFor } from '../../lib/docs';
import { allSlugs, getPage, redirectSlugs } from '../../lib/content';
import { docTitle, pageMetadata } from '../../lib/metadata';
import { DocPageView } from '../../components/site/DocPageView';
import { JsonLd, docJsonLd } from '../../lib/structuredData';

// What one kind of page is (the files in app/ are small: each is one of these). One file per kind
// of page, on purpose: Next.js loads the code of every client component a route's server files
// import, shown or not, so while one file held all three the home page downloaded the docs
// pages' markdown and highlighter code and the playground's (2026-12-17, PageSpeed).

// --- a docs page: /<slug>, one for every file in content/ ---

/** Every docs page, and the old addresses of pages that moved (REDIRECTS in lib/docs.ts). */
export function docParams(): { slug: string }[] {
  return [...allSlugs().filter((slug) => slug !== 'playground'), ...redirectSlugs()].map((slug) => ({ slug }));
}

export function docMetadata(slug: string): Metadata {
  const target = REDIRECTS[slug] ?? slug;
  const page = getPage(target);
  if (!page) return {};
  // a moved page's old address points search engines at the new one
  return pageMetadata({ title: docTitle(page.title), description: page.description, path: hrefFor(target), noindex: target !== slug });
}

export function DocRoute({ slug }: { slug: string }) {
  const target = REDIRECTS[slug] ?? slug;
  const page = getPage(target);
  if (!page) notFound();
  return (
    <>
      {target === slug && <JsonLd data={docJsonLd(page)} />}
      <DocPageView page={page} movedFrom={target !== slug ? slug : undefined} />
    </>
  );
}
