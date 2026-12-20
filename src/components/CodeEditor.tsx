import { forwardRef, lazy, Suspense } from 'react';
import { EditorLines } from './PlaygroundLoading';
import type { EditorHandle, KbachEditorProps } from './KbachEditor';

// KbachEditor (CodeMirror) is loaded only when an editor is first shown, so a phone that opens on
// the preview doesn't wait for it.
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
