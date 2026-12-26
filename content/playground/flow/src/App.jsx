import { COLUMNS } from './lib/board';
import { useBoard } from './hooks/useBoard';
import { Toolbar } from './components/Toolbar';
import { Column } from './components/Column';

// Flow: a project board. The cards and every change to them are in lib/board.ts (a reducer);
// hooks/useBoard.ts keeps them with the filter and the drag; each part of the screen is a
// component in components/. Colors like bg-lane and text-muted come from kbach.config.js and
// follow dark mode by themselves; pill and tool-btn are its compose names. px-safe and pb-safe
// keep the board clear of a phone's notch and home bar (index.html's viewport-fit=cover).
export default function App() {
  const board = useBoard();
  return (
    <div className="flex min-h-screen flex-col px-safe pb-safe">
      <Toolbar board={board} />
      <main className="flex flex-1 items-start gap-4 overflow-x-auto p-6 stagger-75 *:animate-fade-in-up">
        {COLUMNS.map((c) => (
          <Column key={c.id} id={c.id} title={c.title} board={board} />
        ))}
      </main>
    </div>
  );
}
