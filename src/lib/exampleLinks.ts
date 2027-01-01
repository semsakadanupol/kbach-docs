// What a click does in a live example. Its links go to "#", which stands for a page of the reader's own:
// on this site that would scroll the docs to the top.
import type { MouseEvent } from 'react';

/** The links a click can choose between: the ones in the same <nav>, without "next" and "previous". */
const choices = (nav: Element) => [...nav.querySelectorAll('a')].filter((a) => !a.rel);

/**
 * Keeps a click on a "#" link in the example. Where the example marks the page you're on
 * (aria-current), the mark goes to the link, as it would on a real site; rel="next" and rel="prev"
 * move it by one.
 */
export function stayInExample(e: MouseEvent<HTMLElement>) {
  const link = (e.target as Element).closest('a');
  const href = link?.getAttribute('href');
  if (!link || !href?.startsWith('#')) return;
  // a link to a part of the example itself works
  if (href.length > 1 && e.currentTarget.querySelector('#' + CSS.escape(href.slice(1)))) return;
  e.preventDefault();
  link.closest('dialog')?.close();
  const nav = link.closest('nav');
  const links = nav ? choices(nav) : [];
  const now = links.findIndex((a) => a.getAttribute('aria-current') === 'page');
  if (now < 0) return;
  const next = link.rel === 'next' ? links[now + 1] : link.rel === 'prev' ? links[now - 1] : link;
  if (!next) return;
  links[now].removeAttribute('aria-current');
  next.setAttribute('aria-current', 'page');
}

/** A form that's sent would load the page again. One in a dialog only closes it. */
export function dontSend(e: { target: EventTarget; preventDefault(): void }) {
  if ((e.target as HTMLFormElement).getAttribute('method') !== 'dialog') e.preventDefault();
}
