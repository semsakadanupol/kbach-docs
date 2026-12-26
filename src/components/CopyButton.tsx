'use client';

import { useState } from 'react';
import { clsx } from '@kbach/react';
import { playIcon } from '../lib/iconMotion';
import { CheckIcon, CopyIcon } from './icons';

/** The tick draws itself when it takes the copy icon's place. */
const drawIn = (svg: SVGSVGElement | null) => {
  if (svg) void playIcon(svg);
};

/** A copy button: a code block's, the home page's install command's, the playground's. */
export function CopyButton({ text, className, tone = 'code' }: { text: string; className?: string; tone?: 'code' | 'page' | 'editor' }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      aria-label={done ? 'Copied' : 'Copy code'}
      title={done ? 'Copied' : 'Copy'}
      onClick={() => {
        navigator.clipboard?.writeText(text).then(() => {
          setDone(true);
          setTimeout(() => setDone(false), 1600);
        });
      }}
      className={clsx(
        // on a touch screen an invisible ring (before:) widens what a finger can hit to 48px, without growing the button
        'relative inline-flex items-center justify-center size-7 rounded-md transition-colors pointer-coarse:before:absolute pointer-coarse:before:-inset-2.5 focus-visible:outline-2 focus-visible:outline-gold',
        // editor: the playground's editor bar, light or dark with the site
        tone === 'code'
          ? 'text-[#9aa8ae] hover:text-[#ece6d8] hover:bg-white/10 active:text-[#ece6d8] active:bg-white/10'
          : tone === 'editor'
            ? 'text-(--ed-icon) hover:text-(--ed-icon-hover) hover:bg-(--ed-hover) active:text-(--ed-icon-hover) active:bg-(--ed-hover)'
            : 'text-muted hover:text-ink hover:bg-raised active:text-ink active:bg-raised',
        className,
      )}
    >
      {done ? <CheckIcon ref={drawIn} className="text-[15px] text-gold" /> : <CopyIcon className="text-[15px]" />}
    </button>
  );
}
