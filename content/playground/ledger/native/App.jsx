import { useState } from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';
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
import { Sidebar, SidebarDrawer } from './components/Sidebar';
import { SpendingDonut } from './components/SpendingDonut';
import { StatCard } from './components/StatCard';
import { TopBar } from './components/TopBar';
import { Transactions } from './components/Transactions';

// Ledger: a finance dashboard. App only lays out the screen; each part is a component in
// components/, the numbers are in lib/data.ts, and the formatting and chart math in lib/. Colors
// like bg-surface and text-muted, and the fonts, come from kbach.config.js; the colors follow the
// phone's dark mode by themselves. SafeAreaView keeps the screen clear of the status bar
// and the camera.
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
      <View className="flex-1 flex-row bg-canvas">{ready && <Dashboard />}</View>
    </SafeAreaProvider>
  );
}

function Dashboard() {
  const [menu, setMenu] = useState(false);
  // the menu: always there on a wide screen, a drawer on a narrow one
  const wide = useWindowDimensions().width >= 1024;
  return (
    <>
      {wide && <Sidebar />}
      <SafeAreaView edges={wide ? ['top', 'right'] : ['top', 'left', 'right']} className="flex-1">
        {/* (above the ScrollView: it stays while the rest scrolls) */}
        <TopBar onMenu={() => setMenu(true)} />
        <ScrollView keyboardShouldPersistTaps="handled">
          <SafeAreaView edges={['bottom']}>
            <View className="gap-6 p-5 sm:p-8">
              <View className="gap-4 sm:flex-row sm:flex-wrap">
                {STATS.map((s, i) => (
                  <Appear
                    key={s.label}
                    delay={i * 75}
                    className="sm:grow sm:basis-[40%] xl:basis-[20%]"
                  >
                    <StatCard stat={s} />
                  </Appear>
                ))}
              </View>
              <View className="gap-4 xl:flex-row">
                <RevenueChart months={MONTHS} />
                <SpendingDonut categories={CATEGORIES} />
              </View>
              <Transactions items={TRANSACTIONS} />
            </View>
          </SafeAreaView>
        </ScrollView>
      </SafeAreaView>
      <SidebarDrawer open={menu && !wide} onClose={() => setMenu(false)} />
    </>
  );
}
