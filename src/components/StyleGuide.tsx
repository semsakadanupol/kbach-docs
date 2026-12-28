import { useCallback, type ReactNode } from 'react';
import type { ScriptLang } from '../playground/script';
import type { PlaygroundMode } from '../playground/share';
import { leave } from '../lib/leave';
import { CodeLines } from './CodeBlock';
import { CopyButton } from './CopyButton';
import { CloseIcon } from './icons';

// The beginner's guide to writing your own styles, beside the code so each step can be done while
// reading it: make the file, write a style, import it, use it. It names the playground's buttons
// (Menu, New file, Write your own CSS): change both together.
// (tests/e2e/playground-style-guide.mjs does what it says, with the code it shows.)

const NATIVE_SHEET = `import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  note: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'orange',
  },
});`;
const NATIVE_MORE = `import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  note: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'orange',
  },
  title: {
    letterSpacing: 4,
  },
});`;
const NATIVE_APP = `import { Text, View } from 'react-native';
import { styles } from './styles';

export default function App() {
  return (
    <View className="flex-1 justify-center p-6">
      <Text style={styles.note} className="p-4 text-lg">
        Closed on Monday.
      </Text>
    </View>
  );
}`;
const CSS = `.note {
  background: lightyellow;
  color: black;
  border: 2px dashed orange;
}`;
const MORE_CSS = `.note:hover {
  background: orange;
}

@media (prefers-color-scheme: dark) {
  .note {
    background: #3d2f00;
    color: white;
  }
}`;
const REACT_APP = `import './styles.css';

export default function App() {
  return <p className="note p-4">Closed on Monday.</p>;
}`;

/** A name or a bit of code in a sentence. */
function C({ children }: { children: string }) {
  return <code className="rounded bg-raised px-1 py-px font-mono text-[12px] break-words text-ink">{children}</code>;
}

/** Code to copy, with the file it goes in. */
function Code({ file, lang, code }: { file: string; lang: string; code: string }) {
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-snippet">
      <div className="flex h-9 items-center justify-between border-b border-line bg-snippet-bar pr-1 pl-3 pointer-coarse:h-11">
        <span className="truncate font-mono text-[12px] text-snippet-muted">{file}</span>
        <CopyButton text={code} tone="page" />
      </div>
      <CodeLines code={code} lang={lang} wrap />
    </div>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <li data-step={n} className="space-y-3">
      <h3 className="flex items-center gap-2.5 text-[15px] font-semibold text-ink">
        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent text-[12px] text-accent-ink" aria-hidden="true">
          {n}
        </span>
        {title}
      </h3>
      {children}
    </li>
  );
}

function Do({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="min-h-9 rounded-lg border border-line bg-page px-3 text-[13px] font-medium text-ink transition-colors hover:bg-raised active:bg-raised pointer-coarse:min-h-11">
      {children}
    </button>
  );
}

function More({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section data-more={id} className="space-y-3 border-t border-line pt-5">
      <h3 className="text-[15px] font-semibold text-ink">{title}</h3>
      {children}
    </section>
  );
}

