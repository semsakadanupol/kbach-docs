import { useRef } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {
  Fraunces_300Light,
  Fraunces_300Light_Italic,
  Fraunces_400Regular,
  Fraunces_400Regular_Italic,
  useFonts,
} from '@expo-google-fonts/fraunces';
import { Manrope_400Regular, Manrope_600SemiBold } from '@expo-google-fonts/manrope';
import { Approach } from './components/Approach';
import { ContactForm } from './components/ContactForm';
import { Hero } from './components/Hero';
import { Journal } from './components/Journal';
import { SiteFooter, SiteHeader } from './components/SiteHeader';
import { Work } from './components/Work';

// Atelier Nord: an architecture studio. Each part is a component in components/; the work, the
// studio's way of working and its journal are in data/. bone, ink, ash, seam and clay, and the
// fonts, come from kbach.config.js (the colors follow the phone's dark mode by themselves); kicker,
// title and small are its compose names. SafeAreaView keeps the screen clear of the status bar.
export default function App() {
  const [ready] = useFonts({
    Fraunces_300Light,
    Fraunces_300Light_Italic,
    Fraunces_400Regular,
    Fraunces_400Regular_Italic,
    Manrope_400Regular,
    Manrope_600SemiBold,
  });
  return (
    <SafeAreaProvider>
      <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-bone">
        {ready && <Studio />}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function Studio() {
  const scroll = useRef<ScrollView>(null);
  // where the work and the form start, measured as they're laid out: the buttons go there
  const tops = useRef({ work: 0, contact: 0 });
  const go = (part: 'work' | 'contact') =>
    scroll.current?.scrollTo({ y: tops.current[part], animated: true });
  return (
    <ScrollView ref={scroll} keyboardShouldPersistTaps="handled">
      {/* (on a tablet, a column in the middle) */}
      <View className="w-full max-w-2xl self-center">
        <SiteHeader onStart={() => go('contact')} />
        <Hero onWork={() => go('work')} />
        <View onLayout={(e) => (tops.current.work = e.nativeEvent.layout.y)}>
          <Work />
        </View>
        <Approach />
        <Journal />
        <View onLayout={(e) => (tops.current.contact = e.nativeEvent.layout.y)}>
          <ContactForm />
        </View>
        <SiteFooter />
      </View>
    </ScrollView>
  );
}
