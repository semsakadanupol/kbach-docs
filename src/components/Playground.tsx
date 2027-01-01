import { lazy, startTransition, Suspense, use, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { clsx, useTheme } from 'kbach-react';
import { CodeEditor } from './CodeEditor';
import type { EditorHandle, EditorStatus, RunError } from './KbachEditor';
import { EditPanel, type InspectInfo } from './EditPanel';
import type { PageNode } from './ElementTree';
import type { GuidePart } from './Guide';
import { WindowEdges, WindowSizeFields, type Pull } from './WindowSize';
import { ErrorPill, ErrorScreen } from './ErrorScreen';
import { ExamplesGallery } from './ExamplesGallery';
import { PlaygroundMenu, type MenuItem } from './PlaygroundMenu';
import { Brand, GitHubLink, SiteNav, ThemeToggle, iconButton } from './site/Header';
import { MobileNav } from './site/MobileNav';
import { INSPECT_BESIDE_MIN, ONE_VIEW_MAX, PHONE_MAX, THREE_PANES_MIN } from '../playground/panes';
import { ConfirmDialog, ConsolePanel, FileTab, PhoneBar, ShortcutSheet, Splitter, StatusBar, Toast, type Confirm, type LogLine, type Notice, type PaneLayout, type PhoneView } from './PlaygroundParts';
import { loadPlaygroundEngine, setPlaygroundTheme, setProjectClasses, suggestFor, warmRules, type PlaygroundCss } from '../playground/engine';
import { DEFAULT_CONFIG, parseConfig, themeFromConfig } from '../playground/config';
import { pastedConfig } from '../playground/configFile';
import { canvasError, compileError, sameError, whereWritten, type PageError } from '../playground/errors';
import { useRouter } from 'next/navigation';
import { previousSitePage } from '../lib/location';
import { useKeyboardRoom } from '../lib/useKeyboardRoom';
import { scrollStrip } from '../lib/scrollStrip';
import { leave } from '../lib/leave';
import { useTouch } from '../lib/browser';
import type { ThemeConfig } from 'kbach-react';
import { exampleById, exampleFiles, exampleOf, isExampleAsIs, loadExamples } from '../playground/examples';
import { EMPTY_DOCUMENT, STARTER_DOCUMENT, STARTER_TEXT, ensureDocument, pageParts } from '../playground/document';
import { REACT_NOTE, hasCode, htmlToReact, renderedToHtml } from '../playground/convert';
import { kbachModuleUrl, usesKbach } from '../playground/kbachModule';
import { expoImports } from '../playground/expoModules';
import { iconImports } from '../playground/iconsModule';
import { cdnProblems, configAsScript, hasCdnScript, hasConfigScript, hasScriptTag, packageImports, renameScriptTag, scriptAsConfig, scriptProblems, withCdnSetup, withConfigInline, withLocalCdn, withoutCdnSetup, withoutScriptTag, withScriptMark, withScriptTag } from '../playground/cdn';
import { BROWSER_TYPES, BROWSER_TYPES_PATH } from '../playground/ts/browserTypes';
import { ASSET_TYPES, ASSET_TYPES_PATH } from '../playground/ts/assetTypes';
import { KBACH_VERSION, withBeta } from '../lib/docs';
import { PATHS } from '../playground/ts/options';
import { dropFile, syncFile, warmUp } from '../playground/ts/client';
import { CANVAS_SANDBOX, canvasBase, canvasDocument, type CanvasDevice, exportDocument, inlineParts, sandboxedTab, withFullUrls } from '../playground/canvas';
import { editClassList, fixInGroups, flatClasses, flatHtml, hasGroup } from '../playground/groups';
import { compileScript, stripTypes, type ScriptLang } from '../playground/script';
import { formatCode } from '../playground/format';
import { defaultConfigFor, extraOf, initialFiles, isPristineExample, needsExamples, saveFiles, savedFiles, shareHash, type PlaygroundFiles, type PlaygroundMode } from '../playground/share';
import { REACT_INDEX_HTML, classLiteralIn, jsxClassMarkup, reactIndexFor } from '../playground/react';
import { elementAt, elementForTrail, loadSourceParser, setClassesInSource, sourceTree, trailForElement, type Trail } from '../playground/sourceMap';
import { nativeStylesFile } from '../playground/nativeStyles';
import { NATIVE_INDEX_HTML, nativeImports } from '../playground/nativeModule';
import { nativePackages, setupFiles, startStyle, STYLE_FILE, usesBrands, usesIcons, usesSafeArea, usesSvg } from '../playground/setupFiles';
import { MODELS, deviceInsets, deviceView, safeAreaInsets, windowSize, type DeviceId, type DeviceSystem, type NavMode } from '../playground/devices';
import { DEV_URLS, DeviceFrame, SYSTEM_NAMES, ownSystem, type PageLook } from './DeviceFrame';
import { Explorer, type ExplorerFile } from './Explorer';
import { added, clashes, editorModeFor, extensionOf, folderOf, isCode, isFolder, moveInto, movedImports, movedLinks, nameProblem, pageUsesUserFiles, removed, withUserFiles, type UserFiles } from '../playground/userFiles';
import type { FileProblem } from '../playground/userModules';
import { buildScript, canvasClasses, canvasCss, canvasSheet, cssClasses, mainScriptPath, pageHead, problemText, userText, withModules } from '../playground/preview';
import { BLANK_APP, BLANK_NATIVE_APP, NATIVE_STARTER, NATIVE_STARTER_TEXT } from '../playground/starters';
import { KIND_NAMES, kindFiles, mainFile, openTabs, opensOnDemand, scriptName as scriptNameFor, startClosed, userFile, type FileId } from './projectFiles';
import { ChevronDownIcon, CloseIcon, FolderIcon, MenuIcon, MonitorIcon, PhoneIcon, PlayIcon, PointerIcon, RotateIcon, TabletIcon } from './icons';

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
// the line that says the reader can write their own styles, once closed
const OWN_STYLES_KEY = 'kbach-playground-own-styles';
// (a file of its own: most visits never open it)
const Guide = lazy(() => import('./Guide').then((m) => ({ default: m.Guide })));
// an HTML page's style.css until the reader changes it
const STYLE_START = startStyle(canvasBase());
/** The models picked (devices.ts), as { 'apple-phone': 'iphone-duo', … }. */
const MODELS_KEY = 'kbach-playground-models';
/** The narrowest code pane, in px, with the Explorer beside the code (less: it opens over it). */
const EXPLORER_BESIDE_MIN = 560;
/** Share went to its new link (a reload): the page says so once it's open again (sessionStorage) */
/** Desktop's window, as the reader resized it */
const WINDOW_KEY = 'kbach-playground-window';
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
  return { text: 'Link copied. Anyone who opens it gets this code', kind: 'ok' };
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

// What the result is shown on. A phone and a tablet have models (devices.ts), each with a real
// width and height; Rotate turns them.
const DEVICES: { id: DeviceId; label: string; Icon: typeof PhoneIcon; about: string }[] = [
  { id: 'desktop', label: 'Desktop', Icon: MonitorIcon, about: 'A browser window: drag its edges to resize it' },
  { id: 'tablet', label: 'Tablet', Icon: TabletIcon, about: 'A tablet: pick which one under it' },
  { id: 'phone', label: 'Phone', Icon: PhoneIcon, about: 'A phone or a foldable: pick which one under it' },
];

/** Room around a device inside the panel. */
const DEVICE_MARGIN = 32;
/** Room under a device for the switches and its size, so they never cover the frame. */
const CONTROLS_ROOM = 28;
/** A panel narrower than this has the switches in two rows, with twice the room. */
const CONTROLS_WIDE = 640;

/** Replaces one class everywhere it appears as a whole class name. */
function replaceClass(code: string, from: string, to: string): string {
  const escaped = from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return code.replace(new RegExp('(^|[\\s"\'`])' + escaped + '(?=[\\s"\'`]|$)', 'g'), '$1' + to);
}

/** The code an Inspect panel change is written in. */
interface EditedCode {
  html: string;
  script: string;
  extra: UserFiles;
}
/** A change of classes in the running page (canvas-runtime.js, set-classes). */
interface LiveChange {
  remove: string[];
  add: string[];
  /** the whole class attribute, as the code has it now */
  to: string;
  /** every element with the picked one's classes, not the picked one alone */
  all: boolean;
  /** only those that say this */
  text?: string;
}
/** A change made in the Inspect panel: the code before and after, and how to take it back in the page. */
interface PanelEdit {
  before: EditedCode;
  after: EditedCode;
  back: LiveChange;
  trail: Trail | null;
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
 * The screen has only what's used all the time, each with its name on it:
 *   the header   the design, the kind of page, Menu, Share
 *   the code     the open files, All files; under it what's wrong, Copy and Format
 *   the result   its size, Console, Inspect
 * Everything else is in Menu (PlaygroundMenu.tsx), in plain words, with a search box.
 *
 * Inspect picks an element in the result and shows its classes (EditPanel.tsx); one added or removed
 * there is changed in the code.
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
  const [closedTabs, setClosedTabs] = useState<ReadonlySet<FileId>>(() => startClosed(initial.mode));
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
  const [explorer, setExplorer] = useState(() => read(EXPLORER_KEY) === '1');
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
  // classes index.html's inline <style>s and the reader's CSS files define: their own CSS, so the
  // checks don't flag them (set here, as they type, before the checks run)
  const styleClasses = useMemo(() => [...inlineParts(html).styleClasses, ...cssClasses(extra)].sort().join(' '), [html, extra]);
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
  // long lines wrap, unless the reader chose otherwise: no code is ever out of sight at the side
  const [wrap, setWrap] = useState(() => read(WRAP_KEY) !== '0');
  const [dark, setDark] = useState(site.isDark);
  // The site's theme switched (the header's switch, ⋯, the palette): the preview follows it. The
  // preview's own sun/moon still sets the preview alone, until the site's theme changes again.
  const [siteDark, setSiteDark] = useState(site.isDark);
  if (site.isDark !== siteDark) {
    setSiteDark(site.isDark);
    setDark(site.isDark);
  }
  // a page starts in a desktop window, or as a phone where the reader's own screen is one
  const [pickedDevice, setDevice] = useState<DeviceId>(() => (window.innerWidth < PHONE_MAX ? 'phone' : 'desktop'));
  // (a React Native app has no desktop window: Desktop isn't offered, and it shows on a phone)
  const device = mode === 'native' && pickedDevice === 'desktop' ? 'phone' : pickedDevice;
  // turned on its side with Rotate (a desktop never is), and a foldable opened
  const [rotated, setRotated] = useState(false);
  const [unfolded, setUnfolded] = useState(false);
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
  // which phone and tablet, for each system
  const [models, setModels] = useState<Record<string, string>>(() => {
    try {
      const saved: unknown = JSON.parse(read(MODELS_KEY) ?? '{}');
      return saved && typeof saved === 'object' ? (saved as Record<string, string>) : {};
    } catch {
      return {};
    }
  });
  const turned = rotated && device !== 'desktop';
  const modelId = models[system + '-' + device];
  const [windowDims, setWindowDims] = useState(() => {
    const [w, h] = (read(WINDOW_KEY) ?? '').split('x').map(Number);
    return windowSize(w, h);
  });
  const { model, screen: deviceScreen, dims: deviceDims } = useMemo(() => deviceView(device, system, modelId, unfolded, turned, windowDims), [device, system, modelId, unfolded, turned, windowDims]);
  const pickModel = (id: string) => {
    const next = { ...models, [system + '-' + device]: id };
    setModels(next);
    write(MODELS_KEY, JSON.stringify(next));
  };
  // the page's title and edge colors, for the device around it (canvas-runtime.js: page)
  const [pageLook, setPageLook] = useState<PageLook | null>(null);
  // the console, under the result (which stays in sight)
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [engineReady, setEngineReady] = useState(false);
  const [css, setCss] = useState<PlaygroundCss | null>(null);
  const [logs, setLogs] = useState<LogLine[]>([]);
  // what's wrong, for the screen over the result (ErrorScreen.tsx), and whether it was closed. A new
  // run keeps the last run's errors until it has shown its own (`old`): with the same mistake still
  // there, the screen doesn't blink at every pause in the typing.
  const [failures, setFailures] = useState<{ list: PageError[]; old: boolean }>({ list: [], old: false });
  const [failuresShut, setFailuresShut] = useState(false);
  const failed = useCallback((list: PageError[]) => {
    setFailures({ list, old: false });
    if (list.length) setFailuresShut(false);
  }, []);
  const [srcDoc, setSrcDoc] = useState('');
  // A new canvas is a new <iframe>, not the same one navigated: changing an
  // iframe's srcdoc adds an entry to the tab's history, so the browser's Back
  // button stepped through earlier runs instead of leaving the page.
  const [canvasKey, setCanvasKey] = useState(0);
  const [run, setRun] = useState(0);
  const [siteMenu, setSiteMenu] = useState(false);
  const closeSiteMenu = useCallback(() => setSiteMenu(false), []);
  const [panel, setPanel] = useState({ w: 0, h: 0 });
  // the split while the divider is dragged (else null), and what fits the device into a panel then
  const dragged = useRef<number | null>(null);
  const fitDevice = useRef<(w: number, h: number) => void>(() => {});
  const deviceBox = useRef<HTMLDivElement>(null);
  const deviceScaler = useRef<HTMLDivElement>(null);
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
  // the beginner's guide, and which part of it is open (Guide.tsx)
  const [guide, setGuide] = useState<GuidePart | null>(null);
  // on a phone or tablet no text names a key to press
  const touch = useTouch();
  const runKeys = touch ? '' : ' (Ctrl+Enter)';
  // the menu (its button, Ctrl+Shift+P, F1), or only the files in it (Ctrl+P)
  const [menu, setMenu] = useState<'all' | 'files' | null>(null);
  const [gallery, setGallery] = useState(false);
  // "your changes won’t be kept" before another example, the other kind of page or a blank page
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  // set when the page is left on purpose (Leave, Share's reload): no "leave site?" question then
  const leaving = useRef(false);
  // on a phone or a tablet, which pane fills the screen: the result first
  const [phoneView, setPhoneView] = useState<'code' | 'result'>('result');
  const [split, setSplit] = useState(() => Math.min(75, Math.max(25, Number(read(SPLIT_KEY)) || 45)));
  // where the code sits: left (the default), right, top or bottom; the preview takes the other side
  const [layout, setLayout] = useState<PaneLayout>(() => {
    const saved = read(LAYOUT_KEY);
    return saved === 'right' || saved === 'top' || saved === 'bottom' ? saved : 'left';
  });
  // (the window's width, so the first render already knows a phone)
  const [rootWidth, setRootWidth] = useState(() => (typeof window === 'undefined' ? 0 : window.innerWidth));
  // The editors (and the TypeScript service) load once the code is first on screen, then stay: on a
  // phone that's when Code is opened (see CodeEditor.tsx)
  // (a tablet is laid out as a phone is: its keyboard takes half the screen, too)
  const onPhone = rootWidth > 0 && (rootWidth < ONE_VIEW_MAX || touch);
  const codeOnly = onPhone && phoneView === 'code';
  const codeShown = !onPhone || codeOnly;
  const [editorsOn, setEditorsOn] = useState(codeShown);
  if (codeShown && !editorsOn) setEditorsOn(true);
  // Kbach's output, the setup files and the reader's own get an editor once first opened, and keep it
  // (with its undo steps): a project has many, and each one takes part in every keystroke
  const [seen, setSeen] = useState<ReadonlySet<string>>(() => new Set());
  const seenKey = file.startsWith('setup-') ? 'setup' : file;
  if (codeShown && !seen.has(seenKey)) setSeen(new Set([...seen, seenKey]));
  // the loading words are the result's: not over the code, opened before it's ready
  useEffect(() => {
    if (codeOnly) onShown?.();
  }, [codeOnly, onShown]);
  // off: changes wait for Run (a heavy script, or a page you want to look at while you type)
  const [autoRun, setAutoRun] = useState(() => read(AUTORUN_KEY) !== '0');
  const [pending, setPending] = useState(false);
  // Inspect: the result's elements can be picked, and the panel is open
  const [inspecting, setInspecting] = useState(false);
  // the changes made there, to take back (Undo): the code before and after each
  const [edits, setEdits] = useState<PanelEdit[]>([]);
  const [picked, setPicked] = useState<InspectInfo | null>(null);
  // the page's elements, for the panel's tree; `gen` is the run of the page they're from
  const [pageTree, setPageTree] = useState<{ gen: number; root: PageNode } | null>(null);
  // Inspect on a small screen: the page alone, as wide as the screen, or its device would be too
  // small to pick anything in. The panel under it takes this much of the height, in %.
  const bare = inspecting && onPhone && rootWidth < INSPECT_BESIDE_MIN;
  const [panelShare, setPanelShare] = useState(52);
  const sharePane = useRef<HTMLDivElement>(null);
  const shareFrom = useRef(panelShare);
  const shareDrag = useRef<number | null>(null);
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
  const styleEditor = useRef<EditorHandle>(null);
  const styleText = extra[STYLE_FILE] ?? STYLE_START;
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
  // when rotated; Desktop has a size but a mouse. A React Native app
  // draws under the bars, and so does a web page that asks to (viewport-fit=cover): it gets their
  // room as its safe area.
  const underBars = mode === 'native' || /<meta\b[^>]*\bviewport-fit\s*=\s*cover/i.test(html);
  const canvasDevice = useMemo<CanvasDevice>(() => {
    const view = deviceView(device, system, modelId, unfolded, turned, windowDims);
    return {
      touch: device === 'phone' || device === 'tablet',
      // (a foldable can open wider than tall: that's landscape with no turn)
      landscape: device !== 'desktop' && view.dims.w > view.dims.h,
      ...view.dims,
      ...(underBars && !bare ? { safe: safeAreaInsets(device, view.screen, turned, system, nav) } : {}),
    };
  }, [device, system, modelId, unfolded, turned, windowDims, underBars, bare, nav]);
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
   * The import map's entries a page needs besides React: kbach-react when App.jsx or one of the
   * reader's files imports it (kbachModule.ts), React Native's modules (nativeModule.ts), each with
   * kbach.config.js, and kbach-icons when the code imports it (iconsModule.ts).
   */
  const pageImports = async (kind: PlaygroundMode): Promise<Record<string, string> | undefined> => {
    if (kind === 'html') return undefined;
    const code = [script, ...Object.values(extra)];
    // kbach-icons, and react-native-svg on a phone (iconsModule.ts): when the code imports them
    const icons = code.some(usesIcons) || (kind === 'native' && code.some(usesSvg)) ? await iconImports(kind, code.some(usesBrands)) : {};
    if (kind === 'native') return { ...(await nativeImports(parsedConfig.config ?? {})), ...icons, ...expoImports(code) };
    const kbach: Record<string, string> = code.some(usesKbach) ? { 'kbach-react': await kbachModuleUrl(parsedConfig.config ?? {}) } : {};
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
    // page has it built into kbach-react-native (nativeImports): any change is a fresh page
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
        const result = canvasCss(html, script + userText(extra), new Set(), mode, extra);
        latest.current.stylesheet = canvasSheet(result, mode, extra);
        setCss(result);
        // a canvas still loading gets the HTML when it says it's ready (a page that runs a script has
        // the Inspect panel's change already: writeCode. Its body is what the script made: not to be redrawn)
        if (c.ready && !c.hasScript) {
          post({ type: 'html', html: flatHtml(pageParts(html).body), css: latest.current.stylesheet });
          c.html = html;
          // the inspected element, found again in the changed page
          if (latest.current.picked) post({ type: 'inspect-trail', trail: latest.current.picked });
        }
        return;
      }
      const app = mode !== 'html';
      // the script, with the reader's own files as modules it imports (preview.ts)
      const built = await buildScript({ script, lang, mode, extra, guard: true, check: !exampleOf({ html, script, lang, config, mode, extra }) });
      // (a plain HTML page has no packages, it has window.Kbach from the CDN script; React Native's
      // are react-native and kbach-react-native, with kbach.config.js built in)
      const imports = withModules(await pageImports(mode), built.imports);
      const scanned = script + userText(extra);
      if (!cancelled && !app) await warmRules(canvasClasses(html, scanned));
      if (cancelled) return;
      const result = canvasCss(html, scanned, new Set(), mode, extra);
      canvas.current = { gen: c.gen + 1, ready: false, hasScript, html, script, lang, mode, run, loads, config, added: new Set(), theme, extra };
      latest.current.stylesheet = canvasSheet(result, mode, extra);
      // (transitions, here and below: React draws these in short steps, so the page stays responsive)
      startTransition(() => setCss(result));
      setFileProblems(built.problems);
      const broken = [...(built.error ? [compileError({ ...built.error, file: mainScriptPath(mode, lang) })] : []), ...built.problems.map(compileError)];
      if (broken.length) failed(broken);
      else setFailures((f) => (f.list.length ? { ...f, old: true } : f));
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

  /** Leaves Inspect: the panel closes, and the result works as a page again. */
  const stopInspecting = useCallback(() => {
    setInspecting(false);
    setPicked(null);
    frame.current?.contentWindow?.postMessage({ type: 'inspect-trail', trail: null, kb: TAG }, '*');
  }, []);
  const startInspecting = () => {
    // tell the canvas now, not after the next render: no gap where a click falls through
    post({ type: 'inspect', on: true });
    setInspecting(true);
    setGuide(null);
    setPhoneView('result');
  };
  /** The guide, with the code it's about in view. */
  const openGuide = (part: GuidePart) => {
    stopInspecting();
    setGuide(part);
    setPhoneView('code');
  };

  // what the canvas says: ready, new classes, console output, the inspector's pick
  useEffect(() => {
    const onMessage = async (e: MessageEvent) => {
      const c = canvas.current;
      if (e.source !== frame.current?.contentWindow) return;
      const d = e.data as { kb?: string; gen?: number; type?: string; html?: unknown; list?: unknown; level?: string; text?: unknown; line?: unknown; file?: unknown; trail?: unknown };
      if (!d || d.kb !== TAG || d.gen !== c.gen) return;
      if (d.type === 'snapshot') {
        snapshotWait.current?.(typeof d.html === 'string' ? d.html : null);
        snapshotWait.current = null;
      } else if (d.type === 'page') {
        const look = d as Record<keyof PageLook, unknown>;
        setPageLook({ title: String(look.title ?? ''), top: String(look.top ?? ''), bottom: String(look.bottom ?? ''), left: String(look.left ?? ''), right: String(look.right ?? ''), side: String(look.side ?? ''), clock: String(look.clock ?? ''), icons: String(look.icons ?? '') });
      } else if (d.type === 'ready') {
        c.ready = true;
        // (React draws App a moment after the page is ready: its error has come by then)
        setTimeout(() => {
          if (canvas.current === c) setFailures((f) => (f.old ? { list: [], old: false } : f));
        }, 400);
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
        const result = canvasCss(c.html, c.script + userText(c.extra), c.added, c.mode as PlaygroundMode, c.extra);
        // (an HTML page's CDN script styles them itself: the canvas only needs them for React)
        if (c.mode === 'react' && result.stylesheet !== latest.current.stylesheet) {
          latest.current.stylesheet = result.stylesheet;
          post({ type: 'css', css: result.stylesheet });
        }
        startTransition(() => setCss(result));
      } else if (d.type === 'console') {
        const level = (['log', 'info', 'warn', 'error', 'result'] as const).find((l) => l === d.level) ?? 'log';
        const entry: LogLine = { level, text: String(d.text).slice(0, 5000), line: typeof d.line === 'number' ? d.line : null, file: typeof d.file === 'string' ? d.file.slice(0, 300) : null };
        setLogs((l) => [...l.slice(-299), entry]);
      } else if (d.type === 'problem') {
        const main = mainScriptPath(c.mode as PlaygroundMode, c.lang as ScriptLang);
        const error = canvasError(d as Record<string, unknown>, main, (path) => (path === main ? c.script : (c.extra[path] ?? '')).split('\n').length, (name) => whereWritten([[main, c.script], ...Object.entries(c.extra)], name));
        setFailures((f) => (f.old ? { list: [error], old: false } : f.list.length >= 20 || f.list.some((e) => sameError(e, error)) ? f : { list: [...f.list, error], old: false }));
        setFailuresShut(false);
      } else if (d.type === 'clear') {
        setLogs([]);
      } else if (d.type === 'inspect-select') {
        setPicked(Array.isArray(d.trail) ? (d as unknown as InspectInfo) : null);
      } else if (d.type === 'inspect-tree') {
        const root = (d as unknown as { root: PageNode | null }).root;
        startTransition(() => setPageTree(root && { gen: c.gen, root }));
      } else if (d.type === 'inspect-lost') {
        // (not inside a setPicked updater: React doesn't take a state update made in there)
        if (latest.current.picked) setGone(true);
        setPicked(null);
      } else if (d.type === 'scroll') {
        const sd = d as unknown as { x: number; y: number };
        latest.current.scroll = { x: Number(sd.x) || 0, y: Number(sd.y) || 0 };
      } else if (d.type === 'inspect-exit') {
        stopInspecting();
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** The device's size moves again, after a fit without it (fitDevice). */
  const animateDevice = () => [deviceBox.current, deviceScaler.current].forEach((el) => el && (el.style.transition = ''));

  // the space the canvas has, to fit a device into it (the observer gives the first size too;
  // reading it here as well would draw the playground twice as it opens)
  useLayoutEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    let first = true;
    const ro = new ResizeObserver(() => {
      const [w, h] = [el.clientWidth, el.clientHeight];
      const dragging = dragged.current !== null || shareDrag.current !== null;
      if (first || dragging) fitDevice.current(w, h);
      if (dragging) return;
      setPanel({ w, h });
      // (the first fit isn't a change of size: the device is there at once, it doesn't shrink into place)
      if (first && w > 0) {
        first = false;
        requestAnimationFrame(() => requestAnimationFrame(animateDevice));
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // --- inspector ---------------------------------------------------------------
  useEffect(() => {
    post({ type: 'inspect', on: inspecting });
    if (!inspecting) post({ type: 'highlight-trail', trail: null });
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
  // The picked element's class list where it's written, when that isn't an element of index.html: in
  // a component (className="…" in App.jsx or a file of its own, class="…" in the markup an HTML
  // page's script makes), when exactly one place has those classes.
  const literal = useMemo(() => {
    if (!picked || (mode === 'html' && pickedSource)) return null;
    const files: [FileId, string][] = [['script', script], ...Object.entries(extra).filter(([path]) => /\.[jt]sx?$/.test(path)).map(([path, text]): [FileId, string] => [`file:${path}`, text])];
    return classLiteralIn(files, picked.classes, picked.text);
  }, [mode, picked, pickedSource, script, extra]);
  const inSource = mode === 'html' ? !!pickedSource || !!literal : !!literal;
  const goToCode = () => {
    // (on a phone, and where the panel has the code's place, the code comes back for it)
    if (!threePanes) stopInspecting();
    setPhoneView('code');
    if (literal) {
      const { file: target, from, to } = literal;
      setFile(target);
      withEditor(() => (target === 'script' ? scriptEditor.current : (userEditors.current.get(target.slice(5)) ?? null)), (e) => e.select(from, to));
      return;
    }
    if (!pickedSource) return;
    setFile('html');
    withEditor(() => htmlEditor.current, (e) => e.select(pickedSource.openFrom, pickedSource.openTo));
  };
  /**
   * Puts the Inspect panel's change in the code. The page isn't run again for it when it can be shown at
   * once: a page with a script would start over (its opening animation too) for one class.
   */
  const writeCode = (from: EditedCode, to: EditedCode, live: LiveChange) => {
    const c = canvas.current;
    if (c.hasScript && c.ready && c.html === from.html && c.script === from.script && c.extra === from.extra) {
      Object.assign(c, to);
      if (mode === 'react') {
        latest.current.stylesheet = canvasCss(to.html, to.script + userText(to.extra), c.added, mode, to.extra).stylesheet;
        post({ type: 'css', css: latest.current.stylesheet });
      }
      post({ type: 'set-classes', ...live });
    }
    setHtml(to.html);
    setScript(to.script);
    setExtra(to.extra);
  };
  // (a class list with a variant group is edited as its flat classes, the ones the panel
  // shows; its groups stay groups in the code: editClassList)
  const editPickedClasses = (change: (tokens: string[]) => string[]) => {
    const before: EditedCode = { html, script, extra };
    let after = before;
    let tokens: string[] = [];
    let next: string[] = [];
    let was = '';
    const rewrite = (src: string, from: number, to: number) => {
      was = src.slice(from, to);
      tokens = flatClasses(src.slice(from, to)).split(/\s+/).filter(Boolean);
      next = change(tokens);
      const written = hasGroup(was) ? editClassList(was, tokens.filter((t) => !next.includes(t)), next.filter((t) => !tokens.includes(t))) : next.join(' ');
      return src.slice(0, from) + written + src.slice(to);
    };
    if (literal) {
      const { file: target, from, to } = literal;
      if (target === 'script') after = { ...before, script: rewrite(script, from, to) };
      else after = { ...before, extra: { ...extra, [target.slice(5)]: rewrite(extra[target.slice(5)] ?? '', from, to) } };
    } else if (pickedSource) {
      const el = pickedSource;
      if (el.classFrom !== null && el.classTo !== null) after = { ...before, html: rewrite(html, el.classFrom, el.classTo) };
      else {
        next = change([]);
        after = { ...before, html: setClassesInSource(html, el, [], next) };
      }
    }
    if (next.join(' ') === tokens.join(' ')) return;
    const remove = tokens.filter((t) => !next.includes(t));
    const add = next.filter((t) => !tokens.includes(t));
    // (one className in a component is every element it draws; one told from the others like it by
    // its text, the elements that say the same)
    const who = { all: !pickedSource, text: literal?.byText ? picked?.text : undefined };
    const back = { ...who, remove: add, add: remove, to: was };
    setEdits((list) => [...list.slice(-49), { before, after, back, trail: picked?.trail ?? null }]);
    writeCode(before, after, { ...who, remove, add, to: next.join(' ') });
  };
  // Undo takes back the last change, while the code is still as that change left it
  const lastEdit = edits[edits.length - 1];
  const undoEdit =
    lastEdit && lastEdit.after.html === html && lastEdit.after.script === script && JSON.stringify(lastEdit.after.extra) === JSON.stringify(extra)
      ? () => {
          setEdits((list) => list.slice(0, -1));
          if (lastEdit.trail) post({ type: 'inspect-trail', trail: lastEdit.trail });
          writeCode({ html, script, extra }, lastEdit.before, lastEdit.back);
        }
      : null;

  // --- IDE: status, notices, panes ----------------------------------------------------
  const showNotice = useCallback((text: string, kind: 'ok' | 'error') => setNotice({ text, kind }), []);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), notice.action ? 12000 : notice.kind === 'error' ? 7000 : 2500);
    return () => clearTimeout(t);
  }, [notice]);

  const activeEditor = () =>
    file === 'html'
      ? htmlEditor.current
      : file === 'script'
        ? scriptEditor.current
        : file === 'config'
          ? configEditor.current
          : file === 'style'
            ? styleEditor.current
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

  // the page behind doesn't scroll; Esc leaves Inspect
  useEffect(() => {
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = before;
    };
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      if (inspecting) stopInspecting();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inspecting, stopInspecting]);

  const dragFrom = useRef(0);
  // Dragging, the panes and the device move by their own styles (fitDevice), without drawing the
  // playground again at every step: React gets the split where the drag ends.
  const codePane = useRef<HTMLElement>(null);
  const splitPane = (delta: number, live = false) => {
    const box = bodyRef.current?.getBoundingClientRect();
    if (!box) return;
    const size = horizontal ? box.width : box.height;
    const [lo, hi] = splitRange(size);
    // code after the preview: dragging right (or down) makes the code smaller
    const next = Math.min(hi, Math.max(lo, dragFrom.current + ((codeLast ? -delta : delta) / size) * 100));
    if (live && codePane.current) {
      dragged.current = next;
      codePane.current.style[horizontal ? 'width' : 'height'] = next + '%';
      return;
    }
    setSplit(next);
    write(SPLIT_KEY, String(Math.round(next)));
  };
  const endDrag = () => {
    const next = dragged.current;
    if (next === null) return;
    dragged.current = null;
    setSplit(next);
    write(SPLIT_KEY, String(Math.round(next)));
    if (panelRef.current) setPanel({ w: panelRef.current.clientWidth, h: panelRef.current.clientHeight });
    requestAnimationFrame(animateDevice);
  };
  /** The Inspect panel's height, under the result: dragged like the split, without drawing the playground again. */
  const movePanel = (px: number, live = false) => {
    const box = sharePane.current;
    const all = box?.parentElement?.clientHeight;
    if (!box || !all) return;
    const next = Math.min(80, Math.max(25, shareFrom.current - (px / all) * 100));
    if (!live) return setPanelShare(next);
    shareDrag.current = next;
    box.style.height = next + '%';
  };
  const endPanelDrag = () => {
    const next = shareDrag.current;
    if (next === null) return;
    shareDrag.current = null;
    setPanelShare(next);
    if (panelRef.current) setPanel({ w: panelRef.current.clientWidth, h: panelRef.current.clientHeight });
  };
  /** The split's limits, in %, for a playground this wide (or tall): each pane keeps a usable size. */
  const splitRange = (size: number): [number, number] => {
    if (!horizontal) return [25, 75];
    const lo = (340 / size) * 100;
    const hi = 100 - (400 / size) * 100;
    return lo <= hi ? [Math.max(20, lo), Math.min(80, hi)] : [50, 50];
  };

  // Back: to the page the reader came from on this site, else the docs' home. It's the entry
  // before this one: the playground adds none of its own (a re-run is a new iframe, Share and a
  // loaded example replace the address), so a real step back, and the browser's Back button
  // doesn't then return here.
  const goBack = () => (previousSitePage() ? router.back() : router.push('/'));

  /**
   * Share: copy the link to this code and go to it (the user asked for that), so the page opens as anyone with the link sees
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
      setNotice({ text: 'Link copied', kind: 'ok' });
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
                setClosedTabs(startClosed(before.mode));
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
    setClosedTabs(startClosed(files.mode));
    setOpened([]);
    setLoadedKey(theirs ? null : filesKey({ ...files, html: ensureDocument(files.html) }));
    // another kind of page opens on its main file: index.html, or App.jsx
    if (files.mode !== mode || file.startsWith('file:') || file === 'none') setFile(mainFile(files.mode));
    setMode(files.mode);
    setExampleId(id);
    setLoads((n) => n + 1);
    setPicked(null);
    setEdits([]);
    // the address no longer holds this code: a reload starts from the first example
    if (window.location.hash) history.replaceState(null, '', window.location.pathname + window.location.search);
  };
  /** The gallery, once the examples it shows have loaded. */
  const openGallery = () =>
    void loadExamples().then(
      () => setGallery(true),
      () => setNotice({ text: 'The designs didn’t load. Check your connection and try again', kind: 'error' }),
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
    if (lastCode && !window.location.hash.includes('code=')) setNotice({ text: 'This is a fresh start', kind: 'ok', action: { label: 'Bring back my last code', run: () => restoreRef.current() } });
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
        setMenu('all');
      } else if (mod && !e.shiftKey && !e.altKey && p) {
        // (the browser's Print, as VS Code takes it too)
        e.preventDefault();
        setMenu('files');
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
      css: canvasSheet(canvasCss(html, script + userText(extra), canvas.current.added, mode, extra), mode, extra),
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
      html: withBeta(withFullUrls(html)),
      script: withFullUrls(script),
      lang,
      config,
      compiled: compiled === null ? null : withFullUrls(compiled),
      // kbach.css as its tab has it, the classes a script added included
      kbachCss: css?.file ?? '',
      style: styleText,
      kbachVersion: KBACH_VERSION,
      // the reader's own files, at their paths
      extra: Object.fromEntries(Object.entries(extra).map(([p, t]) => [p, p.endsWith('.html') ? withBeta(withFullUrls(t)) : withFullUrls(t)])),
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
    setNotice({ text: on ? 'The result follows as you type' : 'The result waits for Run' + runKeys, kind: 'ok' });
  };
  /**
   * Reload, as a browser does: the page as it last ran, fresh (its script from the top), on a
   * new iframe with the same document. Unlike Run it doesn't take in code Auto-run is holding.
   */
  const reloadPreview = () => {
    canvas.current = { ...canvas.current, ready: false, added: new Set() };
    setLogs([]);
    // (code that doesn't compile still doesn't)
    setFailures((f) => ({ ...f, old: f.list.some((e) => e.stage === 'run') }));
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

  /** To a line of a file, by its path in the project: from an error, or the console. */
  const openLine = (path: string | null, line: number | null) => {
    const own = path !== null && path in extra ? path : null;
    if (!threePanes) stopInspecting();
    setFile(own === null ? 'script' : `file:${own}`);
    setPhoneView('code');
    if (line) withEditor(() => (own === null ? scriptEditor.current : (userEditors.current.get(own) ?? null)), (e) => e.goToLine(line));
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
      // (its style.css, once the reader wrote in it: a file App imports, as a Vite project has it)
      const ownCss = extra[STYLE_FILE];
      const styled = ownCss === undefined ? { script: app, extra } : { script: "import './" + STYLE_FILE + "';\n" + app, extra: { ['src/' + STYLE_FILE]: ownCss, ...removed(extra, STYLE_FILE) } };
      replaceCode({ html: reactIndexFor(plain), ...styled, lang, config: scriptAsConfig(config), mode: 'react' }, null, 'Made into React: the same classes, as className');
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
  // since it was loaded. Undo in the message is a second way back.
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
      { title: 'Leave the playground?', text: 'Your code stays in this browser. Next time, “Bring back my last code” opens it again.', ok: 'Leave', noUndo: true },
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

  // A phone or a tablet: the code and the preview each get the whole screen, switched from a bar at the bottom
  const phone = onPhone;
  // the code, the result and the Inspect panel side by side; with less room the panel has the code's place
  const threePanes = !phone && rootWidth >= THREE_PANES_MIN;
  /** the Inspect panel is under the result, not beside it */
  const panelUnder = phone && rootWidth < INSPECT_BESIDE_MIN;
  const codeAway = phone ? phoneView !== 'code' : inspecting && !threePanes;
  /** the editor and the preview sit next to each other (not one above the other) */
  const horizontal = layout === 'left' || layout === 'right';
  /** the preview comes first, the code after it */
  const codeLast = layout === 'right' || layout === 'bottom';
  // a split saved on a wider screen still leaves both panes usable here
  const clampedSplit = horizontal && rootWidth > 0 ? Math.min(splitRange(rootWidth)[1], Math.max(splitRange(rootWidth)[0], split)) : split;
  // the Explorer sits beside the code when that leaves the editor room; in a narrower code pane
  // (a phone, a small split) it opens over the code until a file is picked
  const codeWidth = !phone && horizontal ? (rootWidth * clampedSplit) / 100 : rootWidth;
  const explorerOver = codeWidth < EXPLORER_BESIDE_MIN;

  // --- the reader's own files: the Explorer makes them, each has a tab once opened ---
  // (an HTML page's style.css is the kind's own file, there from the start: it's in `extra` once changed)
  const userPaths = Object.keys(extra).filter((p) => !isFolder(p) && !(mode === 'html' && p === STYLE_FILE));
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
  const allPaths = [...new Set([...projectFiles.map((f) => f.name), ...Object.keys(extra)])];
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
  /** The open file can be typed in, so formatted too. */
  const formats = !(file === 'css' || file === 'native' || file === 'none' || setupShown);
  /** Something in the editor: on a phone, the code comes up for it first. */
  const withCode = (act: (e: EditorHandle) => void) => {
    setPhoneView('code');
    withEditor(activeEditor, act, () => true);
  };
  /** The open file, when it's one of the reader's: its path. */
  const userShown = file.startsWith('file:') && file.slice(5) in extra ? file.slice(5) : null;

  const editors: Record<string, { current: EditorHandle | null }> = { html: htmlEditor, script: scriptEditor, config: configEditor, style: styleEditor, css: cssEditor, native: nativeEditor };
  const editorFor = (id: FileId) => (id.startsWith('file:') ? { current: userEditors.current.get(id.slice(5)) ?? null } : (editors[id] ?? setupEditor));
  /** The menu: everything the playground can do, by name (PlaygroundMenu.tsx). */
  const menuItems = (): MenuItem[] => [
    { id: 'gallery', group: 'Page', label: 'Open another design', also: 'examples gallery template', run: openGallery },
    { id: 'blank', group: 'Page', label: 'Start with a blank page', hint: KIND_NAMES[mode], also: 'new empty', run: () => askBlank(mode, () => setPhoneView('code')) },
    ...(['html', 'react', 'native'] as const)
      .filter((m) => m !== mode)
      .map((m) => ({
        id: 'mode-' + m,
        group: 'Page',
        label: 'Switch to ' + KIND_NAMES[m],
        hint: switchesExample ? 'the same design' : m === 'native' || isNative ? 'a new page' : 'converts this page',
        run: () => askSwitchMode(m),
      })),
    ...(example && edited ? [{ id: 'reset', group: 'Page', label: 'Start ' + example.name + ' again', hint: 'without your changes', also: 'reset', run: () => pickExample(example.id, mode) }] : []),
    ...(lastCode ? [{ id: 'restore', group: 'Page', label: 'Bring back my last code', also: 'restore history', run: restoreLastCode }] : []),
    { id: 'share', group: 'Page', label: 'Copy a link to share', also: 'share url', run: share },
    { id: 'download', group: 'Page', label: 'Download the project', hint: '.zip', also: 'export save', run: () => void download() },

    { id: 'edit', group: 'Result', label: inspecting ? 'Stop inspecting' : 'Inspect by clicking', also: 'edit design colors classes', run: inspecting ? stopInspecting : startInspecting },
    { id: 'dark', group: 'Result', label: dark ? 'Show it in light mode' : 'Show it in dark mode', also: 'theme', run: () => setDark((d) => !d) },
    ...(model?.open ? [{ id: 'fold', group: 'Result', label: unfolded ? 'Fold the phone' : 'Unfold the phone', hint: model.name, also: 'foldable open close device', run: () => setUnfolded(!unfolded) }] : []),
    { id: 'reload', group: 'Result', label: 'Play it from the start', also: 'reload refresh animation', run: reloadPreview },
    { id: 'tab', group: 'Result', label: 'Open it in a new tab', also: 'full screen window', run: () => void openInTab() },
    { id: 'console', group: 'Result', label: consoleOpen ? 'Hide the console' : 'Show the console', also: 'messages errors log', run: () => (setConsoleOpen(!consoleOpen), setPhoneView('result')) },
    { id: 'autorun', group: 'Result', label: autoRun ? 'Wait for Run before updating' : 'Update as I type', also: 'auto-run autorun', run: () => switchAutoRun(!autoRun) },
    { id: 'run', group: 'Result', label: 'Run the code again', keys: 'Ctrl+Enter', run: runAgain },
    ...(phone
      ? []
      : (['left', 'right', 'top', 'bottom'] as const)
          .filter((l) => l !== layout)
          .map((l) => ({
            id: 'layout-' + l,
            group: 'Result',
            label: l === 'left' ? 'Put the code on the left' : l === 'right' ? 'Put the code on the right' : l === 'top' ? 'Put the code on top' : 'Put the code below',
            also: 'layout panes move',
            run: () => switchLayout(l),
          }))),

    ...(formats ? [{ id: 'format', group: 'Code', label: 'Format this file', hint: 'sorts the classes too', also: 'prettier tidy', run: () => void activeEditor()?.format() }] : []),
    { id: 'files', group: 'Code', label: explorerShown ? 'Hide all files' : 'Show all files', keys: 'Ctrl+Shift+E', also: 'explorer folder tree', run: () => (setPhoneView('code'), showExplorer(!explorerShown)) },
    { id: 'go-file', group: 'Code', label: 'Go to a file', keys: 'Ctrl+P', run: () => setMenu('files') },
    { id: 'line', group: 'Code', label: 'Go to a line', keys: 'Ctrl+G', run: () => withCode((e) => e.goToLineBox()) },
    { id: 'new-file', group: 'Code', label: 'New file', run: () => (setPhoneView('code'), showExplorer(true), setExplorerAsk((a) => ({ kind: 'file', n: (a?.n ?? 0) + 1 }))) },
    { id: 'new-folder', group: 'Code', label: 'New folder', run: () => (setPhoneView('code'), showExplorer(true), setExplorerAsk((a) => ({ kind: 'folder', n: (a?.n ?? 0) + 1 }))) },
    ...(mode === 'html' ? [{ id: 'style', group: 'Code', label: 'Write your own CSS', hint: 'style.css', also: 'styles stylesheet custom', run: () => (setPhoneView('code'), setFile('style')) }] : []),
    { id: 'config', group: 'Code', label: 'Change the colors and fonts', hint: 'kbach.config.js', also: 'theme config', run: () => (setPhoneView('code'), setFile('config')) },
    ...(isNative ? [] : [{ id: 'css', group: 'Code', label: 'See the CSS Kbach makes', hint: 'kbach.css', run: () => (setPhoneView('code'), setFile('css')) }]),
    { id: 'native', group: 'Code', label: 'See the React Native styles', hint: 'native-styles.js', run: () => (setPhoneView('code'), setFile('native')) },
    { id: 'wrap', group: 'Code', label: wrap ? 'Keep long lines on one line' : 'Wrap long lines', keys: 'Alt+Z', also: 'word wrap', run: toggleWrap },
    ...(file !== 'none' ? [{ id: 'close', group: 'Code', label: 'Close this file', run: () => closeTab(file) }] : []),
    ...(nothingToClear ? [] : [{ id: 'clear', group: 'Code', label: 'Clear all the code', hint: edited ? 'can be undone' : undefined, also: 'delete empty', run: () => void blankPage() }]),

    { id: 'guide', group: 'Help', label: 'How to use the playground', also: 'beginner guide help learn start tutorial', run: () => openGuide('use') },
    { id: 'style-guide', group: 'Help', label: 'How to write your own styles', also: 'beginner guide help css stylesheet import', run: () => openGuide('styles') },
    ...(touch ? [] : [{ id: 'keys', group: 'Help', label: 'Keyboard shortcuts', run: () => setShortcuts(true) }]),
    ...(['light', 'system', 'dark'] as const)
      .filter((m) => m !== site.mode)
      .map((m) => ({ id: 'site-' + m, group: 'Help', label: m === 'system' ? 'Follow my system’s theme' : 'Use the ' + m + ' theme', run: () => site.setMode(m) })),
    { id: 'back', group: 'Help', label: 'Leave the playground', also: 'docs back exit', run: () => askLeave(goBack) },
  ];
  /** Beside the result where there's room for three panes; or else under the code. */
  const appFile = mode === 'html' ? 'index.html' : scriptName.slice(scriptName.lastIndexOf('/') + 1);
  const guidePane = guide && (
    <Suspense>
      <Guide
        part={guide}
        onPart={setGuide}
        onClose={() => setGuide(null)}
        use={{
          mode,
          phone,
          app: appFile,
          onDesigns: openGallery,
          onBlank: () => askBlank(mode),
          onCode: () => {
            const main = mode === 'html' ? 'html' : 'script';
            setFile(main);
            setPhoneView('code');
            withEditor(() => editorFor(main).current, (e) => e.focus());
          },
          onInspect: startInspecting,
          onFiles: () => showExplorer(true),
          onMenu: () => setMenu('all'),
          onStyles: () => setGuide('styles'),
        }}
        styles={{
          mode,
          lang,
          app: appFile,
          made: (path) => path in extra,
          onMake: (path) => {
            if (path === STYLE_FILE && mode === 'html') setFile('style');
            else if (path in extra) setFile(`file:${path}`);
            else createFile(path);
          },
          onApp: () => setFile(mode === 'html' ? 'html' : 'script'),
        }}
      />
    </Suspense>
  );
  const menuFiles = (): MenuItem[] =>
    [...projectFiles, ...userPaths.map((p) => userFile(p, problemsIn(p).length > 0))].map((f) => ({
      id: 'file-' + f.id,
      group: 'Files',
      label: f.name,
      hint: f.id === 'css' || f.id === 'native' ? 'made by Kbach' : f.id.startsWith('setup-') ? 'setup' : undefined,
      icon: f.icon,
      run: () => {
        setPhoneView('code');
        setFile(f.id);
        requestAnimationFrame(() => editorFor(f.id).current?.focus());
      },
    }));

  // A device is drawn at its real size, its frame around it (DeviceFrame.tsx), and scaled to fit
  // the panel: the canvas still lays out at e.g. 1280px, so the responsive variants see that
  // width; only the drawing is smaller.
  const insets = bare ? { t: 0, r: 0, b: 0, l: 0 } : deviceInsets(device, deviceScreen, turned, underBars, system, nav);
  // (Inspect on a small screen: the device's width, and the height there is)
  const bareScale = (w: number) => (w > 0 ? Math.min(1, w / deviceDims.w) : 1);
  const dims = bare && panel.h > 0 ? { w: deviceDims.w, h: Math.round(panel.h / bareScale(panel.w)) } : deviceDims;
  const framed = { w: dims.w + insets.l + insets.r, h: dims.h + insets.t + insets.b };
  const scaleFor = (frame: { w: number; h: number }, w: number, h: number) => (w > 0 ? Math.min(1, (w - DEVICE_MARGIN) / frame.w, (h - DEVICE_MARGIN - (model && w < CONTROLS_WIDE ? 2 : 1) * CONTROLS_ROOM) / frame.h) : 1);
  const scaleIn = (w: number, h: number) => (bare ? bareScale(w) : scaleFor(framed, w, h));
  const scale = scaleIn(panel.w, panel.h);
  /** Gives the page and its device a size by their styles alone, without drawing the playground again. */
  const drawDevice = (page: { w: number; h: number }, s: number) => {
    const [box, scaler, canvasFrame] = [deviceBox.current, deviceScaler.current, frame.current];
    if (!box || !scaler || !canvasFrame) return;
    const [w, h] = [page.w + insets.l + insets.r, page.h + insets.t + insets.b];
    box.style.width = w * s + 'px';
    box.style.height = h * s + 'px';
    scaler.style.width = w + 'px';
    scaler.style.height = h + 'px';
    scaler.style.transform = 'scale(' + s + ')';
    canvasFrame.style.width = page.w + 'px';
    canvasFrame.style.height = page.h + 'px';
  };
  useLayoutEffect(() => {
    fitDevice.current = (w, h) => {
      const box = deviceBox.current;
      const scaler = deviceScaler.current;
      if (!box || !scaler) return;
      const s = scaleIn(w, h);
      box.style.transition = scaler.style.transition = 'none';
      if (bare) drawDevice({ w: deviceDims.w, h: Math.round(h / s) }, s);
      else drawDevice(dims, s);
    };
  });
  // Desktop's window, resized by its edges. It keeps its scale meanwhile, so the edge stays under the
  // pointer, and only gets smaller where it would leave the panel; let go, it fits the panel again.
  const sizeFields = useRef<(HTMLInputElement | null)[]>([]);
  const resizing = useRef<{ from: { w: number; h: number }; scale: number; now: { w: number; h: number } } | null>(null);
  const windowScale = (size: { w: number; h: number }) => scaleFor({ w: size.w + insets.l + insets.r, h: size.h + insets.t + insets.b }, panel.w, panel.h);
  const startResize = () => {
    resizing.current = { from: windowDims, scale, now: windowDims };
    [deviceBox.current, deviceScaler.current].forEach((el) => el && (el.style.transition = 'none'));
  };
  const moveResize = (pull: Pull, dx: number, dy: number) => {
    const r = resizing.current;
    if (!r) return;
    // (twice the way: the window is in the middle, so both its sides move)
    r.now = windowSize(r.from.w + (2 * dx * pull.x) / r.scale, r.from.h + (2 * dy * pull.y) / r.scale);
    drawDevice(r.now, Math.min(r.scale, windowScale(r.now)));
    sizeFields.current.forEach((f, i) => f && (f.value = String(i ? r.now.h : r.now.w)));
  };
  const resizeWindow = (w: number, h: number) => {
    const size = windowSize(w, h);
    animateDevice();
    // (by hand too: React leaves a style alone that is, to it, what it was)
    drawDevice(size, windowScale(size));
    sizeFields.current.forEach((f, i) => f && (f.value = String(i ? size.h : size.w)));
    setWindowDims(size);
    write(WINDOW_KEY, size.w + 'x' + size.h);
  };
  const endResize = () => {
    const r = resizing.current;
    resizing.current = null;
    if (r) resizeWindow(r.now.w, r.now.h);
  };
  // Rotate: the new shape takes effect at once, drawn turned back a quarter at the old size, then
  // it turns upright. So the page inside is never cut off on the way.
  const lastTurn = useRef({ turned, scale });
  useLayoutEffect(() => {
    const was = lastTurn.current;
    lastTurn.current = { turned, scale };
    const box = deviceBox.current;
    const iframe = deviceScaler.current;
    if (!box || was.turned === turned || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // no stretching: the size and the drawing's scale change at once, under the turn
    box.style.transition = 'none';
    if (iframe) iframe.style.transition = 'none';
    box.style.transform = 'rotate(' + (turned ? 90 : -90) + 'deg) scale(' + was.scale / scale + ')';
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
  }, [turned, scale]);
  const sizeLabel = dims.w + '×' + dims.h;
  // the file a project gets from the build plugin (read-only: it changes as you edit)
  const cssText = css?.file ?? '';
  // the same classes on React Native: made only while its tab is open, at the
  // picked device's width (a phone's, 390, on Desktop)
  const nativeWidth = model ? dims.w : 390;
  const native = useMemo(
    // (React: the class lists written in App.jsx, one style object per distinct list)
    () => (file === 'native' && engineReady ? nativeStylesFile(app ? jsxClassMarkup(script) : html, theme, { dark, width: nativeWidth }) : null),
    [file, engineReady, html, script, app, theme, dark, nativeWidth],
  );
  const nativeText = native?.file ?? '';
  const problems = logs.filter((l) => l.level === 'error').length;
  // errors with a line in the script, for the editor to show on those lines
  const runErrors: RunError[] = [...importErrors, ...logs.filter((l) => l.level === 'error' && l.line && !l.file).map((l) => ({ line: l.line!, message: l.text.replace(/^Uncaught /, '') }))];
  const fixes = (css?.unknown ?? []).map((cls) => [cls, suggestFor(cls)] as const).filter((f): f is readonly [string, string] => !!f[1]);
  const fixAll = () => {
    // a class written whole, and one inside a variant group (hover:(bg-blue-500 …): the flat class
    // is hover:bg-blue-500, and the fix goes where bg-blue-500 is written)
    const fixMap = new Map(fixes);
    setHtml((c) => fixInGroups(fixes.reduce((code, [from, to]) => replaceClass(code, from, to), c), fixMap));
    setScript((c) => fixInGroups(fixes.reduce((code, [from, to]) => replaceClass(code, from, to), c), fixMap));
    setNotice({ text: 'Replaced ' + (fixes.length === 1 ? '1 Tailwind CSS class' : fixes.length + ' Tailwind CSS classes') + ' with Kbach ones', kind: 'ok' });
  };

  const segment = (on: boolean) => clsx('min-h-8 rounded-md px-2.5 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-gold pointer-coarse:min-h-10', on ? 'bg-card font-medium text-ink shadow-xs' : 'text-muted hover:text-ink active:text-ink');
  // HTML, React or React Native (a design switches to its own version): in the header; on a phone or
  // a tablet beside the sizes, where a narrow row says Native
  const kinds = (
    <div role="group" aria-label="Kind of page" className="flex shrink-0 rounded-lg bg-raised p-0.5 text-[13px]">
      {(['html', 'react', 'native'] as const).map((m) => (
        <button key={m} type="button" aria-pressed={mode === m} onClick={() => askSwitchMode(m)} className={clsx(segment(mode === m), phone && '@max-[36rem]:px-2 @max-[21rem]:px-1.5')}>
          {phone && m === 'native' ? <><span className="@max-[36rem]:sr-only">React </span>Native</> : KIND_NAMES[m]}
        </button>
      ))}
    </div>
  );
  const word = clsx('flex min-h-9 shrink-0 items-center gap-2 rounded-lg px-2.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-gold pointer-coarse:min-h-11');
  const quiet = clsx('text-muted hover:bg-raised hover:text-ink active:bg-raised active:text-ink');
  const fileText = file === 'html' ? html : file === 'script' ? script : file === 'config' ? config : file === 'style' ? styleText : file === 'css' ? cssText : file === 'native' ? nativeText : userShown !== null ? extra[userShown] : (setupShown?.text ?? '');
  const copyFile = () =>
    void navigator.clipboard?.writeText(fileText).then(
      () => showNotice('Copied', 'ok'),
      () => showNotice('This browser didn’t allow copying. Select the code and copy it yourself', 'error'),
    );

  return (
    <div ref={rootRef} className="fixed inset-0 z-50 flex flex-col bg-page">
      {/* the site's bar (Header.tsx: the brand, the parts of the site, the theme, GitHub) with the
          page's own things in it: the design and its kind after the brand; Menu and Share at the end.
          Under lg the parts of the site are in the site's phone menu. It fits a 320px phone: the
          design's name truncates. */}
      <header className="relative z-30 shrink-0 border-b border-line">
        <div className="@container flex h-14 items-center gap-1 px-3 sm:gap-2 sm:px-4">
          <div className="flex min-w-0 flex-1 items-center gap-1 sm:gap-2">
            <button type="button" onClick={() => setSiteMenu(true)} aria-label="Open navigation" className={clsx(iconButton, '-ml-1 lg:hidden')}>
              <MenuIcon />
            </button>
            <span className="hidden @min-[26rem]:block">
              <Brand short />
            </span>
            {/* the design the code came from: opens them all */}
            <button
              type="button"
              onClick={openGallery}
              // (they're a file of their own: on the way before the click)
              onPointerEnter={preloadExamples}
              onFocus={preloadExamples}
              aria-haspopup="dialog"
              title="Open another design"
              className={clsx(word, 'min-w-0 shrink text-ink hover:bg-raised active:bg-raised')}
            >
              <span className="min-w-0 truncate font-semibold">{example ? example.name : 'Your page'}</span>
              {edited && (
                <span className="hidden shrink-0 text-[13px] text-faint @min-[36rem]:inline" aria-label="(edited)">
                  edited
                </span>
              )}
              <ChevronDownIcon className="shrink-0 text-[12px] text-faint" />
            </button>
            {!phone && kinds}
          </div>
          <SiteNav at="playground" className="hidden shrink-0 lg:flex" />
          <div className="flex shrink-0 items-center justify-end xl:flex-1">
            <div className="hidden @min-[20rem]:block">
              <ThemeToggle />
            </div>
            <div className="hidden @min-[36rem]:block">
              <GitHubLink />
            </div>
            {/* (elsewhere it's in Menu) */}
            <button type="button" onClick={() => (guide ? setGuide(null) : openGuide('use'))} aria-pressed={!!guide} title="How to use the playground" className={clsx(word, guide ? 'bg-raised text-ink' : quiet, 'hidden @min-[78rem]:flex')}>
              Guide
            </button>
            <button type="button" onClick={() => setMenu('all')} aria-haspopup="dialog" aria-expanded={menu !== null} className={clsx(word, quiet)}>
              <MenuIcon className="hidden text-base lg:block" /> Menu
            </button>
            <button type="button" onClick={share} title="Copy a link with your code in it" className={clsx(word, 'ml-1 bg-accent px-3.5 font-medium text-accent-ink hover:opacity-90 active:opacity-90')}>
              Share
            </button>
          </div>
        </div>
        {/* the site's thin gold line */}
        <div className="absolute inset-x-0 -bottom-px h-px bg-linear-to-r from-transparent via-gold/50 to-transparent" />
      </header>
      <MobileNav open={siteMenu} current="" at="playground" onClose={closeSiteMenu} />

      <div ref={bodyRef} className={clsx('relative flex min-h-0 min-w-0 flex-1', horizontal ? (codeLast ? 'flex-row-reverse' : 'flex-row') : codeLast ? 'flex-col-reverse' : 'flex-col')}>
        {/* the code. min-w-0: as a flex item it would otherwise grow to the longest line */}
        <section
          ref={codePane}
          aria-label="Code"
          style={phone ? undefined : horizontal ? { width: clampedSplit + '%' } : { height: split + '%' }}
          className={clsx('@container relative min-h-0 min-w-0 flex-col bg-(--ed-bg)', codeAway ? 'hidden' : 'flex', phone ? 'flex-1' : 'shrink-0')}
        >
          {/* the open files, and the way to the rest */}
          <div className="flex h-12 min-w-0 shrink-0 items-stretch gap-1 border-b border-line bg-page pr-2 pl-1.5">
            <div ref={tabStrip} role="tablist" aria-label="Files" className="flex min-w-0 shrink items-stretch overflow-x-auto [scrollbar-width:none]">
              {tabs.map((f) => (
                <FileTab key={f.id} active={file === f.id} onClick={() => setFile(f.id)} onClose={tabs.length > 1 ? () => closeTab(f.id) : undefined} name={f.name} title={f.title} error={f.error} />
              ))}
            </div>
            {/* (these keep their size: the tabs scroll instead) */}
            <div className="ml-auto flex shrink-0 items-center gap-1">
              {file === 'script' && (
                <div role="group" aria-label="Script language" className="flex rounded-lg bg-raised p-0.5 text-[12px]">
                  {(['js', 'ts'] as const).map((l) => (
                    <button key={l} type="button" aria-pressed={lang === l} onClick={() => void switchLang(l)} title={l === 'ts' ? 'TypeScript: the types come out before it runs' : 'JavaScript'} className={clsx(segment(lang === l), 'min-h-7 px-2')}>
                      {(l + (mode === 'html' ? '' : 'x')).toUpperCase()}
                    </button>
                  ))}
                </div>
              )}
              <button type="button" onClick={() => showExplorer(!explorerShown)} aria-pressed={explorerShown} aria-label="All files" title={'Every file of the project, and new ones' + (touch ? '' : ' (Ctrl+Shift+E)')} className={clsx(word, explorerShown ? 'bg-raised text-ink' : quiet)}>
                <FolderIcon className="text-base" />
                <span className="hidden @min-[24rem]:inline">All files</span>
              </button>
            </div>
          </div>
          <div className="relative flex min-h-0 flex-1">
            {/* the project's files as a tree (Explorer.tsx); over the code where there's no room beside it */}
            {explorerShown && (
              <div ref={explorerOver ? leave : undefined} data-leave="left" className={clsx('min-h-0 shrink-0 overflow-hidden border-r border-line', explorerOver ? 'absolute inset-y-0 left-0 z-30 w-[min(18rem,85%)] shadow-2xl' : 'w-48 @min-[56rem]:w-60')}>
                <Explorer
                  project={projectName}
                  files={explorerFiles}
                  emptyFolders={Object.keys(extra).filter(isFolder)}
                  active={file}
                  onOpen={(id) => {
                    setFile(id as FileId);
                    // (the focus stays in the tree, for F2 and Delete; an Explorer over the code closes on the file)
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
            {/* isolate: CodeMirror's gutter is z-index 200; this keeps it (and the other editor
                layers) under the menus */}
            <div className="relative isolate flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
              {/* (the guide says the same, and more) */}
              {editorsOn && !guide && <OwnStylesNote mode={mode} onStyle={() => setFile('style')} onGuide={() => openGuide('use')} />}
              {editorsOn && (
                <>
                  <CodeEditor
                    ref={htmlEditor}
                    label="HTML with Kbach classes"
                    value={html}
                    onChange={setHtml}
                    lockSkeleton
                    foldHead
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
                  {/* an HTML page's own CSS: in `extra` once it isn't what it started as, so a page as it is stays an example */}
                  {mode === 'html' && (
                    <CodeEditor
                      ref={styleEditor}
                      label="style.css, your own CSS"
                      mode="style"
                      value={styleText}
                      onChange={(text) =>
                        setExtra((e) => {
                          if ((e[STYLE_FILE] ?? STYLE_START) === text) return e;
                          return text === STYLE_START ? removed(e, STYLE_FILE) : { ...e, [STYLE_FILE]: text };
                        })
                      }
                      wrap={wrap}
                      docKey={loads}
                      hidden={file !== 'style'}
                      onStatus={file === 'style' ? setStatus : undefined}
                      onRun={runAgain}
                      onNotice={showNotice}
                    />
                  )}
                  {seen.has('css') && <CodeEditor ref={cssEditor} label="kbach.css, generated by Kbach (read-only)" mode="css" value={cssText} onChange={() => {}} wrap={wrap} hidden={file !== 'css'} onStatus={file === 'css' ? setStatus : undefined} onRun={runAgain} />}
                  {seen.has('native') && <CodeEditor
                    ref={nativeEditor}
                    label="native-styles.js, the React Native styles Kbach makes (read-only)"
                    mode="native"
                    value={nativeText}
                    onChange={() => {}}
                    wrap={wrap}
                    hidden={file !== 'native'}
                    onStatus={file === 'native' ? setStatus : undefined}
                    onRun={runAgain}
                  />}
                  {/* the project's setup files, one at a time (setupFiles.ts) */}
                  {seen.has('setup') && <CodeEditor
                    ref={setupEditor}
                    label={(setupShown?.name ?? 'Setup') + ', the project’s setup (read-only)'}
                    mode={setupMode}
                    value={setupShown?.text ?? ''}
                    onChange={() => {}}
                    wrap={wrap}
                    hidden={!setupShown}
                    onStatus={setupShown ? setStatus : undefined}
                    onRun={runAgain}
                  />}
                  {/* the reader's own files, each in its editor (a renamed file gets a new one) */}
                  {userPaths.filter((path) => seen.has(`file:${path}`)).map((path) => (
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
                      onChange={(text: string) => setExtra((e) => (path in e && e[path] !== text ? { ...e, [path]: text } : e))}
                      wrap={wrap}
                      docKey={loads}
                      hidden={file !== `file:${path}`}
                      errors={[...problemsIn(path).map((p) => ({ line: p.line, message: p.message })), ...logs.filter((l) => l.level === 'error' && l.file === path).map((l) => ({ line: l.line ?? null, message: l.text.replace(/^Uncaught /, '') }))].flatMap((p) => (p.line ? [{ line: p.line, message: p.message }] : []))}
                      onStatus={file === `file:${path}` ? setStatus : undefined}
                      onRun={runAgain}
                      onNotice={showNotice}
                      recheck={recheckKey}
                    />
                  ))}
                </>
              )}
              {file === 'none' && (
                <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center text-sm text-muted">
                  <p>No file is open.</p>
                  <button type="button" onClick={() => showExplorer(true)} className="min-h-9 rounded-lg border border-line px-3 text-ink hover:bg-raised active:bg-raised pointer-coarse:min-h-11">
                    Show all files
                  </button>
                </div>
              )}
            </div>
          </div>
          {guide && !threePanes && <div className={clsx('h-[55%] shrink-0 border-t border-line', typing ? 'hidden' : 'flex')}>{guidePane}</div>}
          <StatusBar
            status={status}
            note={
              file === 'css'
                ? 'The CSS Kbach makes from your classes'
                : file === 'native'
                  ? 'What a phone ' + nativeWidth + ' wide gets, in ' + (dark ? 'dark' : 'light') + ' mode'
                  : setupShown
                    ? 'Setup, done for you'
                    : file === 'none'
                      ? 'Pick a file from All files'
                      : ''
            }
            fixes={file === 'html' || file === 'script' ? fixes.length : 0}
            onFixAll={fixAll}
            onProblems={() => activeEditor()?.openProblems()}
            onStopped={failures.list.length ? () => (setFailuresShut(false), setPhoneView('result')) : undefined}
            onFormat={formats ? () => void activeEditor()?.format() : undefined}
            onCopy={file === 'none' ? undefined : copyFile}
          />
        </section>

        {!phone && !codeAway && (
          <Splitter
            vertical={horizontal}
            label="Resize the code and the result"
            value={split}
            onStart={() => (dragFrom.current = split)}
            onMove={(delta) => splitPane(delta, true)}
            onEnd={endDrag}
            onStep={(dir) => {
              dragFrom.current = split;
              splitPane(dir * ((horizontal ? bodyRef.current!.clientWidth : bodyRef.current!.clientHeight) * 0.02));
            }}
          />
        )}

        {/* the result. @container: its bar lays out by its own width */}
        <section
          aria-label="Result"
          // (hidden, not removed: the page keeps running while a phone shows the code)
          className={clsx('@container min-h-0 min-w-0 flex-1 flex-col overflow-hidden', phone && phoneView === 'code' ? 'hidden' : 'flex')}
        >
          <div className={clsx('flex min-h-0 flex-1', panelUnder ? 'flex-col' : 'flex-row')}>
            <div className="@container flex min-h-0 min-w-0 flex-1 flex-col">
              {/* its size, in words; Console and Inspect at the end. On a phone or a tablet the kind of page
                  comes first, and Inspect is in the bar below; where it's narrow the sizes are icons */}
              {!(phone && inspecting) && (
                <div className="flex h-12 shrink-0 items-center gap-1 border-b border-line bg-page px-2">
                  {phone && kinds}
                  <div role="group" aria-label="Size" className="flex shrink-0 rounded-lg bg-raised p-0.5 text-[13px]">
                    {DEVICES.filter((d) => !(isNative && d.id === 'desktop')).map((d) => (
                      <button key={d.id} type="button" aria-pressed={device === d.id} title={d.about} onClick={() => setDevice(d.id)} className={clsx(segment(device === d.id), phone && '@max-[36rem]:px-2.5 @max-[21rem]:px-2')}>
                        {phone ? (
                          <>
                            <d.Icon className="text-base @min-[36rem]:hidden" />
                            <span className="@max-[36rem]:sr-only">{d.label}</span>
                          </>
                        ) : (
                          d.label
                        )}
                      </button>
                    ))}
                  </div>
                  {model && (
                    <button
                      type="button"
                      onClick={() => setRotated((t) => !t)}
                      aria-pressed={turned}
                      aria-label={turned ? 'Turn it upright' : 'Turn it on its side'}
                      title={turned ? 'Turn it upright' : 'Turn it on its side'}
                      className="grid size-9 shrink-0 place-items-center rounded-lg text-base text-muted transition-colors hover:bg-raised hover:text-ink active:bg-raised active:text-ink pointer-coarse:size-11"
                    >
                      <RotateIcon className={clsx('transition-transform duration-300', turned && 'rotate-90')} />
                    </button>
                  )}
                  <span className="flex-1" />
                  {/* (only while the result waits for it) */}
                  {!autoRun && (
                    <button type="button" onClick={runAgain} aria-label={pending ? 'Run (there are changes)' : 'Run'} title={'Run your changes' + runKeys} className={clsx(word, pending ? 'bg-gold/15 font-medium text-accent' : quiet)}>
                      <PlayIcon className="text-[12px]" /> Run
                    </button>
                  )}
                  {/* (a narrow result has room for it only once there's something in it; Menu has it always) */}
                  <button type="button" onClick={() => setConsoleOpen((o) => !o)} aria-pressed={consoleOpen} className={clsx(word, consoleOpen ? 'bg-raised text-ink' : quiet, !consoleOpen && problems === 0 && '@max-[36rem]:hidden')}>
                    Console
                    {logs.length > 0 && <span className={clsx('min-w-5 rounded-full px-1 text-center font-mono text-[11px] leading-5', problems ? 'bg-red-6 text-white' : 'bg-line text-muted')}>{problems || logs.length}</span>}
                  </button>
                  {!phone && (
                    <button type="button" onClick={inspecting ? stopInspecting : startInspecting} aria-pressed={inspecting} title={inspecting ? 'Stop inspecting' + (touch ? '' : ' (Esc)') : 'Click something in the result to see its classes'} className={clsx(word, inspecting ? 'bg-accent font-medium text-accent-ink' : quiet)}>
                      <PointerIcon className="text-base" /> Inspect
                    </button>
                  )}
                </div>
              )}

              <div className="relative flex min-h-0 min-w-0 flex-1">
                <div
                  ref={panelRef}
                  // (pb-7 is CONTROLS_ROOM, pb-14 twice that: the device centers above the switches)
                  className={clsx('relative flex min-w-0 flex-1 items-center justify-center overflow-hidden bg-panel', !bare && (model ? 'pb-14 @min-[40rem]:pb-7' : 'pb-7'))}
                >
                  {/* the device around the canvas (DeviceFrame.tsx): the same elements in every mode, so switching never remounts the iframe */}
                  <DeviceFrame device={device} screen={deviceScreen} system={system} nav={nav} turned={turned} under={underBars} bare={bare} dims={dims} scale={scale} fitted={panel.w > 0} look={pageLook} url={mode === 'native' ? '' : DEV_URLS[mode]} dark={dark} boxRef={deviceBox} scalerRef={deviceScaler} handles={device === 'desktop' && !bare && <WindowEdges size={windowDims} onStart={startResize} onMove={moveResize} onEnd={endResize} onSize={resizeWindow} />}>
                    <iframe
                      ref={frame}
                      title="Playground canvas"
                      sandbox={CANVAS_SANDBOX}
                      allow="clipboard-write *"
                      key={canvasKey}
                      srcDoc={srcDoc}
                      // (the page's own color behind it, not white: a scaled frame can show a seam of it at an edge)
                      style={{ width: dims.w + 'px', height: dims.h + 'px', background: pageLook?.top || (dark ? '#12181b' : '#ffffff') }}
                      className="absolute top-0 left-0 border-0"
                    />
                  </DeviceFrame>
                </div>
                {gone && (
                  <p role="status" className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 rounded-full bg-scrim/85 px-3.5 py-1.5 text-[13px] whitespace-nowrap text-white shadow-lg">
                    What you picked left the page
                  </p>
                )}
                {failures.list.length > 0 &&
                  (failuresShut ? (
                    <ErrorPill count={failures.list.length} onOpen={() => setFailuresShut(false)} />
                  ) : (
                    <ErrorScreen
                      errors={failures.list}
                      native={isNative}
                      sourceOf={(path) => (path === mainScriptPath(mode, lang) ? script : (extra[path] ?? null))}
                      onOpen={openLine}
                      onCopied={(ok) => showNotice(ok ? 'Error copied' : 'This browser didn’t allow copying', ok ? 'ok' : 'error')}
                      onClose={() => setFailuresShut(true)}
                    />
                  ))}
                {/* which phone or tablet, and Unfold for a foldable; then the devices' style, the reader's own system's at first (DeviceFrame.tsx), and Android's navigation. In a row; in two on a narrow result, so the size, bottom right, keeps its room */}
                <div className={clsx('absolute bottom-2 left-3 flex-col items-start gap-1 @min-[40rem]:flex-row @min-[40rem]:items-center', bare ? 'hidden' : 'flex')}>
                  {model && (device === 'phone' || device === 'tablet') && (
                    <div className="flex items-center gap-1">
                      <label className="relative flex items-center rounded-md bg-scrim/60 text-[11px] font-medium text-white transition-colors focus-within:ring-2 focus-within:ring-gold hover:bg-scrim/80 active:bg-scrim/80">
                        <select aria-label={device === 'phone' ? 'Which phone' : 'Which tablet'} value={model.id} onChange={(e) => pickModel(e.target.value)} className="h-6 cursor-pointer appearance-none bg-transparent pr-6 pl-2 text-white outline-none">
                          {MODELS[system][device].map((m) => (
                            <option key={m.id} value={m.id} className="bg-white text-black">
                              {m.name + ' · ' + m.closed.w + '×' + m.closed.h + (m.open ? ', opens to ' + m.open.w + '×' + m.open.h : '')}
                            </option>
                          ))}
                        </select>
                        <ChevronDownIcon className="pointer-events-none absolute right-1.5 text-[11px]" />
                      </label>
                      {model.open && (
                        <button type="button" aria-pressed={unfolded} onClick={() => setUnfolded((u) => !u)} title={unfolded ? 'Close it: the outer screen' : 'Open it: the inner screen'} className="h-6 rounded-md bg-gold px-2.5 text-[11px] font-semibold text-black transition-opacity hover:opacity-85 active:opacity-85">
                          {unfolded ? 'Fold' : 'Unfold'}
                        </button>
                      )}
                    </div>
                  )}
                  <div className="flex items-center gap-1">
                  <div role="group" aria-label="Device style" className="flex rounded-md bg-scrim/60 p-0.5 text-[11px] font-medium text-white/80">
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
                    <div role="group" aria-label="Android navigation" className="flex rounded-md bg-scrim/60 p-0.5 text-[11px] font-medium text-white/80">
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
                </div>
                {device === 'desktop' && !bare && <WindowSizeFields size={windowDims} percent={Math.round(scale * 100)} boxes={sizeFields} onSize={resizeWindow} />}
                {device !== 'desktop' && !bare && <span className="pointer-events-none absolute right-3 bottom-2 rounded-md bg-scrim/60 px-2 py-0.5 font-mono text-[11px] text-white/90">
                  {/* (on the narrowest phones the model above says the size, and the switches need the room) */}
                  <span className={clsx(model && scale < 1 && '@max-[22rem]:hidden')}>{sizeLabel + (scale < 1 ? ' · ' : '')}</span>
                  {scale < 1 ? Math.round(scale * 100) + '%' : ''}
                </span>}
              </div>

              {/* the console, under the page */}
              {consoleOpen && !(phone && inspecting) && (
                <section aria-label="Console" className="flex h-[min(18rem,45%)] shrink-0 flex-col border-t border-line bg-code">
                  <div className="flex h-9 shrink-0 items-center justify-between pr-1 pl-4 text-[13px] text-[#cfd6d8] pointer-coarse:h-11">
                    Console
                    <button type="button" onClick={() => setConsoleOpen(false)} aria-label="Close the console" className="grid size-8 place-items-center rounded-md hover:bg-white/10 active:bg-white/10 pointer-coarse:size-11">
                      <CloseIcon />
                    </button>
                  </div>
                  <ConsolePanel
                    logs={logs}
                    file={scriptName}
                    onClear={() => setLogs([])}
                    onEval={evaluate}
                    onJump={(line, path) => openLine(path, line)}
                  />
                </section>
              )}
            </div>
            {guide && threePanes && <div className="flex min-h-0 w-80 shrink-0 border-l xl:w-96 border-line">{guidePane}</div>}
            {inspecting && (
              <>
              {panelUnder && <Splitter apart vertical={false} label="Resize the result and Inspect" value={panelShare} onStart={() => (shareFrom.current = panelShare)} onMove={(px) => movePanel(px, true)} onEnd={endPanelDrag} onStep={(dir) => ((shareFrom.current = panelShare), movePanel(dir * 24))} />}
              <div ref={sharePane} style={panelUnder ? { height: panelShare + '%' } : undefined} className={clsx('@container flex min-h-0 shrink-0 border-line', !panelUnder && 'w-80 border-l')}>
                <EditPanel
                  info={picked}
                  tree={pageTree}
                  tabs={phone}
                  console={<ConsolePanel logs={logs} file={scriptName} onClear={() => setLogs([])} onEval={evaluate} onJump={(line, path) => (stopInspecting(), openLine(path, line))} />}
                  errors={problems}
                  onPickNode={(id) => post({ type: 'inspect-node', id })}
                  onPointNode={(id) => post({ type: 'point-node', id })}
                  inSource={inSource}
                  sourceFile={literal ? (literal.file === 'script' ? scriptName : literal.file.slice(5)) : app ? scriptName : 'index.html'}
                  readOnlyReason={
                    app
                      ? 'Its classes are put together in the code, or written the same in more than one place, so they can’t be changed from here. Change them in the code.'
                      : 'The page’s script made this, so its classes can’t be changed from here. Change them in the script.'
                  }
                  onDone={stopInspecting}
                  onUndo={undoEdit}
                  onSelect={selectTrail}
                  onHover={(trail) => post({ type: 'highlight-trail', trail })}
                  onToggleClass={(cls, on) => post({ type: 'toggle-class', cls, on })}
                  onAddClass={(cls) => editPickedClasses((t) => (t.includes(cls) ? t : [...t, cls]))}
                  onRemoveClass={(cls) => editPickedClasses((t) => t.filter((c) => c !== cls))}
                  onReplaceClass={(from, to) => editPickedClasses((t) => t.map((c) => (c === from ? to : c)))}
                  onGoToCode={goToCode}
                />
              </div>
              </>
            )}
          </div>
        </section>
        {notice && <Toast notice={notice} onClose={() => setNotice(null)} />}
      </div>
      {phone && (
        <PhoneBar
          view={phoneView === 'code' ? 'code' : inspecting ? 'edit' : 'result'}
          onView={(v: PhoneView) => {
            if (v === 'edit') return startInspecting();
            if (inspecting) stopInspecting();
            setPhoneView(v);
          }}
          problems={(css?.unknown.length ?? 0) + configErrors.length + htmlSetupErrors.length + importErrors.length}
          errors={problems}
          editor={phoneView === 'code' && formats ? activeEditor : null}
          typing={typing}
        />
      )}
      {menu && <PlaygroundMenu key={menu} start={menu} commands={menuItems} files={menuFiles} onClose={() => setMenu(null)} />}
      {shortcuts && <ShortcutSheet onClose={() => setShortcuts(false)} />}
      {gallery && (
        <ExamplesGallery
          current={exampleId}
          mode={mode}
          edited={hasEdits}
          onPick={(id, kind) => {
            setGallery(false);
            // on a phone, see what was picked first
            if (id !== exampleId || kind !== mode || edited) askExample(id, kind, () => setPhoneView('result'));
            else setPhoneView('result');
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

/** Over the code, until it's closed: Kbach's classes aren't the only way to style here. How, for each kind. */
function OwnStylesNote({ mode, onStyle, onGuide }: { mode: PlaygroundMode; onStyle: () => void; onGuide: () => void }) {
  const [shown, setShown] = useState(() => read(OWN_STYLES_KEY) !== 'closed');
  if (!shown) return null;
  const code = clsx('rounded bg-(--ed-hover) px-1 py-px font-mono text-[11.5px] whitespace-nowrap');
  return (
    <div role="note" aria-label="Your own styles" className="flex shrink-0 items-start gap-2 border-b border-line bg-page py-1.5 pr-1.5 pl-3 text-[12.5px] leading-relaxed text-(--ed-fg)">
      <p className="min-w-0 flex-1 text-pretty">
        <strong className="font-semibold">You can write your own styles too.</strong>{' '}
        {mode === 'native' ? (
          <>
            Add a file like <code className={code}>styles.js</code> with <code className={code}>StyleSheet.create</code>, then import it in App: <code className={code}>{"import { styles } from './styles'"}</code>.
          </>
        ) : mode === 'html' ? (
          <>
            Write CSS in{' '}
            <button type="button" onClick={onStyle} className="tap rounded font-mono text-[11.5px] font-semibold underline decoration-gold decoration-2 underline-offset-2">
              style.css
            </button>
            . It’s already on the page.
          </>
        ) : (
          <>
            Add a file like <code className={code}>styles.css</code>, then import it in App: <code className={code}>{"import './styles.css'"}</code>.
          </>
        )}{' '}
        <span className="whitespace-nowrap">
          New to this?{' '}
          <button type="button" onClick={onGuide} className="tap rounded font-semibold underline decoration-gold decoration-2 underline-offset-2">
            Beginner guide
          </button>
        </span>
      </p>
      <button
        type="button"
        aria-label="Close this note"
        onClick={() => {
          write(OWN_STYLES_KEY, 'closed');
          setShown(false);
        }}
        className="grid size-6 shrink-0 place-items-center rounded text-[13px] text-(--ed-icon) transition-colors hover:bg-(--ed-hover) active:bg-(--ed-hover) pointer-coarse:size-11"
      >
        <CloseIcon />
      </button>
    </div>
  );
}
