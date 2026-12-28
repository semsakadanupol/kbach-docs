// The playground's layout thresholds, in px of the window's width, shared by Playground.tsx and the
// outline that shows while it loads (PlaygroundLoading.tsx), so the two lay the panes out the same way.

/** Narrower than this, or on any touch screen (typing brings up its keyboard), the playground shows one view at a time: Result, Code or Inspect (PhoneBar). In PlaygroundLoading.tsx's classes: max-[1023px] and pointer-coarse. */
export const ONE_VIEW_MAX = 1024;
/** Narrower than this is a phone: a page starts on a phone there. */
export const PHONE_MAX = 640;
/** In the one-view layout, from here the Inspect panel is beside the result; narrower, under it. */
export const INSPECT_BESIDE_MIN = 900;
/** Narrower than this, the Inspect panel takes the code's place: three columns would squeeze the page. */
export const THREE_PANES_MIN = 1180;
