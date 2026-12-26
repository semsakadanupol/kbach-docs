import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {
  Geist_400Regular,
  Geist_500Medium,
  Geist_600SemiBold,
  useFonts,
} from '@expo-google-fonts/geist';
import { GeistMono_400Regular, GeistMono_500Medium } from '@expo-google-fonts/geist-mono';
import { CATEGORIES, MONTHS, STATS, TRANSACTIONS } from './lib/data';
import { Appear } from './components/Appear';
import { RevenueChart } from './components/RevenueChart';
import { Sidebar } from './components/Sidebar';
import { SpendingDonut } from './components/SpendingDonut';
import { StatCard } from './components/StatCard';
import { TopBar } from './components/TopBar';
import { Transactions } from './components/Transactions';

// Ledger: a finance dashboard. App only lays out the screen; each part is a component in
// components/, the numbers are in lib/data.ts, and the formatting and chart math in lib/. Colors
// like bg-surface and text-muted, and the fonts, come from kbach.config.js; the colors follow the
// phone's dark mode by themselves. SafeAreaView keeps the screen clear of the status bar.
export default function App() {
  const [ready] = useFonts({
    Geist_400Regular,
    Geist_500Medium,
    Geist_600SemiBold,
    GeistMono_400Regular,
    GeistMono_500Medium,
  });
  return (
    <SafeAreaProvider>
      <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-canvas">
        {ready && <Dashboard />}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function Dashboard() {
  const [menu, setMenu] = useState(false);
  return (
    <>
      <ScrollView keyboardShouldPersistTaps="handled">
        {/* (on a tablet, a column in the middle) */}
        <SafeAreaView edges={['bottom']} className="w-full max-w-2xl gap-6 self-center p-5">
          <TopBar onMenu={() => setMenu(true)} />
          <View className="gap-4">
            {STATS.map((s, i) => (
              <Appear key={s.label} delay={i * 75}>
                <StatCard stat={s} />
              </Appear>
            ))}
          </View>
          <View className="gap-4">
            <RevenueChart months={MONTHS} />
            <SpendingDonut categories={CATEGORIES} />
          </View>
          <Transactions items={TRANSACTIONS} />
        </SafeAreaView>
      </ScrollView>
      <Sidebar open={menu} onClose={() => setMenu(false)} />
    </>
  );
}
