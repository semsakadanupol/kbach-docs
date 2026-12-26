---
title: Typography
description: Font family, size, weight and style, line height, letter spacing, text color, decoration, wrapping, truncation and lists.
---

Typography is everything about how text looks: which font, how big, how bold, what color, and how the lines sit together. Most text on a page needs only three or four classes:

```html
<h1 class="text-3xl font-bold text-gray-12">Welcome</h1>
<p class="text-gray-8 leading-relaxed">Some text that's comfortable to read.</p>
```

Read it as: the heading is 30px, bold and almost black. The paragraph is a softer gray, with a little more room between its lines.

One thing that surprises people: Kbach's reset (a few base rules it adds for the tags you use) makes `<h1>` to `<h6>` look like ordinary text, the same size and weight as a paragraph. The tag says what the text **is** (for search engines and screen readers), and the classes say how it **looks**. A heading needs a size and a weight, like the `text-3xl font-bold` above.

## I want to… {#i-want-to}

| I want to… | Use |
| :-- | :-- |
| Make text bigger or smaller | `text-sm`, `text-lg`, `text-2xl`… |
| Make it bold | `font-semibold` or `font-bold` |
| Change its color | `text-gray-8`, `text-blue-7`… |
| Center it | `text-center` |
| Cut a long line off with `…` | `truncate` |
| Show at most 3 lines | `line-clamp-3` |
| A small label in capitals | `text-xs font-semibold tracking-wide uppercase` |
| Make a paragraph easier to read | `leading-relaxed` and `max-w-prose` |
| A headline that shrinks on a phone | `text-fluid-5xl` ([Fluid sizes](/fluid-sizes)) |
| A gradient in the letters | `text-gradient bg-linear-to-r from-… to-…` |

## Font family

Which typeface. Three come with the theme:

- `font-sans`, a clean font without the little feet on the letters;
- `font-serif`, a bookish font with them;
- `font-mono`, where every letter is the same width, for code.

Each one is a list of fonts already on people's computers, so nothing needs to download. Kbach doesn't choose a font for the page, so text starts in the browser's own default, which is often a serif. Put `font-sans` on `<body>` (or your root element) to give the whole page a clean sans-serif. To use a font of your own, like one from Google Fonts, add it in `kbach.config.js`; see [Fonts](/fonts).

::classes font-sans font-serif font-mono

```preview
<div class="space-y-2 text-lg text-gray-12 dark:text-white">
  <p class="font-sans">font-sans: One set of classes for every platform.</p>
  <p class="font-serif">font-serif: One set of classes for every platform.</p>
  <p class="font-mono">font-mono: One set of classes for every platform.</p>
</div>
```

## Font size

How big the text is. The sizes have names instead of numbers, from small to big:

| Class | Size |
| :-- | :-- |
| `text-xs` | 12px |
| `text-sm` | 14px |
| `text-base` | 16px, the normal size |
| `text-lg` | 18px |
| `text-xl` | 20px |
| `text-2xl` | 24px |
| `text-3xl` | 30px |

…and on up to `text-9xl` for very large display text. These are in `rem` underneath, so they grow if someone sets a bigger text size in their browser.

Each size comes with a line height to match, so you rarely need to set one. If you do, a `leading-*` class next to it wins, whatever order you write them in. You can also set both in one class with a slash: `text-sm/6` is 14px text on a 24px line.

::classes text-xs text-sm text-base text-lg text-xl text-2xl text-3xl text-4xl text-5xl text-6xl text-7xl text-8xl text-9xl text-[15px] text-sm/6 text-lg/tight text-base/[1.75]

```preview
<div class="space-y-1 text-gray-12 dark:text-white">
  <p class="text-sm">text-sm: The quick brown fox</p>
  <p class="text-base">text-base: The quick brown fox</p>
  <p class="text-xl">text-xl: The quick brown fox</p>
  <p class="text-3xl">text-3xl: The quick brown fox</p>
  <p class="text-5xl font-semibold tracking-tight">text-5xl</p>
</div>
```

