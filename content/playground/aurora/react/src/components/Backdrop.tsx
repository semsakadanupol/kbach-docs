/** The aurora: three blurred lights drifting behind everything, over a fading grid. */
export function Backdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden *:absolute"
    >
      <div className="-top-48 left-[8%] size-[40rem] animate-drift rounded-full bg-violet-4/40 blur-[120px] dark:bg-violet-8/40" />
      <div className="top-16 right-[4%] size-[32rem] animate-drift-slow rounded-full bg-fuchsia-3/40 blur-[120px] dark:bg-fuchsia-8/30" />
      <div className="top-[45%] left-[38%] size-[26rem] animate-drift rounded-full bg-amber-3/40 blur-[120px] [animation-delay:-8s] dark:bg-amber-7/15" />
      <div className="inset-0 bg-[linear-gradient(to_right,rgb(127_127_127/0.09)_1px,transparent_1px),linear-gradient(to_bottom,rgb(127_127_127/0.09)_1px,transparent_1px)] bg-size-[56px_56px] mask-b-from-10% mask-b-to-60%" />
    </div>
  );
}
