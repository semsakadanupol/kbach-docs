// What every suite shares: its checks, its page errors and its ending. run.mjs reads the printed
// lines. A .js file, so run.mjs (which runs every .mjs here) doesn't treat it as a suite.
let failures = 0;

/** Prints one result line: OK, or FAIL, which fails the suite. */
export function check(ok, msg) {
  console.log((ok ? 'OK   ' : 'FAIL ') + msg);
  if (!ok) failures++;
}

/**
 * The errors `page` throws from now on, in a list that keeps growing (give the same `errors` to
 * watch several pages). Those of the playground's canvas (about:srcdoc) are left out: it runs the
 * reader's code, so its errors are theirs.
 */
export function pageErrors(page, errors = []) {
  page.on('pageerror', (e) => !/about:srcdoc/.test(e.stack || '') && errors.push(e.message));
  return errors;
}

/** `pageErrors`, and what else goes wrong in `page`: console errors, missing files, broken requests. */
export function siteErrors(page) {
  const errors = pageErrors(page);
  // (the browser's "Failed to load resource" line repeats an HTTP error: the response check reports it)
  page.on('console', (m) => m.type() === 'error' && m.location().url !== 'about:srcdoc' && !/^Failed to load resource/.test(m.text()) && errors.push('console: ' + m.text()));
  // a file the site asks for and doesn't have; not the 404 page docs-site.mjs opens on purpose (/nope)
  page.on('response', (r) => r.status() >= 400 && !(r.request().isNavigationRequest() && r.url().endsWith('/nope')) && r.frame().url() !== 'about:srcdoc' && errors.push('http ' + r.status() + ': ' + r.url()));
  // a request that broke; not one cancelled because the page moved on (Next.js prefetches the links it shows)
  page.on('requestfailed', (r) => !r.url().includes('fonts.g') && r.failure()?.errorText !== 'net::ERR_ABORTED' && r.frame().url() !== 'about:srcdoc' && errors.push('requestfailed: ' + r.url() + ' (' + r.failure()?.errorText + ')'));
  return errors;
}

/** Ends the suite. */
export function finish() {
  console.log(failures ? failures + ' FAILED' : 'ALL PASSED');
  process.exit(failures ? 1 : 0);
}
