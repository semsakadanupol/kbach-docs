---
title: Icons
description: More than 550 icons and 380 brand logos. One tag draws them, and classes give them their size and color.
---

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

An icon is as big as the text around it, and has its color. `size-7` and `text-rose-5` change that, as they do for text.

> [!TIP] Looking for an icon?
> [Kbach icons](/kbach-icons) has all of them. Click one to try its looks and animations, and copy the code.

## Set it up {#set-it-up}

### React {#react}

```sh
npm install kbach-icons
```

```jsx
import { Icon } from 'kbach-icons/react';

<Icon name="home" className="size-5 text-gray-7" />
```

### React Native {#react-native}

```sh
npm install kbach-icons
npx expo install react-native-svg
```

```jsx
import { Icon } from 'kbach-icons/react-native';

<Icon name="home" className="size-6 text-gray-12 dark:text-white" />
```

Always give an icon a `text-*` class here, with one for `dark:`. A phone has no color that passes down from the parent, so without it the icon is black.

### Plain HTML {#plain-html}

One more script, after Kbach's:

```html
<script src="https://cdn.jsdelivr.net/npm/kbach-browser"></script>
<script src="https://cdn.jsdelivr.net/npm/kbach-icons"></script>

<kb-icon name="home" class="size-5 text-gray-7"></kb-icon>
```

With the [VS Code extension](/editor-setup), every name is suggested as you type inside `name=""`.

## Three looks {#three-looks}

`outline` is what you get. `solid` is filled in, and `duotone` has a soft color behind the lines:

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

`tone` is the second color of a duotone. Without it, it's the icon's own color at 20%.

> [!TIP] A good habit
> Use `outline` everywhere, and `solid` for what's chosen: the open tab, the liked photo.

## Animations {#animations}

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

`draw`, `fill` and `pop` play once. The others go on.

| | React | HTML |
| :-- | :-- | :-- |
| Again and again | `repeat` | `repeat` |
| Three times | `repeat={3}` | `repeat="3"` |
| Once | `repeat={false}` | `repeat="1"` |
| Slower, in milliseconds | `duration={1200}` | `duration="1200"` |
| Later | `delay={300}` | `delay="300"` |

Nothing moves for people who [asked for less motion](/transitions-animation#reduced-motion).

### Each icon's own motion {#auto}

`animate="auto"` moves an icon like the real thing. A bell swings, a bin opens, and a clock's hands go round:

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

### From one icon to another {#morph}

With `morph`, one icon turns into the other. Click these:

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

## When it plays {#when-it-plays}

| `trigger` | Plays |
| :-- | :-- |
| Nothing | Right away |
| `hover` | While the pointer is on the icon |
| `group-hover` | While the pointer is on the button or card around it, which has the class `group` |
| `in-view` | Once, when you scroll to it |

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

On a phone there's no pointer. There, `hover` and `group-hover` don't play.

## Brand logos {#brand-logos}

For sign-in buttons, share buttons and footers. `mono` has the text's color, `brand` has the brand's own colors, and `badge` is a square app icon:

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

```jsx
import { BrandIcon } from 'kbach-icons/brands/react'; // or 'kbach-icons/brands/react-native'

<BrandIcon name="github" className="size-6" title="GitHub" />
<BrandIcon name="whatsapp" variant="badge" className="size-10" />
```

```html
<!-- the same script as the icons: you need only this one -->
<script src="https://cdn.jsdelivr.net/npm/kbach-icons"></script>

<kb-brand name="youtube" variant="brand" label="YouTube"></kb-brand>
```

The banks and payment services of Cambodia are there too, 33 of them:

```preview
<div class="flex flex-wrap items-center gap-4 text-gray-8 dark:text-gray-3">
  <kb-brand name="aba-bank" variant="badge" label="ABA Bank" class="size-10"></kb-brand>
  <kb-brand name="acleda-bank" variant="badge" label="ACLEDA Bank" class="size-10"></kb-brand>
  <kb-brand name="wing-bank" variant="badge" label="Wing Bank" class="size-10"></kb-brand>
  <kb-brand name="canadia-bank" variant="badge" label="Canadia Bank" class="size-10"></kb-brand>
  <kb-brand name="bakong" variant="badge" label="Bakong" class="size-10"></kb-brand>
  <kb-brand name="khqr" variant="badge" label="KHQR" class="size-10"></kb-brand>
  <kb-brand name="truemoney" variant="badge" label="TrueMoney" class="size-10"></kb-brand>
</div>
```

To find the rest, search for `cambodia` on [the icons page](/kbach-icons?set=brands). Their owners gave no license for these logos, so ask the owner before you use one for more than pointing to its service.

**A logo belongs to its brand.** Use it to point to that brand, and follow its rules. `BRANDS.md` in the package links to them. Some brands, like LinkedIn and Microsoft, asked not to be in sets like this one, so they aren't.

The logos are big, so the script gets them only when your page has a `<kb-brand>`. If you keep `kb-icons.js` on your own server, put `kb-brands.js` from the same folder beside it.

## Say what it means {#say-what-it-means}

A screen reader skips an icon, because there's usually a word beside it. If there isn't, give the **button** a name:

```html
<button aria-label="Close" class="grid size-11 place-items-center rounded-full">
  <kb-icon name="close" class="size-5"></kb-icon>
</button>
```

An icon that isn't in a button, but means something, gets a name too: `title="New"` in React and React Native, `label="New"` in HTML.

## Without a component {#drawing-them-yourself}

`iconSvg()` gives you an icon as text, for an email, a file, or HTML that your server makes:

```js
import { iconSvg } from 'kbach-icons';
import { brandSvg } from 'kbach-icons/brands';

iconSvg('bell', { variant: 'solid', color: '#e11d48' }); // '<svg xmlns=…'
brandSvg('github', 'mono');
```

It takes `animate` too, if the page has the animations' CSS: `ICON_MOTION_CSS`, and `iconMotionCss('bell')` for that icon's `auto`.

`ICON_PATHS` has each icon's drawing as an SVG path, on a 24 × 24 box, and `iconNames` lists them all.

## On a server-rendered page {#server-rendering}

In React, the animations' CSS comes with the first icon that moves. To have it from the start, put it in the page yourself:

```jsx
import { ICON_MOTION_CSS } from 'kbach-icons';

<style>{ICON_MOTION_CSS}</style>
```

If the same `brand` logo is on a page twice, and one of them can be hidden, give each its own `id`. Some have gradients, and the visible one could lose its color.
