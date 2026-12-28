import { useState } from 'react';
import { TRACKS } from './lib/tracks';
import { usePlayer } from './hooks/usePlayer';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { PlaylistHero } from './components/PlaylistHero';
import { TrackList } from './components/TrackList';
import { NowPlaying } from './components/NowPlaying';
import { PlayerSheet } from './components/PlayerSheet';

// Tempo: a music player. The player's state lives in hooks/usePlayer.ts; every part of the screen
// is a component in components/ that reads it. Colors like bg-deck and text-faint come from
// kbach.config.js and follow dark mode; so does animate-eq, the equalizer's bars. It fills the
// screen a phone shows (h-dvh: not the 100vh behind its toolbar), and keeps clear of the status
// bar and the notch (pt-safe, px-safe; index.html's viewport-fit=cover).
export default function App() {
  const { player, position } = usePlayer(TRACKS);
  const [menu, setMenu] = useState(false);
  const [open, setOpen] = useState(false);
  return (
    <div className="grid h-dvh grid-rows-[1fr_auto] pt-safe">
      <div className="flex min-h-0 px-safe lg:pl-0">
        <Sidebar open={menu} onClose={() => setMenu(false)} />
        <main className="my-2 mr-2 min-w-0 flex-1 overflow-y-auto rounded-2xl bg-deck max-lg:ml-2">
          <TopBar onMenu={() => setMenu(true)} />
          <PlaylistHero player={player} total={TRACKS.length} />
          <TrackList tracks={TRACKS} player={player} />
        </main>
      </div>
      <NowPlaying player={player} position={position} onOpen={() => setOpen(true)} />
      <PlayerSheet player={player} position={position} open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
