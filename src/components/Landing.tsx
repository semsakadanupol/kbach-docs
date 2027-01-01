"use client";

import { useState, type ReactNode } from "react";
import { clsx, defaultTheme } from "kbach-react";
import { KBACH_VERSION, withBeta } from "../lib/docs";
import { SiteLink } from "./SiteLink";
import { CopyButton } from "./CopyButton";
import { BrandIcon, type Brand } from "./BrandIcon";
import { Reveal } from "./Motion";
import { WorksWith } from "./WorksWith";
import { ArrowRightIcon } from "./icons";

// The home page (/), in the order a reader asks: what is it (the hero), how does it feel (a card whose
// classes switch on and off), what comes with it (colors, icons), what if I get it wrong (the
// terminal), how do I start (the three ways in). Each section has its own form, and nothing is said twice.
//
// Everything shown is real: tests/e2e/home.mjs checks the words and the warning against the engine.
//
// Code to show is in plain strings, never template literals: the build plugin reads template
// literals and className=, and these are text, not classes for this page.

/** The classes on the card that the reader switches on and off, in the order they're best tried. */
export const WORDS: { variant?: string; utility: string; means: string }[] = [
  { utility: "p-8", means: "32px of space inside" },
  { utility: "bg-indigo-7", means: "An indigo background, shade 7 of 12" },
  { utility: "rounded-2xl", means: "Round corners" },
  { utility: "shadow-xl", means: "A big, soft shadow" },
  { utility: "text-center", means: "Text in the middle" },
  { variant: "hover:", utility: "-rotate-3", means: "A small tilt, only while you point at it" },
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
    text: "With Vite or Next.js. You get one small CSS file when you build, and nothing else runs.",
    prompt: "$",
    command: withBeta("npm install kbach-react"),
    href: "/web",
    link: "Set up React",
  },
  {
    brand: "react",
    name: "React Native",
    text: "With Expo, on Android and iOS. The same class names, on real native views.",
    prompt: "$",
    command: withBeta("npm install kbach-react-native"),
    href: "/react-native",
    link: "Set up React Native",
  },
  {
    brand: "html5",
    name: "Plain HTML",
    text: "One script tag. Nothing to install and nothing to build.",
    prompt: "<>",
    command: withBeta('<script src="https://cdn.jsdelivr.net/npm/kbach-browser"></script>'),
    href: "/plain-html",
    link: "Use the script",
  },
];

/** The class names and commands the home page's sentences mention. */
const CODE_IN_TEXT = /(bg-blue-\d+|npm run dev|npx kbach-cli ai)/;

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
  "In the terminal, while npm run dev runs.",
  "In VS Code, while you type, with a fix in one click.",
  "In the playground, which can fix a whole page at once.",
  "By your AI assistant, once npx kbach-cli ai has taught it.",
];

export const INIT_COMMAND = withBeta("npx kbach-cli init");

// ---------------------------------------------------------------------------

/**
 * A home page section. Every one has the same rhythm: a line above, 96px above and below, the
 * heading and intro, then 48px to the content. `aside` is something at the heading's right (a link).
 * The title rises in as it scrolls into view, then the content.
 *
 * Sections after the hero have content-visibility: auto, so the browser lays them out only near the
 * screen (counted as 900px tall, 600px from lg, until drawn). Not the `last` one or the footer: a
 * jump to the end must land at the real bottom (tests/e2e/back-to-top.mjs).
 */
function Section({ title, intro, aside, last, children }: { title?: ReactNode; intro?: ReactNode; aside?: ReactNode; last?: boolean; children: ReactNode }) {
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
      <div data-reveal="">{children}</div>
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
            Give your page its look with short class names, right in your HTML. The same names work in React, in a phone app and in a plain HTML page.
          </p>
          <div className={clsx("mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 [animation-delay:240ms]", rise)}>
            <SiteLink
              href="/introduction"
              className="group inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-accent-ink shadow-lg shadow-gold/25 transition hover:opacity-90 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:opacity-90"
            >
              Get started <ArrowRightIcon />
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
            <p className="mt-2 text-[13px] text-faint">Run it in your project. It sets up Vite, Next.js and Expo for you.</p>
          </div>
        </div>
        <div className={clsx("min-w-0 [animation-delay:200ms]", rise)}>
          <WorksWith />
        </div>
      </div>
    </section>
  );
}

