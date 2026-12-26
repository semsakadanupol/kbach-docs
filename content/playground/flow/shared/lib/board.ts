// The board's data and every change to it, as a reducer: useBoard (hooks/useBoard.ts) keeps it,
// the components only dispatch.

export type Label = 'design' | 'build' | 'bug' | 'research' | 'launch';
export type ColumnId = 'backlog' | 'doing' | 'review' | 'done';

export interface Person {
  name: string;
  initials: string;
  tone: 'amber' | 'sky' | 'rose' | 'emerald' | 'violet';
}

export interface Task {
  id: string;
  title: string;
  column: ColumnId;
  labels: Label[];
  people: Person[];
  /** done / total subtasks */
  steps?: [number, number];
  due?: string;
  late?: boolean;
  comments?: number;
}

export const COLUMNS: { id: ColumnId; title: string }[] = [
  { id: 'backlog', title: 'Backlog' },
  { id: 'doing', title: 'In progress' },
  { id: 'review', title: 'In review' },
  { id: 'done', title: 'Done' },
];

export const LABELS: Label[] = ['design', 'build', 'bug', 'research', 'launch'];

const MAYA: Person = { name: 'Maya Chen', initials: 'MC', tone: 'amber' };
const THEO: Person = { name: 'Theo Park', initials: 'TP', tone: 'sky' };
const INES: Person = { name: 'Ines Duarte', initials: 'ID', tone: 'rose' };
const KOFI: Person = { name: 'Kofi Mensah', initials: 'KM', tone: 'emerald' };

export const PEOPLE = [MAYA, THEO, INES, KOFI];

export const TASKS: Task[] = [
  {
    id: 't1',
    title: 'Interview five beta teams about onboarding',
    column: 'backlog',
    labels: ['research'],
    people: [INES],
    due: 'Jan 9',
    comments: 2,
  },
  {
    id: 't2',
    title: 'Dark mode for the settings screens',
    column: 'backlog',
    labels: ['design', 'build'],
    people: [MAYA, KOFI],
    steps: [0, 4],
  },
  {
    id: 't3',
    title: 'Press kit and launch post',
    column: 'backlog',
    labels: ['launch'],
    people: [THEO],
    due: 'Jan 14',
  },
  {
    id: 't4',
    title: 'New pricing page',
    column: 'doing',
    labels: ['design'],
    people: [MAYA, INES],
    steps: [3, 5],
    due: 'Dec 28',
    comments: 8,
  },
  {
    id: 't5',
    title: 'Sync stops after the laptop sleeps',
    column: 'doing',
    labels: ['bug'],
    people: [KOFI],
    due: 'Dec 23',
    late: true,
    comments: 5,
  },
  {
    id: 't6',
    title: 'Search: rank by recent edits',
    column: 'doing',
    labels: ['build'],
    people: [THEO, KOFI],
    steps: [1, 3],
  },
  {
    id: 't7',
    title: 'Onboarding checklist',
    column: 'review',
    labels: ['design', 'build'],
    people: [MAYA],
    steps: [6, 6],
    comments: 3,
  },
  {
    id: 't8',
    title: 'Crash when pasting a long table',
    column: 'review',
    labels: ['bug'],
    people: [THEO],
  },
  {
    id: 't9',
    title: 'Waitlist emails',
    column: 'done',
    labels: ['launch'],
    people: [INES, THEO],
    steps: [4, 4],
  },
  { id: 't10', title: 'Competitor teardown', column: 'done', labels: ['research'], people: [INES] },
];

export type Action =
  | { type: 'move'; id: string; to: ColumnId; before?: string }
  | { type: 'add'; column: ColumnId; title: string };

let added = 0;

export function boardReducer(tasks: Task[], action: Action): Task[] {
  switch (action.type) {
    case 'move': {
      const task = tasks.find((t) => t.id === action.id);
      if (!task || action.id === action.before) return tasks;
      const rest = tasks.filter((t) => t.id !== action.id);
      const moved = { ...task, column: action.to };
      const at = action.before ? rest.findIndex((t) => t.id === action.before) : -1;
      // dropped on a card: before it; on the column's empty space: at its end
      if (at >= 0) return [...rest.slice(0, at), moved, ...rest.slice(at)];
      const last = rest.map((t) => t.column).lastIndexOf(action.to);
      return [...rest.slice(0, last + 1), moved, ...rest.slice(last + 1)];
    }
    case 'add':
      return [
        ...tasks,
        { id: 'new' + ++added, title: action.title, column: action.column, labels: [], people: [] },
      ];
  }
}
