"use client";

import { useState, type ReactNode } from "react";
import { clsx, defaultTheme } from "@kbach/react";
import { KBACH_VERSION, NAV } from "../lib/docs";
import { SiteLink } from "./SiteLink";
import { usePageInfo } from "./site/SiteData";
import { CopyButton } from "./CopyButton";
import { BrandIcon, type Brand } from "./BrandIcon";
import { Reveal } from "./Motion";
import { WorksWith } from "./WorksWith";
import { ArrowRightIcon, ChevronRightIcon, GitHubIcon, PlayIcon } from "./icons";
import { GITHUB } from "../lib/site";

// The home page (/). It shows what Kbach does: the map of what it works with, a class read word by
// word, the palette, the icons, a mistake being caught, the three ways in, and the docs' contents. Each
// section has its own form.
//
// Everything shown is real: tests/e2e/home.mjs checks the words and the warning against the engine.
//
// Code to show is in plain strings, never template literals: the build plugin reads template
// literals and className=, and these are text, not classes for this page.

/** A class read word by word: what before the colon means, and what the word sets. */
export const WORDS: { variant?: string; utility: string; means: string }[] = [
  { utility: "p-6", means: "24px of padding on every side" },
  { utility: "rounded-2xl", means: "Corners rounded by 16px" },
  { utility: "bg-blue-6", means: "A blue background, shade 6 of 12" },
  { variant: "md:", utility: "p-10", means: "40px of padding, from 768px wide" },
  { variant: "dark:", utility: "bg-gray-10", means: "A dark gray background in dark mode" },
  { variant: "hover:", utility: "opacity-90", means: "90% opacity under the pointer" },
];

/** The palette strip's columns: the grays, then the colors around the wheel. */
const FAMILIES = [
  "gray", "slate", "zinc", "neutral", "stone", "taupe", "mauve", "mist", "olive",
  "red", "orange", "amber", "yellow", "lime", "green", "emerald", "teal", "cyan",
  "sky", "blue", "indigo", "violet", "purple", "fuchsia", "pink", "rose",
];
const SHADES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

const PLATFORMS: { brand: Brand; name: string; text: string; command: string; prompt: string; href: string; link: string }[] = [
  {
    brand: "react",
    name: "React (web)",
    text: "Vite, Next.js or any PostCSS setup. A plugin writes a real CSS file when you build.",
    prompt: "$",
    command: "npm install @kbach/react",
    href: "/web",
    link: "Set up React",
  },
  {
    brand: "react",
    name: "React Native",
    text: "Android, iOS and Expo. A Babel plugin gives each element its style object as it renders.",
    prompt: "$",
    command: "npm install @kbach/react-native",
    href: "/react-native",
    link: "Set up React Native",
  },
  {
    brand: "html5",
    name: "Plain HTML",
    text: "One script tag from a CDN. No install, no build step, no React.",
    prompt: "<>",
    command: '<script src="https://cdn.jsdelivr.net/npm/@kbach/browser"></script>',
    href: "/plain-html",
    link: "Use the script",
  },
];

/** The class names and commands the home page's sentences mention. */
const CODE_IN_TEXT = /(bg-blue-\d+|npm run dev|npx @kbach\/cli ai)/;

/** A sentence with its class names and commands in code type, each kept on one line (a phone broke bg- / blue-1). */
function withCode(text: string): ReactNode[] {
  return text.split(CODE_IN_TEXT).map((part, i) =>
    i % 2 ? (
      <code key={i} className="font-mono text-[0.9em] whitespace-nowrap text-ink">
        {part}
      </code>
    ) : (
      part
    ),
  );
}

/** Where mistakes are caught (the terminal is shown beside the list). */
const CATCHERS = [
  "The terminal, while npm run dev runs (Vite, Next.js, PostCSS).",
  "VS Code: completion, hover and a wavy line under the class.",
  "The playground, with Fix all for the most common mistake.",
  "AI assistants: npx @kbach/cli ai gives them Kbach's rules.",
];

export const INIT_COMMAND = "npx @kbach/cli init";

// ---------------------------------------------------------------------------

/**
 * Every section after the hero, on one rhythm, like marks on a ruler: a line
 * above, 96px above and below, the same heading and intro, then 48px to the
 * content. Optional: something at the heading's right (a link).
 */
/**
 * A home page section: the title rises in as it scrolls into view, then the content (unless the
 * content reveals its own parts: `staggered`).
 *
 * Sections after the hero have content-visibility: auto, so the browser lays them out only near the
 * screen (counted as 900px tall, 600px from lg, until drawn). Not the `last` one or the footer: a
 * jump to the end must land at the real bottom (tests/e2e/back-to-top.mjs).
 */
