import { TRACKS } from './lib/tracks';
import { usePlayer } from './hooks/usePlayer';
import { Sidebar } from './components/Sidebar';
import { PlaylistHero } from './components/PlaylistHero';
import { TrackList } from './components/TrackList';
import { NowPlaying } from './components/NowPlaying';

// Tempo: a music player. The player's state lives in hooks/usePlayer.ts; every part of the screen
// is a component in components/ that reads it. Colors like bg-deck and text-faint come from
// kbach.config.js and follow dark mode; so does animate-eq, the equalizer's bars. It fills the
// screen a phone shows (h-dvh: not the 100vh behind its toolbar), and keeps beside the notch
// (px-safe; index.html's viewport-fit=cover).
export default function App() {
  const player = usePlayer(TRACKS);
  return (
    <div className="grid h-dvh grid-rows-[1fr_auto]">
      <div className="flex min-h-0 px-safe">
        <Sidebar />
        <main className="my-2 mr-2 min-w-0 flex-1 overflow-y-auto rounded-2xl bg-deck max-lg:ml-2">
          <PlaylistHero player={player} total={TRACKS.length} />
          <TrackList tracks={TRACKS} player={player} />
        </main>
      </div>
      <NowPlaying player={player} />
    </div>
  );
}
