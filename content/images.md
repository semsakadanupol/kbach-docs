---
title: Images
description: Keep a picture's shape, crop it to fill its box, and choose the part that stays in view.
---

```preview mark="aspect-video object-cover w-full"
<div class="mx-auto max-w-sm overflow-hidden rounded-2xl bg-white shadow-md ring-1 ring-gray-3 dark:(bg-gray-10 ring-gray-8)">
  <img alt="" class="aspect-video w-full object-cover" src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'><rect width='400' height='300' fill='%237dd3fc'/><circle cx='200' cy='150' r='80' fill='%230369a1'/><circle cx='340' cy='60' r='30' fill='%23f59e0b'/></svg>" />
  <p class="p-4 font-semibold text-gray-12 dark:text-white">Sunrise over the river</p>
</div>
```

`aspect-video` gives the picture a 16:9 shape at any width. `object-cover` fills that shape and crops what's left over, so nothing looks squashed.

## Find the class you need {#i-want-to}

| I want… | Use |
| :-- | :-- |
| A photo that fills its box | `size-full object-cover` |
| A logo shown whole | `object-contain` |
| A square, or a video's shape | `aspect-square`, `aspect-video` |
| Another shape | `aspect-[4/3]` |
| To keep the top of a photo when it's cropped | `object-cover object-top` |

## Keep its shape {#aspect-ratio}

Give a box a width, and its height follows:

```preview mark="aspect-square aspect-video aspect-[4/3]"
<div class="grid grid-cols-3 items-start gap-4 text-xs font-medium text-white">
  <div class="grid aspect-square place-items-center rounded-lg bg-sky-8">square</div>
  <div class="grid aspect-video place-items-center rounded-lg bg-sky-8">video</div>
  <div class="grid aspect-[4/3] place-items-center rounded-lg bg-sky-8">4/3</div>
</div>
```

It works on any box, not only pictures: a map, a video, a loading placeholder.

::classes aspect-square aspect-video aspect-auto aspect-[4/3]

## Fill the box, or show it all {#object-fit}

The same picture in three boxes:

```preview mark="object-cover object-contain object-fill"
<div class="grid grid-cols-3 gap-4">
  <img alt="Cover: the sides are cropped" class="h-32 w-full rounded-lg bg-gray-3 object-cover dark:bg-gray-8" src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 200'><rect width='400' height='200' fill='%237dd3fc'/><circle cx='200' cy='100' r='70' fill='%230369a1'/></svg>" />
  <img alt="Contain: the whole picture, with space around it" class="h-32 w-full rounded-lg bg-gray-3 object-contain dark:bg-gray-8" src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 200'><rect width='400' height='200' fill='%237dd3fc'/><circle cx='200' cy='100' r='70' fill='%230369a1'/></svg>" />
  <img alt="Fill: the circle is squashed" class="h-32 w-full rounded-lg bg-gray-3 object-fill dark:bg-gray-8" src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 200'><rect width='400' height='200' fill='%237dd3fc'/><circle cx='200' cy='100' r='70' fill='%230369a1'/></svg>" />
</div>
```

1. **`object-cover`** fills the box and crops the rest. Use it for photos.
2. **`object-contain`** shows the whole picture. Use it for logos and products.
3. **`object-fill`** stretches it. It's what a browser does with no class.

::classes object-cover object-contain object-fill object-none object-scale-down

### The part that stays {#object-position}

`object-cover` keeps the middle. To keep a face at the top of a tall photo, add `object-top`.

::classes object-center object-top object-bottom object-left object-right-top object-[25%_75%]

## On React Native {#react-native}

`aspect-*` and `object-cover`, `object-contain`, `object-fill` and `object-scale-down` work on an `Image`. The position classes don't.

> [!TIP]
> Always write the `alt` text. Leave it empty, `alt=""`, for a picture that's only decoration.
