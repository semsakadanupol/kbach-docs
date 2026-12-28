import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {
  Outfit_400Regular,
  Outfit_500Medium,
  Outfit_600SemiBold,
  Outfit_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/outfit';
import { TRACKS } from './lib/tracks';
import { usePlayer } from './hooks/usePlayer';
import { Library, LibraryDrawer } from './components/Library';
import { NowPlaying } from './components/NowPlaying';
import { PlayerSheet } from './components/PlayerSheet';
import { PlaylistHero } from './components/PlaylistHero';
import { TopBar } from './components/TopBar';
import { TrackList } from './components/TrackList';

// Tempo: a music player. The player's state lives in hooks/usePlayer.ts; every part of the screen
// is a component in components/ that reads it. Colors like bg-deck and text-faint, and the fonts,
// come from kbach.config.js; the colors follow the phone's dark mode by themselves. SafeAreaView
// keeps the screen clear of the status bar; the players keep clear of the home bar and the sides themselves.
export default function App() {
  const [ready] = useFonts({
    Outfit_400Regular,
    Outfit_500Medium,
    Outfit_600SemiBold,
    Outfit_800ExtraBold,
  });
  return (
    <SafeAreaProvider>
      <SafeAreaView edges={['top']} className="flex-1 bg-stage">
        {ready && <Playlist />}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function Playlist() {
  const { player, position } = usePlayer(TRACKS);
  const [menu, setMenu] = useState(false);
  const [open, setOpen] = useState(false);
  return (
    <>
      <SafeAreaView edges={['left', 'right']} className="flex-1 flex-row">
        {/* the library: beside the playlist on a wide screen, a drawer on a narrow one */}
        <View className="hidden w-72 p-2 lg:flex">
          <Library />
        </View>
        <View className="my-2 mr-2 flex-1 overflow-hidden rounded-2xl bg-deck max-lg:ml-2">
          {/* (above the ScrollView: it stays while the rest scrolls) */}
          <TopBar onMenu={() => setMenu(true)} />
          <ScrollView>
            <PlaylistHero player={player} total={TRACKS.length} />
            <TrackList tracks={TRACKS} player={player} />
          </ScrollView>
        </View>
      </SafeAreaView>
      <NowPlaying player={player} position={position} onOpen={() => setOpen(true)} />
      <LibraryDrawer open={menu} onClose={() => setMenu(false)} />
      <PlayerSheet player={player} position={position} open={open} onClose={() => setOpen(false)} />
    </>
  );
}
