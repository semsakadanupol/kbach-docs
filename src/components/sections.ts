import type { ComponentType } from 'react';
import { BoltIcon, BulbIcon, CodeIcon, HelpIcon, LayersIcon, LayoutIcon, PaletteIcon, PhoneIcon, SlidersIcon, SparklesIcon, ToggleIcon } from './icons';

// Each docs section's icon, on the 404 page's cards (the sidebar has none on purpose: the names
// say enough). Keyed by the section titles in lib/docs.ts NAV.
export const SECTION_INFO: Record<string, { icon: ComponentType<{ className?: string }> }> = {
  'Start here': { icon: BoltIcon },
  Basics: { icon: BulbIcon },
  'Ready-made parts': { icon: LayersIcon },
  'Web, phone, HTML': { icon: PhoneIcon },
  Layout: { icon: LayoutIcon },
  Style: { icon: PaletteIcon },
  'Motion and input': { icon: SparklesIcon },
  Variants: { icon: ToggleIcon },
  'Make it yours': { icon: SlidersIcon },
  Reference: { icon: CodeIcon },
  Help: { icon: HelpIcon },
};
