import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { CARDS } from './lib/data';
import { BalanceHeader } from './components/BalanceHeader';
import { CardCarousel } from './components/CardCarousel';
import { QuickActions } from './components/QuickActions';
import { ActivityList } from './components/ActivityList';
import { SendSheet } from './components/SendSheet';

// Mint: a wallet's home screen. Each part is a component in components/; the cards, people and
// payments are in lib/data.ts. Colors like bg-panel and text-dim come from kbach.config.js and
// follow the phone's dark mode by themselves. SafeAreaView keeps the screen clear of the status bar
// and the camera; the send sheet keeps clear of the home bar.
export default function App() {
  return (
    <SafeAreaProvider>
      <Home />
    </SafeAreaProvider>
  );
}

function Home() {
  const [sending, setSending] = useState(false);
  const total = CARDS.reduce((sum, c) => sum + c.balance, 0);
  return (
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-screen">
      <ScrollView>
        {/* (on a tablet, a phone's width, centered: COLUMN in CardCarousel) */}
        <View className="w-full max-w-lg gap-7 self-center pt-4 pb-12">
          <BalanceHeader total={total} />
          <CardCarousel cards={CARDS} />
          <QuickActions onSend={() => setSending(true)} />
          <ActivityList />
        </View>
      </ScrollView>
      <SendSheet open={sending} onClose={() => setSending(false)} />
    </SafeAreaView>
  );
}
