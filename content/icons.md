---
title: Icons
description: Kbach's own icon set for React, React Native and plain HTML, in three looks, with animations, sized and colored with classes like text, plus 350 brand logos.
---

Kbach has its own icons, in the `@kbach/icons` package: more than 330 of them, each drawn the same way, on a 24 × 24 box with a round 1.5px line, plus 350 brand logos. The same names work in React, React Native and plain HTML, and you size and color an icon with classes, as you would text.

This page is how to set them up and use them. To find an icon or a logo, see each one in every look and animation, and copy its code, open [Kbach icons](/kbach-icons).

```preview
<div class="flex flex-wrap items-center gap-5 text-gray-8 dark:text-gray-3">
  <kb-icon name="home" class="size-7"></kb-icon>
  <kb-icon name="heart" variant="solid" animate="beat" class="size-7 text-rose-5"></kb-icon>
  <kb-icon name="bell-ring" animate="wiggle" class="size-7 text-amber-6"></kb-icon>
  <kb-icon name="gem" variant="duotone" animate="sparkle" tone="#f5b301" class="size-7 text-violet-6 dark:text-violet-4"></kb-icon>
  <kb-icon name="check-circle" animate="draw" repeat class="size-7 text-emerald-6"></kb-icon>
  <kb-icon name="loader" animate="spin" class="size-7"></kb-icon>
</div>
```

## Set it up {#set-it-up}

One package for every kind of project. Install it, then use the icon by its name.

### React {#react}

```sh
npm install @kbach/icons
```

```jsx
import { Icon } from '@kbach/icons/react';

<Icon name="home" className="size-5 text-gray-7" />
```

