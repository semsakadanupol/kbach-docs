// The tickets.

export interface Ticket {
  name: string;
  price: string;
  text: string;
  best?: boolean;
}

export const TICKETS: Ticket[] = [
  {
    name: 'Two days',
    price: '€390',
    text: 'Talks on Thursday and Friday, lunches, the party.',
  },
  {
    name: 'Full pass',
    price: '€590',
    text: 'All three days, any workshop, the rooftop, the boat on Saturday.',
    best: true,
  },
  {
    name: 'Online',
    price: '€90',
    text: 'Every talk live, then on demand for a year.',
  },
];