`text-` also sets the color (`text-gray-8`, below). Kbach tells them apart by what comes after: a size name, or a color.

## Font weight

How thick the letters are, from `font-thin` to `font-black`. `font-normal` is the usual body text weight, `font-medium` and `font-semibold` are good for labels and buttons, and `font-bold` for headings.

A font only has the weights its designer made. If two weights look the same, the font doesn't have one of them.

For a weight between the named ones, such as a variable font's 550, write the number in brackets: `font-[550]`. (A name in brackets is a family instead: `font-[Inter]`.)

::classes font-thin font-extralight font-light font-normal font-medium font-semibold font-bold font-extrabold font-black font-[550]

```preview
<div class="space-y-1 text-xl text-gray-12 dark:text-white">
  <p class="font-light">font-light: Write the class, get the style</p>
  <p class="font-normal">font-normal: Write the class, get the style</p>
  <p class="font-medium">font-medium: Write the class, get the style</p>
  <p class="font-semibold">font-semibold: Write the class, get the style</p>
  <p class="font-bold">font-bold: Write the class, get the style</p>
  <p class="font-black">font-black: Write the class, get the style</p>
</div>
```

## Font style, smoothing and stretch

`italic` slants the text, and `not-italic` straightens it again (an `<em>` is italic by default). `antialiased` draws text a little thinner and smoother on a Mac, which many sites put on `<body>`. `font-stretch-*` picks a narrower or wider version, for fonts that have one.

::classes italic not-italic antialiased subpixel-antialiased font-stretch-normal font-stretch-condensed font-stretch-expanded font-stretch-50%

## Font variant numeric

Many fonts draw numbers in more than one way. The most useful is `tabular-nums`: it gives every digit the same width, so prices and times in a column line up and a ticking clock doesn't jiggle.

::classes normal-nums ordinal slashed-zero lining-nums oldstyle-nums proportional-nums tabular-nums diagonal-fractions stacked-fractions

```preview
<div class="grid max-w-xs grid-cols-2 gap-6 text-gray-12 dark:text-white">
  <div class="text-right"><p class="mb-1 font-mono text-xs text-gray-7 dark:text-gray-4">proportional</p><p class="proportional-nums">1,111.11</p><p class="proportional-nums">9,999.99</p></div>
  <div class="text-right"><p class="mb-1 font-mono text-xs text-gray-7 dark:text-gray-4">tabular-nums</p><p class="tabular-nums">1,111.11</p><p class="tabular-nums">9,999.99</p></div>
</div>
```

## Letter spacing

The space between letters. Big headings often look better a little tighter (`tracking-tight`), and small capital labels need a little more (`tracking-wide`), or they look cramped.

::classes tracking-tighter tracking-tight tracking-normal tracking-wide tracking-wider tracking-widest tracking-[.2em]

```preview
<div class="space-y-1 text-lg text-gray-12 dark:text-white">
  <p class="tracking-tight">tracking-tight: Kbach for every platform</p>
  <p class="tracking-normal">tracking-normal: Kbach for every platform</p>
  <p class="tracking-widest uppercase text-sm font-semibold">tracking-widest uppercase</p>
</div>
```

## Line height

The height of each line of text, which sets how much room there is between lines. Long paragraphs are easier to read with a little more (`leading-relaxed`), and big headings look better with less (`leading-tight`).

There are two kinds of value:

- **Names** are a multiple of the font size, so they work at any size: `leading-tight` is 1.25 times the size, `leading-relaxed` 1.625 times.
- **Numbers** are on the spacing scale, a fixed height: `leading-6` is 24px whatever the font size.

::classes leading-none leading-tight leading-snug leading-normal leading-relaxed leading-loose leading-4 leading-6 leading-8 leading-[1.1]

