/** The studio's name, the page's parts (a line runs under each on hover), and the way in. */
export function SiteHeader() {
  return (
    <header className="mx-auto flex max-w-7xl items-center justify-between px-safe-or-6 py-6">
      <a href="#" className="tap flex items-center gap-3">
        <span className="grid size-9 place-items-center rounded-full bg-ink font-serif text-lg text-bone italic">
          N
        </span>
        <span className="text-sm leading-tight font-semibold">
          Atelier
          <span className="block font-normal text-ash">Nord</span>
        </span>
      </a>
      <nav className="hidden gap-10 text-sm md:flex">
        {['Work', 'Approach', 'Journal', 'Contact'].map((part) => (
          <a
            key={part}
            href={'#' + part.toLowerCase()}
            className="relative after:(absolute -bottom-1 left-0 h-px w-0 bg-ink transition-all) hover:after:w-full"
          >
            {part}
          </a>
        ))}
      </nav>
      <a
        href="#contact"
        className="rounded-full border border-ink px-5 py-2 text-sm font-semibold transition hover:(bg-ink text-bone) pointer-coarse:py-3"
      >
        Start a project
      </a>
    </header>
  );
}
