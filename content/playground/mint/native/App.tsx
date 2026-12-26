import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {
  Manrope_600SemiBold,
  Manrope_700Bold,
  Manrope_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/manrope';
import { CARDS } from './lib/data';
import { BalanceHeader } from './components/BalanceHeader';
import { CardCarousel } from './components/CardCarousel';
import { QuickActions } from './components/QuickActions';
import { ActivityList } from './components/ActivityList';
import { SendSheet } from './components/SendSheet';

// Mint: a wallet's home screen. Each part is a component in components/; the cards, people and
// payments are in lib/data.ts. Colors like bg-panel and text-dim, and the fonts, come from
// kbach.config.js; the colors follow the phone's dark mode by themselves. SafeAreaView keeps the screen clear of the status bar
// and the camera; the send sheet keeps clear of the home bar.
export default function App() {
  const [ready] = useFonts({ Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold });
  return (
    <SafeAreaProvider>
      <View className="flex-1 bg-screen">{ready && <Home />}</View>
    </SafeAreaProvider>
  );
}

function Home() {
  const [sending, setSending] = useState(false);
  const total = CARDS.reduce((sum, c) => sum + c.balance, 0);
  return (
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1">
      <ScrollView>
        {/* (on a tablet, a phone's width, centered: COLUMN in CardCarousel) */}
        <View className="w-full max-w-lg self-center py-6">
          <View className="gap-7">
            <BalanceHeader total={total} />
            <CardCarousel cards={CARDS} />
            <QuickActions onSend={() => setSending(true)} />
          </View>
          <View className="mt-8">
            <ActivityList />
          </View>
        </View>
      </ScrollView>
      <SendSheet open={sending} onClose={() => setSending(false)} />
    </SafeAreaView>
  );
}