export function StyleGuide({
  mode,
  lang,
  app,
  made,
  onMake,
  onApp,
  onClose,
}: {
  mode: PlaygroundMode;
  lang: ScriptLang;
  /** the page's main file, by name: App.jsx, App.tsx, index.html */
  app: string;
  /** whether the guide's own file is in the project already */
  made: (path: string) => boolean;
  /** makes the file, or opens it when it's there (an HTML page's style.css always is) */
  onMake: (path: string) => void;
  onApp: () => void;
  onClose: () => void;
}) {
  // (the focus comes here from the button that opened it: the keyboard and a screen reader go on in the guide)
  const root = useCallback((el: HTMLElement | null) => {
    el?.focus({ preventScroll: true });
    return leave(el);
  }, []);
  const name = mode === 'native' ? 'styles.' + lang : 'styles.css';
  const path = mode === 'react' ? 'src/' + name : name;
  const make = <Do onClick={() => onMake(path)}>{made(path) ? 'Open ' + name : 'Or make ' + name + ' for me'}</Do>;
  const openApp = <Do onClick={onApp}>Open {app}</Do>;

  return (
    <aside
      ref={root}
      data-leave="pop"
      tabIndex={-1}
      aria-label="How to write your own styles"
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return;
        e.preventDefault();
        onClose();
      }}
      className="flex min-h-0 min-w-0 flex-1 flex-col bg-card text-sm outline-none"
    >
      <div className="flex h-12 shrink-0 items-center gap-1 border-b border-line bg-page pr-2 pl-4">
        <h2 className="min-w-0 flex-1 truncate text-[15px] font-semibold text-ink">Write your own styles</h2>
        <button type="button" onClick={onClose} aria-label="Close the guide" className="grid size-8 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-raised hover:text-ink active:bg-raised active:text-ink pointer-coarse:size-11">
          <CloseIcon />
        </button>
      </div>
      <div key={mode} className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-4 py-4 leading-relaxed text-pretty text-muted">
        {mode === 'native' ? (
          <>
            <p>A phone app has no CSS files. Your styles go in a JavaScript file instead. Four steps:</p>
            <ol className="space-y-7">
              <Step n={1} title="Create the file">
                <p>
                  Open <b className="text-ink">Menu</b> and choose <b className="text-ink">New file</b>. Type <C>{name}</C> and press Enter. An empty file opens, next to <C>{app}</C>.
                </p>
                {make}
              </Step>
              <Step n={2} title="Write a style in it">
                <Code file={name} lang="js" code={NATIVE_SHEET} />
                <p>
                  <C>note</C> is a name you choose. <C>export</C> lets other files use it.
                </p>
              </Step>
              <Step n={3} title="Import it">
                <p>
                  Go to <C>{app}</C>. At the top, with the other imports, add:
                </p>
                <Code file={app} lang="js" code="import { styles } from './styles';" />
                <p>
                  <C>./</C> means “in the same folder as this file”. Leave out the <C>{'.' + lang}</C> at the end.
                </p>
                {openApp}
              </Step>
              <Step n={4} title="Use it">
                <p>
                  On any element, write <C>{'style={styles.note}'}</C>. Kbach’s classes stay in <C>className</C>. A whole <C>{app}</C>, to see where it goes:
                </p>
                <Code file={app} lang="jsx" code={NATIVE_APP} />
                <p>The dashed orange line is yours. The space inside and the text size are Kbach’s.</p>
              </Step>
            </ol>
            <More id="more" title="Add another style">
              <p>Give it a new name in the same file, with a comma after the one before:</p>
              <Code file={name} lang="js" code={NATIVE_MORE} />
              <p>
                For two styles on one element, use a list: <C>{'style={[styles.note, styles.title]}'}</C>
              </p>
            </More>
            <More id="css" title="If you know CSS">
              <ul className="list-disc space-y-1.5 pl-5">
                <li>
                  <C>border-width: 2px;</C> is <C>borderWidth: 2,</C>
                </li>
                <li>
                  <C>border-color: orange;</C> is <C>{"borderColor: 'orange',"}</C>
                </li>
                <li>
                  For a press or dark mode, use <C>active:</C> and <C>dark:</C> in <C>className</C>.
                </li>
              </ul>
            </More>
            <More id="problems" title="When it doesn’t work">
              <ul className="list-disc space-y-1.5 pl-5">
                <li>
                  <b className="text-ink">Can’t find ./styles:</b> the file has another name, or it’s in another folder.
                </li>
                <li>
                  <b className="text-ink">styles is not defined:</b> the import at the top of <C>{app}</C> is missing.
                </li>
                <li>
                  <b className="text-ink">A red error in {name}:</b> often a missing comma, or missing quotes around a word such as <C>{"'orange'"}</C>.
                </li>
                <li>
                  <b className="text-ink">In your own Expo project</b> with an <C>app</C> folder, keep this file out of that folder: each file there is a screen.
                </li>
              </ul>
            </More>
          </>
        ) : (
          <>
            <p>{mode === 'html' ? 'Your page already has a file for your own CSS, and it’s already linked.' : 'Your own CSS goes in a file that App imports. Four steps:'}</p>
            <ol className="space-y-7">
              {mode === 'html' ? (
                <Step n={1} title="Open the file">
                  <p>
                    Open <b className="text-ink">Menu</b> and choose <b className="text-ink">Write your own CSS</b>. It has the page’s padding, font and colors in it. Leave them there.
                  </p>
                  <Do onClick={() => onMake('style.css')}>Open style.css</Do>
                </Step>
              ) : (
                <Step n={1} title="Create the file">
                  <p>
                    Open <b className="text-ink">Menu</b> and choose <b className="text-ink">New file</b>. Type <C>styles.css</C> and press Enter. The file is made in <C>src</C>, next to <C>{app}</C>.
                  </p>
                  {make}
                </Step>
              )}
              <Step n={2} title="Write a style in it">
                {mode === 'html' && <p>At the end of the file, add:</p>}
                <Code file={mode === 'html' ? 'style.css' : 'styles.css'} lang="css" code={CSS} />
                <p>
                  The dot means “this is a class name”. <C>note</C> is a name you choose.
                </p>
              </Step>
              {mode === 'html' ? (
                <Step n={3} title="Link it">
                  <p>
                    The Playground does this for you. On a page of your own, put this in the <C>{'<head>'}</C>:
                  </p>
                  <Code file="index.html" lang="html" code={'<link rel="stylesheet" href="style.css" />'} />
                </Step>
              ) : (
                <Step n={3} title="Import it">
                  <p>
                    At the top of <C>{app}</C>, add:
                  </p>
                  <Code file={app} lang="js" code="import './styles.css';" />
                  <p>
                    <C>./</C> means “in the same folder as this file”.
                  </p>
                  {openApp}
                </Step>
              )}
              <Step n={4} title="Use it">
                <p>
                  Write the name without the dot, beside Kbach’s classes{mode === 'html' ? ':' : <>. A whole <C>{app}</C>, to see where it goes:</>}
                </p>
                {mode === 'html' ? <Code file="index.html" lang="html" code={'<p class="note p-4">Closed on Monday.</p>'} /> : <Code file={app} lang="jsx" code={REACT_APP} />}
                {mode === 'html' && openApp}
              </Step>
            </ol>
            <More id="more" title="Under the mouse, and in dark mode">
              <p>In the same file, after your style:</p>
              <Code file={mode === 'html' ? 'style.css' : 'styles.css'} lang="css" code={MORE_CSS} />
            </More>
            <More id="problems" title="When it doesn’t work">
              <ul className="list-disc space-y-1.5 pl-5">
                <li>
                  <b className="text-ink">Nothing changes:</b> the name must be the same in both files, small and capital letters too.
                </li>
                <li>
                  <b className="text-ink">Some lines do nothing:</b> each line ends with <C>;</C> and each <C>{'{'}</C> needs its <C>{'}'}</C>.
                </li>
              </ul>
            </More>
          </>
        )}
      </div>
    </aside>
  );
}
