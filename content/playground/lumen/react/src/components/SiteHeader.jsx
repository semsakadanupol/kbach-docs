/** The name, the page's parts and the tickets, always in reach (sticky). */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-rule bg-paper/85 px-safe backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
        <a href="#" className="tap font-mono text-sm font-semibold tracking-tight">
          LUMEN<span className="text-dim">/27</span>
        </a>
        <nav className="hidden gap-8 text-sm text-dim md:flex *:transition *:hover:text-ink">
          <a href="#speakers">Speakers</a>
          <a href="#schedule">Schedule</a>
          <a href="#tickets">Tickets</a>
          <a href="#venue">Venue</a>
        </nav>
        <a
          href="#tickets"
          className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-paper transition hover:(bg-volt text-black) pointer-coarse:py-3"
        >
          Get tickets
        </a>
      </div>
    </header>
  );
}
