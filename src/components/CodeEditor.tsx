import { forwardRef, lazy, Suspense } from 'react';
import { EditorLines } from './PlaygroundLoading';
import type { EditorHandle, KbachEditorProps } from './KbachEditor';

// KbachEditor (CodeMirror and everything on it) in a file of its own, loaded when an editor is
// first shown (2026-12-18). It used to come inside the playground's: a phone, which opens on the
// preview, waited for it and built five hidden editors before showing anything (PageSpeed: largest
// paint 4.7s, 12,000 elements).
const load = () => import('./KbachEditor');
const Editor = lazy(() => load().then((m) => ({ default: m.KbachEditor })));

/** Fetches the editor's code before it's shown (a finger on the phone's Code button). */
export function preloadEditor(): void {
  void load().catch(() => {});
}

/** The code editor, with its outline while its code loads. The ref is null until then. */
export const CodeEditor = forwardRef<EditorHandle, KbachEditorProps>(function CodeEditor(props, ref) {
  return (
    <Suspense fallback={props.hidden ? null : <EditorLines />}>
      <Editor {...props} ref={ref} />
    </Suspense>
  );
});
