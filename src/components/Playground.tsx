import { startTransition, use, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { clsx, useTheme } from '@kbach/react';
import { CopyButton } from './CodeBlock';
import { CodeEditor } from './CodeEditor';
import type { EditorHandle, EditorStatus, RunError } from './KbachEditor';
import { Inspector, type InspectInfo } from './Inspector';
import { ExamplesGallery } from './ExamplesGallery';
import { CommandPalette, type PaletteItem } from './CommandPalette';
import { Brand, GitHubLink, SiteNav, ThemeToggle, iconButton } from './site/Header';
import { MobileNav } from './site/MobileNav';
import { PHONE_MAX, SIDE_BY_SIDE_MIN } from '../playground/panes';
import { ConfirmDialog, ConsolePanel, FileTab, LayoutMenu, MoreMenu, PhoneBar, ShortcutSheet, Splitter, StatusBar, Switch, type Confirm, type LogLine, type Notice, type PaneLayout } from './PlaygroundParts';
import { loadPlaygroundEngine, setPlaygroundTheme, setProjectClasses, suggestFor, warmRules, type PlaygroundCss } from '../playground/engine';
import { DEFAULT_CONFIG, parseConfig, themeFromConfig } from '../playground/config';
import { pastedConfig } from '../playground/configFile';
import { useRouter } from 'next/navigation';
import { previousSitePage } from '../lib/location';
import { useKeyboardRoom } from '../lib/useKeyboardRoom';
import { scrollStrip } from '../lib/scrollStrip';
import { leave } from '../lib/leave';
import { useTouch } from '../lib/browser';
import type { ThemeConfig } from '@kbach/react';
import { exampleById, exampleFiles, exampleOf, isExampleAsIs, loadExamples } from '../playground/examples';
import { EMPTY_DOCUMENT, STARTER_DOCUMENT, STARTER_TEXT, ensureDocument, pageParts } from '../playground/document';
import { REACT_NOTE, hasCode, htmlToReact, renderedToHtml } from '../playground/convert';
import { kbachModuleUrl, usesKbach } from '../playground/kbachModule';
import { expoImports } from '../playground/expoModules';
import { iconImports } from '../playground/iconsModule';
import { cdnProblems, configAsScript, hasCdnScript, hasConfigScript, hasScriptTag, packageImports, renameScriptTag, scriptAsConfig, scriptProblems, withCdnSetup, withConfigInline, withLocalCdn, withoutCdnSetup, withoutScriptTag, withScriptMark, withScriptTag } from '../playground/cdn';
import { BROWSER_TYPES, BROWSER_TYPES_PATH } from '../playground/ts/browserTypes';
import { ASSET_TYPES, ASSET_TYPES_PATH } from '../playground/ts/assetTypes';
import { KBACH_VERSION } from '../lib/docs';
import { PATHS } from '../playground/ts/options';
import { dropFile, syncFile, warmUp } from '../playground/ts/client';
import { CANVAS_SANDBOX, canvasBase, canvasDocument, type CanvasDevice, exportDocument, inlineParts, sandboxedTab, withFullUrls } from '../playground/canvas';
import { fixInGroups, flatClasses, flatHtml } from '../playground/groups';
import { compileScript, stripTypes, type ScriptLang } from '../playground/script';
import { formatCode } from '../playground/format';
import { defaultConfigFor, extraOf, initialFiles, isPristineExample, needsExamples, saveFiles, savedFiles, shareHash, type PlaygroundFiles, type PlaygroundMode } from '../playground/share';
import { REACT_INDEX_HTML, classLiteralIn, jsxClassMarkup, reactIndexFor } from '../playground/react';
import { applyChange } from '../playground/design';
import { elementAt, elementForTrail, loadSourceParser, setClassesInSource, sourceTree, trailForElement, type Trail } from '../playground/sourceMap';
import { nativeStylesFile } from '../playground/nativeStyles';
import { NATIVE_INDEX_HTML, nativeImports } from '../playground/nativeModule';
import { nativePackages, setupFiles, usesBrands, usesIcons, usesSafeArea, usesSvg } from '../playground/setupFiles';
import { DEV_URLS, DeviceFrame, SYSTEM_NAMES, deviceInsets, ownSystem, safeAreaInsets, type DeviceSystem, type NavMode, type PageLook } from './DeviceFrame';
import { Explorer, type ExplorerFile } from './Explorer';
import { added, clashes, editorModeFor, extensionOf, folderOf, isCode, isFolder, moveInto, movedImports, movedLinks, nameProblem, pageUsesUserFiles, removed, withUserFiles, type UserFiles } from '../playground/userFiles';
import type { FileProblem } from '../playground/userModules';
import { buildScript, canvasClasses, canvasCss, canvasSheet, mainScriptPath, pageHead, problemText, userText, withModules } from '../playground/preview';
import { BLANK_APP, BLANK_NATIVE_APP, NATIVE_STARTER, NATIVE_STARTER_TEXT } from '../playground/starters';
import { KIND_NAMES, LANGUAGE_NAMES, kindFiles, mainFile, openTabs, opensOnDemand, scriptName as scriptNameFor, userFile, type FileId } from './projectFiles';
import {
  MenuIcon,
  FilesIcon,
  ChevronDownIcon,
  InspectIcon,
  LayersIcon,
  ShareIcon,
  CheckIcon,
  MonitorIcon,
  MoonIcon,
  PhoneIcon,
  PlayIcon,
  ReloadIcon,
  RotateIcon,
  SunIcon,
  TabletIcon,
  TrashIcon,
  WrapIcon,
} from './icons';

const WRAP_KEY = 'kbach-playground-wrap';
const SPLIT_KEY = 'kbach-playground-split';
// where the code sits (the old 'kbach-playground-layout' was stack/split, from before full screen)
const LAYOUT_KEY = 'kbach-playground-panes';
const AUTORUN_KEY = 'kbach-playground-autorun';
/** the Explorer shown or hidden beside the code (where it opens over the code, it always starts hidden) */
const EXPLORER_KEY = 'kbach-playground-explorer';
/** The devices' style (DeviceFrame.tsx): apple or android, once picked. */
const SYSTEM_KEY = 'kbach-playground-system';
/** Android's navigation in the device (DeviceFrame.tsx): gestures or buttons, once picked. */
const NAV_KEY = 'kbach-playground-nav';
/** The narrowest code pane, in px, with the Explorer beside the code (less: it opens over it). */
const EXPLORER_BESIDE_MIN = 600;
/** Share went to its new link (a reload): the page says so once it's open again (sessionStorage) */
const SHARED_KEY = 'kbach-playground-shared';
const TAG = 'kbach-playground';

/**
 * The notice shown after Share opened the new link (SHARED_KEY). Read here and cleared once the
 * playground is on screen, since React may throw away a first render.
 */
function sharedNotice(): Notice | null {
  try {
    if (!window.sessionStorage.getItem(SHARED_KEY)) return null;
  } catch {
    return null;
  }
  return { text: 'Link copied. This is the page at it: anyone who opens it gets this code', kind: 'ok' };
}

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // storage blocked
  }
}

// Canvas sizes. A device has a real width AND height (portrait); the
// rotate button swaps them. Fill just takes the panel.
const DEVICES = [
  { id: 'fill', label: 'Fill', icon: LayersIcon, size: null },
  { id: 'desktop', label: 'Desktop', icon: MonitorIcon, size: { w: 1280, h: 800 } },
  { id: 'tablet', label: 'Tablet', icon: TabletIcon, size: { w: 768, h: 1024 } },
  { id: 'phone', label: 'Phone', icon: PhoneIcon, size: { w: 390, h: 844 } },
] as const;

/** Room around a device inside the panel. */
const DEVICE_MARGIN = 32;
/** Room under a device for the switches and its size, so they never cover the frame. */
const CONTROLS_ROOM = 28;

/** Replaces one class everywhere it appears as a whole class name. */
function replaceClass(code: string, from: string, to: string): string {
  const escaped = from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return code.replace(new RegExp('(^|[\\s"\'`])' + escaped + '(?=[\\s"\'`]|$)', 'g'), '$1' + to);
}

/** The files as one string, to tell whether the reader changed them since they were loaded. */
function filesKey(f: Pick<PlaygroundFiles, 'html' | 'script' | 'lang' | 'config' | 'mode' | 'extra'>): string {
  return [f.mode, f.lang, f.html, f.script, f.config, JSON.stringify(extraOf(f))].join('\u0000');
}

/**
 * Calls `act` with an editor on the next frame it's there and holds its code (`when`): its own code
 * may still be loading, the first time a phone opens Code. Gives up after ten seconds. Returns how
 * to stop waiting.
 */
function withEditor(editor: () => EditorHandle | null, act: (e: EditorHandle) => void, when: (e: EditorHandle) => boolean = (e) => e.text() !== ''): () => void {
  const until = Date.now() + 10_000;
  const attempt = () => {
    const e = editor();
    if (e && when(e)) act(e);
    else if (Date.now() < until) frame = requestAnimationFrame(attempt);
  };
  let frame = requestAnimationFrame(attempt);
  return () => cancelAnimationFrame(frame);
}

// --- the playground --------------------------------------------------------
/**
 * A free-form Kbach playground, CodePen style: HTML with Kbach classes, and
 * a script in JavaScript or TypeScript, rendered live. The canvas is a
 * sandboxed iframe, so its width drives the responsive variants, dark mode
 * can be switched on its own, and the script can't reach the docs page.
 *
 * Around it, what an IDE has: a status bar, Format, Emmet, a console you can
 * type into, panes you can resize, a full-screen mode, and an inspector that
 * picks elements in the preview and finds them in the code.
 *
 * Three bars, by what they act on:
 *   the header   the whole project: Run (and Auto-run), the layout, export, Share
 *   the editor   the files: tabs, JS or TS, wrap, copy; its status bar has Format and Fix all
 *   the preview  how the page is viewed: Preview or Console, Inspect, dark, the device
 *
 * Every visit starts from the first example. A shared link (#code=) opens its
 * code instead; the reader's last edited code can be brought back (Restore).
 *
 * `onShown`: the preview has its first page (the loading words over it can go).
 */
export function Playground(props: { onShown?: () => void }) {
  // A link to an example, or saved code: load every example first (the outline stays until then).
  // If they can't load, the playground opens without them. (The same promise again once it's done:
  // React wants a render that waited with use() to call it again.)
  const [examples] = useState(() => waiting ?? (needsExamples() ? examplesOrNot() : null));
  if (examples) use(examples);
  return <PlaygroundPage {...props} />;
}

/** One promise for every render that waits on it, as use() wants. */
let waiting: Promise<void> | null = null;
function examplesOrNot(): Promise<void> {
  waiting ??= loadExamples().catch(() => {});
  return waiting;
}

