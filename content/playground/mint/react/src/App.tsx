import { useCallback, useState } from 'react';
import { CARDS } from './lib/data';
import { BalanceHeader } from './components/BalanceHeader';
import { CardCarousel } from './components/CardCarousel';
import { QuickActions } from './components/QuickActions';
import { ActivityList } from './components/ActivityList';
import { SendSheet } from './components/SendSheet';

// Mint: a wallet. Each part is a component in components/; the cards, people and payments are in
// lib/data.ts. One column on a phone, two on a wide screen. Colors like bg-panel and text-dim come
// from kbach.config.js and follow dark mode by themselves. The safe classes keep the page clear of a
// phone's notch and home bar (index.html's viewport-fit=cover).
export default function App() {
  const [sending, setSending] = useState(false);
  const close = useCallback(() => setSending(false), []);
  const total = CARDS.reduce((sum, c) => sum + c.balance, 0);
  return (
    <div className="min-h-screen px-safe pt-safe pb-safe">
      <main className="mx-auto grid max-w-lg gap-8 py-6 lg:max-w-5xl lg:grid-cols-[1fr_24rem] lg:items-start lg:gap-12 lg:py-14">
        <div className="min-w-0 space-y-7">
          <BalanceHeader total={total} />
          <CardCarousel cards={CARDS} />
          <QuickActions onSend={() => setSending(true)} />
        </div>
        <ActivityList />
      </main>
      <SendSheet open={sending} onClose={close} />
    </div>
  );
}
