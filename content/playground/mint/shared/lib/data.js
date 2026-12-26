// The wallet's cards, people and spending, as a bank's API might send them.

export const CARDS = [
  { id: 'c1', label: 'Everyday', last4: '4021', balance: 8420.2, tone: 'mint' },
  { id: 'c2', label: 'Savings', last4: '7788', balance: 3560, tone: 'night' },
  { id: 'c3', label: 'Travel', last4: '1290', balance: 500, tone: 'coral' },
];

export const CONTACTS = [
  { name: 'Maya', initials: 'MC', tone: 'amber' },
  { name: 'Theo', initials: 'TP', tone: 'sky' },
  { name: 'Ines', initials: 'ID', tone: 'rose' },
  { name: 'Kofi', initials: 'KM', tone: 'violet' },
];

export const ACTIVITY = [
  {
    title: 'Today',
    data: [
      { id: 1, name: 'Blue Bottle', detail: 'Coffee · 8:42', emoji: '☕', amount: -5.4 },
      { id: 2, name: 'Maya Chen', detail: 'Dinner split', emoji: '🍜', amount: 32 },
    ],
  },
  {
    title: 'Yesterday',
    data: [
      { id: 3, name: 'Uber', detail: 'Ride · 23:10', emoji: '🚕', amount: -18.9 },
      { id: 4, name: 'Spotify', detail: 'Subscription', emoji: '🎧', amount: -10.99 },
      { id: 5, name: 'Salary', detail: 'Northwind Studio', emoji: '💼', amount: 4200 },
    ],
  },
];
