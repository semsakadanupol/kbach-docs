'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { ComponentProps, FocusEvent, MouseEvent, TouchEvent } from 'react';

type Props = Omit<ComponentProps<typeof Link>, 'href'> & { href: string };

/**
 * A link to a page of this site (/installation), opened without a reload. Use a plain <a> for other
 * sites and for #sections. The playground opens in the same tab too.
 *
 * The next page is fetched on hover, focus or touch, not when the link scrolls into view: Next's
 * default fetched every visible link's page while the page was still starting up.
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