`<Icon>` is a client component (it needs a unique id for a solid icon's cut-outs). It works in a server component too: React sends it to the browser. The animations' CSS is added to the page the first time an icon animates. A server-rendered page can add it itself, so they start before any script runs:

```jsx
import { ICON_MOTION_CSS } from '@kbach/icons';

<style>{ICON_MOTION_CSS}</style>
```

### React Native {#react-native}

```sh
npm install @kbach/icons
npx expo install react-native-svg
```

```jsx
import { Icon } from '@kbach/icons/react-native';

<Icon name="home" className="size-6 text-gray-12 dark:text-white" />
```

On a phone, `react-native-svg` draws the icon and React Native's own `Animated` moves it. Expo Web doesn't need `react-native-svg`: there the icon is a plain `<svg>`, its classes are real CSS, and it animates as in React.

React Native has no color that passes down to children, so give an icon a `text-*` class, with `dark:` when your app has a dark mode. The `size` and `color` props work too, and win over the classes.

### Plain HTML {#plain-html}

One more script tag, after Kbach's own:

```html
<script src="https://cdn.jsdelivr.net/npm/@kbach/browser"></script>
<script src="https://cdn.jsdelivr.net/npm/@kbach/icons"></script>

<kb-icon name="home" class="size-5 text-gray-7"></kb-icon>
```

`<kb-icon>` is a custom element: the script teaches the browser the new tag, and each one draws its icon. Change its `name`, `variant` or `animate` later and it draws again. It works inside your own components and in HTML that JavaScript adds.

## How it works {#how-it-works}

An icon is one drawing, made of parts: its outline, the holes and lines inside it, the pieces that sit apart (a lid, a wheel, the slash of an "-off" icon). Each kind of project turns that drawing into an `<svg>` of its own: React and `<kb-icon>` in the page, `react-native-svg` on a phone. So an icon looks the same everywhere, and its classes work as they do on text:

| You write | It does |
| :-- | :-- |
| nothing | As big as the text around it (`1em`), in the text's color (on a phone: 24 and black) |
| `size-5` | 20 × 20 |
| `text-rose-6`, `hover:text-rose-7`, `dark:text-rose-4` | Its color, as on any text |
| `variant="solid"` | One of [three looks](#three-looks), drawn from the same parts |
| `animate="draw"` | One of [thirteen animations](#animations) |
| `morph` | A new `name` or look [grows out of the old one](#morph) |
| `title="Comments"` | A name for screen readers; without it they [skip the icon](#say-what-it-means) |

## Three looks {#three-looks}

Every icon comes in three looks. `outline` is the drawing as it is, and the one you get without asking. `solid` is the same shape filled in, its inner lines cut out as clean gaps, so you see the background through them. An icon of nothing but lines, like an arrow, gets a little bolder instead. `duotone` lays the lines over a soft tint of the same color.

```preview
<div class="space-y-4 text-gray-8 dark:text-gray-3">
  <div class="flex flex-wrap items-center gap-6">
    <span class="w-16 text-sm text-gray-6">outline</span>
    <kb-icon name="bell" class="size-7"></kb-icon>
    <kb-icon name="camera" class="size-7"></kb-icon>
    <kb-icon name="check-circle" class="size-7"></kb-icon>
  </div>
  <div class="flex flex-wrap items-center gap-6">
    <span class="w-16 text-sm text-gray-6">solid</span>
    <kb-icon name="bell" variant="solid" class="size-7"></kb-icon>
    <kb-icon name="camera" variant="solid" class="size-7"></kb-icon>
    <kb-icon name="check-circle" variant="solid" class="size-7"></kb-icon>
  </div>
  <div class="flex flex-wrap items-center gap-6">
    <span class="w-16 text-sm text-gray-6">duotone</span>
    <kb-icon name="bell" variant="duotone" class="size-7"></kb-icon>
    <kb-icon name="camera" variant="duotone" class="size-7"></kb-icon>
    <kb-icon name="check-circle" variant="duotone" class="size-7"></kb-icon>
  </div>
</div>
```

```jsx
<Icon name="bell" variant="solid" />
<Icon name="bell" variant="duotone" tone="#fbbf24" />
```

```html
<kb-icon name="bell" variant="solid"></kb-icon>
```

The tint is the icon's own color at 20%. `tone` gives it a color of its own instead, at full strength, for an icon in two colors. Solid fills an icon whose silhouette says what it is, like a heart or a bell. One whose detail matters, like a globe or a magnifying glass, keeps its lines and draws them bolder, as arrows and charts do.

Every icon has the same line width, so they always match: there's nothing to set. For a heavier icon, use solid.

## Animations {#animations}

Give an icon `animate` and it moves. Every animation works in React, React Native and HTML:

```preview
<div class="grid grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))] gap-3 text-gray-8 dark:text-gray-3">
  <figure class="m-0 flex flex-col items-center gap-2"><kb-icon name="bell" variant="solid" animate="auto" class="size-8 text-amber-6"></kb-icon><figcaption class="font-mono text-xs text-gray-6">auto</figcaption></figure>
  <figure class="m-0 flex flex-col items-center gap-2"><kb-icon name="rocket" variant="solid" repeat animate="draw" class="size-8"></kb-icon><figcaption class="font-mono text-xs text-gray-6">draw</figcaption></figure>
  <figure class="m-0 flex flex-col items-center gap-2"><kb-icon name="heart" repeat animate="fill" class="size-8 text-rose-5"></kb-icon><figcaption class="font-mono text-xs text-gray-6">fill</figcaption></figure>
  <figure class="m-0 flex flex-col items-center gap-2"><kb-icon name="star" variant="solid" animate="pop" repeat class="size-8 text-amber-5"></kb-icon><figcaption class="font-mono text-xs text-gray-6">pop</figcaption></figure>
  <figure class="m-0 flex flex-col items-center gap-2"><kb-icon name="gem" animate="sparkle" tone="#f5b301" class="size-8 text-violet-6 dark:text-violet-4"></kb-icon><figcaption class="font-mono text-xs text-gray-6">sparkle</figcaption></figure>
  <figure class="m-0 flex flex-col items-center gap-2"><kb-icon name="loader" animate="spin" class="size-8"></kb-icon><figcaption class="font-mono text-xs text-gray-6">spin</figcaption></figure>
  <figure class="m-0 flex flex-col items-center gap-2"><kb-icon name="wifi" animate="pulse" class="size-8"></kb-icon><figcaption class="font-mono text-xs text-gray-6">pulse</figcaption></figure>
  <figure class="m-0 flex flex-col items-center gap-2"><kb-icon name="heart" variant="solid" animate="beat" class="size-8 text-rose-5"></kb-icon><figcaption class="font-mono text-xs text-gray-6">beat</figcaption></figure>
  <figure class="m-0 flex flex-col items-center gap-2"><kb-icon name="arrow-down" animate="bounce" class="size-8"></kb-icon><figcaption class="font-mono text-xs text-gray-6">bounce</figcaption></figure>
  <figure class="m-0 flex flex-col items-center gap-2"><kb-icon name="lock" animate="shake" class="size-8"></kb-icon><figcaption class="font-mono text-xs text-gray-6">shake</figcaption></figure>
  <figure class="m-0 flex flex-col items-center gap-2"><kb-icon name="bell-ring" animate="wiggle" class="size-8 text-amber-6"></kb-icon><figcaption class="font-mono text-xs text-gray-6">wiggle</figcaption></figure>
  <figure class="m-0 flex flex-col items-center gap-2"><kb-icon name="cloud" variant="duotone" animate="float" class="size-8 text-sky-6"></kb-icon><figcaption class="font-mono text-xs text-gray-6">float</figcaption></figure>
  <figure class="m-0 flex flex-col items-center gap-2"><kb-icon name="bell" animate="ping" class="size-8 text-red-6"></kb-icon><figcaption class="font-mono text-xs text-gray-6">ping</figcaption></figure>
</div>
```

```jsx
<Icon name="heart" variant="solid" animate="beat" className="size-6 text-rose-5" />
```

```html
<kb-icon name="check-circle" animate="draw"></kb-icon>
```

`draw`, `fill` and `pop` play once; the others go on. `repeat` changes that: `repeat` (or `repeat={true}`) for again and again, `repeat={false}` for once, or a number of times. `duration` is one round in milliseconds, and `delay` the wait before it starts. In HTML they're attributes: `repeat`, `repeat="3"`, `duration="600"`.

`draw` draws each line from its start. On a solid or duotone icon, water then rises inside the lines and fills it. `fill` is only the water: an outline icon fills to solid and drains again, and a solid one drains first. `sparkle` puts stars around the icon, in its `tone` if it has one.

### Each icon's own motion {#auto}

`animate="auto"` moves an icon like the thing it is. A bell swings and its clapper lags behind, a bin's lid lifts, a clock's hands go round, an eye looks about and blinks. Every icon has a motion of its own:

```preview
<div class="flex flex-wrap items-center gap-6 text-gray-8 dark:text-gray-3">
  <kb-icon name="trash" animate="auto" class="size-8"></kb-icon>
  <kb-icon name="clock" variant="solid" animate="auto" class="size-8"></kb-icon>
  <kb-icon name="eye" animate="auto" class="size-8"></kb-icon>
  <kb-icon name="sun" variant="duotone" animate="auto" class="size-8 text-amber-6"></kb-icon>
  <kb-icon name="chart-bar" variant="solid" animate="auto" class="size-8"></kb-icon>
  <kb-icon name="lock" animate="auto" class="size-8"></kb-icon>
  <kb-icon name="gift" variant="solid" animate="auto" class="size-8 text-rose-5"></kb-icon>
  <kb-icon name="coffee" animate="auto" class="size-8"></kb-icon>
</div>
```

```jsx
<Icon name="trash" animate="auto" trigger="group-hover" />
```

The Kbach icons page plays any icon's when you rest the pointer on it.

### From one icon to another {#morph}

With `morph`, a change of `name` bends the old icon into the new one, and a change of `variant` fills or drains it with water. Click them:

```preview
<div class="flex flex-wrap items-center gap-3 text-gray-8 dark:text-gray-3">
  <button aria-label="Theme" class="grid size-12 place-items-center rounded-full border border-gray-4 dark:border-gray-8" onclick="const i=this.firstElementChild;i.setAttribute('name',i.getAttribute('name')==='sun'?'moon':'sun')"><kb-icon name="sun" morph class="size-6"></kb-icon></button>
  <button aria-label="Menu" class="grid size-12 place-items-center rounded-full border border-gray-4 dark:border-gray-8" onclick="const i=this.firstElementChild;i.setAttribute('name',i.getAttribute('name')==='menu'?'close':'menu')"><kb-icon name="menu" morph class="size-6"></kb-icon></button>
  <button aria-label="Play" class="grid size-12 place-items-center rounded-full border border-gray-4 dark:border-gray-8" onclick="const i=this.firstElementChild;i.setAttribute('name',i.getAttribute('name')==='play'?'pause':'play')"><kb-icon name="play" variant="solid" morph class="size-6"></kb-icon></button>
  <button aria-label="Like" class="grid size-12 place-items-center rounded-full border border-gray-4 text-rose-5 dark:border-gray-8" onclick="const i=this.firstElementChild;i.setAttribute('variant',i.getAttribute('variant')==='solid'?'outline':'solid')"><kb-icon name="heart" variant="outline" morph class="size-6"></kb-icon></button>
</div>
```

```jsx
<Icon name={dark ? 'moon' : 'sun'} morph />
<Icon name="heart" variant={liked ? 'solid' : 'outline'} morph />
```

```html
<kb-icon name="sun" morph></kb-icon>
<script>
  document.querySelector('kb-icon').setAttribute('name', 'moon');
</script>
```

It takes about half a second; `duration` changes that. Change it again on the way and it goes on from the shape it has. `morph` works in React, React Native and HTML.

## When it plays {#when-it-plays}

`trigger` waits for a moment to play:

| `trigger` | Plays |
| :-- | :-- |
| `always` | Right away. Without a trigger, this is what you get |
| `hover` | While the pointer is on the icon |
| `group-hover` | While the pointer is on, or the focus in, the nearest parent with the `group` class: a button or a card |
| `in-view` | Once, when the icon scrolls into view |

```preview
<div class="flex flex-wrap items-center gap-4">
  <button class="group flex h-11 items-center gap-2 rounded-full bg-gray-12 px-5 text-sm font-medium text-white dark:bg-white dark:text-gray-12">
    <kb-icon name="download" animate="bounce" trigger="group-hover" class="size-4"></kb-icon> Download
  </button>
  <button class="group flex h-11 items-center gap-2 rounded-full border border-gray-4 px-5 text-sm font-medium text-gray-8 dark:border-gray-8 dark:text-gray-3">
    <kb-icon name="bell-ring" animate="wiggle" trigger="group-hover" class="size-4"></kb-icon> Notify me
  </button>
  <kb-icon name="settings" animate="spin" trigger="hover" duration="2000" class="size-7 text-gray-7 dark:text-gray-4"></kb-icon>
</div>
```

```html
<button class="group …">
  <kb-icon name="download" animate="bounce" trigger="group-hover"></kb-icon> Download
</button>
```

On a phone there's no pointer, so `hover` and `group-hover` don't play there, and `in-view` plays when the icon appears. To play an animation when something happens, like a tap, set `animate` then. To play the same one again, give the icon a new `key`.

Nothing moves for a reader who asked their phone or computer for less motion.

## Brand logos {#brand-logos}

The package also has 350 brand logos, for share buttons, sign-in buttons and footers: the social apps, the messengers, video and music, code and design tools, programming languages and frameworks, AI, cloud services, Google and Apple, payments, cars, phones and computers, clothes and food, airlines and games. They're each brand's real logo, in three looks: `mono` takes the text's color, like any icon; `brand` draws it in the brand's own colors, as the brand does: Google's four colors, Instagram's gradient, the white inside YouTube's play button; `badge` puts it on a rounded square of the brand's color.

```preview
<div class="space-y-4 text-gray-8 dark:text-gray-3">
  <div class="flex flex-wrap items-center gap-6">
    <span class="w-16 text-sm text-gray-6">mono</span>
    <kb-brand name="instagram" class="size-7"></kb-brand>
    <kb-brand name="google" class="size-7"></kb-brand>
    <kb-brand name="github" class="size-7"></kb-brand>
  </div>
  <div class="flex flex-wrap items-center gap-6">
    <span class="w-16 text-sm text-gray-6">brand</span>
    <kb-brand name="instagram" variant="brand" class="size-7"></kb-brand>
    <kb-brand name="google" variant="brand" class="size-7"></kb-brand>
    <kb-brand name="github" variant="brand" class="size-7"></kb-brand>
  </div>
  <div class="flex flex-wrap items-center gap-6">
    <span class="w-16 text-sm text-gray-6">badge</span>
    <kb-brand name="instagram" variant="badge" class="size-7"></kb-brand>
    <kb-brand name="google" variant="badge" class="size-7"></kb-brand>
    <kb-brand name="github" variant="badge" class="size-7"></kb-brand>
  </div>
</div>
```

A black logo, such as X's, GitHub's or Apple's, keeps the text's color in `brand`, so it turns white on a dark page, as those brands draw it. A badge's logo is white, or black on a light color like Snapchat's yellow.

A full-color logo's gradients have ids. If a page draws the same one twice and may hide the first, say a menu for phones and another for wide screens, give each its own `id`: `<BrandIcon name="instagram" variant="brand" id="footer-ig" />`. In HTML, each `<kb-brand>` already has its own.


The logos have their own imports, so an app that only uses `Icon` doesn't carry them:

```jsx
import { BrandIcon } from '@kbach/icons/brands/react'; // or '@kbach/icons/brands/react-native'

<BrandIcon name="github" className="size-6" title="GitHub" />
<BrandIcon name="whatsapp" variant="badge" className="size-10" />
```

```html
<script src="https://cdn.jsdelivr.net/npm/@kbach/icons/dist/kb-brands.js"></script>

<kb-brand name="youtube" variant="brand" label="YouTube"></kb-brand>
```

Like icons, logos are hidden from screen readers until you give them a `title` (`label` in HTML) or put `aria-label` on their button. `brandNames` and `brandGroups`, from `@kbach/icons/brands`, list them.

**Each logo is its owner's trademark.** Use it to point to that brand: a link to your page there, a "Sign in with" button, a share button. Each brand has rules for its logo, and some don't allow a changed color or a badge; the package's `BRANDS.md` links each one's guidelines. The shapes come from [Simple Icons](https://simpleicons.org), and most full-color ones from [gilbarbara/logos](https://github.com/gilbarbara/logos). A few brands, such as LinkedIn and Microsoft, asked for their logos to be taken out of it, so they aren't here either.

## Say what it means {#say-what-it-means}

Screen readers skip icons, since most sit next to a word that already says it. When an icon is all there is, say what it means:

| | React and React Native | HTML |
| :-- | :-- | :-- |
| A button with only an icon | `aria-label` on the button | `aria-label` on the button |
| An icon that means something by itself | `title="Comments"` | `label="Comments"` |

```html
<button aria-label="Close" class="grid size-11 place-items-center rounded-full">
  <kb-icon name="close" class="size-5"></kb-icon>
</button>
```

A button needs room for a finger: 44px (`size-11`), even when the icon inside is 20px.

## Drawing them yourself {#drawing-them-yourself}

`ICON_PATHS` has every icon as one SVG path, `iconNames` lists the names and `iconGroups` their groups, for anything that draws them its own way (a canvas, a PDF):

```js
import { ICON_PATHS, iconNames } from '@kbach/icons';

ICON_PATHS.home; // 'M4 10.5 12 4l8 6.5V19a…'
```

Each path is for a 24 × 24 box with a 1.5px line, round ends and no fill. `iconPlan(name, { id, variant })` gives the shapes, masks and fills of a look, for drawing solid or duotone yourself.

`iconSvg(name, { variant, size, color })` gives a whole `.svg` file's text, for an `<img>`, a download or a design tool; `brandSvg(name, variant)` from `@kbach/icons/brands` does the same for a logo:

```js
import { iconSvg } from '@kbach/icons';

iconSvg('bell', { variant: 'solid', color: '#e11d48' }); // '<svg xmlns="http://www.w3.org/2000/svg" …'
```

For HTML you build yourself, it takes `animate`, `trigger`, `repeat`, `duration` and `delay` too. The icon then moves where the page has the animations' CSS, with no other script:

```js
import { iconMotionCss, iconSvg, ICON_MOTION_CSS } from '@kbach/icons';

const css = ICON_MOTION_CSS + iconMotionCss('bell'); // iconMotionCss: only for 'auto', one for each icon
const html = `<style>${css}</style>${iconSvg('bell', { animate: 'auto', trigger: 'hover' })}`;
```