function Section({ title, intro, aside, staggered, last, children }: { title?: ReactNode; intro?: ReactNode; aside?: ReactNode; staggered?: boolean; last?: boolean; children: ReactNode }) {
  return (
    <section className={clsx('border-t border-line py-24', !last && '[content-visibility:auto] [contain-intrinsic-size:auto_900px] lg:[contain-intrinsic-size:auto_600px]')}>
      {title && (
        <div data-reveal="" className="mb-12 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-balance text-ink sm:text-4xl">{title}</h2>
            {intro && <p className="mt-4 text-base leading-7 text-pretty text-muted">{intro}</p>}
          </div>
          {aside}
        </div>
      )}
      {staggered ? children : <div data-reveal="">{children}</div>}
    </section>
  );
}

/** The headline, in two colors. New words need a new `python scripts/fonts.py`: its letters have a font of their own. */
const HEADLINE = ["Write a class once.", "Style web, iOS, Android and HTML."];

function Hero() {
  const rise = `animate-[kbd-fade-up_800ms_cubic-bezier(0.22,1,0.36,1)_both]`;
  return (
    <section className="pt-14 pb-24 sm:pt-20">
      {/* the text, and beside it (below it on a narrow screen) what Kbach works with, as a map */}
      <div className="grid items-center gap-x-12 gap-y-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <p className={clsx("inline-flex items-center gap-2 font-mono text-xs text-muted", rise)}>
            <span className="size-1.5 rounded-full bg-gold" aria-hidden="true" />
            Open source · v{KBACH_VERSION}
          </p>
          <h1 className={clsx("mt-5 font-hero text-[2.6rem] leading-[1.03] font-semibold tracking-tight text-balance text-ink sm:text-6xl xl:text-7xl [animation-delay:80ms]", rise)}>
            {HEADLINE[0]}{" "}
            <span className="bg-linear-to-r from-bronze via-gold to-ember bg-clip-text text-transparent dark:from-gold dark:via-ember dark:to-[#f3e2b8]">
              {HEADLINE[1]}
            </span>
          </h1>
          <p className={clsx("mt-6 max-w-2xl text-lg leading-8 text-pretty text-muted [animation-delay:160ms]", rise)}>
            Kbach styles React, React Native and plain HTML pages with short class names. One Rust engine reads them, so a class means the same thing everywhere.
          </p>
          <div className={clsx("mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 [animation-delay:240ms]", rise)}>
            <SiteLink
              href="/introduction"
              className="group inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-accent-ink shadow-lg shadow-gold/25 transition hover:opacity-90 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:opacity-90"
            >
              Get started <ArrowRightIcon className="transition-transform group-hover:translate-x-0.5 group-active:translate-x-0.5" />
            </SiteLink>
            <SiteLink href="/playground" className="text-sm font-semibold text-ink underline decoration-gold/50 decoration-2 underline-offset-[6px] transition-colors hover:decoration-gold active:decoration-gold">
              Open the playground
            </SiteLink>
          </div>
          <div className={clsx("mt-8 [animation-delay:320ms]", rise)}>
            <div className="inline-flex max-w-full items-center gap-3 border-b border-line pb-2 font-mono text-sm">
              <span className="text-accent select-none" aria-hidden="true">
                $
              </span>
              <code data-init="" className="truncate text-ink">{INIT_COMMAND}</code>
              <CopyButton text={INIT_COMMAND} tone="page" className="shrink-0" />
            </div>
            <p className="mt-2 text-[13px] text-faint">Sets up Vite, Next.js, Expo or React Native: installs the package, adds the plugin, imports the CSS.</p>
          </div>
        </div>
        <div className={clsx("min-w-0 [animation-delay:200ms]", rise)}>
          <WorksWith />
        </div>
      </div>
    </section>
  );
}

