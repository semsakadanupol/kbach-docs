import { useRef, useState } from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  useFonts,
} from '@expo-google-fonts/inter';
import {
  InstrumentSerif_400Regular,
  InstrumentSerif_400Regular_Italic,
} from '@expo-google-fonts/instrument-serif';
import { AppWindow } from './components/AppWindow';
import { Backdrop } from './components/Backdrop';
import { Features } from './components/Features';
import { Hero } from './components/Hero';
import { LastCall, SiteFooter } from './components/LastCall';
import { Numbers } from './components/Numbers';
import { Pricing } from './components/Pricing';
import { Questions } from './components/Questions';
import { SiteHeader } from './components/SiteHeader';
import { Teams } from './components/Teams';

// Aurora: a launch page as an app's screen, a component per part of it, in components/. What it says
// is in lib/content.ts. Colors like bg-panel and text-soft, and the fonts, come from
// kbach.config.js; the colors follow the phone's dark mode by themselves. Gradients, blur and fonts
// are Expo's own packages; the drawn parts are react-native-svg.
export default function App() {
  const [ready] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    InstrumentSerif_400Regular,
    InstrumentSerif_400Regular_Italic,
  });
  return (
    <SafeAreaProvider>
      <View className="flex-1 bg-canvas">{ready && <Page />}</View>
    </SafeAreaProvider>
  );
}

function Page() {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const scroll = useRef<ScrollView>(null);
  // where each part starts, measured as it's laid out: the menu goes there
  const [tops] = useState(() => new Map<string, number>());
  const [scrolled, setScrolled] = useState(false);
  const [seen, setSeen] = useState<string[]>([]);

  const place = (name: string) => (e: { nativeEvent: { layout: { y: number } } }) => {
    tops.set(name, e.nativeEvent.layout.y);
  };
  const go = (name: string) =>
    scroll.current?.scrollTo({ y: (tops.get(name) ?? 0) - 24, animated: true });
  // a part counts as seen once its first lines are on the screen
  const onScroll = (y: number) => {
    setScrolled(y > 8);
    const now = [...tops].filter(([, top]) => top < y + height * 0.8).map(([name]) => name);
    if (now.some((name) => !seen.includes(name))) setSeen([...new Set([...seen, ...now])]);
  };

  return (
    <>
      <Backdrop />
      <ScrollView
        ref={scroll}
        onScroll={(e) => onScroll(e.nativeEvent.contentOffset.y)}
        scrollEventThrottle={32}
      >
        <View
          style={{ paddingTop: insets.top + 112, paddingBottom: insets.bottom }}
          className="w-full max-w-xl self-center"
        >
          <Hero go={go} />
          <View onLayout={place('product')}>
            <AppWindow />
          </View>
          <Teams />
          <View onLayout={place('features')}>
            <Features seen={seen.includes('features')} />
          </View>
          <View onLayout={place('numbers')}>
            <Numbers seen={seen.includes('numbers')} />
          </View>
          <View onLayout={place('pricing')}>
            <Pricing />
          </View>
          <View onLayout={place('faq')}>
            <Questions />
          </View>
          <LastCall go={go} />
          <SiteFooter />
        </View>
      </ScrollView>
      <SiteHeader scrolled={scrolled} go={go} />
    </>
  );
}
