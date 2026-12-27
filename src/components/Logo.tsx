import { clsx } from '@kbach/react';
import { asset } from '../lib/versions';

/**
 * The Kbach logo in the page's theme: gold on cream in light mode, gold on slate in dark mode. Both
 * are in the page and CSS shows one, so there's no flash. `source` is the file's size in px (about
 * twice the shown size); `className` styles both and shouldn't set display.
 *
 * WebP, and `loading="lazy"`, so the hidden theme's logo is never downloaded. The PNGs stay for the
 * touch icon, the README and the playground's preview. The tab icon follows the browser's theme
 * instead.
 */
export function Logo({ source, shown, className }: { source: 32 | 64 | 128; shown: number; className?: string }) {
  return (
    <>
      <img src={asset('/kbach-logo-light-') + source + '.webp'} alt="" width={shown} height={shown} loading="lazy" decoding="async" className={clsx('block dark:hidden', className)} />
      <img src={asset('/kbach-logo-') + source + '.webp'} alt="" width={shown} height={shown} loading="lazy" decoding="async" className={clsx('hidden dark:block', className)} />
    </>
  );
}