/** A class read word by word. */
function Anatomy() {
  return (
    <Section staggered title="Read a class like a sentence" intro="Each word sets one thing. The part before a colon says when it applies; the number says how much.">
      <ol className="grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 lg:grid-cols-6">
        {WORDS.map((w) => (
          <li key={w.utility} data-word="">
            <Reveal>
              {/* one class never breaks across lines: smaller on a narrow phone instead, so the longest fits its column */}
              <code className="font-mono text-[13px] whitespace-nowrap text-ink min-[360px]:text-[15px] sm:text-lg lg:text-xl">
                {w.variant && <span className="text-accent">{w.variant}</span>}
                {w.utility}
              </code>
              <span className="mt-3 block h-0.5 w-full rounded-full bg-linear-to-r from-gold to-gold/10" aria-hidden="true" />
              <span className="mt-3 block text-sm leading-6 text-muted">{w.means}</span>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}

/** Every color family and shade, as one strip. */
function PaletteStrip() {
  const colors = defaultTheme.colors as Record<string, string>;
  return (
    <Section
      title="26 colors, 12 shades each"
      intro={withCode("Shade 1 is the lightest and 12 the darkest: bg-blue-1 to bg-blue-12. The same names work on every platform.")}
      aside={
        <SiteLink href="/colors" className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
          See every color <ArrowRightIcon />
        </SiteLink>
      }
    >
      <div className="grid grid-flow-col auto-cols-fr gap-0.5 sm:gap-1" aria-hidden="true">
        {FAMILIES.map((family) => (
          <div key={family} title={family} className="grid gap-0.5 sm:gap-1">
            {SHADES.map((shade) => (
              <span key={shade} data-swatch="" className="block h-3 rounded-[3px] sm:h-4 lg:h-5" style={{ backgroundColor: colors[family + "-" + shade] }} />
            ))}
          </div>
        ))}
      </div>
      <div className="mt-3 flex justify-between font-mono text-[11px] text-faint" aria-hidden="true">
        <span>gray</span>
        <span>rose</span>
      </div>
    </Section>
  );
}

/** The icons section's pictures, drawn on the server (src/app/_site/home.tsx): importing @kbach/icons here would put the whole set in this page's script. */
export type IconRows = { icons: number; logos: number; rows: { label: string; href: string; svgs: string[] }[] };

/** The same icons in each look, line under line, then the logos. A line opens the icons page on that look. */
function Icons({ icons, logos, rows }: IconRows) {
  return (
    <Section
      title="Kbach icons"
      intro={icons + " icons that each come in three looks and can move, and " + logos + " brand logos. For React, React Native and plain HTML."}
      aside={
        <SiteLink href="/kbach-icons" className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
          Browse Kbach icons <ArrowRightIcon />
        </SiteLink>
      }
    >
      <ul className="divide-y divide-line border-y border-line">
        {rows.map((row) => (
          <li key={row.label} data-icon-row="">
            <SiteLink href={row.href} className="group grid gap-y-4 py-5 text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:grid-cols-[7rem_minmax(0,1fr)] sm:items-center sm:py-6">
              <span className="text-sm font-semibold text-muted transition-colors group-hover:text-accent group-active:text-accent">{row.label}</span>
              {/* six on a phone, nine on a tablet, all twelve from lg */}
              <span className="grid grid-cols-6 items-center justify-items-center sm:grid-cols-9 lg:grid-cols-12" aria-hidden="true">
                {row.svgs.map((svg, i) => (
                  <span key={i} className={clsx("size-7", i >= 9 ? "hidden lg:block" : i >= 6 && "hidden sm:block")} dangerouslySetInnerHTML={{ __html: svg }} />
                ))}
              </span>
            </SiteLink>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/** Where a mistake gets its name, beside the terminal saying it. */
function Mistakes() {
  return (
    <section className="grid items-center gap-12 border-t border-line py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] [content-visibility:auto] [contain-intrinsic-size:auto_900px] lg:[contain-intrinsic-size:auto_600px]">
      <div data-reveal="">
        <h2 className="font-display text-3xl font-semibold tracking-tight text-balance text-ink sm:text-4xl">A wrong class gets a name, not a blank space</h2>
        <p className="mt-4 text-base leading-7 text-pretty text-muted">
          An unknown class would leave an element unstyled, without a word. Kbach says which class, and the one you meant, wherever you work:
        </p>
        <ul className="mt-6 space-y-3">
          {CATCHERS.map((c) => (
            <li key={c} className="flex gap-3 text-sm leading-6 text-ink/85">
              <span className="mt-2.5 size-1.5 shrink-0 rotate-45 bg-gold" aria-hidden="true" />
              <span>{withCode(c)}</span>
            </li>
          ))}
        </ul>
        <SiteLink href="/common-mistakes" className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
          Common mistakes <ArrowRightIcon />
        </SiteLink>
      </div>
      <Reveal>
        <Terminal />
      </Reveal>
    </section>
  );
}

/** The build plugin's real warning (vite-plugin/unknownClassWarnings.ts), as a terminal shows it. */
function Terminal() {
  return (
    <div className="overflow-hidden rounded-2xl bg-code font-mono text-[12.5px] leading-6 text-code-ink shadow-2xl shadow-black/20 ring-1 ring-white/5">
      <div className="flex items-center gap-2 border-b border-white/5 px-4 py-2.5 font-sans text-xs text-[#8e9ea5]">
        <span className="size-2.5 rounded-full bg-white/15" aria-hidden="true" />
        Terminal
      </div>
      <div data-terminal="" className="space-y-1 overflow-x-auto px-5 py-5">
        <p>
          <span className="text-[#e2c27f]">$</span> npm run dev
        </p>
        <p className="text-[#8e9ea5]">…</p>
        <p className="whitespace-pre-wrap">
          <span className="font-semibold text-[#a6dba1]">→ [Kbach]</span> <span className="text-[#8e9ea5]">Unknown class</span>{" "}
          <span className="text-[#e5a07e]">bg-blue-600</span> <span className="text-[#8e9ea5]">— did you mean</span> <span className="text-[#e5a07e]">bg-blue-7</span>
          <span className="text-[#8e9ea5]">? Kbach color shades run 1–12, not 50–950.</span>
        </p>
        <p className="pl-[2ch]">
          <span className="font-semibold">at</span> <span className="text-[#8fc7d9]">src/Card.tsx</span>
          <span className="text-[#a6dba1]">:4:28</span>
        </p>
      </div>
    </div>
  );
}

/** The three ways in, side by side, split by lines. */
function Platforms() {
  return (
    <Section title="Three ways in">
      {/* four rows shared by the three columns (subgrid): the names, texts, commands and links line up */}
      <div className="grid divide-y divide-line lg:grid-cols-3 lg:divide-x lg:divide-y-0">
        {PLATFORMS.map((p) => (
          <div key={p.name} data-platform="" className="min-w-0 py-8 first:pt-0 last:pb-0 lg:row-span-4 lg:grid lg:grid-rows-subgrid lg:px-8 lg:py-0 lg:first:pl-0 lg:last:pr-0">
            <p className="flex items-center gap-2.5 text-lg font-semibold text-ink">
              <BrandIcon brand={p.brand} className="text-xl" />
              {p.name}
            </p>
            <p className="mt-3 text-sm leading-6 text-muted">{p.text}</p>
            <div className="mt-5 flex min-w-0 items-center gap-2 font-mono text-[12.5px]">
              <span className="text-accent select-none" aria-hidden="true">
                {p.prompt}
              </span>
              <code className="min-w-0 flex-1 truncate text-ink">{p.command}</code>
              <CopyButton text={p.command} tone="page" className="shrink-0" />
            </div>
            <SiteLink href={p.href} className="mt-5 inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-accent">
              {p.link} <ArrowRightIcon />
            </SiteLink>
          </div>
        ))}
      </div>
    </Section>
  );
}

/** The docs as a book's table of contents: every part, numbered, with its pages. */
function Contents() {
  return (
    <Section title="Everything in the docs" intro="Seven parts, from the first install to the API.">
      <ol className="grid items-start gap-x-12 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {NAV.map((section, n) => (
          <Part key={section.title} number={n + 1} title={section.title} pages={section.pages} />
        ))}
      </ol>
    </Section>
  );
}

/** How many pages a part lists before "Show more": the contents stay compact. */
const SHOWN = 5;

/**
 * One part of the contents: its title, then its first pages, and the rest
 * behind "Show N more". The rest are in the page all along, only hidden, so
 * every page is still a link in the built HTML.
 */
function Part({ number, title, pages }: { number: number; title: string; pages: string[] }) {
  const [open, setOpen] = useState(false);
  // a part folds only when that hides two pages or more: a button for one line saves nothing
  const more = pages.length - SHOWN >= 2 ? pages.length - SHOWN : 0;
  const id = "part-" + number;
  return (
    <li data-part="">
      <div className="flex items-baseline gap-3 border-b border-line pb-3">
        <span className="font-mono text-sm text-accent">{String(number).padStart(2, "0")}</span>
        <SiteLink href={"/" + pages[0]} className="font-display text-xl font-semibold text-ink transition-colors hover:text-accent active:text-accent">
          {title}
        </SiteLink>
      </div>
      <ul id={id} className="mt-2 grid pl-9 sm:mt-3 sm:gap-1">
        {pages.map((slug, i) => (
          <li key={slug} hidden={more > 0 && !open && i >= SHOWN}>
            {/* a finger-sized row on a phone (32px), the compact list from sm up */}
            <SiteLink href={"/" + slug} className="inline-block py-1.5 text-sm text-muted transition-colors hover:text-accent active:text-accent sm:py-0">
              <PageName slug={slug} />
            </SiteLink>
          </li>
        ))}
      </ul>
      {more > 0 && (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
          className="mt-2 ml-9 inline-flex items-center gap-1 rounded text-[13px] font-medium text-accent transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:text-ink"
        >
          {open ? "Show fewer" : "Show {n} more".replace("{n}", String(more))}
          <ChevronRightIcon className={clsx("text-xs transition-transform", open ? "-rotate-90" : "rotate-90")} />
        </button>
      )}
    </li>
  );
}

function Closing() {
  return (
    <Section last>
      {/* one large link, on a panel of its own with a gold glow; its arrow keeps nudging while the link is hovered */}
      <div data-closing="" className="relative isolate overflow-hidden rounded-3xl border border-line bg-card px-6 py-14 sm:px-14 sm:py-20">
        <div aria-hidden="true" className="pointer-events-none absolute -top-40 -right-32 -z-10 size-[30rem] rounded-full bg-gold/15 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-48 -left-40 -z-10 size-[26rem] rounded-full bg-bronze/10 blur-3xl" />
        <p className="inline-flex items-center gap-2 font-mono text-xs text-muted">
          <span className="size-1.5 rounded-full bg-gold" aria-hidden="true" />
          Where to begin
        </p>
        {/* clearly a link: the arrow sits in a gold button, and a gold line grows under the words
            from the middle out while hovered (per line when it wraps: box-decoration-clone) */}
        <div className="mt-5 max-w-4xl font-display text-4xl font-semibold tracking-tight text-balance text-ink sm:text-6xl">
          <SiteLink href="/introduction" className="group rounded-lg outline-offset-8 focus-visible:outline-2 focus-visible:outline-gold">
            <span data-underline="" className="bg-[linear-gradient(#c7a25d,#c7a25d)] bg-[length:0%_4px] bg-[position:50%_100%] bg-no-repeat box-decoration-clone pb-1 transition-[background-size] duration-500 ease-out group-hover:bg-[length:100%_4px] group-focus-visible:bg-[length:100%_4px] group-active:bg-[length:100%_4px]">
              Start with the introduction
            </span>
            <span aria-hidden="true" className="ml-3 inline-grid size-11 place-items-center rounded-full bg-accent align-middle text-xl text-accent-ink shadow-sm transition-shadow group-hover:shadow-lg group-hover:shadow-gold/40 group-active:shadow-lg sm:ml-5 sm:size-16 sm:text-3xl">
              <ArrowRightIcon className="motion-safe:group-hover:animate-nudge motion-safe:group-focus-visible:animate-nudge motion-safe:group-active:animate-nudge" />
            </span>
          </SiteLink>
        </div>
        <p className="mt-6 max-w-xl text-base leading-7 text-pretty text-muted">What Kbach does, where it runs, and which package your project needs: one short page, then the guides take it from there.</p>
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <SiteLink href="/playground" className="inline-flex items-center gap-2 rounded-full border border-line bg-page px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-gold active:border-gold">
            <PlayIcon className="text-accent" />
            Try the playground
          </SiteLink>
          <a href={GITHUB} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-line bg-page px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-gold active:border-gold">
            <GitHubIcon />
            Source on GitHub
          </a>
          <span className="text-sm text-faint">The playground runs the real engine in your browser.</span>
        </div>
      </div>
    </Section>
  );
}

/** A docs page's short name (the sidebar's). */
function PageName({ slug }: { slug: string }) {
  return <>{usePageInfo(slug)?.nav ?? slug}</>;
}

/**
 * Light from the top of the home page, and a faint grid that fades out.
 * Full window width, behind everything: inside the page's 90rem column it
 * ended in a visible edge on a wide screen.
 */
export function HeroBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[46rem] overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 bg-[radial-gradient(60rem_28rem_at_50%_0%,rgb(199_162_93/0.20),transparent_70%)]" />
      <div className="absolute inset-0 opacity-60 [background-image:linear-gradient(to_right,var(--grid-line)_1px,transparent_1px),linear-gradient(to_bottom,var(--grid-line)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(50rem_26rem_at_50%_0%,black,transparent)] [--grid-line:rgb(127_127_127/0.12)]" />
    </div>
  );
}

export function Landing({ icons }: { icons: IconRows }) {
  return (
    <div className="pb-8">
      <Hero />
      <Anatomy />
      <PaletteStrip />
      <Icons {...icons} />
      <Mistakes />
      <Platforms />
      <Contents />
      <Closing />
    </div>
  );
}
