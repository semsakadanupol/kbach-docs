import { useState } from 'react';
import { Text, View } from 'react-native';
import { TICKETS } from '../data/tickets';
import { Column } from './Column';
import { TicketCard } from './TicketCard';

/** The tickets, one of them chosen at most. */
export function Tickets() {
  const [chosen, setChosen] = useState('');
  return (
    <Column className="py-[81px]">
      <Text className="title">Tickets</Text>
      <View className="mt-[33px] gap-6">
        {TICKETS.map((t) => (
          <TicketCard
            key={t.name}
            ticket={t}
            chosen={t.name === chosen}
            onChoose={() => setChosen((name) => (name === t.name ? '' : t.name))}
          />
        ))}
      </View>
    </Column>
  );
}
