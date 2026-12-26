import { useState } from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';
import { clsx } from '@kbach/react-native';
import type { PayCard } from '../lib/data';
import { PaymentCard } from './PaymentCard';

const GAP = 12;
/** The screen's column at most (App's max-w-lg): a card keeps a card's shape on a tablet. */
const COLUMN = 512;

/** The cards, one column-wide page each, swiped sideways; the dots follow. */
export function CardCarousel({ cards }: { cards: PayCard[] }) {
  const { width } = useWindowDimensions();
  const cardWidth = Math.min(width, COLUMN) - 40;
  const [page, setPage] = useState(0);
  return (
    <View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={cardWidth + GAP}
        decelerationRate="fast"
        onScroll={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / (cardWidth + GAP)))}
        scrollEventThrottle={16}
      >
        <View style={{ gap: GAP }} className="flex-row px-5">
          {cards.map((c) => (
            <PaymentCard key={c.id} card={c} width={cardWidth} />
          ))}
        </View>
      </ScrollView>
      <View className="mt-4 flex-row justify-center gap-1.5">
        {cards.map((c, i) => (
          <View
            key={c.id}
            className={clsx('h-1.5 rounded-full', i === page ? 'w-6 bg-ink' : 'w-1.5 bg-dim/40')}
          />
        ))}
      </View>
    </View>
  );
}
