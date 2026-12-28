import { useState } from 'react';
import { CATEGORIES, MONTHS, STATS, TRANSACTIONS } from './lib/data';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { StatCard } from './components/StatCard';
import { RevenueChart } from './components/RevenueChart';
import { SpendingDonut } from './components/SpendingDonut';
import { Transactions } from './components/Transactions';

// Ledger: a finance dashboard. App only lays out the page; each part is a component in
// components/, the numbers are in lib/data.ts, and the formatting and chart math in lib/.
// Colors like bg-surface and text-muted come from kbach.config.js and follow dark mode by
// themselves; card, icon-btn and segment are its compose names. The safe classes keep the
// page clear of a phone's notch and home bar (index.html's viewport-fit=cover); the top bar
// stays at the top, its color behind the status bar.
export default function App() {
  const [menu, setMenu] = useState(false);
  return (
    <div className="flex min-h-screen pr-safe pb-safe pl-safe lg:pl-0">
      <Sidebar open={menu} onClose={() => setMenu(false)} />
      <main className="min-w-0 flex-1">
        <TopBar onMenu={() => setMenu(true)} />
        <div className="space-y-6 p-5 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 stagger-75 *:animate-fade-in-up">
            {STATS.map((s) => (
              <StatCard key={s.label} stat={s} />
            ))}
          </div>
          <div className="grid gap-4 xl:grid-cols-3">
            <div className="xl:col-span-2">
              <RevenueChart months={MONTHS} />
            </div>
            <SpendingDonut categories={CATEGORIES} />
          </div>
          <Transactions items={TRANSACTIONS} />
        </div>
      </main>
    </div>
  );
}
