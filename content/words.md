---
title: Words to know
description: What the words in these docs mean, in plain language. Come back here when you meet one you don't know.
---

You don't have to learn this list. Read on, and look a word up when you need it.

## The page {#page}

| Word | What it means |
| :-- | :-- |
| **HTML** | The language that says what's on a page: a heading, a button, a picture |
| **CSS** | The language that says how it looks. Kbach writes it for you |
| **Element** | One thing on the page, like `<p>Hello</p>`. `<p>` is its **tag** |
| **Attribute** | Something written in the tag: in `<a href="/shop">`, it's `href` |
| **Class** | An attribute with words that style the element: `class="p-4"`. In React it's `className` |
| **Parent** and **child** | An element, and the one inside it |
| **JavaScript** | The language that makes a page do things, like open a menu |

## Space and place {#layout}

| Word | What it means | Like |
| :-- | :-- | :-- |
| [**Padding**](/spacing#padding) | Space inside a box, around its content | `p-4` |
| [**Margin**](/spacing#margin) | Space outside a box | `mt-4` |
| [**Gap**](/flexbox#gap) | Space between the children of a row, a column or a grid | `gap-4` |
| [**Border**](/borders#border-width) | The line around a box | `border` |
| [**Flex**](/flexbox) | Puts things in one row or one column | `flex` |
| [**Grid**](/grid) | Puts things in rows and columns that line up | `grid` |
| [**Overflow**](/overflow) | What doesn't fit in its box | `overflow-hidden` |
| **Viewport** | The part of the page you see: the browser's window | `h-screen` |

## Kbach's own words {#kbach}

| Word | What it means |
| :-- | :-- |
| [**Utility class**](/utility-classes) | A class that does one thing, like `p-4`. All of Kbach is made of them |
| [**Shade**](/colors#choosing-a-shade) | How dark a color is, from `1` to `12`: `blue-6` |
| [**Step**](/spacing#scale) | 4 pixels. `p-4` is 4 steps, 16px |
| [**Value in brackets**](/utility-classes#arbitrary-values) | Any value you like: `w-[300px]` |
| [**Variant**](/variants) | A word in front that says when: `hover:`, `md:`, `dark:` |
| [**Group**](/variants#variant-groups) | One variant for many classes: `hover:(underline text-sky-8)` |
| [**Breakpoint**](/responsive-design#screen-size) | A screen width where the layout changes. `md:` is 768px and up |
| [**Reset**](/reset) | What takes the browser's own look away first |
| [**Config**](/configuration) | `kbach.config.js`, the file with your own colors, fonts and sizes |
| [**Compose**](/compose) | One name for a list of classes |
| [**Engine**](/how-it-works) | The part of Kbach that knows what every class means |
| **Web only** | It works in a browser, and does nothing in a phone app |

## Tools {#tools}

| Word | What it means |
| :-- | :-- |
| **Terminal** | A window where you type commands. In VS Code: **Terminal**, then **New Terminal** |
| **Node.js** | The program that runs the tools for making a site. You [install it](https://nodejs.org) once |
| **npm** | Comes with Node.js. `npm install` gets a package, `npm run dev` starts your project, and `npx` runs a tool without installing it |
| **Package** | Code somebody shared, like `kbach-react` |
| **React** | A way to build a page from parts you can use again |
| **Component** | One of those parts: your own `<Button>`, made once and used everywhere |
| **Vite**, **Next.js** | Tools that run a React project and make it ready for the web |
| **React Native**, **Expo** | React for phone apps, and the tool that makes it easy |
| **Plugin** | Something that adds to a tool. Kbach's finds your classes and writes the CSS |
| **Build** | Making the finished files that your visitors get: `npm run build` |
| **CDN** | A server that gives a file to any page. That's how a plain HTML page gets Kbach |

## People and devices {#people}

| Word | What it means |
| :-- | :-- |
| [**Responsive**](/responsive-design) | Looks right on every screen, from a phone to a big monitor |
| [**Dark mode**](/dark-mode) | Light text on a dark page |
| [**Screen reader**](/accessibility) | A program that reads a page aloud, for people who can't see it |
| [**Focus**](/states#interaction) | Where the keyboard is now. The Tab key moves it |
| [**Safe area**](/fluid-sizes#safe-areas) | The part of a phone's screen that the camera and the bars don't cover |