/** A card, and its classes as switches: turn one off to see what it did. */
function TryIt() {
  const [off, setOff] = useState<string[]>([]);
  const on = (utility: string) => !off.includes(utility);
  return (
    <Section title="Read it like a sentence" intro="Six classes make this card. Turn one off, and see what it did.">
      <div className="grid items-stretch gap-8 lg:grid-cols-2 lg:gap-12">
        {/* tall enough for the card in every state, so the page never jumps */}
        <div className="grid min-h-72 place-items-center rounded-2xl border border-line bg-card p-6">
          <div
            data-try=""
            className={clsx(
              "w-full max-w-72 transition-all duration-300 motion-reduce:transition-none",
              on("p-8") && "p-8",
              on("bg-indigo-7") ? "bg-indigo-7 text-white" : "text-ink",
              on("rounded-2xl") && "rounded-2xl",
              on("shadow-xl") && "shadow-xl",
              on("text-center") && "text-center",
              on("-rotate-3") && "hover:-rotate-3",
            )}
          >
            <p className="text-lg font-semibold">Mango rice</p>
            <p className="mt-1 text-[15px] leading-6">Sweet, warm, and ready in twenty minutes.</p>
          </div>
        </div>
        <ul className="grid content-center divide-y divide-line">
          {WORDS.map((w) => (
            <li key={w.utility} data-word="">
              <button
                type="button"
                aria-pressed={on(w.utility)}
                onClick={() => setOff((o) => (o.includes(w.utility) ? o.filter((u) => u !== w.utility) : [...o, w.utility]))}
                className="group grid min-h-13 w-full grid-cols-[1fr_auto] items-center gap-x-4 rounded-lg py-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:grid-cols-[11rem_1fr_auto]"
              >
                <code className={clsx("font-mono text-[15px] whitespace-nowrap transition-colors", on(w.utility) ? "text-ink" : "text-faint line-through")}>
                  {w.variant && <span className="text-accent">{w.variant}</span>}
                  {w.utility}
                </code>
                <span className="text-sm leading-6 text-muted max-sm:col-start-1 max-sm:row-start-2">{w.means}</span>
                <span aria-hidden="true" className={clsx("relative h-6 w-10 rounded-full transition-colors max-sm:row-span-2 max-sm:row-start-1 max-sm:col-start-2", on(w.utility) ? "bg-accent" : "bg-line")}>
                  <span className={clsx("absolute top-1 left-1 size-4 rounded-full bg-card shadow-sm transition-transform", on(w.utility) && "translate-x-4")} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

/** Every color family and shade, as one strip. */
function PaletteStrip() {
  const colors = defaultTheme.colors as Record<string, string>;
  return (
    <Section
      title="26 colors, 12 shades each"
      intro={withCode("From light to dark: bg-blue-1 to bg-blue-12. Add your own, and give one color a light and a dark value.")}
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

/** The icons section's pictures, drawn on the server (src/app/_site/home.tsx): importing kbach-icons here would put the whole set in this page's script. */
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
          <li key={row.label} data-icon-row="" data-icon-view="">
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
        <h2 className="font-display text-3xl font-semibold tracking-tight text-balance text-ink sm:text-4xl">A typo tells you what you meant</h2>
        <p className="mt-4 text-base leading-7 text-pretty text-muted">
          A wrong class usually does nothing, and you search for it. Kbach shows you where it is, and the right one:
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
    <Section last title="Start here" intro="Choose what you make. The class names are the same in all three.">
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
      <p className="mt-12 text-sm leading-6 text-muted">
        New to this? The <TextLink href="/quick-start">Quick start</TextLink> builds a card in ten minutes, and the <TextLink href="/playground">playground</TextLink> needs no setup.
      </p>
    </Section>
  );
}

/** A link inside a sentence. */
function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <SiteLink href={href} className="font-semibold text-ink underline decoration-gold/50 decoration-2 underline-offset-4 transition-colors hover:decoration-gold active:decoration-gold">
      {children}
    </SiteLink>
  );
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
      <TryIt />
      <PaletteStrip />
      <Icons {...icons} />
      <Mistakes />
      <Platforms />
    </div>
  );
}
