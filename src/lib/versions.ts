// The docs of older Kbach releases. The newest docs are at the root (/sizing); each older release
// keeps a built copy of its own (/v0.0.1/sizing), with the engine it had, so its previews and
// tables stay right. scripts/freeze-version.mjs makes a copy; the build unpacks them.

/** Where this build lives: '' for the newest docs, '/v0.0.1' for an old release's copy. */
export const BASE: string = process.env.KBACH_DOCS_BASE ?? '';

/** An old release's copy: it says so above the header, and stays out of search engines. */
export const IS_OLD = BASE !== '';

/** The address of a file in public/. (Next.js puts BASE before its own files and links, not these.) */
export const asset = (path: string) => BASE + path;

export interface Version {
  /** "0.0.1" */
  id: string;
  /** '' or "/v0.0.1" */
  base: string;
  /** its docs pages' slugs */
  pages: string[];
}

/** Every version, newest first. Always the root's list, so an old copy knows about newer releases. */
export async function loadVersions(): Promise<Version[]> {
  const res = await fetch('/versions.json');
  if (!res.ok) throw new Error('versions.json: ' + res.status);
  return (await res.json()) as Version[];
}

/** The same page in another version, else that version's first page. */
export function pageIn(version: Version, slug: string): string {
  return version.base + '/' + (version.pages.includes(slug) ? slug : 'introduction');
}
