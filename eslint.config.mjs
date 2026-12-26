import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // The site is a static export: next/image can't resize, and the layout writes its own <head>.
      '@next/next/no-img-element': 'off',
      '@next/next/no-head-element': 'off',
      // `const { unwanted: _, ...rest }` leaves a key out
      '@typescript-eslint/no-unused-vars': ['warn', { ignoreRestSiblings: true }],
    },
  },
  {
    // example code, written as a reader would
    files: ['content/playground/**'],
    rules: { 'react/no-unescaped-entities': 'off' },
  },
  {
    // inlined into the canvas as they are: old syntax, and one uses the other's variable
    files: ['src/playground/canvas-*.js'],
    rules: { '@typescript-eslint/no-unused-vars': ['warn', { caughtErrors: 'none', varsIgnorePattern: '^__kb' }] },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // @kbach/browser's build, copied here (scripts/kbach-browser.mjs)
    "public/kbach/**",
  ]),
]);

export default eslintConfig;