function PlaygroundPage({ onShown }: { onShown?: () => void }) {
  const site = useTheme();
  const router = useRouter();
  const [initial] = useState(initialFiles);
  // index.html is always a whole document (older code, just a body's markup, is put in one)
  const [html, setHtml] = useState(() => ensureDocument(initial.html));
  const [script, setScript] = useState(initial.script);
  const [lang, setLang] = useState<ScriptLang>(initial.lang);
  const [config, setConfig] = useState(initial.config);
  // the reader's own files (the Explorer's New File), by path
  const [extra, setExtra] = useState<UserFiles>(() => extraOf(initial));
  // html: index.html and a script; react: index.html and App.jsx, run with real React (react.ts);
  // native: App.jsx for React Native, drawn as a phone draws it (nativeModule.ts)
  const [mode, setMode] = useState<PlaygroundMode>(initial.mode);
  // The code as it was put in the editor. Until the reader changes it there's nothing to lose, so
  // switching away doesn't ask. null: the code is the reader's from the start (restored code, an
  // Undo).
  const [loadedKey, setLoadedKey] = useState<string | null>(() => filesKey({ ...initial, html: ensureDocument(initial.html) }));
  // the reader's files, and what Kbach makes from them (read-only): the
  // stylesheet, and the React Native style objects. A React or React Native page opens on App.jsx.
  const [file, setFileShown] = useState<FileId>(mainFile(initial.mode));
  // the tabs, as VS Code's open editors: the files the reader writes in (and Kbach's outputs) open
  // until closed; the setup files and the reader's own once opened (from the Explorer)
  const [closedTabs, setClosedTabs] = useState<ReadonlySet<FileId>>(() => new Set());
  const [opened, setOpened] = useState<FileId[]>([]);
  /** Shows a file in the editor; a closed tab opens again (and a setup file, or one of the reader's, gets a tab). */
  const setFile = (id: FileId) => {
    setFileShown(id);
    setClosedTabs((s) => (s.has(id) ? new Set([...s].filter((x) => x !== id)) : s));
    if (opensOnDemand(id)) setOpened((o) => (o.includes(id) ? o : [...o, id]));
  };
  // what's wrong in the reader's own files (and imports of files that aren't there), from the last run
  const [fileProblems, setFileProblems] = useState<FileProblem[]>([]);
  // the Explorer beside the code (kept); where there's no room for that it covers the code until a file is picked
  const [explorer, setExplorer] = useState(() => read(EXPLORER_KEY) !== '0');
  const [explorerOverOpen, setExplorerOverOpen] = useState(false);
  // the palette's New File… / New Folder…: the Explorer starts the name box
  const [explorerAsk, setExplorerAsk] = useState<{ kind: 'file' | 'folder'; n: number } | null>(null);
  // kbach.config.js, read as data: the theme everything here uses. React: the build plugin's
  // (module.exports = { … }). HTML: a plain page's, `window.kbachConfig = { … }`, which index.html
  // loads before the CDN script (cdn.ts). One that doesn't parse keeps the last good theme, and
  // shows its error.
  const parsedConfig = useMemo(() => parseConfig(config), [config]);
  const lastTheme = useRef<ThemeConfig | null>(null);
  // (React's lint asks for no ref reads during render. Here the ref is the last good
  // theme, a memo of a memo: it changes only with the config, and nothing else reads it.)
  /* eslint-disable react-hooks/refs */
  const theme = useMemo(() => {
    if (parsedConfig.config) lastTheme.current = themeFromConfig(parsedConfig.config);
    return lastTheme.current ?? themeFromConfig({});
  }, [parsedConfig]);
  /* eslint-enable react-hooks/refs */
  setPlaygroundTheme(theme);
  // classes index.html's inline <style>s define: the reader's own CSS, so the
  // checks don't flag them (set here, as they type, before the checks run)
  const styleClasses = useMemo(() => [...inlineParts(html).styleClasses].sort().join(' '), [html]);
  setProjectClasses(new Set(styleClasses.split(' ').filter(Boolean)));
  // a change to either re-runs the class checks
  const recheckKey = config + '|' + styleClasses;
  const configErrors: RunError[] = parsedConfig.error ? [parsedConfig.error] : [];
  // an HTML page's Kbach setup (no CDN script, no config, the config after it) and package imports its script can't have
  // (and its script: index.html loads it with a module tag, or it doesn't run)
  const htmlSetupErrors: RunError[] = useMemo(() => (mode === 'html' ? [...cdnProblems(html), ...scriptProblems(html, hasCode(script), lang)] : []), [mode, html, script, lang]);
  const importErrors: RunError[] = useMemo(() => (mode === 'html' ? packageImports(script) : []), [mode, script]);
  // the example the code came from, to name it in the menu (and say when it was edited)
  const [exampleId, setExampleId] = useState(() => exampleOf(initial)?.id ?? null);
  // the code the reader edited on an earlier visit, to bring back (a visit starts clean)
  const [lastCode] = useState(() => {
    const saved = savedFiles();
    return saved && !isPristineExample(saved) && (saved.html !== initial.html || saved.script !== initial.script || saved.config !== initial.config || Object.keys(extraOf(saved)).length > 0) ? saved : null;
  });
  const [loads, setLoads] = useState(0);
  // long lines wrap on a phone unless the reader chose otherwise (scrolling sideways there is hard)
  const [wrap, setWrap] = useState(() => {
    const saved = read(WRAP_KEY);
    return saved !== null ? saved === '1' : typeof window !== 'undefined' && window.innerWidth < PHONE_MAX;
  });
  const [dark, setDark] = useState(site.isDark);
  // The site's theme switched (the header's switch, ⋯, the palette): the preview follows it. The
  // preview's own sun/moon still sets the preview alone, until the site's theme changes again.
  const [siteDark, setSiteDark] = useState(site.isDark);
  if (site.isDark !== siteDark) {
    setSiteDark(site.isDark);
    setDark(site.isDark);
  }
  // (a React Native app starts on a phone's screen)
  const [device, setDevice] = useState<(typeof DEVICES)[number]['id']>(initial.mode === 'native' ? 'phone' : 'fill');
  const [landscape, setLandscape] = useState(false);
  // the devices' style: the reader's own system's (Apple's, else Android's and Windows's) until they pick
  const [system, setSystemState] = useState<DeviceSystem>(() => {
    const saved = read(SYSTEM_KEY);
    return saved === 'apple' || saved === 'android' ? saved : ownSystem();
  });
  const setSystem = (next: DeviceSystem) => {
    setSystemState(next);
    write(SYSTEM_KEY, next);
  };
  // Android's navigation: gestures (its default), or the 3 buttons
  const [nav, setNavState] = useState<NavMode>(() => (read(NAV_KEY) === 'buttons' ? 'buttons' : 'gestures'));
  const setNav = (next: NavMode) => {
    setNavState(next);
    write(NAV_KEY, next);
  };
  // the page's title and edge colors, for the device around it (canvas-runtime.js: page)
  const [pageLook, setPageLook] = useState<PageLook | null>(null);
  const [tab, setTab] = useState<'preview' | 'console'>('preview');
  const [engineReady, setEngineReady] = useState(false);
  const [css, setCss] = useState<PlaygroundCss | null>(null);
  const [logs, setLogs] = useState<LogLine[]>([]);
  const [srcDoc, setSrcDoc] = useState('');
  // A new canvas is a new <iframe>, not the same one navigated: changing an
  // iframe's srcdoc adds an entry to the tab's history, so the browser's Back
  // button stepped through earlier runs instead of leaving the page.
  const [canvasKey, setCanvasKey] = useState(0);
  const [run, setRun] = useState(0);
  const [shared, setShared] = useState(false);
  const [siteMenu, setSiteMenu] = useState(false);
  const closeSiteMenu = useCallback(() => setSiteMenu(false), []);
  const [panel, setPanel] = useState({ w: 0, h: 0 });
  // IDE parts
  const [status, setStatus] = useState<EditorStatus | null>(null);
  // (opened again by Share: it says what happened)
  const [notice, setNotice] = useState<Notice | null>(sharedNotice);
  useEffect(() => {
    try {
      window.sessionStorage.removeItem(SHARED_KEY);
    } catch {
      // storage blocked
    }
  }, []);
  const [shortcuts, setShortcuts] = useState(false);
  // on a phone or tablet no text names a key to press
  const touch = useTouch();
  const runKeys = touch ? '' : ' (Ctrl+Enter)';
  // the command palette (Ctrl+Shift+P, F1) or the file list (Ctrl+P), as in VS Code
  const [palette, setPalette] = useState<'commands' | 'files' | null>(null);
  const [gallery, setGallery] = useState(false);
  // "your changes won’t be kept" before another example, the other kind of page or a blank page
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  // set when the page is left on purpose (Leave, Share's reload): no "leave site?" question then
  const leaving = useRef(false);
  // on a phone, which pane fills the screen: the result first
  const [phoneView, setPhoneView] = useState<'code' | 'preview'>('preview');
  // the playground is its own page, always full screen
  const fullscreen = true;
  const [split, setSplit] = useState(() => Math.min(75, Math.max(25, Number(read(SPLIT_KEY)) || 45)));
  // where the code sits: left (the default), right, top or bottom; the preview takes the other side
  const [layout, setLayout] = useState<PaneLayout>(() => {
    const saved = read(LAYOUT_KEY);
    return saved === 'right' || saved === 'top' || saved === 'bottom' ? saved : 'left';
  });
  // (full screen: the window less the padding, p-2 or md:p-3, so the first render already knows a phone)
  const [rootWidth, setRootWidth] = useState(() => (typeof window === 'undefined' ? 0 : window.innerWidth - (window.innerWidth >= 768 ? 24 : 16)));
  // The editors (and the TypeScript service) load once the code is first on screen, then stay: on a
  // phone that's when Code is opened (see CodeEditor.tsx)
  const onPhone = rootWidth > 0 && rootWidth < PHONE_MAX;
  const codeOnly = onPhone && phoneView === 'code';
  const codeShown = !onPhone || codeOnly;
  const [editorsOn, setEditorsOn] = useState(codeShown);
  if (codeShown && !editorsOn) setEditorsOn(true);
  // the loading words are the preview's: not over the code or the console, opened before it's ready
  const previewHidden = codeOnly || tab === 'console';
  useEffect(() => {
    if (previewHidden) onShown?.();
  }, [previewHidden, onShown]);
  // off: changes wait for Run (a heavy script, or a page you want to look at while you type)
  const [autoRun, setAutoRun] = useState(() => read(AUTORUN_KEY) !== '0');
  const [pending, setPending] = useState(false);
  // inspector
  const [inspecting, setInspecting] = useState(false);
  const [picked, setPicked] = useState<InspectInfo | null>(null);
  const [gone, setGone] = useState(false);

  const frame = useRef<HTMLIFrameElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const htmlEditor = useRef<EditorHandle>(null);
  const scriptEditor = useRef<EditorHandle>(null);
  const cssEditor = useRef<EditorHandle>(null);
  const nativeEditor = useRef<EditorHandle>(null);
  const configEditor = useRef<EditorHandle>(null);
  const setupEditor = useRef<EditorHandle>(null);
  // the reader's own files' editors, by path
  const userEditors = useRef(new Map<string, EditorHandle>());

  // the canvas currently showing: its generation, whether it said it's ready,
  // what it was built from, and the classes its script added
  const canvas = useRef({
    gen: 0,
    ready: false,
    hasScript: false,
    html: '',
    script: '',
    lang: '' as string,
    mode: '' as string,
    run: -1,
    loads: 0,
    config: '',
    extra: {} as UserFiles,
    added: new Set<string>(),
    theme: null as ThemeConfig | null,
  });
  // the device the canvas emulates (canvas-runtime.js): a phone or a tablet is touch, and turned
  // when rotated; Desktop has a size but a mouse; Fill is the panel itself. A React Native app
  // draws under the bars, so it gets their room as its safe area.
  const deviceSpec = DEVICES.find((d) => d.id === device)?.size ?? null;
  const appSafe = mode === 'native';
  const canvasDevice = useMemo<CanvasDevice | null>(
    () =>
      deviceSpec
        ? {
            touch: device === 'phone' || device === 'tablet',
            landscape,
            w: landscape ? deviceSpec.h : deviceSpec.w,
            h: landscape ? deviceSpec.w : deviceSpec.h,
            ...(appSafe ? { safe: safeAreaInsets(device, landscape, system, nav) } : {}),
          }
        : null,
    [device, deviceSpec, landscape, appSafe, system, nav],
  );
  const latest = useRef({ html, script, dark, autoRun, stylesheet: '', inspecting, picked: null as Trail | null, scroll: null as { x: number; y: number } | null, device: canvasDevice });
  // the newest values, for the canvas's message handler (set up once); a ref read only outside render
  // eslint-disable-next-line react-hooks/refs
  latest.current = { ...latest.current, html, script, dark, autoRun, inspecting, picked: picked?.trail ?? null, device: canvasDevice };

  // the switch from React to HTML waits for the canvas's answer (renderedMarkup)
  const snapshotWait = useRef<((markup: string | null) => void) | null>(null);
  const post = (msg: Record<string, unknown>) => frame.current?.contentWindow?.postMessage({ ...msg, kb: TAG }, '*');

  // index.html's elements, for the inspector: read once it's been opened (its parser loads then)
  const [canReadSource, setCanReadSource] = useState(false);
  useEffect(() => {
    if (!inspecting || canReadSource) return;
    let left = false;
    void loadSourceParser().then(() => !left && setCanReadSource(true));
    return () => {
      left = true;
    };
  }, [inspecting, canReadSource]);
  const tree = useMemo(() => (canReadSource ? sourceTree(html) : []), [html, canReadSource]);
  const pickedSource = picked?.trail ? elementForTrail(tree, picked.trail) : null;

  useEffect(() => {
    loadPlaygroundEngine().then(() => setEngineReady(true));
  }, []);

  // Keep the reader's own code for Restore. Not an untouched example: that
  // would overwrite the code they wrote with code they can load any time.
  useEffect(() => {
    if (isPristineExample({ html, script, lang, config, mode, extra })) return;
    const t = setTimeout(() => saveFiles({ html, script, lang, config, mode, extra }, exampleId), 400);
    return () => clearTimeout(t);
  }, [html, script, lang, config, mode, extra, exampleId]);

  /**
   * The import map's entries a page needs besides React: @kbach/react when App.jsx or one of the
   * reader's files imports it (kbachModule.ts), React Native's modules (nativeModule.ts), each with
   * kbach.config.js, and @kbach/icons when the code imports it (iconsModule.ts).
   */
  const pageImports = async (kind: PlaygroundMode): Promise<Record<string, string> | undefined> => {
    if (kind === 'html') return undefined;
    const code = [script, ...Object.values(extra)];
    // @kbach/icons, and react-native-svg on a phone (iconsModule.ts): when the code imports them
    const icons = code.some(usesIcons) || (kind === 'native' && code.some(usesSvg)) ? await iconImports(kind, code.some(usesBrands)) : {};
    if (kind === 'native') return { ...(await nativeImports(parsedConfig.config ?? {})), ...icons, ...expoImports(code) };
    const kbach: Record<string, string> = code.some(usesKbach) ? { '@kbach/react': await kbachModuleUrl(parsedConfig.config ?? {}) } : {};
    const all = { ...kbach, ...icons };
    return Object.keys(all).length ? all : undefined;
  };

  // Render. With no script, an HTML change is morphed into the live canvas
  // (only what changed is touched, so animations keep running). A script
  // means a fresh canvas instead, as CodePen does: the script runs again on
  // the new HTML. Typing in the script waits for a pause before re-running.
  useEffect(() => {
    if (!engineReady) return;
    const c = canvas.current;
    // a script file index.html loads, an inline <script> of its own, or a React App: either way the
    // page runs code (a script of comments only, like React → HTML's note, runs nothing: the HTML
    // keeps morphing; so does a page whose only scripts are tags, Kbach's and kbach.config.js)
    // (and a page that links one of the reader's scripts or styles: it runs, or reloads, as a page)
    const hasScript = mode !== 'html' || (hasCode(script) && hasScriptTag(html)) || inlineParts(html).scripts.trim() !== '' || pageUsesUserFiles(html, extra);
    // (the reader's own files are scripts too: any change runs the page again)
    const scriptChanged = c.script !== script || c.lang !== lang || c.mode !== mode || c.extra !== extra;
    // kbach.config.js changed the theme: a fresh page (its CSS and dark mode change)
    const themeChanged = c.theme !== theme;
    // index.html's <head> or its <html>/<body> tags changed: a fresh page (only the body is morphed)
    const headChanged = c.html !== html && pageHead(c.html) !== pageHead(html);
    // an HTML page runs its kbach.config.js (the CDN script reads it as it loads), and a React Native
    // page has it built into @kbach/react-native (nativeImports): any change is a fresh page
    const configChanged = mode !== 'react' && c.config !== config;
    const reload = c.run !== run || c.loads !== loads || scriptChanged || themeChanged || configChanged || headChanged || (hasScript && c.html !== html);
    // auto-run off: the page stays as it was until Run (but the first page, and a loaded example, show)
    if (!autoRun && c.gen > 0 && c.run === run && c.loads === loads) {
      setPending(scriptChanged || themeChanged || configChanged || c.html !== html);
      return;
    }
    setPending(false);
    // a Run click or a loaded example shows at once; typing waits for a pause
    const delay = c.run !== run || c.loads !== loads ? 0 : scriptChanged ? 700 : reload ? 450 : 40;
    let cancelled = false;
    const t = setTimeout(async () => {
      if (!reload) {
        const result = canvasCss(html, script + userText(extra), new Set());
        latest.current.stylesheet = canvasSheet(result, mode);
        setCss(result);
        // a canvas still loading gets the HTML when it says it's ready
        if (c.ready) {
          post({ type: 'html', html: flatHtml(pageParts(html).body), css: latest.current.stylesheet });
          c.html = html;
          // the inspected element, found again in the changed page
          if (latest.current.picked) post({ type: 'inspect-trail', trail: latest.current.picked });
        }
        return;
      }
      const app = mode !== 'html';
      // the script, with the reader's own files as modules it imports (preview.ts)
      const built = await buildScript({ script, lang, mode, extra, guard: true });
      // (a plain HTML page has no packages, it has window.Kbach from the CDN script; React Native's
      // are react-native and @kbach/react-native, with kbach.config.js built in)
      const imports = withModules(await pageImports(mode), built.imports);
      const scanned = script + userText(extra);
      if (!cancelled && !app) await warmRules(canvasClasses(html, scanned));
      if (cancelled) return;
      const result = canvasCss(html, scanned, new Set());
      canvas.current = { gen: c.gen + 1, ready: false, hasScript, html, script, lang, mode, run, loads, config, added: new Set(), theme, extra };
      latest.current.stylesheet = canvasSheet(result, mode);
      // (transitions, here and below: React draws these in short steps, so the page stays responsive)
      startTransition(() => setCss(result));
      setFileProblems(built.problems);
      setLogs([
        ...(built.error ? [{ level: 'error' as const, text: built.error.message, line: built.error.line }] : []),
        // (a problem in one of the reader's files names it; its line is marked in that file's editor)
        ...built.problems.map((p) => ({ level: 'error' as const, text: problemText(p), line: null })),
      ]);
      // a re-run of the same page lands where the reader was scrolled to; a new example starts at the top
      if (c.loads !== loads) latest.current.scroll = null;
      setCanvasKey((k) => k + 1);
      setSrcDoc(
        canvasDocument({
          // (an HTML page: its kbach.config.js in place of the tag that loads it, the srcdoc has no
          // folder; its script where index.html's tag is, and with no tag it doesn't run)
          // (and Kbach from this site, the version it installs: withLocalCdn)
          // (the reader's stylesheets and scripts index.html links: in the page, as a server would send them)
          html: app ? html : withLocalCdn(withUserFiles(withScriptMark(withConfigInline(html, config)), extra), location.origin),
          css: latest.current.stylesheet,
          // (only when the page's Kbach setup works: with none, it stays unstyled, as anywhere)
          first: app || cdnProblems(html).length > 0 ? undefined : result.stylesheet,
          dark: latest.current.dark,
          script: app || hasScriptTag(html) ? built.code : null,
          gen: c.gen + 1,
          inspecting: latest.current.inspecting,
          scroll: latest.current.scroll,
          device: latest.current.device,
          react: app,
          imports,
        }),
      );
    }, delay);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [html, script, lang, mode, theme, config, run, loads, engineReady, autoRun, extra]);

  useEffect(() => {
    if (canvas.current.ready) post({ type: 'dark', on: dark });
  }, [dark]);

  // a device picked or rotated: the running page hears it (no reload); a new canvas gets it built in
  useEffect(() => {
    if (canvas.current.ready) post({ type: 'device', device: canvasDevice });
  }, [canvasDevice]);

  // what the canvas says: ready, new classes, console output, the inspector's pick
  useEffect(() => {
    const onMessage = async (e: MessageEvent) => {
      const c = canvas.current;
      if (e.source !== frame.current?.contentWindow) return;
      const d = e.data as { kb?: string; gen?: number; type?: string; html?: unknown; list?: unknown; level?: string; text?: unknown; line?: unknown; trail?: unknown };
      if (!d || d.kb !== TAG || d.gen !== c.gen) return;
      if (d.type === 'snapshot') {
        snapshotWait.current?.(typeof d.html === 'string' ? d.html : null);
        snapshotWait.current = null;
      } else if (d.type === 'page') {
        const look = d as { title?: unknown; top?: unknown; bottom?: unknown };
        setPageLook({ title: String(look.title ?? ''), top: String(look.top ?? ''), bottom: String(look.bottom ?? '') });
      } else if (d.type === 'ready') {
        c.ready = true;
        onShown?.();
        const now = latest.current;
        // edits made while it loaded (not with Auto-run off: those wait for Run, Reload included)
        if (!c.hasScript && now.autoRun && now.html !== c.html) {
          post({ type: 'html', html: flatHtml(pageParts(now.html).body), css: now.stylesheet });
          c.html = now.html;
        }
        post({ type: 'dark', on: now.dark }); // in case it was switched while loading
        post({ type: 'device', device: now.device }); // and the device
        post({ type: 'inspect', on: now.inspecting });
        if (now.picked) post({ type: 'inspect-trail', trail: now.picked });
      } else if (d.type === 'classes' && c.hasScript && Array.isArray(d.list)) {
        // classes the script made at runtime: generate their CSS
        let grew = false;
        for (const cls of d.list) {
          if (typeof cls === 'string' && cls.length < 200 && !c.added.has(cls)) {
            c.added.add(cls);
            grew = true;
          }
        }
        if (!grew) return;
        // (the engine works a few at a time; what else came meanwhile is in c.added for the last one)
        const count = c.added.size;
        await warmRules(c.added);
        if (canvas.current !== c || c.added.size !== count) return;
        const result = canvasCss(c.html, c.script + userText(c.extra), c.added);
        // (an HTML page's CDN script styles them itself: the canvas only needs them for React)
        if (c.mode === 'react' && result.stylesheet !== latest.current.stylesheet) {
          latest.current.stylesheet = result.stylesheet;
          post({ type: 'css', css: result.stylesheet });
        }
        startTransition(() => setCss(result));
      } else if (d.type === 'console') {
        const level = (['log', 'info', 'warn', 'error', 'result'] as const).find((l) => l === d.level) ?? 'log';
        const entry: LogLine = { level, text: String(d.text).slice(0, 5000), line: typeof d.line === 'number' ? d.line : null };
        setLogs((l) => [...l.slice(-299), entry]);
      } else if (d.type === 'clear') {
        setLogs([]);
      } else if (d.type === 'inspect-select') {
        setPicked(Array.isArray(d.trail) ? (d as unknown as InspectInfo) : null);
      } else if (d.type === 'inspect-lost') {
        // (not inside a setPicked updater: React doesn't take a state update made in there)
        if (latest.current.picked) setGone(true);
        setPicked(null);
      } else if (d.type === 'scroll') {
        const sd = d as unknown as { x: number; y: number };
        latest.current.scroll = { x: Number(sd.x) || 0, y: Number(sd.y) || 0 };
      } else if (d.type === 'inspect-exit') {
        setInspecting(false);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // the space the canvas has, to fit a device into it (the observer gives the first size too;
  // reading it here as well would draw the playground twice as it opens)
  useLayoutEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setPanel({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // --- inspector ---------------------------------------------------------------
  useEffect(() => {
    post({ type: 'inspect', on: inspecting });
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the inspector picks in the preview: show it
    if (inspecting) setTab('preview');
    else post({ type: 'highlight-trail', trail: null });
  }, [inspecting]);

  // the picked element's tag, marked in the code
  useEffect(() => {
    if (!editorsOn) return;
    return withEditor(() => htmlEditor.current, (e) => e.mark(pickedSource ? { from: pickedSource.openFrom, to: pickedSource.openTo } : null));
  }, [pickedSource?.openFrom, pickedSource?.openTo, pickedSource, editorsOn]);

  // While inspecting, the element the cursor is in lights up in the canvas:
  // only while someone is actually in the HTML editor (the cursor sitting at
  // the top of a file nobody is typing in would light up the whole page).
  const codeFocused = inspecting && file === 'html' && !!status?.focused;
  useEffect(() => {
    if (!codeFocused || !status) {
      post({ type: 'highlight-trail', trail: null });
      return;
    }
    const t = setTimeout(() => {
      const el = elementAt(tree, status.pos);
      post({ type: 'highlight-trail', trail: el ? trailForElement(tree, el) : null, scroll: true });
    }, 60);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [codeFocused, status?.pos, tree]);

  useEffect(() => {
    if (!gone) return;
    const t = setTimeout(() => setGone(false), 2500);
    return () => clearTimeout(t);
  }, [gone]);

  const selectTrail = (trail: Trail) => post({ type: 'inspect-trail', trail });
  const closeInspector = () => {
    setPicked(null);
    post({ type: 'inspect-trail', trail: null });
  };
  // React mode: the picked element's className="…", in App.jsx or a component's file, when exactly
  // one literal has its classes
  const reactLiteral = useMemo(() => {
    if (mode !== 'react' || !picked) return null;
    const files: [FileId, string][] = [['script', script], ...Object.entries(extra).filter(([path]) => /\.[jt]sx?$/.test(path)).map(([path, text]): [FileId, string] => [`file:${path}`, text])];
    return classLiteralIn(files, picked.classes);
  }, [mode, picked, script, extra]);
  const goToCode = () => {
    setPhoneView('code');
    if (reactLiteral) {
      const { file: target, from, to } = reactLiteral;
      setFile(target);
      withEditor(() => (target === 'script' ? scriptEditor.current : (userEditors.current.get(target.slice(5)) ?? null)), (e) => e.select(from, to));
      return;
    }
    if (!pickedSource) return;
    setFile('html');
    withEditor(() => htmlEditor.current, (e) => e.select(pickedSource.openFrom, pickedSource.openTo));
  };
  /** The picked element's classes changed in the code: its class attribute in index.html, or its className in App.jsx. One edit. */
  // (a class list with a variant group is edited as its flat classes, the ones the inspector
  // shows, and written back flat: hover:(a b) split on spaces would be broken pieces)
  const editPickedClasses = (change: (tokens: string[]) => string[]) => {
    if (reactLiteral) {
      const { file: target, from, to } = reactLiteral;
      const edit = (src: string) => src.slice(0, from) + change(flatClasses(src.slice(from, to)).split(/\s+/).filter(Boolean)).join(' ') + src.slice(to);
      if (target === 'script') setScript(edit);
      else setExtra((e) => ({ ...e, [target.slice(5)]: edit(e[target.slice(5)] ?? '') }));
      return;
    }
    const el = pickedSource;
    if (!el) return;
    setHtml((src) => {
      const tokens = el.classFrom !== null && el.classTo !== null ? flatClasses(src.slice(el.classFrom, el.classTo)).split(/\s+/).filter(Boolean) : [];
      const next = change(tokens);
      const remove = tokens.filter((t) => !next.includes(t));
      const add = next.filter((t) => !tokens.includes(t));
      // (a pure reorder, like a replace in place, rewrites the attribute as it is now)
      if (!remove.length && !add.length && next.join(' ') === tokens.join(' ')) return src;
      if (el.classFrom !== null && el.classTo !== null) return src.slice(0, el.classFrom) + next.join(' ') + src.slice(el.classTo);
      return setClassesInSource(src, el, remove, add);
    });
  };

  // --- IDE: status, notices, panes ----------------------------------------------------
  const showNotice = useCallback((text: string, kind: 'ok' | 'error') => setNotice({ text, kind }), []);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), notice.kind === 'error' || notice.action ? 7000 : 2500);
    return () => clearTimeout(t);
  }, [notice]);

  const activeEditor = () =>
    file === 'html'
      ? htmlEditor.current
      : file === 'script'
        ? scriptEditor.current
        : file === 'config'
          ? configEditor.current
          : file === 'css'
            ? cssEditor.current
            : file === 'native'
              ? nativeEditor.current
              : file.startsWith('file:')
                ? (userEditors.current.get(file.slice(5)) ?? null)
                : file === 'none'
                  ? null
                  : setupEditor.current;
  const runAgain = useCallback(() => setRun((r) => r + 1), []);

  // a phone's keyboard: the playground takes the room above it, the cursor still in view
  const typing = useKeyboardRoom(rootRef, () => activeEditor()?.showCursor());

  // (the first render knows the window's width already, or a phone is drawn one frame in the wide
  // layout and everything moves)
  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    // (contentRect: the inside of the box, not its padding: the panes share this width)
    const ro = new ResizeObserver(([entry]) => setRootWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // full screen: the page behind doesn't scroll; Esc leaves the inspector
  useEffect(() => {
    if (!fullscreen) return;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = before;
    };
  }, [fullscreen]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      if (inspecting) setInspecting(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inspecting]);

  const dragFrom = useRef(0);
  const splitPane = (delta: number) => {
    const box = bodyRef.current?.getBoundingClientRect();
    if (!box) return;
    const size = horizontal ? box.width : box.height;
    const [lo, hi] = splitRange(size);
    // code after the preview: dragging right (or down) makes the code smaller
    const next = Math.min(hi, Math.max(lo, dragFrom.current + ((codeLast ? -delta : delta) / size) * 100));
    setSplit(next);
    write(SPLIT_KEY, String(Math.round(next)));
  };
  /** The split's limits, in %, for a playground this wide (or tall): each pane keeps a usable size. */
  const splitRange = (size: number): [number, number] => {
    if (!horizontal) return [25, 75];
    // (the 12px drag bar between them comes out of the preview's side)
    const lo = (360 / size) * 100;
    const hi = 100 - ((420 + 12) / size) * 100;
    return lo <= hi ? [Math.max(20, lo), Math.min(80, hi)] : [50, 50];
  };

  // Back: to the page the reader came from on this site, else the docs' home. It's the entry
  // before this one: the playground adds none of its own (a re-run is a new iframe, Share and a
  // loaded example replace the address), so a real step back, and the browser's Back button
  // doesn't then return here.
  const goBack = () => (previousSitePage() ? router.back() : router.push('/'));

  /**
   * Share: copy the link to this code and go to it, so the page opens as anyone with the link sees
   * it. Unchanged code has the same link: copied again, nothing to go to.
   */
  const share = async () => {
    const here = '/playground' + shareHash({ html, script, lang, config, mode, extra });
    try {
      await navigator.clipboard?.writeText(window.location.origin + here);
    } catch {
      // no clipboard (blocked, or no permission): the link is in the address bar all the same
    }
    if (window.location.pathname + window.location.hash === here) {
      setShared(true);
      setTimeout(() => setShared(false), 1800);
      setNotice({ text: 'Link copied: the same as the last one (nothing changed)', kind: 'ok' });
      return;
    }
    try {
      window.sessionStorage.setItem(SHARED_KEY, '1');
    } catch {
      // storage blocked: the page opens from the link without saying so
    }
    // (Next.js keeps its own state in history.state: keep it)
    history.pushState(history.state, '', here);
    // the code is in the link: no "leave site?" question for this reload
    leaving.current = true;
    window.location.reload();
  };


  /** Swaps in other code (an example, or the reader's last code). Edited code gets an Undo. */
  const replaceCode = (files: PlaygroundFiles, id: string | null, label: string, theirs = false) => {
    const before = { html, script, lang, config, mode, extra, exampleId };
    const wasEdited = !isPristineExample({ html, script, lang, config, mode, extra });
    setNotice(
      wasEdited && (html.trim() || script.trim())
        ? {
            text: label,
            kind: 'ok',
            action: {
              label: 'Undo',
              run: () => {
                setHtml(before.html);
                setScript(before.script);
                setLang(before.lang);
                setConfig(before.config);
                setMode(before.mode);
                setExtra(before.extra);
                setClosedTabs(new Set());
                setOpened([]);
                setFile(mainFile(before.mode));
                setExampleId(before.exampleId);
                setLoadedKey(null);
                setLoads((n) => n + 1);
                setNotice({ text: 'Your code is back', kind: 'ok' });
              },
            },
          }
        : null,
    );
    setHtml(ensureDocument(files.html));
    setScript(files.script);
    setLang(files.lang);
    setConfig(files.config);
    // (the reader's own files: a page's, or none; each opens from the Explorer)
    setExtra(extraOf(files));
    setClosedTabs(new Set());
    setOpened([]);
    setLoadedKey(theirs ? null : filesKey({ ...files, html: ensureDocument(files.html) }));
    // another kind of page opens on its main file: index.html, or App.jsx; a React Native app on a
    // phone's screen (unless a tablet was picked)
    if (files.mode !== mode || file.startsWith('file:') || file === 'none') setFile(mainFile(files.mode));
    if (files.mode === 'native' && mode !== 'native') {
      if (device !== 'tablet') setDevice('phone');
      // (nothing to inspect there: its elements have style objects, not classes)
      setInspecting(false);
    }
    setMode(files.mode);
    setExampleId(id);
    setLoads((n) => n + 1);
    setPicked(null);
    // the address no longer holds this code: a reload starts from the first example
    if (window.location.hash) history.replaceState(null, '', window.location.pathname + window.location.search);
  };
  /** The gallery, once the examples it shows have loaded. */
  const openGallery = () =>
    void loadExamples().then(
      () => setGallery(true),
      () => setNotice({ text: 'The examples didn’t load. Check your connection and try again', kind: 'error' }),
    );
  const preloadExamples = () => void loadExamples().catch(() => {});
  /** An example, in the language open now when it has that one (React and React Native are in both). */
  const pickExample = (id: string, kind: PlaygroundMode) => {
    const ex = exampleById(id, kind);
    if (ex) replaceCode(exampleFiles(ex, lang), ex.id, 'Loaded ' + ex.name + (ex.kind === 'html' ? '' : ' (' + KIND_NAMES[ex.kind] + ')'));
  };
  const restoreLastCode = () => {
    if (!lastCode) return;
    replaceCode(lastCode, lastCode.example, 'Restored your last code', true);
  };

  // a fresh start, with the way back to what the reader wrote last time
  // (through a ref: the notice outlives this render, and Undo needs the code as it is then)
  const restoreRef = useRef(restoreLastCode);
  // eslint-disable-next-line react-hooks/refs
  restoreRef.current = restoreLastCode;
  useEffect(() => {
    if (lastCode && !window.location.hash.includes('code=')) setNotice({ text: 'Started fresh', kind: 'ok', action: { label: 'Restore my last code', run: () => restoreRef.current() } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleWrap = () => {
    setWrap((w) => {
      write(WRAP_KEY, w ? '0' : '1');
      return !w;
    });
  };

  // (the key's handler, with this render's state)
  const explorerKey = useRef(() => {});
  // the palette, Explorer and word wrap keys, from anywhere in the playground
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      const p = e.key.toLowerCase() === 'p';
      if ((mod && e.shiftKey && p) || e.key === 'F1') {
        e.preventDefault();
        setPalette('commands');
      } else if (mod && !e.shiftKey && !e.altKey && p) {
        // (the browser's Print, as VS Code takes it too)
        e.preventDefault();
        setPalette('files');
      } else if (mod && e.shiftKey && !e.altKey && e.code === 'KeyE') {
        // VS Code's Explorer key
        e.preventDefault();
        explorerKey.current();
      } else if (e.altKey && !mod && !e.shiftKey && e.code === 'KeyZ') {
        // VS Code's word wrap key (toggleWrap's update needs no fresh state)
        e.preventDefault();
        toggleWrap();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);

  /** The page as a standalone file: its HTML, CSS and script (without the playground's loop guard). */
  /** `sandboxed`: for Open in a new tab, a frame with no origin (exportDocument) */
  const exportFile = async (sandboxed = false): Promise<string | null> => {
    const app = mode !== 'html';
    // the script, with the reader's own files as modules (as in the preview, without its loop guards)
    const built = await buildScript({ script, lang, mode, extra, guard: false });
    const problem = built.error ? (built.error.stage === 'compile' ? 'The script doesn’t compile: ' : '') + built.error.message : built.problems[0] && problemText(built.problems[0]);
    if (problem) {
      setNotice({ text: problem, kind: 'error' });
      return null;
    }
    // (one file: an HTML page's kbach.config.js and its script go in where their tags were)
    return exportDocument({
      // (Open in a new tab: Kbach from this site, as the preview has it)
      html: app ? html : withUserFiles(withScriptMark(withConfigInline(sandboxed ? withLocalCdn(html, location.origin) : html, config)), extra),
      css: canvasSheet(canvasCss(html, script + userText(extra), canvas.current.added), mode),
      dark,
      script: app || hasScriptTag(html) ? built.code : null,
      react: app,
      native: mode === 'native',
      imports: withModules(await pageImports(mode), built.imports),
      sandboxed,
    });
  };
  const openInTab = async () => {
    const doc = await exportFile(true);
    if (!doc) return;
    // the tab shows it in a sandboxed frame, so its script never runs on this site's origin
    const url = URL.createObjectURL(new Blob([sandboxedTab(doc)], { type: 'text/html' }));
    window.open(url, '_blank', 'noopener');
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };
  /** Download: the page as a project in a .zip, each file on its own (projectZip.ts). */
  const download = async () => {
    // an HTML page in TypeScript also gets the JavaScript it compiles to (a browser can't run .ts)
    let compiled: string | null = null;
    if (mode === 'html' && lang === 'ts' && script.trim()) {
      const result = await compileScript(script, lang, { guard: false, jsx: false });
      if (result.error) {
        setNotice({ text: 'The script doesn’t compile: ' + result.error.message, kind: 'error' });
        return;
      }
      compiled = result.code;
    }
    const name = projectName;
    // (site addresses made full, src="/kbach-logo-64.png": the folder isn't this site; withFullUrls)
    // (loaded here: only a download needs the zip code)
    const { projectZip } = await import('../playground/projectZip');
    const zip = projectZip({
      mode,
      name,
      html: withFullUrls(html),
      script: withFullUrls(script),
      lang,
      config,
      compiled: compiled === null ? null : withFullUrls(compiled),
      // kbach.css as its tab has it, the classes a script added included
      kbachCss: css?.file ?? '',
      basics: canvasBase(),
      kbachVersion: KBACH_VERSION,
      // the reader's own files, at their paths
      extra: Object.fromEntries(Object.entries(extra).map(([p, t]) => [p, withFullUrls(t)])),
    });
    const url = URL.createObjectURL(new Blob([zip as BlobPart], { type: 'application/zip' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name + '.zip';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    const what = { html: 'index.html, kbach.config.js, the script and style.css', react: 'a Vite project (npm install, npm run dev)', native: 'an Expo app (npm install, npx expo start)' };
    setNotice({ text: 'Downloaded ' + a.download + ': ' + what[mode], kind: 'ok' });
  };
  const switchAutoRun = (on: boolean) => {
    setAutoRun(on);
    write(AUTORUN_KEY, on ? '1' : '0');
    setNotice({ text: on ? 'Auto-run on: the preview updates as you type' : 'Auto-run off: the preview updates on Run' + runKeys, kind: 'ok' });
  };
  /**
   * Reload, as a browser does: the page as it last ran, fresh (its script from the top), on a
   * new iframe with the same document. Unlike Run it doesn't take in code Auto-run is holding.
   */
  const reloadPreview = () => {
    canvas.current = { ...canvas.current, ready: false, added: new Set() };
    setLogs([]);
    setCanvasKey((k) => k + 1);
  };
  const switchLayout = (next: PaneLayout) => {
    setLayout(next);
    write(LAYOUT_KEY, next);
  };

  /** Empties index.html (the skeleton stays) and the script, and puts the config back to the default. Undo brings it all back. */
  // (an empty body has comments at most, and an HTML page's tag for its script)
  const nothingToClear =
    !withoutScriptTag(pageParts(html).body)
      .replace(/<!--[\s\S]*?-->/g, '')
      .trim() &&
    !script.trim() &&
    config === defaultConfigFor(mode) &&
    Object.keys(extra).length === 0 &&
    (mode !== 'html' || (hasCdnScript(html) && hasConfigScript(html)));
  /**
   * A page of either kind with nothing of yours in it (Undo brings the code back). `starter`: the
   * gallery's Blank page card and New blank page open STARTER_DOCUMENT with its heading selected;
   * Clear all leaves it empty. kbach.config.js goes back to the default, and an HTML page loads it
   * and the CDN script (cdn.ts).
   */
  const blankPage = async (kind: PlaygroundMode = mode, label = 'Cleared', starter = false) => {
    if (kind === 'native') {
      // a React Native app keeps a screen to show: the starter, or an empty one with the cursor in it
      const app = starter ? NATIVE_STARTER : BLANK_NATIVE_APP;
      replaceCode({ html: NATIVE_INDEX_HTML, script: app, lang, config: DEFAULT_CONFIG, mode: 'native' }, null, label);
      setFile('script');
      const at = starter ? app.indexOf(NATIVE_STARTER_TEXT) : BLANK_NATIVE_APP.indexOf('">') + 2;
      selectWhenShown(() => scriptEditor.current, app, at, starter ? at + NATIVE_STARTER_TEXT.length : at);
      return;
    }
    if (kind === 'react') {
      // a React page keeps a component to show: the starter, or an empty one with the cursor in it
      const app = starter ? await htmlToReact(STARTER_DOCUMENT, '', lang === 'ts') : BLANK_APP;
      replaceCode({ html: REACT_INDEX_HTML, script: app, lang, config: DEFAULT_CONFIG, mode: 'react' }, null, label);
      setFile('script');
      const at = starter ? app.indexOf(STARTER_TEXT) : BLANK_APP.indexOf('">') + 2;
      selectWhenShown(() => scriptEditor.current, app, at, starter ? at + STARTER_TEXT.length : at);
      return;
    }
    // (it loads kbach.config.js and the CDN script in its <head>, and its script before </body>)
    const doc = withScriptTag(withCdnSetup(starter ? STARTER_DOCUMENT : EMPTY_DOCUMENT), lang);
    replaceCode({ html: doc, script: '', lang, config: defaultConfigFor('html'), mode: 'html' }, null, label);
    setFile('html');
    // the starter's words selected to type over, or the cursor in the empty body
    const at = starter ? doc.indexOf(STARTER_TEXT) : doc.indexOf('<body>') + '<body>\n    '.length;
    selectWhenShown(() => htmlEditor.current, doc, at, starter ? at + STARTER_TEXT.length : at);
  };

  /** Go to definition found it in another of the reader's files: that file's tab, the name selected. */
  const openFileAt = (path: string, from: number, to: number) => {
    const own = path.slice(1);
    const target: FileId = path === PATHS.config ? 'config' : path === PATHS.script(mode, lang === 'ts') ? 'script' : own in extra ? `file:${own}` : 'script';
    setFile(target);
    withEditor(() => (target === 'config' ? configEditor.current : target === 'script' ? scriptEditor.current : (userEditors.current.get(own) ?? null)), (e) => e.select(from, to));
  };

  // the TypeScript service starts with the editors, so the first suggestion is quick
  useEffect(() => {
    if (editorsOn) warmUp();
  }, [editorsOn]);
  // an HTML page's script has window.Kbach (the CDN script's API); a React page doesn't
  useEffect(() => {
    if (!editorsOn) return;
    if (mode === 'html') void syncFile(BROWSER_TYPES_PATH, BROWSER_TYPES);
    else void dropFile(BROWSER_TYPES_PATH);
  }, [mode, editorsOn]);
  // the reader's scripts and JSON files, for TypeScript: an import of one resolves (with its types)
  // before its editor has been opened; a deleted or renamed one goes
  const tsFiles = useRef(new Map<string, string>());
  useEffect(() => {
    if (!editorsOn) return;
    void syncFile(ASSET_TYPES_PATH, ASSET_TYPES);
    const now = new Map(
      Object.entries(extra)
        .filter(([p]) => isCode(p) || extensionOf(p) === '.json')
        .map(([p, text]) => ['/' + p, text]),
    );
    for (const [p, text] of now) if (tsFiles.current.get(p) !== text) void syncFile(p, text);
    for (const p of tsFiles.current.keys()) if (!now.has(p)) void dropFile(p);
    tsFiles.current = now;
  }, [extra, editorsOn]);

  /** Selects a range once the editor holds `code` (it takes new code an effect after the render). */
  const selectWhenShown = (editor: () => EditorHandle | null, code: string, from: number, to: number) => {
    withEditor(editor, (e) => e.select(from, to), (e) => e.text() === code);
  };

  /** What React drew into #root, from the canvas (null: nothing running, or no answer in time). */
  const renderedMarkup = () =>
    new Promise<string | null>((resolve) => {
      if (!canvas.current.ready) return resolve(null);
      const timer = setTimeout(() => {
        snapshotWait.current = null;
        resolve(null);
      }, 1500);
      snapshotWait.current = (markup) => {
        clearTimeout(timer);
        resolve(markup);
      };
      post({ type: 'snapshot' });
    });

  const evaluate = (code: string) => {
    setLogs((l) => [...l.slice(-299), { level: 'input', text: code }]);
    post({ type: 'eval', code });
  };

  const example = exampleById(exampleId, mode);
  const edited = !!example && !isExampleAsIs(example, { html, script, lang, config, mode, extra });
  /** The project's folder: the example's id while it's as it is (ledger), else kbach-playground. */
  const projectName = example && !edited ? example.id : 'kbach-playground';
  const react = mode === 'react';
  const isNative = mode === 'native';
  /** App.jsx is the main file: a React or React Native page */
  const app = mode !== 'html';
  const scriptName = scriptNameFor(mode, lang);
  /** Whether switching kind opens that kind's first example: an example is open, as it is. */
  const switchesExample = !!example && !edited;
  /**
   * HTML, React or React Native. An example, as it is, switches to the same design made
   * in that kind, in the language it's in when that one has it. Any other page is converted
   * between HTML and React (convert.ts): HTML becomes App.jsx (markup as JSX, script in a
   * useEffect); React becomes index.html from what React drew. React Native has other elements
   * (View, Text), so to or from it there's a starter instead. Undo brings the old code back.
   */
  const switchMode = async (next: PlaygroundMode) => {
    if (next === mode) return;
    if (switchesExample) {
      await loadExamples().catch(() => {});
      const same = exampleById(example.id, next);
      if (same) {
        replaceCode(exampleFiles(same, lang), same.id, same.name + ', in ' + KIND_NAMES[next]);
        return;
      }
    }
    if (next === 'native' || mode === 'native') {
      await blankPage(next, 'New ' + KIND_NAMES[next] + ' page', true);
      return;
    }
    if (next === 'react') {
      // the page's CDN setup goes (React has the build plugin), and kbach.config.js becomes the plugin's kind
      const plain = withoutScriptTag(withoutCdnSetup(html));
      const app = await htmlToReact(plain, script, lang === 'ts');
      replaceCode({ html: reactIndexFor(plain), script: app, lang, config: scriptAsConfig(config), mode: 'react', extra }, null, 'Made into React: the same classes, as className');
      setFile('script');
      return;
    }
    const rendered = await renderedMarkup();
    // nothing drawn (an error in App.jsx, or React not loaded yet): a new page instead
    if (rendered === null) {
      await blankPage('html', 'Nothing drawn to turn into HTML: a new page', true);
      return;
    }
    // a plain page loads its kbach.config.js (window.kbachConfig now), then Kbach's CDN script
    const page = withScriptTag(withCdnSetup(await renderedToHtml(html, rendered)), 'js');
    replaceCode({ html: page, script: REACT_NOTE(scriptName), lang: 'js', config: configAsScript(config), mode: 'html', extra }, null, 'Made into HTML: what React drew, the same classes');
    setFile('html');
  };
  // Ask first only when there's something to lose: an edited example, or a page the reader changed
  // since it was loaded. Undo in the status bar is a second way back.
  const hasEdits = edited || (!example && !nothingToClear && filesKey({ html, script, lang, config, mode, extra }) !== loadedKey);
  const LOST = 'The changes you made here won’t be kept.';
  const askFirst = (ask: Omit<Confirm, 'run'>, run: () => void) => (hasEdits ? setConfirm({ ...ask, run }) : run());

  // Leaving the playground: the ← button and links to other pages ask first; reload or closing the
  // tab gets the browser's own question. The code is saved for "Restore my last code" right away.
  // Share's reload doesn't ask: nothing is lost.
  const saveNow = () => {
    const files = { html, script, lang, config, mode, extra };
    if (!isPristineExample(files)) saveFiles(files, exampleId);
  };
  const askLeave = (go: () => void) =>
    askFirst(
      { title: 'Leave the playground?', text: 'Your code stays in this browser: the next time you open the playground, “Restore my last code” brings it back.', ok: 'Leave', noUndo: true },
      () => {
        saveNow();
        leaving.current = true;
        go();
      },
    );
  const leaveRef = useRef({ hasEdits, askLeave, saveNow });
  // eslint-disable-next-line react-hooks/refs
  leaveRef.current = { hasEdits, askLeave, saveNow };
  useEffect(() => {
    // a link to another page (the docs header, a page link): asked first, then Next.js goes there
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !leaveRef.current.hasEdits) return;
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return;
      // (in the capture phase, before Next.js's Link sees the click)
      e.preventDefault();
      e.stopPropagation();
      leaveRef.current.askLeave(() => router.push(url.pathname + url.search + url.hash));
    };
    const onUnload = (e: BeforeUnloadEvent) => {
      if (leaving.current || !leaveRef.current.hasEdits) return;
      leaveRef.current.saveNow();
      e.preventDefault();
      e.returnValue = '';
    };
    document.addEventListener('click', onClick, true);
    window.addEventListener('beforeunload', onUnload);
    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('beforeunload', onUnload);
    };
  }, [router]);
  const askSwitchMode = (next: PlaygroundMode) => {
    if (next === mode) return;
    const name = KIND_NAMES[next];
    askFirst(
      {
        title: 'Switch to ' + name + '?',
        text: switchesExample
          ? 'A ' + name + ' example takes the place of the code in the editor. ' + LOST
          : next === 'native' || mode === 'native'
            ? 'A new ' + name + ' page takes the place of the code in the editor. ' + LOST
            : next === 'react'
              ? 'This page is rewritten as a React component. Code that can’t be carried over won’t be kept.'
              : 'What React drew comes along as HTML. The rest of ' + scriptName + ' won’t be kept.',
        ok: 'Switch to ' + name,
      },
      () => void switchMode(next),
    );
  };
  const askExample = (id: string, kind: PlaygroundMode, then?: () => void) => {
    const name = exampleById(id)?.name ?? 'the example';
    askFirst({ title: 'Open ' + name + '?', text: name + ' takes the place of the code in the editor. ' + LOST, ok: 'Open ' + name }, () => {
      pickExample(id, kind);
      then?.();
    });
  };
  const askBlank = (kind: PlaygroundMode, then?: () => void) =>
    askFirst({ title: 'Start a blank page?', text: 'A blank ' + KIND_NAMES[kind] + ' page takes the place of the code in the editor. ' + LOST, ok: 'Start blank' }, () => {
      void blankPage(kind, kind === 'html' ? 'New blank page' : 'New blank ' + KIND_NAMES[kind] + ' page', true);
      then?.();
    });

  /**
   * index.html with everything deleted (select all + Backspace): the page Clear all makes, with
   * Kbach's CDN setup and the script tag (or React's index.html with its #root).
   */
  const clearedIndex = () => (react ? REACT_INDEX_HTML : isNative ? NATIVE_INDEX_HTML : withScriptTag(withCdnSetup(EMPTY_DOCUMENT), lang));

  /**
   * A whole pasted page (with <html>, <head>, <body>) becomes index.html instead of landing inside
   * <body>. An HTML page keeps Kbach's CDN setup and its script file. null: not a whole page.
   */
  const pasteDocument = (pasted: string): string | null => {
    if (!/<html[\s>]/i.test(pasted) || !/<body[\s>]/i.test(pasted)) return null;
    let doc = ensureDocument(pasted.trim() + '\n');
    if (!app && hasCdnScript(html)) doc = withCdnSetup(doc);
    if (!app && hasScriptTag(html)) doc = withScriptTag(doc, lang);
    const before = html;
    setNotice({ text: 'Pasted a whole page: it replaced index.html', kind: 'ok', action: { label: 'Undo', run: () => setHtml(before) } });
    return doc;
  };
  /** The same for a whole config pasted into kbach.config.js, in this kind of page's form (module.exports, window.kbachConfig). */
  const pasteConfig = (pasted: string): string | null => {
    const doc = pastedConfig(app ? 'plugin' : 'page', pasted);
    if (doc === null) return null;
    const before = config;
    setNotice({ text: 'Pasted a whole config: it replaced kbach.config.js', kind: 'ok', action: { label: 'Undo', run: () => setConfig(before) } });
    return doc;
  };

  /**
   * JavaScript or TypeScript. A React or React Native example as it is has every script in both
   * (App.jsx and App.tsx, components/Card.jsx and Card.tsx: the same code, one with types): the
   * other set comes in, and an open tab moves to its twin. Other code: JS → TS keeps it as it is;
   * TS → JS takes the types out (stripTypes, then Prettier), with an Undo.
   */
  const switchLang = async (next: ScriptLang) => {
    if (next === lang) return;
    // an HTML page loads script.js or script.ts: the tag follows the file
    const followTag = () => {
      if (!app) setHtml((h) => renameScriptTag(h, next));
    };
    const typed = example && !edited ? exampleFiles(example, next) : undefined;
    if (typed?.lang === next) {
      const twins = extraOf(typed);
      const twin = (path: string) => [path, path.replace(/\.([jt])s(x?)$/, (_, l: string, x: string) => '.' + (l === 'j' ? 't' : 'j') + 's' + x)].find((p) => p in twins) ?? null;
      const moved = (id: FileId): FileId | null => (id.startsWith('file:') ? (twin(id.slice(5)) ? (`file:${twin(id.slice(5))}` as const) : null) : id);
      setScript(typed.script);
      setExtra(twins);
      setOpened((o) => o.map(moved).filter((id): id is FileId => id !== null));
      setFileShown(moved(file) ?? mainFile(mode));
      setLang(next);
      setLoads((n) => n + 1);
      return;
    }
    if (next === 'ts' || !script.trim()) {
      setLang(next);
      followTag();
      return;
    }
    const before = { script, lang, html };
    const stripped = await stripTypes(script, app);
    if (stripped === null) {
      setNotice({ text: 'Fix the error in ' + scriptName + ' first: its types can only come out of code that parses', kind: 'error' });
      return;
    }
    let js = stripped;
    try {
      js = (await formatCode(stripped, app ? 'jsx' : 'js')).code;
    } catch {
      // Prettier couldn't lay it out: the stripped code as it is
    }
    setScript(js);
    setLang('js');
    followTag();
    setLoads((n) => n + 1);
    if (js === before.script) return;
    setNotice({
      text: 'Now JavaScript: the types were taken out',
      kind: 'ok',
      action: {
        label: 'Undo',
        run: () => {
          setScript(before.script);
          setLang(before.lang);
          setHtml(before.html);
          setLoads((n) => n + 1);
          setNotice({ text: 'TypeScript is back', kind: 'ok' });
        },
      },
    });
  };
  // the rest of a real project of this kind (package.json, vite.config.js, app.json, README.md, …):
  // read-only. The project's name is the folder a download makes.
  const ownCode = [script, ...Object.values(extra)];
  const setup = setupFiles(mode, lang, projectName, KBACH_VERSION, {
    hasScript: !!script.trim(),
    basics: canvasBase(),
    safeArea: mode === 'native' && ownCode.some(usesSafeArea),
    icons: mode !== 'html' && ownCode.some(usesIcons),
    svg: mode === 'native' && ownCode.some(usesSvg),
    packages: mode === 'native' ? nativePackages(ownCode) : undefined,
  });
  const setupShown = setup.find((f) => 'setup-' + f.id === file) ?? null;
  // (README.md and .gitignore are plain text; style.css is CSS; the rest is JavaScript or JSON)
  const setupMode = setupShown && /\.(md|gitignore)$|^\.gitignore$/.test(setupShown.path) ? 'setup-text' : setupShown?.path.endsWith('.css') ? 'css' : 'setup';
  // the project's files (projectFiles.tsx); the main script's tab says so when it imports a file that isn't there
  const projectFiles = kindFiles({ mode, lang, setup, configError: !!parsedConfig.error, scriptError: fileProblems.some((p) => p.file === mainScriptPath(mode, lang)) });

  // side by side needs room: in a narrow window it shows stacked (the choice is kept for a wider one)
  const narrow = rootWidth > 0 && rootWidth < SIDE_BY_SIDE_MIN;
  // A phone: the code and the preview each get the whole screen, switched from a bar at the bottom
  const phone = onPhone;
  const shownLayout: PaneLayout = narrow ? (layout === 'left' ? 'top' : layout === 'right' ? 'bottom' : layout) : layout;
  /** the editor and the preview sit next to each other (not one above the other) */
  const horizontal = shownLayout === 'left' || shownLayout === 'right';
  /** the preview comes first, the code after it */
  const codeLast = shownLayout === 'right' || shownLayout === 'bottom';
  // a split saved on a wider screen still leaves both panes usable here
  const clampedSplit = horizontal && rootWidth > 0 ? Math.min(splitRange(rootWidth)[1], Math.max(splitRange(rootWidth)[0], split)) : split;
  // the Explorer sits beside the code when that leaves the editor room; in a narrower code pane
  // (a phone, a tablet, a small split) it opens over the code until a file is picked
  const codeWidth = horizontal ? (rootWidth * clampedSplit) / 100 : rootWidth;
  const explorerOver = phone || codeWidth < EXPLORER_BESIDE_MIN;

  // --- the reader's own files: the Explorer makes them, each has a tab once opened ---
  const userPaths = Object.keys(extra).filter((p) => !isFolder(p));
  const problemsIn = (path: string) => fileProblems.filter((p) => p.file === path);
  const tabs = openTabs(projectFiles, opened, closedTabs, extra, (path) => problemsIn(path).length > 0);
  /** Closes a tab; the one next to it opens (none left: the editor says to pick a file). */
  const closeTab = (id: FileId) => {
    const at = tabs.findIndex((t) => t.id === id);
    if (opensOnDemand(id)) setOpened((o) => o.filter((x) => x !== id));
    else setClosedTabs((c) => new Set([...c, id]));
    if (file === id) setFileShown(tabs[at + 1]?.id ?? tabs[at - 1]?.id ?? 'none');
  };
  /** Every path in the project, the kind's own included: a new name mustn't clash with one. */
  const allPaths = [...projectFiles.map((f) => f.name), ...Object.keys(extra)];
  const focusFile = (path: string) => withEditor(() => userEditors.current.get(path) ?? null, (e) => e.focus(), () => true);
  const createFile = (path: string): string | null => {
    const folder = isFolder(path);
    const name = folder ? path.slice(0, -1) : path;
    const problem = nameProblem(name);
    if (problem) return problem;
    if (clashes(path, allPaths)) return 'A file or folder ' + name.slice(name.lastIndexOf('/') + 1) + ' is already there. Choose another name.';
    setExtra((e) => added(e, path));
    if (!folder) {
      setFile(`file:${path}`);
      if (explorerOver) setExplorerOverOpen(false);
      focusFile(path);
    }
    return null;
  };
  /**
   * Files moved or renamed (`moved`: each path's new one): the reader's files go there, every
   * relative import of a moved file follows it (in the script, the files, and index.html's
   * links), as VS Code does, and the open tabs keep their files. A folder a file left stays, empty.
   * A notice says what was done (`what`; a rename says so only when imports changed), with Undo.
   */
  const relocate = (moved: (path: string) => string, sources: string[], what: string) => {
    const before = { extra, script, html, opened, file };
    const had = new Set(allPaths.filter((p) => !isFolder(p)));
    const exists = (p: string) => had.has(p);
    let changed = 0;
    const next: UserFiles = {};
    for (const [p, text] of Object.entries(extra)) {
      const to = moved(p);
      const fixed = isCode(p) ? movedImports(text, p, to, moved, exists) : text;
      if (fixed !== text) changed++;
      next[to] = fixed;
    }
    // a folder left with nothing in it stays, as a folder; one that has a file now isn't empty
    for (const p of sources) {
      const parent = folderOf(p);
      if (parent && ![...Object.keys(next), ...projectFiles.map((f) => f.name)].some((q) => q.startsWith(parent))) next[parent] = '';
    }
    for (const p of Object.keys(next)) if (isFolder(p) && Object.keys(next).some((q) => q !== p && q.startsWith(p))) delete next[p];
    const scriptPath = mainScriptPath(mode, lang);
    const nextScript = movedImports(script, scriptPath, scriptPath, moved, exists);
    const nextHtml = mode === 'native' ? html : movedLinks(html, moved, exists);
    changed += Number(nextScript !== script) + Number(nextHtml !== html);
    setExtra(next);
    if (nextScript !== script) setScript(nextScript);
    if (nextHtml !== html) setHtml(nextHtml);
    setOpened((o) => o.map((id) => (id.startsWith('file:') ? (`file:${moved(id.slice(5))}` as const) : id)));
    if (file.startsWith('file:')) setFileShown(`file:${moved(file.slice(5))}`);
    if (what || changed)
      setNotice({
        text: (what || 'Renamed') + (changed ? ', and updated the imports in ' + changed + (changed === 1 ? ' file' : ' files') : ''),
        kind: 'ok',
        action: {
          label: 'Undo',
          run: () => {
            setExtra(before.extra);
            setScript(before.script);
            setHtml(before.html);
            setOpened(before.opened);
            setFileShown(before.file);
            setNotice({ text: 'Put back as it was', kind: 'ok' });
          },
        },
      });
  };
  const renameFile = (from: string, to: string): string | null => {
    const problem = nameProblem(isFolder(to) ? to.slice(0, -1) : to);
    if (problem) return problem;
    if (clashes(to, allPaths.filter((p) => p !== from && !(isFolder(from) && p.startsWith(from))))) return 'A file or folder ' + to.replace(/\/$/, '').split('/').pop() + ' is already there. Choose another name.';
    relocate((p) => (p === from ? to : isFolder(from) && p.startsWith(from) ? to + p.slice(from.length) : p), [], '');
    return null;
  };
  /** The Explorer's drag and drop, and Cut and Paste: `paths` into `folder` ('' is the top). */
  const moveFiles = (paths: string[], folder: string) => {
    const move = moveInto(paths, folder, allPaths);
    if (!move) return;
    if ('problem' in move) return setNotice({ text: move.problem, kind: 'error' });
    const name = (p: string) => p.replace(/\/$/, '').split('/').pop();
    relocate(move.moved, move.moving, 'Moved ' + (move.moving.length === 1 ? name(move.moving[0]) : move.moving.length + ' items') + ' to ' + (folder ? folder.slice(0, -1) : projectName));
  };
  /** The Explorer's Delete: files and folders (with all in them), with an Undo. */
  const deleteFiles = (paths: string[]) => {
    if (!paths.length) return;
    const before = { extra, opened, file };
    const gone = (p: string) => paths.some((path) => p === path || (isFolder(path) && p.startsWith(path)));
    setExtra((e) => paths.reduce(removed, e));
    setOpened((o) => o.filter((id) => !(id.startsWith('file:') && gone(id.slice(5)))));
    if (file.startsWith('file:') && gone(file.slice(5))) setFileShown(mainFile(mode));
    const label = paths.length === 1 ? paths[0].replace(/\/$/, '') : paths.length + ' items';
    setNotice({
      text: 'Deleted ' + label,
      kind: 'ok',
      action: {
        label: 'Undo',
        run: () => {
          setExtra(before.extra);
          setOpened(before.opened);
          setFileShown(before.file);
          setNotice({ text: label + (paths.length === 1 ? ' is' : ' are') + ' back', kind: 'ok' });
        },
      },
    });
  };
  const explorerFiles: ExplorerFile[] = [
    ...projectFiles.map((f) => ({ id: f.id, path: f.name, icon: f.icon, title: f.title, error: f.error, role: (f.output ? 'output' : f.generated ? 'generated' : f.id.startsWith('setup-') ? 'setup' : 'main') as ExplorerFile['role'] })),
    ...userPaths.map((p) => ({ ...userFile(p, problemsIn(p).length > 0), path: p, role: 'user' as const })),
  ];
  const showExplorer = (on: boolean) => {
    if (explorerOver) return setExplorerOverOpen(on);
    setExplorer(on);
    write(EXPLORER_KEY, on ? '1' : '0');
  };
  const explorerShown = explorerOver ? explorerOverOpen : explorer;
  // the open file's tab scrolled into the tab bar (a new file's tab is at its end), as VS Code's
  const tabList = useRef<HTMLDivElement>(null);
  const tabStrip = useCallback((row: HTMLDivElement | null) => {
    tabList.current = row;
    return scrollStrip(row);
  }, []);
  useEffect(() => {
    const list = tabList.current;
    const tab = list?.querySelector('[role="tab"][aria-selected="true"]')?.parentElement;
    if (!list || !tab) return;
    const box = list.getBoundingClientRect();
    const at = tab.getBoundingClientRect();
    if (at.left < box.left) list.scrollLeft -= box.left - at.left;
    else if (at.right > box.right) list.scrollLeft += at.right - box.right;
  }, [file, tabs.length]);
  // (Ctrl+Shift+E's handler, with this render's state)
  useEffect(() => {
    explorerKey.current = () => showExplorer(!explorerShown);
  });
  /** The open file, when it's one of the reader's: its path. */
  const userShown = file.startsWith('file:') && file.slice(5) in extra ? file.slice(5) : null;

  /** Every command, by name, for the palette (what the buttons and menus do, and the editor's own). */
  const editors: Record<string, { current: EditorHandle | null }> = { html: htmlEditor, script: scriptEditor, config: configEditor, css: cssEditor, native: nativeEditor };
  const editorFor = (id: FileId) => (id.startsWith('file:') ? { current: userEditors.current.get(id.slice(5)) ?? null } : (editors[id] ?? setupEditor));
  const toggleInspect = () => {
    post({ type: 'inspect', on: !inspecting });
    setInspecting(!inspecting);
  };
  const paletteCommands = (): PaletteItem[] => [
    { id: 'run', label: 'Run', hint: 'the page, with your changes', keys: 'Ctrl+Enter', run: runAgain },
    { id: 'reload', label: 'Reload the preview', run: reloadPreview },
    { id: 'autorun', label: autoRun ? 'Turn Auto-run off' : 'Turn Auto-run on', run: () => switchAutoRun(!autoRun) },
    { id: 'format', label: 'Format the file', hint: 'and sort the classes', keys: 'Shift+Alt+F', run: () => void activeEditor()?.format() },
    { id: 'line', label: 'Go to line…', keys: 'Ctrl+G', run: () => activeEditor()?.goToLineBox() },
    { id: 'blank', label: 'New blank page', hint: KIND_NAMES[mode], run: () => askBlank(mode) },
    { id: 'new-file', label: 'New File…', hint: 'in the Explorer', run: () => (showExplorer(true), setExplorerAsk((a) => ({ kind: 'file', n: (a?.n ?? 0) + 1 }))) },
    { id: 'new-folder', label: 'New Folder…', hint: 'in the Explorer', run: () => (showExplorer(true), setExplorerAsk((a) => ({ kind: 'folder', n: (a?.n ?? 0) + 1 }))) },
    { id: 'explorer', label: explorerShown ? 'Hide the Explorer' : 'Show the Explorer', keys: 'Ctrl+Shift+E', run: () => showExplorer(!explorerShown) },
    ...(file !== 'none' ? [{ id: 'close', label: 'Close the file', run: () => closeTab(file) }] : []),
    ...(['html', 'react', 'native'] as const)
      .filter((m) => m !== mode)
      .map((m) => ({
        id: 'mode-' + m,
        label: 'Switch to ' + KIND_NAMES[m],
        hint: switchesExample ? 'an example' : m === 'native' || isNative ? 'a new page' : 'converts this page',
        run: () => askSwitchMode(m),
      })),
    { id: 'gallery', label: 'Open the examples', run: openGallery },
    { id: 'share', label: 'Share: copy a link to this page', run: share },
    { id: 'download', label: 'Download as a .zip (each file on its own)', run: () => void download() },
    { id: 'tab', label: 'Open the page in a new tab', run: () => void openInTab() },
    { id: 'wrap', label: wrap ? 'Turn word wrap off' : 'Turn word wrap on', keys: 'Alt+Z', run: toggleWrap },
    { id: 'dark', label: dark ? 'Preview in light mode' : 'Preview in dark mode', run: () => setDark((d) => !d) },
    ...(['light', 'system', 'dark'] as const)
      .filter((m) => m !== site.mode)
      .map((m) => ({ id: 'site-' + m, label: 'Site theme: ' + (m === 'system' ? 'follow the system' : m), run: () => site.setMode(m) })),
    ...(isNative && !inspecting ? [] : [{ id: 'inspect', label: inspecting ? 'Stop inspecting' : 'Inspect an element in the preview', run: toggleInspect }]),
    { id: 'view', label: tab === 'console' ? 'Show the preview' : 'Show the console', run: () => setTab(tab === 'console' ? 'preview' : 'console') },
    ...(phone
      ? []
      : (['left', 'right', 'top', 'bottom'] as const).map((l) => ({
          id: 'layout-' + l,
          label: 'Layout: code ' + (l === 'left' ? 'left' : l === 'right' ? 'right' : l === 'top' ? 'on top' : 'below'),
          run: () => switchLayout(l),
        }))),
    ...(example && edited ? [{ id: 'reset', label: 'Reset ' + example.name, run: () => pickExample(example.id, mode) }] : []),
    ...(lastCode ? [{ id: 'restore', label: 'Restore your last code', run: restoreLastCode }] : []),
    { id: 'keys', label: 'Keyboard shortcuts', run: () => setShortcuts(true) },
    { id: 'back', label: 'Back to the docs', run: () => askLeave(goBack) },
  ];
  const paletteFiles = (): PaletteItem[] =>
    [...projectFiles, ...userPaths.map((p) => userFile(p, problemsIn(p).length > 0))].map((f) => ({
      id: 'file-' + f.id,
      label: f.name,
      hint: f.id === 'css' || f.id === 'native' ? 'made by Kbach, read-only' : f.id.startsWith('setup-') ? 'the project’s setup, read-only' : undefined,
      icon: f.icon,
      run: () => {
        setFile(f.id);
        requestAnimationFrame(() => editorFor(f.id).current?.focus());
      },
    }));

  const deviceSize = DEVICES.find((d) => d.id === device)?.size ?? null;
  const dims = deviceSize ? (landscape ? { w: deviceSize.h, h: deviceSize.w } : { w: deviceSize.w, h: deviceSize.h }) : null;
  // A device is drawn at its real size, its frame around it (DeviceFrame.tsx), and scaled to fit
  // the panel: the canvas still lays out at e.g. 1280px, so the responsive variants see that
  // width; only the drawing is smaller.
  const insets = deviceInsets(device, landscape, isNative, system, nav);
  const framed = dims ? { w: dims.w + insets.l + insets.r, h: dims.h + insets.t + insets.b } : null;
  const scale = framed && panel.w > 0 ? Math.min(1, (panel.w - DEVICE_MARGIN) / framed.w, (panel.h - DEVICE_MARGIN - CONTROLS_ROOM) / framed.h) : 1;
  // Rotate: the new shape takes effect at once, drawn turned back a quarter at the old size, then
  // it turns upright. So the page inside is never cut off on the way.
  const deviceBox = useRef<HTMLDivElement>(null);
  const deviceScaler = useRef<HTMLDivElement>(null);
  const lastTurn = useRef({ landscape, scale });
  useLayoutEffect(() => {
    const was = lastTurn.current;
    lastTurn.current = { landscape, scale };
    const box = deviceBox.current;
    const iframe = deviceScaler.current;
    if (!box || !dims || was.landscape === landscape || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // no stretching: the size and the drawing's scale change at once, under the turn
    box.style.transition = 'none';
    if (iframe) iframe.style.transition = 'none';
    box.style.transform = 'rotate(' + (landscape ? 90 : -90) + 'deg) scale(' + was.scale / scale + ')';
    void box.offsetWidth; // the turned-back state, drawn before the turn starts
    box.style.transition = 'transform 600ms cubic-bezier(0.22, 1, 0.36, 1)';
    box.style.transform = '';
    const done = () => {
      box.style.transition = '';
      if (iframe) iframe.style.transition = '';
    };
    const t = setTimeout(done, 650);
    // (turned again, or another size, before it ended: the turn's styles go now, not never)
    return () => {
      clearTimeout(t);
      done();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [landscape, scale]);
  const sizeLabel = dims ? dims.w + '×' + dims.h : panel.w + '×' + panel.h;
  const ruleCount = css?.ruleCount ?? 0;
  // the file a project gets from the build plugin (read-only: it changes as you edit)
  const cssText = css?.file ?? '';
  // the same classes on React Native: made only while its tab is open, at the
  // picked device's width (a phone's, 390, when the preview fills the panel)
  const nativeWidth = dims?.w ?? 390;
  const native = useMemo(
    // (React: the class lists written in App.jsx, one style object per distinct list)
    () => (file === 'native' && engineReady ? nativeStylesFile(app ? jsxClassMarkup(script) : html, theme, { dark, width: nativeWidth }) : null),
    [file, engineReady, html, script, app, theme, dark, nativeWidth],
  );
  const nativeText = native?.file ?? '';
  const problems = logs.filter((l) => l.level === 'error').length;
  // errors with a line in the script, for the editor to show on those lines
  const runErrors: RunError[] = [...importErrors, ...logs.filter((l) => l.level === 'error' && l.line).map((l) => ({ line: l.line!, message: l.text.replace(/^Uncaught /, '') }))];
  const fixes = (css?.unknown ?? []).map((cls) => [cls, suggestFor(cls)] as const).filter((f): f is readonly [string, string] => !!f[1]);
  const fixAll = () => {
    // a class written whole, and one inside a variant group (hover:(bg-blue-500 …): the flat class
    // is hover:bg-blue-500, and the fix goes where bg-blue-500 is written)
    const fixMap = new Map(fixes);
    setHtml((c) => fixInGroups(fixes.reduce((code, [from, to]) => replaceClass(code, from, to), c), fixMap));
    setScript((c) => fixInGroups(fixes.reduce((code, [from, to]) => replaceClass(code, from, to), c), fixMap));
    setNotice({ text: 'Replaced ' + (fixes.length === 1 ? '1 Tailwind CSS class' : fixes.length + ' Tailwind CSS classes') + ' with Kbach ones', kind: 'ok' });
  };

  return (
    <div ref={rootRef} className={clsx('flex flex-col', fullscreen ? 'fixed inset-0 z-50 bg-page p-2 md:p-3' : 'my-6 h-[calc(100dvh-5.5rem)] min-h-[32rem]')}>
      {/* the site's bar (Header.tsx: the brand, the parts of the site, the theme, GitHub), with the
          project's own things in it: the example and the kind of page after the brand; the layout,
          ⋯ and Share on the right. Under lg the parts of the site are in the site's phone menu.
          It fits a 320px phone: the example's name truncates. */}
      <header className="relative z-30 -mx-2 -mt-2 mb-2 shrink-0 border-b border-line md:-mx-3 md:-mt-3 md:mb-3">
        <div className="px-4 sm:px-6">
          <div className="@container flex h-14 items-center gap-1 sm:gap-2">
            <div className="flex min-w-0 flex-1 items-center gap-1 sm:gap-2">
              <button type="button" onClick={() => setSiteMenu(true)} aria-label="Open navigation" className={clsx(iconButton, '-ml-2 lg:hidden')}>
                <MenuIcon />
              </button>
              <Brand short />
              <span className="mx-0.5 hidden h-5 w-px shrink-0 bg-line @min-[30rem]:block" aria-hidden="true" />
              {/* the example the code came from (a dot once it's edited): opens the examples gallery */}
              <button
                type="button"
                onClick={openGallery}
                // (they're a file of their own: on the way before the click)
                onPointerEnter={preloadExamples}
                onFocus={preloadExamples}
                aria-haspopup="dialog"
                title="Examples: open another page made with Kbach"
                className="flex h-9 min-w-0 items-center gap-2 rounded-lg px-2 text-sm transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:outline-gold active:bg-raised pointer-coarse:h-11"
              >
                <span className="min-w-0 truncate font-semibold">{example ? example.name : 'Your page'}</span>
                {(edited || !example) && <span className="size-1.5 shrink-0 rounded-full bg-gold" title="Edited" aria-label="(edited)" />}
                <ChevronDownIcon className="shrink-0 text-[12px] text-faint" />
              </button>
          {/* HTML, React or React Native: the kind of page (an example switches to its own version) */}
          <div role="group" aria-label="Kind of page" className="hidden shrink-0 rounded-lg bg-raised p-0.5 text-[12px] font-semibold @min-[44rem]:flex">
            {(['html', 'react', 'native'] as const).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={mode === m}
                aria-label={KIND_NAMES[m]}
                onClick={() => askSwitchMode(m)}
                title={
                  m === 'native'
                    ? 'React Native: write App.jsx with View and Text, drawn as a phone draws it (web-only classes do nothing)'
                    : m === 'react'
                      ? 'React: write App.jsx, a component with className, run with real React'
                      : 'HTML: write index.html, with an optional script'
                }
                className={clsx('rounded-md px-2.5 py-1 whitespace-nowrap transition-colors', mode === m ? 'bg-card text-ink shadow-xs' : 'text-muted hover:text-ink active:text-ink')}
              >
                {/* (a short name until there's room for the whole one) */}
                {m === 'native' ? (
                  <>
                    <span className="@min-[60rem]:hidden">RN</span>
                    <span className="hidden @min-[60rem]:inline">React Native</span>
                  </>
                ) : (
                  KIND_NAMES[m]
                )}
              </button>
            ))}
          </div>
            </div>
            <SiteNav at="playground" className="hidden shrink-0 lg:flex" />
            <div className="flex shrink-0 items-center justify-end xl:flex-1">
              {/* phone-wide: no room for it, and only the stacked layouts fit; they're under ⋯ */}
              <div className="hidden @min-[30rem]:block">
                <LayoutMenu layout={layout} shown={shownLayout} narrow={narrow} onChange={switchLayout} />
              </div>
              <MoreMenu
                onBlank={() => askBlank(mode, () => setPhoneView('code'))}
                onOpenTab={openInTab}
                onDownload={download}
                onReset={example && edited ? { name: example.name, run: () => pickExample(example.id, mode) } : null}
                onRestore={lastCode ? restoreLastCode : null}
                layout={phone ? undefined : { shown: shownLayout, onChange: switchLayout }}
                kind={{ mode, onChange: askSwitchMode }}
              />
              {/* (a narrower phone has it in ⋯) */}
              <div className="hidden @min-[20rem]:block">
                <ThemeToggle />
              </div>
              <div className="hidden @min-[48rem]:block">
                <GitHubLink />
              </div>
              <button
                type="button"
                onClick={share}
                aria-label={shared ? 'Link copied' : 'Share'}
                title={shared ? 'Link copied' : 'Share: copy a link with your code in it'}
                className={clsx(
                  'ml-1 grid size-9 shrink-0 place-items-center rounded-lg text-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold pointer-coarse:size-11',
                  shared ? 'bg-emerald-6/15 text-emerald-7 dark:text-emerald-4' : 'bg-accent text-accent-ink hover:opacity-90 active:opacity-90',
                )}
              >
                {shared ? <CheckIcon /> : <ShareIcon />}
              </button>
            </div>
          </div>
        </div>
        {/* the site's thin gold line */}
        <div className="absolute inset-x-0 -bottom-px h-px bg-linear-to-r from-transparent via-gold/50 to-transparent" />
      </header>
      <MobileNav open={siteMenu} current="" at="playground" onClose={closeSiteMenu} />

      <div ref={bodyRef} className={clsx('flex min-h-0 min-w-0 flex-1', horizontal ? (codeLast ? 'flex-row-reverse' : 'flex-row') : codeLast ? 'flex-col-reverse' : 'flex-col')}>
        {/* editor. Not overflow-hidden: only the code area is clipped (to the
          rounded corners), so the shortcut sheet can sit over the edge. min-w-0:
          as a flex item it would otherwise grow to the longest line of code. */}
        <section
          aria-label="Code"
          // on a phone: the whole screen, when the bottom bar shows Code
          style={phone ? undefined : horizontal ? { width: clampedSplit + '%' } : { height: split + '%' }}
          className={clsx(
            '@container relative flex min-h-0 min-w-0 flex-col rounded-md border border-(--ed-border) bg-(--ed-bg) shadow-sm dark:shadow-none',
            phone ? (phoneView === 'code' ? 'flex-1' : 'hidden') : 'shrink-0',
          )}
        >
          <div className="relative flex min-h-0 flex-1">
            {/* the Explorer, VS Code's side bar: the project's files as a tree (Explorer.tsx); on a phone over the code */}
            {explorerShown && (
              <div ref={explorerOver ? leave : undefined} data-leave="left" className={clsx('min-h-0 shrink-0 overflow-hidden rounded-tl-md border-r border-(--ed-border)', explorerOver ? 'absolute inset-y-0 left-0 z-30 w-[min(18rem,85%)] shadow-2xl' : 'w-48 @min-[56rem]:w-60')}>
                <Explorer
                  project={projectName}
                  files={explorerFiles}
                  emptyFolders={Object.keys(extra).filter(isFolder)}
                  active={file}
                  onOpen={(id) => {
                    setFile(id as FileId);
                    // (the focus stays in the tree, as VS Code's, for F2 and Delete; an Explorer over the code closes on the file)
                    if (explorerOver) {
                      setExplorerOverOpen(false);
                      requestAnimationFrame(() => editorFor(id as FileId).current?.focus());
                    }
                  }}
                  onCreate={createFile}
                  onRename={renameFile}
                  onMove={moveFiles}
                  onDelete={deleteFiles}
                  onClose={explorerOver ? () => setExplorerOverOpen(false) : undefined}
                  ask={explorerAsk}
                />
              </div>
            )}
            <div className="flex min-w-0 flex-1 flex-col">
              {/* the open files, VS Code's tab bar; fits a phone: short names there */}
              <div className={clsx('relative flex h-[35px] min-w-0 shrink-0 items-stretch bg-(--ed-tabs) pr-2', explorerShown && !explorerOver ? 'rounded-tr-md' : 'rounded-t-md')}>
                <button
                  type="button"
                  onClick={() => showExplorer(!explorerShown)}
                  aria-pressed={explorerShown}
                  aria-label="Explorer"
                  title={(explorerShown ? 'Hide' : 'Show') + ' the Explorer: the project’s files, and New File' + (touch ? '' : ' (Ctrl+Shift+E)')}
                  className={clsx(
                    'inline-flex w-9 shrink-0 items-center justify-center border-r border-(--ed-tabs) transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold',
                    explorerShown ? 'text-(--ed-tab-on-fg)' : 'text-(--ed-icon) hover:text-(--ed-icon-hover) active:text-(--ed-icon-hover)',
                  )}
                >
                  <FilesIcon className="text-[16px]" />
                </button>
                <div ref={tabStrip} role="tablist" aria-label="Files" className="flex min-w-0 shrink items-stretch overflow-x-auto [scrollbar-width:none]">
                  {tabs.map((f, i) => (
                    <FileTab
                      key={f.id}
                      active={file === f.id}
                      onClick={() => setFile(f.id)}
                      onClose={() => closeTab(f.id)}
                      name={f.name}
                      title={f.title}
                      badge={f.icon}
                      apart={f.generated && !tabs[i - 1]?.generated}
                    >
                      {/* its name, as VS Code's tab; its folder too (dimmed) when there's room; the icon alone on a phone */}
                      <span className="sr-only @min-[28rem]:not-sr-only">
                        {f.name.includes('/') && <span className="hidden text-(--ed-muted) @min-[50rem]:inline">{f.name.slice(0, f.name.lastIndexOf('/') + 1)}</span>}
                        {f.name.slice(f.name.lastIndexOf('/') + 1)}
                      </span>
                      {f.error && <span className="size-1.5 shrink-0 rounded-full bg-[#f14c4c]" aria-label="(has an error)" />}
                    </FileTab>
                  ))}
                </div>
                {/* (it keeps its size: the tabs scroll instead, as VS Code's) */}
                <div className="ml-auto flex shrink-0 items-center gap-0.5 pl-1 @min-[40rem]:gap-1">
                  {file === 'script' && (
                    <div role="group" aria-label="Script language" className="flex shrink-0 rounded-md border border-(--ed-border) p-0.5 text-[11px] font-semibold @min-[40rem]:mr-1">
                      {(['js', 'ts'] as const).map((l) => (
                        <button
                          key={l}
                          type="button"
                          aria-pressed={lang === l}
                          onClick={() => void switchLang(l)}
                          title={l === 'ts' ? 'TypeScript: types are stripped before it runs' : 'JavaScript'}
                          className={clsx(
                            'rounded px-1.5 py-0.5 transition-colors @min-[40rem]:px-2',
                            lang === l ? 'bg-(--ed-hover) text-(--ed-tab-on-fg)' : 'text-(--ed-muted) hover:text-(--ed-icon-hover) active:text-(--ed-icon-hover)',
                          )}
                        >
                          {app ? (l === 'ts' ? 'TSX' : 'JSX') : l === 'ts' ? 'TS' : 'JS'}
                        </button>
                      ))}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={toggleWrap}
                    aria-pressed={wrap}
                    aria-label="Wrap long lines"
                    title={wrap ? 'Wrapping long lines' : 'Wrap long lines'}
                    className={clsx(
                      'inline-flex size-7 shrink-0 items-center justify-center rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-gold',
                      wrap ? 'bg-gold/15 text-accent' : 'text-(--ed-icon) hover:bg-(--ed-hover) hover:text-(--ed-icon-hover) active:bg-(--ed-hover) active:text-(--ed-icon-hover)',
                    )}
                  >
                    <WrapIcon className="text-[15px]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => blankPage()}
                    disabled={nothingToClear}
                    aria-label="Clear all"
                    title={
                      app
                        ? 'Clear all: an empty ' + scriptName + ', and kbach.config.js back to the default. Undo brings it back.'
                        : 'Clear all: empty index.html (the page skeleton stays) and the script, and kbach.config.js back to the default. Undo brings it back.'
                    }
                    className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-(--ed-icon) transition-colors hover:bg-(--ed-hover) hover:text-red-6 focus-visible:outline-2 focus-visible:outline-gold disabled:pointer-events-none disabled:opacity-35 active:bg-(--ed-hover) active:text-red-6"
                  >
                    <TrashIcon className="text-[15px]" />
                  </button>
                  <CopyButton
                    text={file === 'html' ? html : file === 'script' ? script : file === 'config' ? config : file === 'css' ? cssText : file === 'native' ? nativeText : userShown !== null ? extra[userShown] : (setupShown?.text ?? '')}
                    tone="editor"
                    className="shrink-0"
                  />
                </div>
              </div>
              {/* isolate: CodeMirror's gutter is z-index 200; this keeps it (and the
                other editor layers) under the menus */}
              <div className="relative isolate flex min-h-0 flex-1 flex-col overflow-hidden">
                {editorsOn && (
                  <>
                    <CodeEditor
                      ref={htmlEditor}
                      label="HTML with Kbach classes"
                      value={html}
                      onChange={setHtml}
                      lockSkeleton
                      onPasteDocument={pasteDocument}
                      onClearDocument={clearedIndex}
                      wrap={wrap}
                      docKey={loads}
                      hidden={file !== 'html'}
                      onStatus={file === 'html' ? setStatus : undefined}
                      onRun={runAgain}
                      onNotice={showNotice}
                      recheck={recheckKey}
                      errors={htmlSetupErrors}
                    />
                    <CodeEditor
                      ref={scriptEditor}
                      label={scriptName}
                      tsPath={PATHS.script(mode, lang === 'ts')}
                      onOpenFile={openFileAt}
                      mode={app ? (lang === 'ts' ? 'tsx' : 'jsx') : lang}
                      value={script}
                      onChange={setScript}
                      wrap={wrap}
                      docKey={loads}
                      hidden={file !== 'script'}
                      errors={runErrors}
                      onStatus={file === 'script' ? setStatus : undefined}
                      onRun={runAgain}
                      onNotice={showNotice}
                      recheck={recheckKey}
                    />
                    <CodeEditor
                      ref={configEditor}
                      label="kbach.config.js"
                      tsPath={PATHS.config}
                      onOpenFile={openFileAt}
                      mode="js"
                      value={config}
                      onChange={setConfig}
                      configKind={app ? 'plugin' : 'page'}
                      onPasteDocument={pasteConfig}
                      wrap={wrap}
                      docKey={loads}
                      hidden={file !== 'config'}
                      errors={configErrors}
                      onStatus={file === 'config' ? setStatus : undefined}
                      onRun={runAgain}
                      onNotice={showNotice}
                    />
                    <CodeEditor
                      ref={cssEditor}
                      label="kbach.css, generated by Kbach (read-only)"
                      mode="css"
                      value={cssText}
                      onChange={() => {}}
                      wrap={wrap}
                      hidden={file !== 'css'}
                      onStatus={file === 'css' ? setStatus : undefined}
                      onRun={runAgain}
                    />
                    <CodeEditor
                      ref={nativeEditor}
                      label="native-styles.js, the React Native styles Kbach makes (read-only)"
                      mode="native"
                      value={nativeText}
                      onChange={() => {}}
                      wrap={wrap}
                      hidden={file !== 'native'}
                      onStatus={file === 'native' ? setStatus : undefined}
                      onRun={runAgain}
                    />
                    {/* the project's setup files, one at a time (setupFiles.ts) */}
                    <CodeEditor
                      ref={setupEditor}
                      label={(setupShown?.name ?? 'Setup') + ', the project’s setup (read-only)'}
                      mode={setupMode}
                      value={setupShown?.text ?? ''}
                      onChange={() => {}}
                      wrap={wrap}
                      hidden={!setupShown}
                      onStatus={setupShown ? setStatus : undefined}
                      onRun={runAgain}
                    />
                    {/* the reader's own files, each in its editor (a renamed file gets a new one) */}
                    {userPaths.map((path) => (
                      <CodeEditor
                        key={path}
                        ref={(e: EditorHandle | null) => {
                          if (e) userEditors.current.set(path, e);
                          else userEditors.current.delete(path);
                        }}
                        label={path}
                        tsPath={isCode(path) ? '/' + path : null}
                        onOpenFile={openFileAt}
                        mode={editorModeFor(path)}
                        value={extra[path]}
                        onChange={(text: string) => setExtra((e) => (path in e ? { ...e, [path]: text } : e))}
                        wrap={wrap}
                        docKey={loads}
                        hidden={file !== `file:${path}`}
                        errors={problemsIn(path).flatMap((p) => (p.line ? [{ line: p.line, message: p.message }] : []))}
                        onStatus={file === `file:${path}` ? setStatus : undefined}
                        onRun={runAgain}
                        onNotice={showNotice}
                        recheck={recheckKey}
                      />
                    ))}
                  </>
                )}
                {file === 'none' && (
                  <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center text-[13px] text-(--ed-muted)">
                    <p>No file is open.</p>
                    <button type="button" onClick={() => showExplorer(true)} className="rounded-md border border-(--ed-border) px-3 py-1.5 text-(--ed-fg) hover:bg-(--ed-hover) active:bg-(--ed-hover)">
                      Open a file from the Explorer
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
          <StatusBar
            status={status}
            language={
              file === 'html'
                ? 'HTML · Emmet'
                : file === 'css'
                  ? 'CSS · ' + ruleCount + ' rules · read-only'
                  : file === 'native'
                    ? 'React Native · ' + nativeWidth + ' wide · ' + (dark ? 'dark' : 'light') + ' · read-only'
                    : file === 'config'
                      ? 'JavaScript · Kbach config'
                      : setupShown
                        ? (setupMode === 'setup-text' ? (setupShown.path.endsWith('.md') ? 'Markdown' : 'Ignore') : setupMode === 'css' ? 'CSS' : setupShown.path.endsWith('.json') ? 'JSON' : lang === 'ts' && /\.tsx?$/.test(setupShown.path) ? 'TypeScript' : 'JavaScript') + ' · setup · read-only'
                        : userShown !== null
                          ? LANGUAGE_NAMES[editorModeFor(userShown)]
                          : file === 'none'
                            ? ''
                            : app
                          ? KIND_NAMES[mode] + ' · ' + (lang === 'ts' ? 'TSX' : 'JSX')
                          : lang === 'ts'
                            ? 'TypeScript'
                            : 'JavaScript'
            }
            notice={notice}
            fixes={file === 'html' || file === 'script' ? fixes.length : 0}
            onFixAll={fixAll}
            onProblems={() => activeEditor()?.openProblems()}
            onFormat={file === 'css' || file === 'native' || file === 'none' || setupShown ? undefined : () => activeEditor()?.format()}
            onShortcuts={() => setShortcuts((s) => !s)}
          />
          {shortcuts && <ShortcutSheet onClose={() => setShortcuts(false)} />}
        </section>

        {!phone && (
          <Splitter
            vertical={horizontal}
            label="Resize the code and the preview"
            value={split}
            onStart={() => (dragFrom.current = split)}
            onMove={splitPane}
            onStep={(dir) => {
              dragFrom.current = split;
              splitPane(dir * ((horizontal ? bodyRef.current!.clientWidth : bodyRef.current!.clientHeight) * 0.02));
            }}
          />
        )}

        {/* output: as tall as the screen under the docs' navbar (or the rest of the full screen).
            @container: the toolbar lays out by the output's own width. It holds the view, Inspect,
            dark, the device, and Run / Auto-run / Reload at the end. Under 36rem the canvas controls
            take a row of their own; device names show from 52rem. */}
        <section
          aria-label="Output"
          className={clsx(
            '@container flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-sm dark:shadow-none',
            'min-h-0 flex-1',
            // (hidden, not removed: the preview keeps running while the phone shows the code)
            phone && phoneView !== 'preview' && 'hidden',
          )}
        >
          <div className="flex shrink-0 flex-wrap items-center gap-x-1 gap-y-1.5 border-b border-line bg-panel px-2 py-1.5">
            <div role="group" aria-label="View" className="flex items-center gap-0.5">
              {(['preview', 'console'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={tab === t}
                  onClick={() => setTab(t)}
                  className={clsx(
                    'flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[13px] font-medium whitespace-nowrap transition-colors @min-[43rem]:px-3',
                    tab === t ? 'bg-card text-ink shadow-xs ring-1 ring-line' : 'text-muted hover:text-ink active:text-ink',
                  )}
                >
                  {t === 'preview' ? 'Preview' : 'Console'}
                  {t === 'console' && logs.length > 0 && (
                    <span className={clsx('min-w-4 rounded-full px-1 text-center font-mono text-[10px] leading-4', problems ? 'bg-red-6 text-white' : 'bg-line text-muted')}>
                      {problems || logs.length}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* the canvas controls: their own full-width row when narrow, inline when wide.
              Rotate comes last, so its showing up (a device picked) moves nothing else. */}
            <div className="order-last -mx-2 flex w-[calc(100%+1rem)] items-center gap-0.5 border-t border-line px-2 pt-1.5 @min-[36rem]:order-none @min-[36rem]:mx-0 @min-[36rem]:w-auto @min-[36rem]:border-0 @min-[36rem]:p-0">
              <span className="mx-1 hidden h-5 w-px bg-line @min-[36rem]:block" aria-hidden="true" />
              <button
                type="button"
                onClick={() => {
                  // tell the canvas now, not after the next render: no gap where a click falls through
                  post({ type: 'inspect', on: !inspecting });
                  setInspecting(!inspecting);
                }}
                // (React Native: its elements have style objects, not classes, as on a phone)
                disabled={isNative && !inspecting}
                aria-pressed={inspecting}
                aria-label="Inspect"
                title={
                  isNative && !inspecting
                    ? 'Inspect works on HTML and React pages: a React Native app’s elements have style objects, not classes'
                    : inspecting
                      ? touch
                        ? 'Stop inspecting'
                        : 'Stop inspecting (Esc)'
                      : 'Inspect: point at the preview, click an element'
                }
                className={clsx(
                  'grid size-7 place-items-center rounded-md text-[15px] transition-colors disabled:opacity-35',
                  inspecting ? 'bg-gold/15 text-accent' : 'text-faint hover:text-ink active:text-ink',
                )}
              >
                <InspectIcon />
              </button>
              <button
                type="button"
                onClick={() => setDark((d) => !d)}
                aria-label={dark ? 'Preview in light mode' : 'Preview in dark mode'}
                title={dark ? 'Light canvas' : 'Dark canvas'}
                className="grid size-7 place-items-center rounded-md text-[15px] text-faint transition-colors hover:text-ink active:text-ink"
              >
                {dark ? <MoonIcon /> : <SunIcon />}
              </button>
              <span className="mx-1 h-5 w-px bg-line" aria-hidden="true" />
              <div role="group" aria-label="Canvas size" className="flex items-center gap-0.5">
                {DEVICES.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    aria-pressed={device === d.id}
                    aria-label={d.label}
                    title={d.size ? d.label + ', ' + d.size.w + '×' + d.size.h + (d.id === 'phone' || d.id === 'tablet' ? ', touch: no hover, drag to scroll' : '') : 'Fill the panel'}
                    onClick={() => setDevice(d.id)}
                    className={clsx(
                      'flex h-7 min-w-7 items-center justify-center gap-1 rounded-md px-1.5 text-[12px] transition-colors @min-[52rem]:px-2',
                      device === d.id ? 'bg-gold/15 text-accent' : 'text-faint hover:text-ink active:text-ink',
                    )}
                  >
                    <d.icon className="text-[14px] @min-[52rem]:text-[13px]" />
                    <span className="hidden @min-[52rem]:inline">{d.label}</span>
                  </button>
                ))}
                {dims && (
                  <button
                    type="button"
                    onClick={() => setLandscape((l) => !l)}
                    aria-pressed={landscape}
                    aria-label={landscape ? 'Rotate to portrait' : 'Rotate to landscape'}
                    title={landscape ? 'Rotate to portrait' : 'Rotate to landscape'}
                    className={clsx('grid size-7 place-items-center rounded-md text-[14px] transition-colors', landscape ? 'bg-gold/15 text-accent' : 'text-faint hover:text-ink active:text-ink')}
                  >
                    <RotateIcon className={clsx('transition-transform duration-300', landscape && 'rotate-90')} />
                  </button>
                )}
              </div>
            </div>

            {/* running it: Run (only while Auto-run is off: the code waits for it), the Auto-run
              switch, Reload. At the end of the first row; last of all when the bar is one row. */}
            <div className="ml-auto flex items-center gap-1 @min-[36rem]:order-last">
              {!autoRun && (
                <button
                  type="button"
                  onClick={runAgain}
                  aria-label={pending ? 'Run (there are changes)' : 'Run'}
                  title={(pending ? 'Run your changes' : 'Run: a fresh page with your code') + runKeys}
                  className={clsx(
                    'relative flex h-7 shrink-0 items-center gap-1.5 rounded-md px-2 text-[13px] font-semibold transition-colors',
                    pending ? 'bg-gold/15 text-accent ring-1 ring-gold/40' : 'text-ink hover:bg-raised active:bg-raised',
                  )}
                >
                  <PlayIcon className="text-[12px]" />
                  Run
                  {pending && <span className="absolute top-0.5 right-0.5 size-1.5 rounded-full bg-gold" aria-hidden="true" />}
                </button>
              )}
              <Switch
                on={autoRun}
                onChange={switchAutoRun}
                label="Auto-run"
                title={
                  autoRun
                    ? 'Auto-run is on: the preview updates as you type. Turn it off to update only when you press Run' + runKeys
                    : 'Auto-run is off: the preview updates when you press Run' + runKeys + '. Turn it on to update as you type'
                }
              />
              <button
                type="button"
                onClick={reloadPreview}
                aria-label="Reload"
                title="Reload: the page again, fresh, its script from the top"
                className="grid size-7 shrink-0 place-items-center rounded-md text-[15px] text-faint transition-colors hover:text-ink active:text-ink"
              >
                <ReloadIcon />
              </button>
            </div>
          </div>

          {/* the preview, with the inspector beside it (wide) or under it (narrow) */}
          <div className={clsx('relative min-h-0 flex-1 flex-col @min-[44rem]:flex-row', tab === 'preview' ? 'flex' : 'hidden')}>
            <div className="relative flex min-h-0 min-w-0 flex-1">
              <div
                ref={panelRef}
                // (pb-7 is CONTROLS_ROOM: the device centers above the switches)
                className={clsx(
                  'relative flex min-w-0 flex-1 items-center justify-center overflow-hidden bg-panel [background-image:radial-gradient(circle,rgb(127_127_127/0.16)_1px,transparent_1px)] [background-size:16px_16px]',
                  dims && 'pb-7',
                )}
              >
                {/* the device around the canvas (DeviceFrame.tsx): the same elements in every mode, so switching never remounts the iframe */}
                <DeviceFrame device={device} system={system} nav={nav} landscape={landscape} app={isNative} dims={dims} scale={scale} look={pageLook} url={DEV_URLS[mode]} dark={dark} boxRef={deviceBox} scalerRef={deviceScaler}>
                  <iframe
                    ref={frame}
                    title="Playground canvas"
                    sandbox={CANVAS_SANDBOX}
                    allow="clipboard-write *"
                    key={canvasKey}
                    srcDoc={srcDoc}
                    // (the page's own color behind it, not white: a scaled frame can show a seam of it at an edge)
                    style={{ ...(dims ? { width: dims.w + 'px', height: dims.h + 'px' } : { width: '100%', height: '100%' }), background: pageLook?.top || (dark ? '#12181b' : '#ffffff') }}
                    className="absolute top-0 left-0 border-0"
                  />
                </DeviceFrame>
              </div>
              {(gone || (inspecting && !picked)) && (
                <p role="status" className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 rounded-full bg-scrim/80 px-3 py-1 text-xs whitespace-nowrap text-white shadow-lg">
                  {gone ? 'The element you picked left the page' : touch ? 'Tap an element to inspect it' : 'Click an element to inspect it · Esc to stop'}
                </p>
              )}
              {dims && (
                // the devices' style, the reader's own system's at first (DeviceFrame.tsx), and Android's
                // navigation; in a row, stacked on a narrow preview so the size, bottom right, keeps its room
                <div className="absolute bottom-2 left-3 flex flex-col-reverse items-start gap-1 @min-[36rem]:flex-row @min-[36rem]:items-center">
                  <div role="group" aria-label="Device style" className="flex rounded-md bg-scrim/60 p-0.5 font-sans text-[11px] font-medium text-white/70">
                    {(['apple', 'android'] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        aria-pressed={system === s}
                        onClick={() => setSystem(s)}
                        title={'Show the device as ' + (device === 'desktop' ? SYSTEM_NAMES[s].desktop + ' draws a browser window' : 'an ' + (s === 'apple' ? (device === 'tablet' ? 'iPad' : 'iPhone') : 'Android ' + device)) + '; the page keeps its size'}
                        className={clsx('rounded px-2 py-0.5 transition-colors', system === s ? 'bg-white/20 text-white' : 'hover:text-white active:text-white')}
                      >
                        {device === 'desktop' ? SYSTEM_NAMES[s].desktop : SYSTEM_NAMES[s].handheld}
                      </button>
                    ))}
                  </div>
                  {/* Android's two kinds of navigation (an iPhone has gestures only) */}
                  {system === 'android' && device !== 'desktop' && (
                    <div role="group" aria-label="Android navigation" className="flex rounded-md bg-scrim/60 p-0.5 font-sans text-[11px] font-medium text-white/70">
                      {(['gestures', 'buttons'] as const).map((n) => (
                        <button
                          key={n}
                          type="button"
                          aria-pressed={nav === n}
                          onClick={() => setNav(n)}
                          title={n === 'gestures' ? 'Gesture navigation: swipe up from the bar' : '3-button navigation: back, home and recents'}
                          className={clsx('rounded px-2 py-0.5 transition-colors', nav === n ? 'bg-white/20 text-white' : 'hover:text-white active:text-white')}
                        >
                          {n === 'gestures' ? 'Gestures' : '3 buttons'}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
              <span className="pointer-events-none absolute right-3 bottom-2 rounded-md bg-scrim/60 px-2 py-0.5 font-mono text-[11px] text-white/80">
                {sizeLabel}
                {canvasDevice?.touch ? ' · touch' : ''}
                {scale < 1 ? ' · ' + Math.round(scale * 100) + '%' : ''}
              </span>
            </div>
            {picked && (
              <div className="flex h-[46%] min-h-0 shrink-0 flex-col border-t border-line @min-[44rem]:h-auto @min-[44rem]:w-80 @min-[44rem]:border-t-0 @min-[44rem]:border-l">
                <Inspector
                  info={picked}
                  inSource={mode === 'react' ? !!reactLiteral : !!pickedSource}
                  sourceFile={mode === 'react' ? (reactLiteral && reactLiteral.file !== 'script' ? reactLiteral.file.slice(5) : scriptName) : 'index.html'}
                  readOnlyReason={
                    mode === 'react'
                      ? 'Its classes are built in the code (clsx(), a variable or state), or the same className is written in more than one place, so they can’t be changed from here: change them in the code. They can still be switched off here.'
                      : 'The script made this element, so it isn’t in index.html. Its classes can still be switched off here.'
                  }
                  onClose={closeInspector}
                  onSelect={selectTrail}
                  onHover={(trail) => post({ type: 'highlight-trail', trail })}
                  onToggleClass={(cls, on) => post({ type: 'toggle-class', cls, on })}
                  onAddClass={(cls) => editPickedClasses((t) => (t.includes(cls) ? t : [...t, cls]))}
                  onRemoveClass={(cls) => editPickedClasses((t) => t.filter((c) => c !== cls))}
                  onReplaceClass={(from, to) => editPickedClasses((t) => t.map((c) => (c === from ? to : c)))}
                  onSetClasses={(remove, add) => editPickedClasses((t) => applyChange(t, remove, add))}
                  onGoToCode={goToCode}
                />
              </div>
            )}
          </div>

          <div className={clsx('min-h-0 flex-1 flex-col bg-code', tab === 'console' ? 'flex' : 'hidden')}>
            <ConsolePanel
              logs={logs}
              file={scriptName}
              onClear={() => setLogs([])}
              onEval={evaluate}
              onJump={(line) => {
                setFile('script');
                setPhoneView('code');
                withEditor(() => scriptEditor.current, (e) => e.goToLine(line));
              }}
            />
          </div>
        </section>
      </div>
      {phone && (
        <PhoneBar
          view={phoneView}
          onView={setPhoneView}
          problems={(css?.unknown.length ?? 0) + configErrors.length + htmlSetupErrors.length + importErrors.length}
          errors={problems}
          editor={phoneView === 'code' && file !== 'css' && file !== 'native' && file !== 'none' && !setupShown ? activeEditor : null}
          typing={typing}
        />
      )}
      {palette && <CommandPalette start={palette} commands={paletteCommands} files={paletteFiles} onClose={() => setPalette(null)} />}
      {gallery && (
        <ExamplesGallery
          current={exampleId}
          mode={mode}
          edited={hasEdits}
          onPick={(id, kind) => {
            setGallery(false);
            // on a phone, see what was picked first
            if (id !== exampleId || kind !== mode || edited) askExample(id, kind, () => setPhoneView('preview'));
            else setPhoneView('preview');
          }}
          onBlank={(kind) => {
            setGallery(false);
            // on a phone, straight to the code to write
            askBlank(kind, () => setPhoneView('code'));
          }}
          onClose={() => setGallery(false)}
        />
      )}
      {confirm && <ConfirmDialog ask={confirm} onClose={() => setConfirm(null)} />}
    </div>
  );
}
