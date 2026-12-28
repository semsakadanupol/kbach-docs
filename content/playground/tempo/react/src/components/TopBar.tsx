import { Icon } from '@kbach/icons/react';
import { PLAYLIST } from '../lib/tracks';

/** The playlist's name, at the top while the songs scroll. On a narrow screen its menu button
 * opens the library (onMenu). */
export function TopBar({ onMenu }: { onMenu: () => void }) {
  return (
    <header className="sticky top-0 z-10 flex h-14 items-center gap-2 border-b border-hairline bg-deck px-3 sm:px-5 lg:px-8">
      <button onClick={onMenu} aria-label="Menu" className="ctrl-btn text-ink lg:hidden">
        <Icon name="menu" className="size-5" />
      </button>
      <p className="truncate font-semibold">{PLAYLIST.title}</p>
    </header>
  );
}
