---
title: Forms
description: Style fields, checkboxes and selects, and keep what the browser does for you.
---

```preview mark="border border-gray-4 focus:(border-indigo-6 outline-2 outline-indigo-6/30) accent-indigo-6"
<form class="max-w-sm space-y-4 text-sm font-medium text-gray-12 dark:text-white">
  <label class="block">
    Email
    <input type="email" placeholder="you@example.com" class="mt-1 block h-11 w-full rounded-lg border border-gray-4 bg-white px-3 font-normal focus:(border-indigo-6 outline-2 outline-indigo-6/30) dark:(border-gray-7 bg-gray-10)" />
  </label>
  <label class="flex items-center gap-2"><input type="checkbox" checked class="size-4 accent-indigo-6" /> Keep me signed in</label>
  <button class="h-11 w-full rounded-lg bg-indigo-7 text-center font-semibold text-white" type="button">Sign in</button>
</form>
```

A field is a box like any other: a border, some padding, and a look for [`focus:`](/states). Put the text and the field in one `<label>`, so a click on the text reaches the field.

Whole forms to copy are on [Form layouts](/form-layouts).

## Find the class you need {#i-want-to}

| I want… | Use |
| :-- | :-- |
| Checkboxes in my color | `accent-indigo-6` |
| A select with my own arrow | `appearance-none` |
| A message box that grows as you type | `field-sizing-content` |
| A text area nobody can resize | `resize-none` |
| A softer hint in an empty field | `placeholder:text-gray-6` |
| Red when what's typed is wrong | `user-invalid:border-rose-6` |

## Your color {#accent-color}

The browser draws checkboxes, radio buttons and sliders. `accent-*` colors them, and `caret-*` colors the line that blinks where you type:

```preview mark="accent-pink-6 caret-pink-6"
<div class="flex flex-wrap items-center gap-6">
  <input type="checkbox" checked aria-label="A checkbox" class="size-5 accent-pink-6" />
  <input type="radio" checked aria-label="A radio button" class="size-5 accent-pink-6" />
  <input type="range" aria-label="A slider" class="accent-pink-6" />
  <input value="Click here" aria-label="A field" class="h-10 w-32 rounded-lg border border-gray-4 bg-white px-3 text-gray-12 caret-pink-6 dark:(border-gray-7 bg-gray-10 text-white)" />
</div>
```

::classes accent-sky-6 accent-pink-6 accent-auto caret-sky-6 caret-pink-6

## Your own arrow on a select {#appearance}

`appearance-none` takes the browser's look off. Then lay an icon on top that lets clicks through:

```preview mark="appearance-none pointer-events-none"
<div class="relative max-w-xs text-gray-12 dark:text-white">
  <select aria-label="City" class="h-11 w-full appearance-none rounded-lg border border-gray-4 bg-white pr-10 pl-3 dark:(border-gray-7 bg-gray-10)">
    <option>Phnom Penh</option>
    <option>Siem Reap</option>
  </select>
  <kb-icon name="chevron-down" class="pointer-events-none absolute top-3 right-3 size-5 text-gray-7"></kb-icon>
</div>
```

::classes appearance-none appearance-auto

## Bigger as you type {#field-sizing}

```preview mark="field-sizing-content max-h-40"
<textarea aria-label="Message" class="max-h-40 min-h-11 w-full max-w-sm resize-none rounded-lg border border-gray-4 bg-white px-3 py-2 text-gray-12 field-sizing-content dark:(border-gray-7 bg-gray-10 text-white)">Add a few lines here.</textarea>
```

`max-h-40` stops it at 160px, and then it scrolls.

::classes field-sizing-content field-sizing-fixed resize resize-none resize-x resize-y

## Dark scrollbars and pickers {#color-scheme}

`dark:scheme-dark` on `<html>` tells the browser to draw its own parts dark too: scrollbars, date pickers, fields with no style.

::classes scheme-normal scheme-light scheme-dark scheme-light-dark scheme-only-dark

## On React Native {#react-native}

Style a `TextInput` with the same border, padding and color classes. The classes on this page do nothing there.
