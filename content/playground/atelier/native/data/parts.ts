/** The screen's parts, in order: what the menu goes to. */
export const PARTS = ['Work', 'Approach', 'Journal', 'Contact'] as const;
export type Part = (typeof PARTS)[number];
