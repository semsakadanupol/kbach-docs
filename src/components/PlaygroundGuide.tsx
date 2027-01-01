import type { ReactNode } from 'react';
import type { PlaygroundMode } from '../playground/share';
import { C, Do, More, Step } from './GuideParts';

// How to use the playground, for someone who has never seen it: the first tab of its guide
// (Guide.tsx). It's about the playground only; what classes do is in the docs. It names the
// playground's buttons as they're written on them: change both together
// (tests/e2e/playground-guide.mjs follows it, and looks for each one).

/** A button or a word of the playground, as it's written there. */
function B({ children }: { children: string }) {
  return <b className="font-semibold text-ink">{children}</b>;
}

function Buttons({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap gap-2">{children}</div>;
}

export function PlaygroundGuide({
  mode,
  phone,
  app,
  onDesigns,
  onBlank,
  onCode,
  onInspect,
  onFiles,
  onMenu,
  onStyles,
}: {
  mode: PlaygroundMode;
  /** one view at a time, switched at the bottom: a phone or a tablet */
  phone: boolean;
  /** the page's main file, by name: App.jsx, index.html */
  app: string;
  onDesigns: () => void;
  onBlank: () => void;
  onCode: () => void;
  onInspect: () => void;
  onFiles: () => void;
  onMenu: () => void;
  /** the guide's other part */
  onStyles: () => void;
}) {
  const native = mode === 'native';
  const click = phone ? 'Tap' : 'Click';
  return (
    <>
      <p>
        {phone ? (
          <>
            Write code and see what it makes, with nothing to install. Three buttons at the bottom switch what you see: <B>Result</B>, <B>Code</B> and <B>Inspect</B>. This guide stays in <B>Code</B>.
          </>
        ) : (
          <>Write code on one side and see what it makes on the other, with nothing to install.</>
        )}{' '}
        Try anything: you can always undo it.
      </p>
      <ol className="space-y-7">
        <Step n={1} title="Pick something to start with">
          <p>{click} the name at the top to open another design, or start with a blank page.</p>
          <Buttons>
            <Do onClick={onDesigns}>See the designs</Do>
            <Do onClick={onBlank}>Start blank</Do>
          </Buttons>
        </Step>
        <Step n={2} title="Choose what you make">
          <p>
            {phone ? 'Above the result' : 'At the top'}, pick one. New to code? Start with <B>HTML</B>.
          </p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <B>HTML</B>: a web page.
            </li>
            <li>
              <B>React</B>: a web page made of components.
            </li>
            <li>
              <B>React Native</B>: a phone app.
            </li>
          </ul>
        </Step>
        <Step n={3} title="Change the code">
          <p>
            {click} in <C>{app}</C> and type. The result follows as you go{phone ? <>; see it in <B>Result</B></> : ''}. Try changing some words first. Then type in a <C>{mode === 'html' ? 'class="…"' : 'className="…"'}</C>: a list shows the classes you can use.
          </p>
          <p>
            Something went wrong? Undo it {phone ? <>with the round arrow in the row of keys under the code</> : <>with <C>Ctrl+Z</C> (<C>⌘Z</C> on a Mac)</>}.
          </p>
          <Do onClick={onCode}>Go to the code</Do>
        </Step>
        <Step n={4} title="See it on other screens">
          <p>
            Over the result, pick {native ? <><B>Tablet</B> or <B>Phone</B></> : <><B>Desktop</B>, <B>Tablet</B> or <B>Phone</B></>}.
          </p>
          <ul className="list-disc space-y-1.5 pl-5">
            {!native && (
              <li>
                <B>Desktop</B>: drag the window’s edges to resize it, or type a size under it.
              </li>
            )}
            <li>
              <B>Phone</B> and <B>Tablet</B>: pick which one under it. The round arrow turns it on its side.
            </li>
          </ul>
        </Step>
        <Step n={5} title="Find out what something is">
          <p>
            {phone ? 'Tap' : 'Press'} <B>Inspect</B>, then {phone ? 'tap' : 'click'} anything in the result. You see its classes, size and spacing. Turn a class off to see what it does, or add one: your code changes too. <B>Show in code</B> takes you to its place in the code.
          </p>
          <p>Inspect takes this guide’s place. To come back, open the guide from Menu.</p>
          <Do onClick={onInspect}>Start Inspect</Do>
        </Step>
        <Step n={6} title="Keep it or send it">
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <B>Share</B> copies a link with your code in it. Anyone who opens it gets their own copy.
            </li>
            <li>
              <B>Menu</B>, then <B>Download the project</B>, gives you all the files in a zip.
            </li>
          </ul>
        </Step>
      </ol>
      <More id="files" title="The other files">
        <p>
          <C>{app}</C> is the page itself. {phone ? <>The folder button in <B>Code</B></> : <B>All files</B>} shows the rest:
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <C>kbach.config.js</C>: your colors and fonts.
          </li>
          {!native && (
            <li>
              <C>kbach.css</C>: the CSS Kbach makes from your classes. Only to read.
            </li>
          )}
          <li>
            Your own files: make one with <B>New file</B> in Menu.
          </li>
        </ul>
        <Buttons>
          <Do onClick={onFiles}>Show all files</Do>
          <Do onClick={onStyles}>Write your own styles</Do>
        </Buttons>
      </More>
      <More id="problems" title="When something looks wrong">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <B>A red message over the result</B>: it says what’s wrong and on which line. It goes away once that’s fixed.
          </li>
          <li>
            <B>A wavy line under a class</B>: Kbach doesn’t know that name. The line under the code counts them; {phone ? 'tap' : 'click'} it to see each one.
          </li>
          <li>
            <B>A message from your script</B>: look in <B>Console</B>{phone ? ', a tab in Inspect' : ', over the result'}.
          </li>
        </ul>
      </More>
      <More id="menu" title="Everything else is in Menu">
        <p>Dark mode, a new tab, moving the code to another side and more. Type there to search.</p>
        <Do onClick={onMenu}>Open Menu</Do>
      </More>
    </>
  );
}
