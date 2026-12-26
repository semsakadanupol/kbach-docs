import { Icon, type IconName } from '@kbach/icons/react';

const ACTIONS: { label: string; icon: IconName }[] = [
  { label: 'Send', icon: 'arrow-up-right' },
  { label: 'Request', icon: 'arrow-down-left' },
  { label: 'Top up', icon: 'plus' },
  { label: 'More', icon: 'more-horizontal' },
];

/** Four round buttons under the cards; the first, Send, is filled and opens the send sheet. */
export function QuickActions({ onSend }: { onSend: () => void }) {
  return (
    <div className="flex justify-between px-6 sm:justify-start sm:gap-8">
      {ACTIONS.map((a, i) => (
        <button
          key={a.label}
          onClick={i === 0 ? onSend : undefined}
          className="group flex flex-col items-center gap-2 text-xs font-bold"
        >
          <span className="grid size-14 place-items-center rounded-full bg-panel transition group-first:(bg-mint text-white) group-hover:-translate-y-0.5 group-active:scale-90 dark:group-first:text-black">
            <Icon name={a.icon} className="size-6" />
          </span>
          {a.label}
        </button>
      ))}
    </div>
  );
}