```preview
<div class="grid gap-6 text-sm text-gray-8 sm:grid-cols-2 dark:text-gray-3">
  <p class="leading-tight"><b class="font-mono text-gray-12 dark:text-white">leading-tight</b> Kbach writes the CSS for exactly the classes your files use, so the stylesheet stays as small as your design.</p>
  <p class="leading-loose"><b class="font-mono text-gray-12 dark:text-white">leading-loose</b> Kbach writes the CSS for exactly the classes your files use, so the stylesheet stays as small as your design.</p>
</div>
```

## Line clamp

Shows at most a number of lines, and ends the last one with `…`. It's what you want for a preview of an article on a card, where the full text is a click away.

::classes line-clamp-1 line-clamp-2 line-clamp-3 line-clamp-none

```preview
<article class="max-w-sm rounded-xl bg-gray-1 p-4 dark:bg-gray-9">
  <h3 class="font-semibold text-gray-12 dark:text-white">Release notes</h3>
  <p class="mt-1 line-clamp-2 text-sm text-gray-8 dark:text-gray-3">Breakpoints from the theme, max-* variants, nth-* variants, named containers, suggestions for unknown classes, bracket values routed by type, and the Vite plugin reloads kbach.config.js without a restart.</p>
</article>
```

## Text color

Any color from the palette: a color name and a shade from 1 (the lightest) to 12 (the darkest). For text on a white page, these three cover most needs:

- `text-gray-12` for headings, almost black;
- `text-gray-8` or `text-gray-9` for body text, softer;
- `text-gray-7` for small, less important notes.

A slash sets the opacity: `text-gray-12/50` is half see-through. `text-current` uses the parent's text color. See [Colors](/colors) for the whole palette, and [Dark mode](/dark-mode) for switching colors when the page goes dark.

::classes text-black text-white text-gray-{1,3,6,9,12} text-sky-{1..12} text-sky-6/50 text-inherit text-current text-transparent

```preview
<div class="space-y-1 text-lg font-medium">
  <p class="text-sky-6">text-sky-6</p>
  <p class="text-violet-7">text-violet-7</p>
  <p class="text-gray-12 dark:text-white">text-gray-12, and dark:text-white</p>
  <p class="text-gray-12/50 dark:text-white/50">text-gray-12/50</p>
</div>
```

## Gradient text {#gradient-text}

`text-gradient` fills the letters with the element's own background, and the usual gradient classes set its colors (see [Backgrounds](/backgrounds)):

```preview
<p class="inline-block bg-linear-to-r from-sky-6 via-violet-6 to-pink-6 text-4xl font-bold text-gradient">Colorful letters</p>
```

The gradient covers the whole box, so on a line shorter than its box you only see the first colors. `inline-block` or `w-fit` makes the box as wide as the text. Web only.

::classes text-gradient

## Text outline {#text-outline}

`text-stroke-2` draws a 2px line around the letters, and `text-stroke-violet-6` colors it. For hollow letters, add `text-transparent`:

```preview
<div class="space-y-2 text-5xl font-black">
  <p class="text-stroke-4 text-stroke-violet-6 text-white">Outlined</p>
  <p class="text-stroke-2 text-stroke-violet-6 text-transparent">Hollow</p>
</div>
```

- **Without a color, the line has the text's color,** so it only looks bolder. Hollow letters need a stroke color, or you see nothing at all.
- Half of the line is outside the letter and half is behind it, so the letter keeps its shape. On hollow letters you see both halves, and in some fonts the places where two strokes of a letter overlap.
- It's for big, bold text. Around small text it's hard to read. Web only.

::classes text-stroke text-stroke-0 text-stroke-1 text-stroke-2 text-stroke-4 text-stroke-[0.05em] text-stroke-violet-6 text-stroke-black/50

## Text align

Lines the text up on the left, in the center or on the right of its box. `text-start` and `text-end` follow the writing direction, so they flip for a right-to-left language. Centered text suits a heading or a short message. A long paragraph is easier to read lined up on the left.

::classes text-left text-center text-right text-justify text-start text-end

## Text decoration

