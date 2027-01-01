---
title: Every class
description: The whole list, with a few words on what each does. Type what you want to do, or part of a class name.
---

::filter Find a class: padding, round, shadow, center…

The star stands for a value. `p-*` is `p-4`, `p-0.5` and `p-[5px]`. The page named under each title has the values, and examples.

| A star can be | Like |
| :-- | :-- |
| A number, in steps of 4px: space, sizes, positions | `p-4` is 16px |
| A name: text, corners, shadows, widths | `text-lg`, `rounded-xl` |
| A fraction, or `full`: sizes and positions | `w-1/2`, `h-full` |
| [A color](/colors#where-colors-go) | `bg-blue-6`, `text-white/80` |
| [Your own](/utility-classes#arbitrary-values), in brackets | `w-[37px]` |

## Space {#space}

[Spacing](/spacing) explains these.

| Class | What it does |
| :-- | :-- |
| `p-*` | Space inside, on all sides |
| `px-*` `py-*` | Space inside: left and right, or top and bottom |
| `pt-*` `pr-*` `pb-*` `pl-*` | Space inside, on one side: top, right, bottom, left |
| `ps-*` `pe-*` | Space inside, at the start or the end of a line of text |
| `pbs-*` `pbe-*` | Space inside, at the start or the end of a block. The top and the bottom, in most languages |
| `m-*` `-m-*` | Space outside, on all sides. With a minus, it pulls |
| `mx-*` `my-*` `-mx-*` `-my-*` | Space outside: left and right, or top and bottom. `mx-auto` centers |
| `mt-*` `mr-*` `mb-*` `ml-*` `-mt-*` `-mr-*` `-mb-*` `-ml-*` | Space outside, on one side |
| `ms-*` `me-*` `-ms-*` `-me-*` | Space outside, at the start or the end of a line of text |
| `mbs-*` `mbe-*` `-mbs-*` `-mbe-*` | Space outside, at the start or the end of a block |
| `gap-*` `gap-x-*` `gap-y-*` | [Space between](/flexbox#gap) the children of a flex or a grid |
| `space-x-*` `space-y-*` `-space-x-*` `-space-y-*` | [Space between children](/spacing#space-between) that are in a row, or stacked |
| `space-x-reverse` `space-y-reverse` | For children shown in the other order |

## Size {#size}

[Sizing](/sizing) explains these.

| Class | What it does |
| :-- | :-- |
| `w-*` | Width |
| `h-*` | Height |
| `size-*` | Width and height together |
| `min-w-*` `max-w-*` | Never narrower, or never wider, than this |
| `min-h-*` `max-h-*` | Never shorter, or never taller, than this |
| `inline-*` `block-*` | Width and height that [turn with the writing direction](/sizing#inline-and-block-size) |
| `min-inline-*` `max-inline-*` `min-block-*` `max-block-*` | Their smallest and biggest |
| `aspect-*` | [Keeps a shape](/images#aspect-ratio), like 16 to 9 |
| `box-border` `box-content` | Whether the size [includes the padding](/display#box-sizing) |
| `container` | [A page's content](/container), with a limit for each screen size |
| `columns-*` | [Text in columns](/columns), like a newspaper |
| `zoom-*` | Makes an element and everything in it [bigger or smaller](/sizing#zoom) |

## Rows, columns and grids {#flex-and-grid}

[Flexbox](/flexbox) and [Grid](/grid) explain these.

| Class | What it does |
| :-- | :-- |
| `flex` `inline-flex` | Children in a row |
| `flex-row` `flex-col` `flex-row-reverse` `flex-col-reverse` | The direction |
| `flex-wrap` `flex-nowrap` `flex-wrap-reverse` | Whether they go on to a new line |
| `flex-*` | How a child [shares the space](/flexbox#share): `flex-1`, `flex-none` |
| `grow` `grow-*` `flex-grow` `flex-grow-*` | Whether a child gets bigger. The short name is enough |
| `shrink` `shrink-*` `flex-shrink` `flex-shrink-*` | Whether a child gets smaller. The short name is enough |
| `basis-*` | A child's size before it grows or shrinks |
| `order-*` `-order-*` | A child's place in the row |
| `grid` `inline-grid` | Children in rows and columns |
| `grid-cols-*` `grid-rows-*` | How many columns, or rows |
| `grid-cols-fit-*` `grid-cols-fill-*` `grid-rows-fit-*` `grid-rows-fill-*` | [As many as fit](/grid#fit) |
| `col-*` `row-*` `col` `row` | How far a child reaches: `col-span-2`, `row-start-1` |
| `grid-flow-*` | The order a grid fills in |
| `auto-cols-*` `auto-rows-*` | The size of [rows the grid adds](/grid#auto-sizes) |
| `justify-*` | Places the children along the row |
| `items-*` | Places the children across the row |
| `self-*` | Places one child across the row |
| `content-*` | Places the lines, when there's more than one |
| `justify-items-*` `justify-self-*` | Places things from side to side in their grid cell |
| `place-items-*` `place-self-*` `place-content-*` | Both directions at once |

## Place and order {#position}

[Position](/positioning), [Display](/display) and [Overflow](/overflow) explain these.

| Class | What it does |
| :-- | :-- |
| `block` `inline` `inline-block` `flow-root` `contents` `list-item` | How a box sits among the others |
| `hidden` | Hides it, and gives its place to the others |
| `visible` `invisible` `collapse` | Hides it, and keeps its place |
| `static` `relative` `absolute` `fixed` `sticky` | How it's placed |
| `inset-*` `-inset-*` | How far from all four edges |
| `inset-x-*` `inset-y-*` `-inset-x-*` `-inset-y-*` | From the left and the right, or the top and the bottom |
| `top-*` `right-*` `bottom-*` `left-*` `-top-*` `-right-*` `-bottom-*` `-left-*` | How far from one edge |
| `start-*` `end-*` `-start-*` `-end-*` | From the start or the end of a line of text |
| `inset-s-*` `inset-e-*` `inset-bs-*` `inset-be-*` `-inset-s-*` `-inset-e-*` `-inset-bs-*` `-inset-be-*` | The same, and for the start and the end of a block |
| `z-*` `-z-*` | Which one is on top |
| `isolate` `isolation-auto` | Keeps `z-*` numbers inside a box |
| `overflow-*` `overflow-x-*` `overflow-y-*` | What happens to what doesn't fit |
| `overscroll-*` `overscroll-x-*` `overscroll-y-*` | Whether the page moves when a box is at its end |
| `float-*` `clear-*` | [Text around a picture](/columns#float) |
| `break-before-*` `break-after-*` `break-inside-*` | Where [columns and printed pages](/columns#breaks) may break |
| `box-decoration-*` | [A highlight over two lines](/columns#box-decoration-break): one box, or one each |
| `object-*` | [How a picture fills its box](/images#object-fit) |
| `contain-*` | Tells the browser that [a box is on its own](/overflow#contain) |
| `anchor` `anchored` `anchor-*` | Keeps [a popup beside its button](/anchored-popups) |

## Clear of the notch {#safe}

[Safe areas](/fluid-sizes#safe-areas) explains these. Each can have `-or-4` or `-offset-4` after it.

| Class | What it does |
| :-- | :-- |
| `p-safe*` `px-safe*` `py-safe*` `pt-safe*` `pr-safe*` `pb-safe*` `pl-safe*` | Room inside, as big as what the phone covers |
| `m-safe*` `mx-safe*` `my-safe*` `mt-safe*` `mr-safe*` `mb-safe*` `ml-safe*` | The same, outside |
| `inset-safe*` `inset-x-safe*` `inset-y-safe*` `top-safe*` `right-safe*` `bottom-safe*` `left-safe*` | The same, as a position |
| `h-safe-*` `h-*-safe` `min-h-*-safe` `max-h-*-safe` `w-screen-safe` | Sizes without what's covered |

## Sizes that grow {#fluid}

[Fluid sizes](/fluid-sizes) explains these.

| Class | What it does |
| :-- | :-- |
| `text-fluid-*` | Text that grows with the screen |
| `p-fluid-*` `m-fluid-*` `gap-fluid-*` `w-fluid-*` `h-fluid-*` `size-fluid-*` `top-fluid-*` | Space, sizes and positions that do. One side works too: `px-fluid-8` |
| `text-fluid-cq-*` `p-fluid-cq-*` | They grow with the box around them |

## Text {#text}

[Text](/typography) and [Text wrapping](/text-wrapping) explain these.

| Class | What it does |
| :-- | :-- |
| `text-*` | Its size, `text-lg`, or its color, `text-gray-8` |
| `font-thin` `font-extralight` `font-light` `font-normal` `font-medium` `font-semibold` `font-bold` `font-extrabold` `font-black` | How thick the letters are |
| `font-sans` `font-serif` `font-mono` | The font |
| `leading-*` | Room between lines |
| `tracking-*` `-tracking-*` | Room between letters |
| `text-left` `text-center` `text-right` `text-justify` `text-start` `text-end` | Where the lines sit |
| `italic` `not-italic` | Slanted, or not |
| `uppercase` `lowercase` `capitalize` `normal-case` | Capitals |
| `underline` `overline` `line-through` `no-underline` | A line under, over or through the text |
| `decoration-*` | That line's color, style and thickness |
| `underline-offset-*` `-underline-offset-*` | How far under the text it is |
| `truncate` `text-ellipsis` `text-clip` | Cuts one line short, with or without … |
| `line-clamp-*` | Cuts the text after some lines |
| `text-wrap` `text-nowrap` `text-balance` `text-pretty` | Where lines break |
| `wrap-*` `break-normal` `break-words` `break-all` `break-keep` | What happens to a long word |
| `hyphens-*` | A hyphen where a word breaks |
| `whitespace-*` | Keeps spaces and line breaks |
| `tab-*` | How wide a [tab in code](/text-wrapping#tab-size) is |
| `indent-*` `-indent-*` | Pushes the first line in |
| `align-*` `-align-*` | Where a small thing sits in a line of text |
| `tabular-nums` `proportional-nums` `normal-nums` `lining-nums` `oldstyle-nums` `slashed-zero` `ordinal` `diagonal-fractions` `stacked-fractions` | [How digits look](/typography#tabular-nums) |
| `text-gradient` | A gradient in the letters |
| `text-stroke` `text-stroke-*` | A line around the letters |
| `text-shadow-*` | [A shadow behind the letters](/effects#text-shadow) |
| `font-stretch-*` | A narrower or wider cut of the font |
| `antialiased` `subpixel-antialiased` | Thinner letters on a Mac |
| `list-*` | [Dots and numbers](/lists) in a list |
| `prose` `prose-*` | [A good look for an article](/prose) whose text has no classes |
| `not-prose` | Keeps a part of the article out of it |

## Backgrounds {#backgrounds}

[Backgrounds](/backgrounds) explains these.

| Class | What it does |
| :-- | :-- |
| `bg-*` | The color: `bg-blue-6` |
| `bg-linear-*` `-bg-linear-*` `bg-gradient-to-*` | Colors that run into each other, along a line. `bg-gradient-to-*` is an older name for `bg-linear-to-*` |
| `bg-radial` `bg-radial-*` `bg-conic` `bg-conic-*` `-bg-conic-*` | The same, from a point, or around it |
| `from-*` `via-*` `to-*` | The gradient's colors |
| `bg-cover` `bg-contain` `bg-auto` `bg-size-*` | How big the picture is |
| `bg-center` `bg-top` `bg-position-*` and the other sides | The part of it that shows |
| `bg-repeat` `bg-repeat-*` `bg-no-repeat` | Whether it repeats |
| `bg-fixed` `bg-local` `bg-scroll` | Whether it moves with the page |
| `bg-clip-*` `bg-origin-*` | Where it starts and ends |
| `bg-blend-*` | [Mixes a picture with the color](/effects#mix-and-background-blend-mode) |

## Borders and corners {#borders}

[Borders](/borders) explains these.

| Class | What it does |
| :-- | :-- |
| `border` `border-*` | A line around the box: its width, color and style |
| `border-x*` `border-y*` `border-t*` `border-r*` `border-b*` `border-l*` `border-s*` `border-e*` | On some sides only |
| `border-bs*` `border-be*` | At the start or the end of a block |
| `rounded` `rounded-*` | Round corners |
| `rounded-t-*` `rounded-r-*` `rounded-b-*` `rounded-l-*` `rounded-s-*` `rounded-e-*` | On one side |
| `rounded-tl-*` `rounded-tr-*` `rounded-bl-*` `rounded-br-*` | One corner |
| `rounded-ss-*` `rounded-se-*` `rounded-es-*` `rounded-ee-*` | One corner, by the direction of the text |
| `corner-*` | [Another shape](/borders#corner-shape) than round |
| `divide-x` `divide-y` `divide-*` | Lines between children |
| `outline` `outline-*` `-outline-offset-*` | A line outside the border, which takes no room |
| `border-collapse` `border-separate` `border-spacing-*` | [The lines of a table](/tables#border-collapse) |

## Shadows and effects {#effects}

[Effects](/effects) and [Filters](/filters) explain these.

| Class | What it does |
| :-- | :-- |
| `shadow` `shadow-*` | A shadow under the box: its size, or its color |
| `inset-shadow-*` | A shadow inside it |
| `ring` `ring-*` `ring-offset-*` | A line around the box, made with a shadow |
| `inset-ring` `inset-ring-*` | The same, inside |
| `opacity-*` | See-through, with everything in it |
| `mix-blend-*` | Mixes it with what's behind |
| `mask-*` `-mask-*` | [Fades an edge](/effects#mask), or cuts to a picture's shape |
| `clip-*` | [Cuts a shape](/effects#clip), like a star |
| `blur` `blur-*` `brightness-*` `contrast-*` `saturate-*` `grayscale` `grayscale-*` `sepia` `sepia-*` `invert` `invert-*` `hue-rotate-*` `-hue-rotate-*` | Changes the box as a photo app does |
| `drop-shadow` `drop-shadow-*` | A shadow with the drawing's own shape |
| `backdrop-*` `-backdrop-hue-rotate-*` | The same filters, on what's behind the box |
| `filter` `filter-none` `backdrop-filter` `backdrop-filter-none` | Takes all the filters off. `filter` alone isn't needed |

## Motion {#motion}

[Transitions](/transitions-animation), [Ready-made animations](/ready-made-animations) and [Transforms](/transforms) explain these.

| Class | What it does |
| :-- | :-- |
| `transition` `transition-*` | Makes a change smooth |
| `duration-*` `delay-*` | How long it takes, and how long it waits |
| `ease-*` | How it speeds up and slows down |
| `animate-*` `-animate-*` | Plays an animation |
| `stagger-*` `stagger-reverse` `stagger-reverse-*` | [One child after another](/ready-made-animations#stagger) |
| `translate-*` `-translate-*` | Moves it |
| `rotate-*` `-rotate-*` | Turns it |
| `scale-*` `-scale-*` | Makes it bigger or smaller |
| `skew-*` `-skew-*` | Slants it |
| `origin-*` | The point it turns around |
| `perspective-*` `transform-3d` `transform-flat` `backface-*` | [In 3D](/transforms#perspective-and-3d) |
| `transform` `transform-*` | Takes transforms off, helps a slow one, or [sets what they measure from](/transforms#transform-box). `transform` alone isn't needed |
| `will-change-*` | Warns the browser [that something will move](/interactivity#will-change) |

## Mouse, touch and scrolling {#interaction}

[Mouse & touch](/interactivity) and [Scrolling](/scrolling) explain these.

| Class | What it does |
| :-- | :-- |
| `cursor-*` | The mouse pointer's shape |
| `pointer-events-*` | Lets clicks through |
| `select-*` | Whether text can be selected |
| `touch-*` | What a finger can do |
| `resize` `resize-*` | Whether people can make it bigger |
| `scroll-smooth` `scroll-auto` | Glides to a section |
| `snap-*` | Stops on a card |
| `scroll-m*` `-scroll-m*` `scroll-p*` | How far from the edge it stops |
| `scrollbar-*` | The [scroll bar](/scrolling#scrollbar)'s width and colors |

## Forms, tables and drawings {#other}

[Forms](/forms), [Tables](/tables) and [SVG](/svg) explain these.

| Class | What it does |
| :-- | :-- |
| `accent-*` | The color of checkboxes and sliders |
| `caret-*` | The color of the line that blinks where you type |
| `appearance-*` | The browser's own look, on or off |
| `field-sizing-*` | A field that grows as you type |
| `scheme-*` | Light or dark scroll bars and date pickers |
| `table` `inline-table` `table-*` | Shows things as a table, or sets how wide its columns are |
| `caption-*` | A table's title, above or below |
| `fill-*` `stroke-*` | The inside and the line of a drawing |
| `stroke-width-*` | The line's thickness. `stroke-2` is shorter |

## For everyone {#accessibility}

[Accessibility](/accessibility) explains these.

| Class | What it does |
| :-- | :-- |
| `sr-only` `not-sr-only` | Only for screen readers |
| `forced-color-adjust-*` | Keeps your colors in Windows' high contrast mode |

## For other classes {#markers}

They have no look. They mark an element, for a variant on another one to look at.

| Class | What it does |
| :-- | :-- |
| `group` `peer` | [Something around it, or before it](/group-peer-has) |
| `@container` `@container-*` | [The size of the box](/responsive-design#container-queries), or how it scrolls |

## Names from before {#old-names}

They work, so that code from elsewhere does. In your own code, use the new way.

| Class | Use |
| :-- | :-- |
| `bg-opacity-*` `text-opacity-*` | [A slash](/colors#opacity): `bg-black/50` |
