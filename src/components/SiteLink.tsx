'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { ComponentProps, FocusEvent, MouseEvent, TouchEvent } from 'react';

type Props = Omit<ComponentProps<typeof Link>, 'href'> & { href: string };

/**
 * A link to a page of this site (/installation). Next.js opens it without
 * reloading the page. Use a plain <a> for other sites and for #sections.
 *
 * The playground opens in the same tab, like every other page (2026-11-27, the
 * user's choice; from 2026-11-26 it opened a new tab). Its logo button goes back.
 *
 * The next page is fetched when the pointer comes over the link, it gets the
 * focus, or a finger touches it, not when the link scrolls into view
 * (2026-12-17). Next.js's default fetched every page linked on the screen as
 * soon as a page loaded: on the home page about 30 requests and three scripts
 * of the docs pages, which the browser had to read while the page was still
 * starting up (PageSpeed: "reduce unused JavaScript", and part of the
 * blocking time).
 */
export function SiteLink({ href, onMouseEnter, onFocus, onTouchStart, ...props }: Props) {
  const router = useRouter();
  const warm = () => router.prefetch(href);
  return (
    <Link
      href={href}
      prefetch={false}
      onMouseEnter={(e: MouseEvent<HTMLAnchorElement>) => {
        warm();
        onMouseEnter?.(e);
      }}
      onFocus={(e: FocusEvent<HTMLAnchorElement>) => {
        warm();
        onFocus?.(e);
      }}
      onTouchStart={(e: TouchEvent<HTMLAnchorElement>) => {
        warm();
        onTouchStart?.(e);
      }}
      {...props}
    />
  );
}
