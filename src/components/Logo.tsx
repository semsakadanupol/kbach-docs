import { clsx } from '@kbach/react';

/**
 * The Kbach logo in the page's theme: gold on cream in light mode, gold on slate in dark mode. Both
 * are in the page and CSS shows one, so there's no flash. `source` is the file's size in px (about
 * twice the shown size); `className` styles both and shouldn't set display.
 *
 * WebP, and `loading="lazy"`, so the hidden theme's logo is never downloaded. The PNGs stay for the
 * touch icon, the README and the playground's preview. The tab icon follows the browser's theme
 * instead.
 */
export function Logo({ source, shown, className }: { source: 32 | 64 | 128 | 256; shown: number; className?: string }) {
  return (
    <>
      <img src={'/kbach-logo-light-' + source + '.webp'} alt="" width={shown} height={shown} loading="lazy" decoding="async" className={clsx('block dark:hidden', className)} />
      <img src={'/kbach-logo-' + source + '.webp'} alt="" width={shown} height={shown} loading="lazy" decoding="async" className={clsx('hidden dark:block', className)} />
    </>
  );
}
