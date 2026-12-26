import { useRef, useState } from 'react';
import { Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { clsx } from '@kbach/react-native';
import type { PayCard } from '../lib/data';
import { PaymentCard } from './PaymentCard';

const GAP = 12;
const PADDING = 20;
/** The screen's column at most (App's max-w-lg), and a card at most: it keeps a card's shape. */
const COLUMN = 512;
const CARD = 384;

/** The cards in a row that snaps card by card. The dots follow it, and go to a card. */
export function CardCarousel({ cards }: { cards: PayCard[] }) {
  const { width } = useWindowDimensions();
  const { left, right } = useSafeAreaInsets();
  const view = Math.min(width - left - right, COLUMN);
  const card = Math.min((view - PADDING * 2) * 0.88, CARD);
  // on a tablet the row still runs to the screen's sides, past the column
  const beside = (width - left - right - view) / 2;
  // how far it scrolls: the last card stops at the right side
  const end = Math.max(1, cards.length * (card + GAP) - GAP + PADDING * 2 - view);
  const row = useRef<ScrollView>(null);
  const [page, setPage] = useState(0);
  return (
    <View aria-label="Cards">
      <ScrollView
        ref={row}
        style={{ marginHorizontal: -beside }}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={card + GAP}
        decelerationRate="fast"
        onScroll={(e) =>
          setPage(Math.round((e.nativeEvent.contentOffset.x / end) * (cards.length - 1)))
        }
        scrollEventThrottle={16}
      >
        <View style={{ gap: GAP, paddingHorizontal: PADDING + beside }} className="flex-row pb-6">
          {cards.map((c) => (
            <PaymentCard key={c.id} card={c} width={card} />
          ))}
        </View>
      </ScrollView>
      <View className="-mt-3 flex-row justify-center">
        {cards.map((c, i) => (
          <Pressable
            key={c.id}
            onPress={() => row.current?.scrollTo({ x: (end * i) / (cards.length - 1) })}
            aria-label={'Show ' + c.label}
            aria-selected={i === page}
            className="h-11 min-w-11 items-center justify-center"
          >
            <View
              className={clsx('h-1.5 rounded-full', i === page ? 'w-6 bg-ink' : 'w-1.5 bg-dim/40')}
            />
          </Pressable>
        ))}
      </View>
    </View>
  );
}
