import { Annotation, EditorSelection, EditorState, RangeSetBuilder, StateField, Transaction, type Extension } from '@codemirror/state';
import { Decoration, EditorView, type DecorationSet } from '@codemirror/view';
import { configEdit, configParts, type Change, type ConfigKind } from './configFile';

// What the editors of index.html (KbachEditor's skeletonLock) and kbach.config.js (configLock) share
// to keep a file's fixed text, and kbach.config.js's lock itself (its rules: configFile.ts).

/** A change the playground made (a loaded example, the inspector's edit), not the reader's typing. */
export const fromOutside = Annotation.define<boolean>();

/** The reader's own edit: not the playground's, nor Undo and Redo (they go back to a file the editor had). */
export function isOwnEdit(tr: Transaction): boolean {
  return tr.docChanged && !tr.annotation(fromOutside) && !tr.isUserEvent('undo') && !tr.isUserEvent('redo');
}

/** A file's fixed text, dimmed, its words marked one by one. */
export function dimmed(title: string, rangesOf: (doc: string) => { from: number; to: number }[]): Extension {
  const mark = Decoration.mark({ class: 'cm-kb-locked', attributes: { title } });
  const marks = (state: EditorState): DecorationSet => {
    const doc = state.doc.toString();
    const builder = new RangeSetBuilder<Decoration>();
    for (const r of rangesOf(doc)) for (const m of doc.slice(r.from, r.to).matchAll(/\S+/g)) builder.add(r.from + m.index, r.from + m.index + m[0].length, mark);
    return builder.finish();
  };
  return StateField.define<DecorationSet>({
    create: marks,
    update: (deco, tr) => (tr.docChanged ? marks(tr.state) : deco),
    provide: (f) => EditorView.decorations.from(f),
  });
}

/** kbach.config.js: the line that opens the config and the }; that closes it can't be deleted. */
export function configLock(kind: () => ConfigKind): Extension {
  return [
    EditorState.transactionFilter.of((tr) => {
      if (!isOwnEdit(tr)) return tr;
      const edits: Change[] = [];
      tr.changes.iterChanges((from, to, _fromB, _toB, inserted) => edits.push({ from, to, insert: inserted.toString() }));
      const now = configEdit(kind(), tr.startState.doc.toString(), edits);
      if (now === 'keep') return tr;
      if (!now) return [];
      const set = tr.startState.changes(now.changes);
      const last = now.changes[now.changes.length - 1];
      return {
        changes: set,
        selection: EditorSelection.cursor(now.cursor ?? set.mapPos(last.from, -1) + last.insert.length),
        scrollIntoView: true,
        userEvent: tr.annotation(Transaction.userEvent),
      };
    }),
    dimmed('Every kbach.config.js has this. Write your settings between the braces.', (doc) => {
      const parts = configParts(doc);
      return parts ? [parts.open, parts.close] : [];
    }),
  ];
}
