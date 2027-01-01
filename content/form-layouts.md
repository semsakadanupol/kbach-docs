---
title: Form layouts
nav: Form layouts
description: Sign in, search, settings and checkout. Whole forms to copy, with labels, hints and errors in the right place.
---

```preview
<form class="mx-auto max-w-sm space-y-5 rounded-2xl bg-white p-6 text-gray-12 shadow-md ring-1 ring-gray-3 dark:(bg-gray-10 text-white ring-gray-8)">
  <h3 class="text-xl font-bold">Welcome back</h3>
  <label class="block text-sm font-medium">
    Email
    <input type="email" autocomplete="email" placeholder="you@example.com" class="mt-1 block h-11 w-full rounded-lg border border-gray-4 px-3 text-base font-normal focus:(border-indigo-6 outline-2 outline-indigo-6/30) dark:border-gray-7" />
  </label>
  <label class="block text-sm font-medium">
    Password
    <input type="password" autocomplete="current-password" class="mt-1 block h-11 w-full rounded-lg border border-gray-4 px-3 text-base font-normal focus:(border-indigo-6 outline-2 outline-indigo-6/30) dark:border-gray-7" />
  </label>
  <button class="h-11 w-full rounded-lg bg-indigo-7 text-center font-semibold text-white hover:bg-indigo-8 active:bg-indigo-9" type="button">Sign in</button>
</form>
```

- **The word above each field is a `<label>`** around the field. A click on the word goes to the field, and a screen reader says it.
- **`text-base` is 16px.** With smaller text, an iPhone zooms in when someone taps the field.
- **`autocomplete`** lets the browser fill in what it knows.

[Forms](/forms) explains the classes one by one. This page puts them together.

## A hint and an error {#error}

```preview mark="border-rose-6 text-rose-8"
<div class="grid max-w-lg gap-5 text-sm text-gray-12 sm:grid-cols-2 dark:text-white">
  <div>
    <label for="shop" class="font-medium">Shop name</label>
    <input id="shop" aria-describedby="shop-hint" class="mt-1 h-11 w-full rounded-lg border border-gray-4 bg-white px-3 text-base focus:(border-indigo-6 outline-2 outline-indigo-6/30) dark:(border-gray-7 bg-gray-10)" />
    <p id="shop-hint" class="mt-1 text-gray-7 dark:text-gray-4">Your customers see this.</p>
  </div>
  <div>
    <label for="phone" class="font-medium">Phone</label>
    <input id="phone" value="012 34" aria-invalid="true" aria-describedby="phone-error" class="mt-1 h-11 w-full rounded-lg border border-rose-6 bg-white px-3 text-base focus:(outline-2 outline-rose-6/30) dark:bg-gray-10" />
    <p id="phone-error" class="mt-1 text-rose-8 dark:text-rose-4">This number is too short.</p>
  </div>
</div>
```

Say what's wrong in words, right under the field. `aria-describedby` ties the two together, so a screen reader says it too.

To let the browser check, use [`user-invalid:`](/states#form-states).

## Two fields side by side {#two-columns}

```preview mark="grid gap-4 sm:grid-cols-2 sm:col-span-2"
<form class="grid max-w-lg gap-4 text-sm font-medium text-gray-12 sm:grid-cols-2 dark:text-white">
  <label>First name <input autocomplete="given-name" class="mt-1 h-11 w-full rounded-lg border border-gray-4 bg-white px-3 text-base font-normal dark:(border-gray-7 bg-gray-10)" /></label>
  <label>Last name <input autocomplete="family-name" class="mt-1 h-11 w-full rounded-lg border border-gray-4 bg-white px-3 text-base font-normal dark:(border-gray-7 bg-gray-10)" /></label>
  <label class="sm:col-span-2">Address <input autocomplete="street-address" class="mt-1 h-11 w-full rounded-lg border border-gray-4 bg-white px-3 text-base font-normal dark:(border-gray-7 bg-gray-10)" /></label>
</form>
```

One column on a phone, two from 640px. `sm:col-span-2` lets the long field take both.

## Search {#search}

```preview mark="relative absolute pl-10"
<form role="search" class="flex max-w-md gap-2">
  <label class="relative flex-1 text-gray-12 dark:text-white">
    <span class="sr-only">Search</span>
    <kb-icon name="search" class="pointer-events-none absolute top-3 left-3 size-5 text-gray-7"></kb-icon>
    <input type="search" placeholder="Find a dish" class="h-11 w-full rounded-lg border border-gray-4 bg-white pr-3 pl-10 dark:(border-gray-7 bg-gray-10)" />
  </label>
  <button class="rounded-lg bg-indigo-7 px-4 font-semibold text-white hover:bg-indigo-8 active:bg-indigo-9" type="button">Search</button>
</form>
```

## Choose one {#choose}

Each whole box can be clicked, not only the little circle:

```preview mark="has-checked:(border-indigo-6 bg-indigo-1) accent-indigo-6"
<fieldset class="max-w-sm space-y-3 text-gray-12 dark:text-white">
  <legend class="mb-3 font-semibold">How do you want to pay?</legend>
  <label class="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-4 p-4 has-checked:(border-indigo-6 bg-indigo-1) dark:(border-gray-7 has-checked:border-indigo-5 has-checked:bg-indigo-11)">
    <input type="radio" name="pay" checked class="size-4 accent-indigo-6" />
    KHQR
  </label>
  <label class="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-4 p-4 has-checked:(border-indigo-6 bg-indigo-1) dark:(border-gray-7 has-checked:border-indigo-5 has-checked:bg-indigo-11)">
    <input type="radio" name="pay" class="size-4 accent-indigo-6" />
    Cash
  </label>
</fieldset>
```

[`has-checked:`](/group-peer-has#has) colors the box when the circle in it is on.

## Settings {#settings}

```preview mark="divide-y flex items-center justify-between"
<div class="max-w-md divide-y divide-gray-3 rounded-2xl bg-white px-5 text-gray-12 ring-1 ring-gray-3 dark:(divide-gray-8 bg-gray-10 text-white ring-gray-8)">
  <label class="flex cursor-pointer items-center justify-between gap-4 py-4">
    <span><span class="block font-medium">News by email</span><span class="text-sm text-gray-7 dark:text-gray-4">Once a week</span></span>
    <input type="checkbox" checked class="size-5 accent-indigo-6" />
  </label>
  <label class="flex cursor-pointer items-center justify-between gap-4 py-4">
    <span><span class="block font-medium">Messages on my phone</span><span class="text-sm text-gray-7 dark:text-gray-4">Only for your orders</span></span>
    <input type="checkbox" class="size-5 accent-indigo-6" />
  </label>
</div>
```

Want a switch in place of the box? It's on [Group, peer, has](/group-peer-has#switch).

## In a phone app {#react-native}

```tsx title="Field.tsx"
import { Text, TextInput, View, type TextInputProps } from 'react-native';

export function Field({ label, error, ...props }: TextInputProps & { label: string; error?: string }) {
  return (
    <View className="gap-1">
      <Text className="text-sm font-medium text-gray-12 dark:text-white">{label}</Text>
      <TextInput
        accessibilityLabel={label}
        className="h-12 rounded-lg border border-gray-4 bg-white px-3 text-base text-gray-12 focus:border-indigo-6 dark:border-gray-7 dark:bg-gray-10 dark:text-white"
        {...props}
      />
      {error && <Text className="text-sm text-rose-8 dark:text-rose-4">{error}</Text>}
    </View>
  );
}
```

```tsx
<Field label="Email" keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
<Field label="Password" secureTextEntry autoComplete="current-password" />
```
