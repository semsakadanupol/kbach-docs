import type { Metadata } from 'next';
import { NotFoundPage } from '../components/site/NotFound';

// The 404 page, for any address the site has no page for (404.html in the build), inside the
// root layout like every page.
export const metadata: Metadata = {
  title: 'Not found · Kbach Docs',
  description: 'This page does not exist.',
  robots: { index: false },
};

// Old addresses under /en and /km go to the page without the prefix, keeping ?tab and #section.
// vercel.json redirects them on the live site; this covers other hosts.
const DROP_LANGUAGE = `
var page = location.pathname.replace(/^\\/(en|km)(?=\\/|$)/, '') || '/';
if (page !== location.pathname) location.replace(page + location.search + location.hash);
`;

export default function NotFound() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: DROP_LANGUAGE }} />
      <NotFoundPage />
    </>
  );
}
