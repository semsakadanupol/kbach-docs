import { useRef, useState } from 'react';
import { ScrollView, StatusBar, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {
  Fraunces_300Light,
  Fraunces_300Light_Italic,
  Fraunces_400Regular,
  Fraunces_400Regular_Italic,
  useFonts,
} from '@expo-google-fonts/fraunces';
import { Manrope_400Regular, Manrope_600SemiBold } from '@expo-google-fonts/manrope';
import { useTheme } from '@kbach/react-native';
import type { Part } from './data/parts';
import { Approach } from './components/Approach';
import { ContactForm } from './components/ContactForm';
import { Hero } from './components/Hero';
import { Journal } from './components/Journal';
import { Section, type Place } from './components/Section';
import { SiteFooter, SiteHeader } from './components/SiteHeader';
import { SiteMenu } from './components/SiteMenu';
import { Work } from './components/Work';

// Atelier Nord: an architecture studio. Each part is a component in components/; the work, the
// studio's way of working and its journal are in data/. bone, ink, ash, seam and clay, and the
// fonts, come from kbach.config.js (the colors follow the phone's dark mode by themselves); kicker,
// title and small are its compose names. SafeAreaView keeps the screen clear of the status bar.
// The header is above the ScrollView, so it stays while the rest scrolls.
export default function App() {
  const [ready] = useFonts({
    Fraunces_300Light,
    Fraunces_300Light_Italic,
    Fraunces_400Regular,
    Fraunces_400Regular_Italic,
    Manrope_400Regular,
    Manrope_600SemiBold,
  });
  return <SafeAreaProvider>{ready && <Studio />}</SafeAreaProvider>;
}

function Studio() {
  const { isDark } = useTheme();
  const scroll = useRef<ScrollView>(null);
  const [menu, setMenu] = useState(false);
  // where each part is, measured as it's laid out: the menu and the buttons go there
  const places = useRef<Partial<Record<Part, Place>>>({});
  const onPlace = (part: Part, place: Place) => {
    places.current[part] = place;
  };
  const go = (part: Part) => {
    setMenu(false);
    scroll.current?.scrollTo({ y: places.current[part]?.y ?? 0, animated: true });
  };
  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-bone">
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <View className="flex-1">
        <Section className="border-b border-seam">
          <SiteHeader menu={menu} onMenu={() => setMenu(!menu)} onPick={go} />
        </Section>
        <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" className="flex-1 bg-bone">
          <Section>
            <Hero onWork={() => go('Work')} />
          </Section>
          <Section part="Work" onPlace={onPlace}>
            <Work />
          </Section>
          <Section part="Approach" onPlace={onPlace} className="border-y border-seam bg-ink">
            <Approach />
          </Section>
          <Section part="Journal" onPlace={onPlace}>
            <Journal />
          </Section>
          <Section part="Contact" onPlace={onPlace}>
            <ContactForm />
            <SiteFooter />
          </Section>
        </ScrollView>
        <SiteMenu open={menu} onPick={go} />
      </View>
    </SafeAreaView>
  );
}