Lines drawn on the text: `underline`, `line-through` (a price that's been cut) and `overline`. `no-underline` removes one.

Kbach's reset takes the underline and the blue off links, so a link looks like the text around it until you style it. Give it a color and, for links in a paragraph, `underline` (or `hover:underline`), so people can tell it's a link.

You can style the line itself: its color (`decoration-sky-6`), its style (`decoration-wavy`), its thickness (`decoration-2`), and how far below the text an underline sits (`underline-offset-4`). A slightly lower, colored underline looks much nicer on a link than the browser's default.

::classes underline overline line-through no-underline decoration-sky-6 decoration-solid decoration-double decoration-dotted decoration-dashed decoration-wavy decoration-0 decoration-1 decoration-2 decoration-4 decoration-from-font decoration-auto underline-offset-1 underline-offset-2 underline-offset-4 underline-offset-8 underline-offset-auto

```preview
<div class="space-y-2 text-lg text-gray-12 dark:text-white">
  <p><a href="#" class="underline decoration-sky-6 decoration-2 underline-offset-4">underline decoration-sky-6 decoration-2 underline-offset-4</a></p>
  <p class="underline decoration-pink-6 decoration-wavy">decoration-wavy</p>
  <p class="line-through decoration-gray-6">line-through</p>
</div>
```

## Text transform

Changes the letters' case without changing your text: `uppercase` shows "save" as SAVE, and `capitalize` shows "hello world" as Hello World. Screen readers still read the original, so write your text normally and let the class do the shouting.

::classes uppercase lowercase capitalize normal-case

## Text overflow

`truncate` keeps text on **one line** and ends it with `…` where it runs out of room: a long file name, an email subject. It needs a box with a width. Inside a flex row, the box also needs `min-w-0` (see [Sizing](/sizing#min-and-max-width)).

`text-ellipsis` and `text-clip` only set how the cut looks, for when you set the overflow yourself.

::classes truncate text-ellipsis text-clip

```preview
<p class="max-w-56 truncate rounded-lg bg-gray-1 px-3 py-2 text-sm text-gray-12 dark:(bg-gray-9 text-white)">kbach.config.js was saved and the theme reloaded</p>
```

## Text wrap

How the browser breaks text into lines:

- `text-balance` evens out the line lengths, so a two-line heading doesn't end with one lonely word. Use it on headings.
- `text-pretty` avoids a single word alone on the last line of a paragraph.
- `text-nowrap` keeps it all on one line.

::classes text-wrap text-nowrap text-balance text-pretty

```preview
<div class="grid gap-6 sm:grid-cols-2">
  <h3 class="text-xl font-semibold text-gray-12 dark:text-white"><span class="block font-mono text-xs font-normal text-gray-7 dark:text-gray-4">text-wrap</span>One set of classes for React, React Native and plain HTML</h3>
  <h3 class="text-xl font-semibold text-balance text-gray-12 dark:text-white"><span class="block font-mono text-xs font-normal text-gray-7 dark:text-gray-4">text-balance</span>One set of classes for React, React Native and plain HTML</h3>
</div>
```

## Text indent

Pushes the first line of a paragraph in, like in a printed book.

::classes indent-0 indent-4 indent-8 -indent-4 indent-[2em]

## Vertical align

Lines up an inline item (an icon in a sentence, a small badge) with the text around it, or a table cell's content with the top, middle or bottom of the cell. To line up boxes side by side, `items-center` in a [flex](/flexbox-grid#align-items-and-self) row is usually easier.

::classes align-baseline align-top align-middle align-bottom align-text-top align-text-bottom align-sub align-super align-[4px]

## Whitespace

HTML normally squeezes every run of spaces and line breaks into one space. `whitespace-pre-line` keeps the line breaks, for text someone typed into a form. `whitespace-pre` keeps every space too, like code. `whitespace-nowrap` never breaks the line.

::classes whitespace-normal whitespace-nowrap whitespace-pre whitespace-pre-line whitespace-pre-wrap whitespace-break-spaces

## Word break and overflow wrap

A very long word, like a link or an ID, can't be broken where there's a space, so it spills out of its box. `wrap-break-word` lets the browser break it only when it wouldn't fit. `break-all` breaks anywhere, even in short words.

::classes break-normal break-all break-keep wrap-break-word wrap-anywhere wrap-normal

```preview
<div class="grid max-w-md gap-4 text-sm text-gray-12 sm:grid-cols-2 dark:text-white">
  <p class="w-40 rounded-lg bg-gray-1 p-3 dark:bg-gray-9"><b class="block font-mono text-xs font-normal text-gray-7 dark:text-gray-4">break-normal</b>Ahhhhhhhhhhhhhhhhhhhhhhh</p>
  <p class="w-40 rounded-lg bg-gray-1 p-3 wrap-break-word dark:bg-gray-9"><b class="block font-mono text-xs font-normal text-gray-7 dark:text-gray-4">wrap-break-word</b>Ahhhhhhhhhhhhhhhhhhhhhhh</p>
</div>
```

## Hyphens

`hyphens-auto` lets the browser split long words across lines with a hyphen, which helps narrow columns of justified text. It works for the language set in `<html lang="…">`.

::classes hyphens-none hyphens-manual hyphens-auto

## Lists

Kbach's reset removes the bullets and numbers from `<ul>` and `<ol>`, because most lists in an interface (menus, nav links) don't want them. Where a list should show them, add them back:

- `list-disc` for bullets, `list-decimal` for numbers;
- `pl-5` (or `list-inside`) to make room for them, since the reset removed the indent too.

`marker:` styles the bullets themselves, like `marker:text-sky-6` for blue bullets.

::classes list-disc list-decimal list-none list-inside list-outside list-image-none

```preview
<div class="grid gap-6 text-sm text-gray-8 sm:grid-cols-2 dark:text-gray-3">
  <ul class="list-disc space-y-1 pl-5 marker:text-sky-6">
    <li>Install the package</li>
    <li>Add the plugin</li>
    <li>Write classes</li>
  </ul>
  <ol class="list-decimal space-y-1 pl-5 marker:(font-semibold text-violet-6)">
    <li>Install the package</li>
    <li>Add the plugin</li>
    <li>Write classes</li>
  </ol>
</div>
```

## Content (before and after)

Sets the text of a `before:` or `after:` pseudo-element: a little piece of decoration the browser adds before or after an element's own content, like an arrow after a link. Write the text in quotes inside brackets, with `_` for a space. See [Before, after and other pseudo-elements](/pseudo-elements).

::classes content-none content-['→']

```preview
<a href="#" class="font-medium text-sky-7 after:ml-1 after:content-['→'] dark:text-sky-4">Read the docs</a>
```

## Putting it together {#putting-it-together}

A short article header, using the classes from this page:

```preview
<article class="max-w-prose">
  <p class="text-xs font-semibold tracking-wide text-indigo-7 uppercase dark:text-indigo-4">Guide</p>
  <h2 class="mt-2 text-3xl font-bold tracking-tight text-balance text-gray-12 dark:text-white">How to write classes that read like a sentence</h2>
  <p class="mt-3 leading-relaxed text-gray-8 dark:text-gray-3">Each class does one thing, so an element's look is right there in its markup. Read the classes from left to right and you know how it looks.</p>
  <p class="mt-3 text-sm text-gray-7 tabular-nums dark:text-gray-4">5 min read · 30 Nov 2026</p>
</article>
```

```html
<p class="text-xs font-semibold tracking-wide uppercase">Guide</p>
<h2 class="text-3xl font-bold tracking-tight text-balance">How to write…</h2>
<p class="leading-relaxed text-gray-8">Each class does one thing…</p>
<p class="text-sm text-gray-7 tabular-nums">5 min read · 30 Nov 2026</p>
```

- The small label is tiny, bold capitals, with `tracking-wide` so the letters breathe.
- The heading is big and bold, a little tight, with `text-balance` so its two lines are about the same length.
- The paragraph has `leading-relaxed` for easy reading, and `max-w-prose` on the article keeps its lines from getting too long.
- The details line is smaller and lighter, so it doesn't compete with the heading.
