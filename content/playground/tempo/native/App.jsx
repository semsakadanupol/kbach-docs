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
import { NowPlaying } from './components/NowPlaying';
import { PlayerSheet } from './components/PlayerSheet';
import { PlaylistGlow, PlaylistHero } from './components/PlaylistHero';
import { TrackList } from './components/TrackList';

// Tempo: a music player. The player's state lives in hooks/usePlayer.ts; every part of the screen
// is a component in components/ that reads it. Colors like bg-deck and text-faint, and the fonts,
// come from kbach.config.js; the colors follow the phone's dark mode by themselves. SafeAreaView
// keeps the screen clear of the status bar; the players keep clear of the home bar themselves.
export default function App() {
  const [ready] = useFonts({
    Outfit_400Regular,
    Outfit_500Medium,
    Outfit_600SemiBold,
    Outfit_800ExtraBold,
  });
  return (
    <SafeAreaProvider>
      <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-stage">
        {ready && <Playlist />}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function Playlist() {
  const player = usePlayer(TRACKS);
  const [open, setOpen] = useState(false);
  return (
    <>
      <View className="m-2 flex-1 overflow-hidden rounded-2xl bg-deck">
        <ScrollView>
          <PlaylistGlow />
          {/* (on a tablet, a column in the middle) */}
          <View className="w-full max-w-2xl self-center">
            <PlaylistHero player={player} total={TRACKS.length} />
            <TrackList tracks={TRACKS} player={player} />
          </View>
        </ScrollView>
      </View>
      <NowPlaying player={player} onOpen={() => setOpen(true)} />
      <PlayerSheet player={player} open={open} onClose={() => setOpen(false)} />
    </>
  );
}
