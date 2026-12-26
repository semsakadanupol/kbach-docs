/** A small number with its unit, on the dark hero card. */
export function StatPill({ value, unit }: { value: string; unit: string }) {
  return (
    <div className="flex flex-col-reverse items-center rounded-2xl bg-white/8 py-3">
      <dt className="mt-0.5 text-[11px] font-medium text-white/50">{unit}</dt>
      <dd className="m-0 text-lg font-bold tabular-nums">{value}</dd>
    </div>
  );
}
