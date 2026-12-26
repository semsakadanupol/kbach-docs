import { useRef } from 'react';
import { ScrollView, View, type LayoutChangeEvent } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Anton_400Regular, useFonts } from '@expo-google-fonts/anton';
import {
  JetBrainsMono_400Regular,
  JetBrainsMono_600SemiBold,
} from '@expo-google-fonts/jetbrains-mono';
import {
  SpaceGrotesk_400Regular,
  SpaceGrotesk_600SemiBold,
} from '@expo-google-fonts/space-grotesk';
import { Hero } from './components/Hero';
import { Numbers } from './components/Numbers';
import { Schedule } from './components/Schedule';
import { SiteFooter } from './components/SiteFooter';
import { SiteHeader } from './components/SiteHeader';
import { Speakers } from './components/Speakers';
import { Ticker } from './components/Ticker';
import { Tickets } from './components/Tickets';
import { Venue } from './components/Venue';

// Lumen '27: a conference. Each part is a component in components/; the speakers, the programme and
// the tickets are in data/. paper, ink, dim, rule, card and volt, and the fonts, come from
// kbach.config.js (paper and ink swap places in the phone's dark mode); label, title and small are
// its compose names. SafeAreaView keeps the screen clear of the status bar and the camera.
export default function App() {
  const [ready] = useFonts({
    Anton_400Regular,
    JetBrainsMono_400Regular,
    JetBrainsMono_600SemiBold,
    SpaceGrotesk_400Regular,
    SpaceGrotesk_600SemiBold,
  });
  return (
    <SafeAreaProvider>
      <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-paper">
        {ready && <Conference />}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function Conference() {
  const scroll = useRef<ScrollView>(null);
  // where the tickets are, measured as they're laid out: in the page, and the page in the screen
  const page = useRef(0);
  const tickets = useRef(0);
  const goToTickets = () =>
    scroll.current?.scrollTo({ y: page.current + tickets.current - 64, animated: true });
  return (
    // (the header, the second child, stays at the top once it gets there)
    <ScrollView ref={scroll} stickyHeaderIndices={[1]}>
      <Ticker />
      <SiteHeader onTickets={goToTickets} />
      <View onLayout={(e: LayoutChangeEvent) => (page.current = e.nativeEvent.layout.y)}>
        <Hero />
        <Numbers />
        <Speakers />
        <Schedule />
        <View onLayout={(e) => (tickets.current = e.nativeEvent.layout.y)}>
          <Tickets />
        </View>
        <Venue />
        <SiteFooter />
      </View>
    </ScrollView>
  );
}
