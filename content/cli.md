---
title: CLI
description: npx kbach-cli init sets Kbach up in an existing project, doctor checks a project that's already set up, and ai teaches your AI assistant Kbach's rules.
---

A CLI is a program you use by typing in a terminal. In VS Code, open one with **Terminal → New Terminal**: it starts in your project's folder, and that's where these commands go.

`npx` comes with Node.js. It gets the program for you, so there's nothing to install.

| Command | What it does |
| :-- | :-- |
| [`init`](#init) | Sets Kbach up in a project you already have, instead of following [Installation](/installation) by hand |
| [`doctor`](#doctor) | Checks a project that's already set up, and tells you what's wrong |
| [`ai`](#ai) | Writes Kbach's rules into a file your AI assistant reads |

## init

```sh
npx kbach-cli init
```

`init` reads your `package.json` to tell which framework the project uses, shows what it's going to do, asks its questions, and only then:

| Framework | Installs | Changes |
| :-- | :-- | :-- |
| Vite | `kbach-react` | Adds `kbach()` to `vite.config.ts` and `import './kbach.css'` to your entry file |
| Next.js | `kbach-react` | Adds the plugin to `postcss.config.js` and the markers to `globals.css` |
| Expo | `kbach-react-native` | Adds the Babel plugin to `babel.config.js`, or creates the file |

In a React Native app without Expo, `init` changes nothing and says how to add Expo (`npx install-expo-modules@latest`).

The questions are how [dark mode](/dark-mode) should switch (Vite and Next.js only; on a phone it follows the device), and whether to add Kbach's rules for AI assistants (see [ai](#ai)). It writes `kbach.config.js` only if you pick something other than following the system, and the file doesn't exist yet. Press Ctrl+C at a question and nothing has changed.

If one repository holds several apps, name the one you mean: `npx kbach-cli init apps/web`. Run at the root, it lists the apps it found and asks which one.

Edits keep your existing formatting and comments. If a config file has a shape the CLI doesn't recognize, it changes nothing and prints the snippet to add by hand. Running `init` again on a project that's set up changes nothing.

## doctor

```sh
npx kbach-cli doctor
```

`doctor` only reads. It checks that:

- the right package is installed,
- the plugin is in `vite.config.ts`, `postcss.config.js` or `babel.config.js`,
- `kbach.css` exists and is imported (Vite), or the markers are in `globals.css` (Next.js),
- `kbach.config.js` parses,
- there's only one copy of `react` and `react-native` (Expo).

To run it automatically on every push, add it to your CI: it exits with code `0` when everything passes and `1` when something fails. `--json` gives the results as JSON.

## ai {#ai}

```sh
npx kbach-cli ai
```

It writes [Kbach's rules](/ai-assistants) into the files that AI assistants read:

| File | When |
| :-- | :-- |
| `AGENTS.md` | Always, created if missing. Codex, Copilot, Cursor, Gemini CLI and others read it |
| `CLAUDE.md`, `GEMINI.md`, `.github/copilot-instructions.md` | Only if the project already has them |

The rules go in a marked section, and the rest of each file is left alone. Run it again after upgrading Kbach to get the latest rules; when they're already current, it changes nothing. Claude Code reads `CLAUDE.md` rather than `AGENTS.md`: if you use it without a `CLAUDE.md`, create one containing the line `@AGENTS.md`.

## Options

```text
kbach <init|doctor|ai> [folder] [--dry-run] [-y|--yes] [--pm <npm|pnpm|yarn|bun>] [--json]
```

| Option | |
| :-- | :-- |
| `--dry-run` | Report what would change, without writing anything |
| `-y`, `--yes` | Take the default answer to every question |
| `--pm` | The package manager to use. By default it's detected from the lockfile |
| `--cwd` | Run in another folder, the same as naming it after the command: `--cwd apps/web` |
| `--json` | `doctor` only: print the results as JSON |
| `-h`, `--help` | Show the help. `npx kbach-cli help init` explains one command |
| `-v`, `--version` | Show the version |

Where nobody can answer, in CI for example, `init` takes the default answers on its own and says so. If it can't tell which framework a project uses, it stops rather than guess. A mistyped command or option exits with code `2` and suggests the one you probably meant.

## Install it globally

```sh
npm install -g kbach-cli
kbach doctor
```
