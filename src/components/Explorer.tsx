'use client';

import { useEffect, useMemo, useRef, useState, type DragEvent, type KeyboardEvent, type ReactNode } from 'react';
import { leave } from '../lib/leave';
import { clsx } from 'kbach-react';
import { ChevronRightIcon, CloseIcon, CollapseIcon, FolderIcon, NewFileIcon, NewFolderIcon } from './icons';
import { folderOf, isFolder } from '../playground/userFiles';

// The playground's Explorer, as VS Code has it: the project's folder (named as a download names
// it) as a tree, with New File, New Folder, Rename (F2) and Delete on the reader's own files
// (userFiles.ts). Rows are picked as in VS Code (Ctrl or ⌘ adds one, Shift a run, Ctrl+A all,
// the arrow keys move), and the picked ones move together: dragged onto a folder, or Cut and
// Pasted; Delete takes them all. The kind's own files (index.html, App.jsx, kbach.config.js), its setup files
// (package.json, README.md, …) and kbach.css are in the tree too, but stay as they are: the
// playground runs them. Kbach's output that isn't a file of the project (native-styles.js) is
// in a section of its own under it.

/** A file in the tree. */
export interface ExplorerFile {
  /** its tab's id in the playground */
  id: string;
  /** where it is in the project: src/components/Button.jsx */
  path: string;
  icon: ReactNode;
  /**
   * main: the kind's own file; setup: a setup file (read-only); generated: made by Kbach
   * (read-only); output: made by Kbach and not a file of the project; user: the reader's own
   */
  role: 'main' | 'setup' | 'generated' | 'output' | 'user';
  title?: string;
  error?: boolean;
}

interface Node {
  name: string;
  /** a folder's path ends in / */
  path: string;
  file?: ExplorerFile;
  children: Node[];
  /** only the reader's files are in it (so it can be renamed or deleted) */
  own: boolean;
}

/** The tree: folders first, then files, each by name. */
function buildTree(files: ExplorerFile[], emptyFolders: string[]): Node[] {
  const root: Node = { name: '', path: '', children: [], own: true };
  const folder = (path: string): Node => {
    if (!path) return root;
    const parent = folder(folderOf(path));
    let node = parent.children.find((c) => c.path === path);
    if (!node) {
      node = { name: path.slice(0, -1).split('/').pop()!, path, children: [], own: true };
      parent.children.push(node);
    }
    return node;
  };
  for (const f of emptyFolders) folder(f);
  for (const f of files) {
    const parent = folder(folderOf(f.path));
    parent.children.push({ name: f.path.split('/').pop()!, path: f.path, file: f, children: [], own: f.role === 'user' });
  }
  const finish = (n: Node): boolean => {
    n.children.sort((a, b) => Number(!isFolder(a.path)) - Number(!isFolder(b.path)) || a.name.localeCompare(b.name));
    n.own = n.children.map(finish).every(Boolean) && n.own;
    return n.file ? n.file.role === 'user' : n.own;
  };
  finish(root);
  return root.children;
}

/** What the name box is for: a new file or folder in `parent`, or renaming `path`. */
type Editing = { kind: 'file' | 'folder'; parent: string } | { kind: 'rename'; path: string };

const nameOf = (path: string) => (isFolder(path) ? path.slice(0, -1) : path).split('/').pop()!;

export function Explorer({
  project,
  files,
  emptyFolders,
  active,
  onOpen,
  onCreate,
  onRename,
  onMove,
  onDelete,
  onClose,
  ask,
}: {
  /** the project's folder name (landing, kbach-playground) */
  project: string;
  files: ExplorerFile[];
  /** the reader's folders with nothing in them yet (src/hooks/) */
  emptyFolders: string[];
  /** the open file's id */
  active: string | null;
  onOpen: (id: string) => void;
  /** a new file or folder (a folder's path ends in /): null when made, else what's wrong with the name */
  onCreate: (path: string) => string | null;
  /** null when renamed, else what's wrong with the new name */
  onRename: (from: string, to: string) => string | null;
  /** files and folders dragged, or cut and pasted, into a folder ('' is the project's top) */
  onMove: (paths: string[], folder: string) => void;
  onDelete: (paths: string[]) => void;
  /** a phone shows it over the code: a way back */
  onClose?: () => void;
  /** the palette asked for a new file or folder: start typing its name */
  ask?: { kind: 'file' | 'folder'; n: number } | null;
}) {
  const tree = useMemo(() => buildTree(files.filter((f) => f.role !== 'output'), emptyFolders), [files, emptyFolders]);
  const outputs = files.filter((f) => f.role === 'output');
  const [shut, setShut] = useState<Set<string>>(() => new Set());
  // the two sections, VS Code's: the project's folder, and Kbach's output
  const [projectOpen, setProjectOpen] = useState(true);
  const [outputOpen, setOutputOpen] = useState(true);
  // the row with the focus, last clicked: a new file goes into its folder
  const [selected, setSelected] = useState<string | null>(null);
  // the rows picked, as VS Code's: Ctrl or ⌘ adds one, Shift a run of them from `anchor`
  const [picked, setPicked] = useState<string[]>([]);
  const anchor = useRef<string | null>(null);
  // what Cut took, for Paste: it's moved, not copied (dimmed until then)
  const [cut, setCut] = useState<string[] | null>(null);
  const [editing, setEditing] = useState<Editing | null>(null);
  const [menu, setMenu] = useState<{ x: number; y: number; node: Node; targets: string[] } | null>(null);
  // a drag: what's dragged, and the folder it would go in ('' is the top)
  const dragging = useRef<string[] | null>(null);
  const [drop, setDrop] = useState<string | null>(null);
  const openLater = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const box = useRef<HTMLDivElement>(null);

  const nodeAt = (path: string | null): Node | null => {
    const walk = (ns: Node[]): Node | null => {
      for (const n of ns) {
        if (n.path === path) return n;
        const inner = walk(n.children);
        if (inner) return inner;
      }
      return null;
    };
    return path ? walk(tree) : null;
  };
  /** The rows as shown, top to bottom (what's in a closed folder isn't). */
  const shown = useMemo(() => {
    const out: string[] = [];
    const walk = (ns: Node[]) => {
      for (const n of ns) {
        out.push(n.path);
        if (isFolder(n.path) && !shut.has(n.path)) walk(n.children);
      }
    };
    walk(tree);
    return out;
  }, [tree, shut]);
  // (a path renamed, moved or deleted since is dropped)
  const pickedNow = picked.filter((p) => shown.includes(p) || nodeAt(p));
  const isPicked = (path: string) => pickedNow.includes(path);
  /** What an action takes: the reader's own files among the picked ones. */
  const ownOf = (paths: string[]) => paths.filter((p) => nodeAt(p)?.own);
  const focusRow = (path: string) => requestAnimationFrame(() => box.current?.querySelector<HTMLElement>('[data-path="' + CSS.escape(path) + '"]')?.focus());
  const pickRun = (to: string, add: boolean) => {
    const from = anchor.current && shown.includes(anchor.current) ? anchor.current : to;
    const [a, b] = [shown.indexOf(from), shown.indexOf(to)].sort((x, y) => x - y);
    const run = shown.slice(a, b + 1);
    setPicked(add ? [...new Set([...pickedNow, ...run])] : run);
  };
  const pickOne = (path: string) => {
    setPicked([path]);
    anchor.current = path;
  };
  const openFolder = (path: string) =>
    setShut((s) => {
      const next = new Set(s);
      for (const f of [...s]) if (path.startsWith(f)) next.delete(f);
      return next;
    });

  /** The folder a new file goes in: the selected folder, or the selected file's; with nothing selected, the open file's. */
  const targetFolder = () => {
    const at = selected ?? files.find((f) => f.id === active)?.path ?? '';
    return isFolder(at) ? at : folderOf(at);
  };
  const startNew = (kind: 'file' | 'folder', parent = targetFolder()) => {
    setMenu(null);
    // (its folder opens, to show where it goes)
    if (parent) openFolder(parent);
    setEditing({ kind, parent });
  };
  /** Moves `paths` into `folder`; they stay picked, at their new paths. */
  const move = (paths: string[], folder: string) => {
    onMove(paths, folder);
    if (folder) openFolder(folder);
    setPicked(paths.map((p) => folder + nameOf(p) + (isFolder(p) ? '/' : '')));
  };
  const paste = (folder: string) => {
    if (!cut) return;
    move(cut, folder);
    setCut(null);
  };

  // the palette's New File… and New Folder…
  const lastAsk = useRef(0);
  useEffect(() => {
    if (!ask || ask.n === lastAsk.current) return;
    lastAsk.current = ask.n;
    // (a request from outside: start typing the name)
    startNew(ask.kind);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ask]);

  // the menu closes on a click elsewhere or Escape
  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    const onKey = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('pointerdown', close);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', close);
      window.removeEventListener('keydown', onKey);
    };
  }, [menu]);

  // the keys of VS Code's tree: ↑ ↓ (Shift: a run), → ← open and close a folder, Ctrl+A, Ctrl+X
  // and Ctrl+V, F2, Delete, Escape (⌘ for Ctrl on a Mac)
  const onTreeKey = (e: KeyboardEvent) => {
    if (editing || !(e.target as HTMLElement).closest('[data-path]')) return;
    const mod = e.ctrlKey || e.metaKey;
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    const node = nodeAt(selected);
    const done = () => e.preventDefault();
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      done();
      const at = selected ? shown.indexOf(selected) : -1;
      const next = shown[Math.max(0, Math.min(shown.length - 1, at + (key === 'ArrowDown' ? 1 : -1)))];
      if (!next) return;
      if (e.shiftKey) pickRun(next, false);
      else pickOne(next);
      setSelected(next);
      focusRow(next);
    } else if ((key === 'ArrowRight' || key === 'ArrowLeft') && node) {
      done();
      const folder = isFolder(node.path);
      if (key === 'ArrowRight' && folder && shut.has(node.path)) openFolder(node.path);
      else if (key === 'ArrowLeft' && folder && !shut.has(node.path)) setShut((s) => new Set([...s, node.path]));
      else if (key === 'ArrowLeft' && folderOf(node.path)) {
        const up = folderOf(node.path);
        pickOne(up);
        setSelected(up);
        focusRow(up);
      }
    } else if (mod && key === 'a') {
      done();
      setPicked(shown);
    } else if (mod && key === 'x') {
      done();
      const own = ownOf(pickedNow.length ? pickedNow : selected ? [selected] : []);
      setCut(own.length ? own : null);
    } else if (mod && key === 'v') {
      done();
      paste(targetFolder());
    } else if (key === 'Escape') {
      setCut(null);
      if (selected) pickOne(selected);
    } else if (key === 'F2' && node?.own && pickedNow.length <= 1) {
      done();
      setEditing({ kind: 'rename', path: node.path });
    } else if (key === 'Delete' || (e.metaKey && key === 'Backspace')) {
      const own = ownOf(pickedNow.length ? pickedNow : selected ? [selected] : []);
      if (!own.length) return;
      done();
      onDelete(own);
      setPicked([]);
    }
  };

  // --- drag and drop: the picked rows (or the one dragged) go into the folder under the pointer,
  // a file's folder for a file, the top for the space below; a closed folder opens after a moment
  const dropFolder = (target: EventTarget) => {
    const path = (target as HTMLElement).closest<HTMLElement>('[data-path]')?.dataset.path;
    return path === undefined ? '' : isFolder(path) ? path : folderOf(path);
  };
  /** Whether `d` can go into `folder`: something would move, and no folder into itself. */
  const canDrop = (d: string[] | null, folder: string) => !!d && d.some((p) => folderOf(p) !== folder) && !d.some((p) => isFolder(p) && folder.startsWith(p));
  const endDrag = () => {
    dragging.current = null;
    clearTimeout(openLater.current);
    setDrop(null);
  };
  const onDragStart = (e: DragEvent, n: Node) => {
    if (!n.own) return e.preventDefault();
    const items = isPicked(n.path) ? ownOf(pickedNow) : [n.path];
    if (!isPicked(n.path)) pickOne(n.path);
    setSelected(n.path);
    dragging.current = items;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', items.join('\n'));
    // what's carried, as VS Code shows it: the name, or how many
    const ghost = document.createElement('div');
    ghost.textContent = items.length === 1 ? nameOf(items[0]) : items.length + ' items';
    ghost.style.cssText = 'position:fixed;top:-100px;left:0;padding:2px 8px;border-radius:4px;background:#37373d;color:#fff;font:12px system-ui,sans-serif';
    document.body.appendChild(ghost);
    e.dataTransfer.setDragImage(ghost, -10, -10);
    setTimeout(() => ghost.remove());
  };
  const onDragOver = (e: DragEvent) => {
    if (!dragging.current) return;
    const folder = dropFolder(e.target);
    if (!canDrop(dragging.current, folder)) return setDrop(null);
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (drop === folder) return;
    setDrop(folder);
    clearTimeout(openLater.current);
    if (folder && shut.has(folder)) openLater.current = setTimeout(() => openFolder(folder), 600);
  };
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    const d = dragging.current;
    const folder = dropFolder(e.target);
    endDrag();
    if (d && canDrop(d, folder)) move(d, folder);
  };

  const row = 'flex h-[22px] w-full min-w-0 items-center gap-1 pr-2 text-left text-[13px] whitespace-nowrap';
  const indent = (depth: number) => ({ paddingLeft: 8 + depth * 12 });

  const renderNodes = (nodes: Node[], depth: number, parent: string): ReactNode => (
    <>
      {editing && editing.kind !== 'rename' && editing.parent === parent && (
        <NameBox
          depth={depth}
          icon={editing.kind === 'folder' ? <FolderIcon className="shrink-0 text-[14px] text-(--ed-icon)" /> : <span className="w-3.5 shrink-0" />}
          label={editing.kind === 'folder' ? 'New folder name' : 'New file name'}
          initial=""
          onDone={(name) => {
            if (name === null) return setEditing(null), null;
            // (a path that begins with one of the project's top folders is the whole path: src/layout
            // while in src/components/ is that folder, not src/components/src/layout. Unless the
            // folder it's in has one by that name too)
            const top = name.slice(0, name.indexOf('/') + 1);
            const has = (folder: string) => [...files.map((f) => f.path), ...emptyFolders].some((p) => p.startsWith(folder));
            const whole = name.startsWith(parent) || (top !== '' && has(top) && !has(parent + top));
            const path = (whole ? '' : parent) + name + (editing.kind === 'folder' ? '/' : '');
            const problem = onCreate(path);
            if (!problem) {
              setEditing(null);
              setSelected(path);
              pickOne(path);
            }
            return problem;
          }}
        />
      )}
      {nodes.map((n) => {
        const folder = isFolder(n.path);
        const open = folder && !shut.has(n.path);
        if (editing?.kind === 'rename' && editing.path === n.path)
          return (
            <NameBox
              key={n.path}
              depth={depth}
              icon={folder ? <FolderIcon className="shrink-0 text-[14px] text-(--ed-icon)" /> : n.file?.icon}
              label={'Rename ' + n.name}
              initial={n.name}
              onDone={(name) => {
                if (name === null || name === n.name) return setEditing(null), null;
                const problem = onRename(n.path, folderOf(n.path) + name + (folder ? '/' : ''));
                if (!problem) {
                  setEditing(null);
                  setSelected(folderOf(n.path) + name + (folder ? '/' : ''));
                  pickOne(folderOf(n.path) + name + (folder ? '/' : ''));
                }
                return problem;
              }}
            />
          );
        const isActive = !!n.file && n.file.id === active;
        const isOn = isPicked(n.path);
        return (
          <li key={n.path} role="treeitem" aria-expanded={folder ? open : undefined} aria-selected={isOn || (isActive && !pickedNow.length)} className={clsx(drop === n.path && 'bg-gold/10')}>
            <button
              type="button"
              data-path={n.path}
              title={n.file?.title ?? (folder ? n.path : undefined)}
              draggable={n.own}
              onDragStart={(e) => onDragStart(e, n)}
              onDragEnd={endDrag}
              // (the row with the focus is where Paste and a new file go, as in VS Code)
              onFocus={() => setSelected(n.path)}
              onClick={(e) => {
                setSelected(n.path);
                if (e.shiftKey) return pickRun(n.path, e.ctrlKey || e.metaKey);
                if (e.ctrlKey || e.metaKey) {
                  // (adds or takes away one row, and opens nothing)
                  setPicked(isOn ? pickedNow.filter((p) => p !== n.path) : [...pickedNow, n.path]);
                  anchor.current = n.path;
                  return;
                }
                pickOne(n.path);
                if (folder)
                  setShut((s) => {
                    const next = new Set(s);
                    if (next.has(n.path)) next.delete(n.path);
                    else next.add(n.path);
                    return next;
                  });
                else if (n.file) onOpen(n.file.id);
              }}
              onContextMenu={(e) => {
                e.preventDefault();
                setSelected(n.path);
                // (on a picked row: for all the picked ones; else for this one)
                if (!isOn) pickOne(n.path);
                const r = box.current!.getBoundingClientRect();
                setMenu({ x: Math.max(0, Math.min(e.clientX - r.left, r.width - 170)), y: e.clientY - r.top, node: n, targets: isOn ? pickedNow : [n.path] });
              }}
              style={indent(depth)}
              className={clsx(
                row,
                'outline-none focus-visible:ring-1 focus-visible:ring-gold focus-visible:ring-inset',
                isActive ? 'bg-(--ed-hover) text-(--ed-tab-on-fg)' : isOn ? 'bg-(--ed-hover)/60 text-(--ed-fg)' : 'text-(--ed-fg) hover:bg-(--ed-hover)/60 active:bg-(--ed-hover)/60',
                isActive && isOn && pickedNow.length > 1 && 'ring-1 ring-gold/40 ring-inset',
                cut?.includes(n.path) && 'opacity-50',
              )}
            >
              {folder ? (
                <>
                  <ChevronRightIcon className={clsx('shrink-0 text-[12px] text-(--ed-icon) transition-transform', open && 'rotate-90')} />
                  <FolderIcon className="shrink-0 text-[14px] text-(--ed-icon)" />
                </>
              ) : (
                <>
                  <span className="w-3 shrink-0" />
                  {n.file?.icon}
                </>
              )}
              <span className={clsx('min-w-0 truncate', n.file?.role === 'generated' && 'text-(--ed-muted) italic', n.file?.role === 'setup' && 'text-(--ed-muted)')}>{n.name}</span>
              {n.file?.error && <span className="ml-auto size-1.5 shrink-0 rounded-full bg-[#f14c4c]" aria-label="(has an error)" />}
            </button>
            {folder && open && <ul role="group">{renderNodes(n.children, depth + 1, n.path)}</ul>}
          </li>
        );
      })}
    </>
  );

  const menuNode = menu?.node;
  const menuFolder = menuNode ? (isFolder(menuNode.path) ? menuNode.path : folderOf(menuNode.path)) : '';
  const menuOwn = menu ? ownOf(menu.targets) : [];
  const many = (menu?.targets.length ?? 0) > 1;
  const menuItem = 'flex w-full items-center gap-2 rounded px-2 py-1 text-left text-[13px] text-(--ed-fg) hover:bg-(--ed-hover) active:bg-(--ed-hover) disabled:pointer-events-none disabled:opacity-40';
  const keyHint = 'ml-auto text-[11px] text-(--ed-muted)';
  const headButton = 'grid size-6 place-items-center rounded text-[15px] text-(--ed-icon) transition-colors hover:bg-(--ed-hover) hover:text-(--ed-icon-hover) active:bg-(--ed-hover) active:text-(--ed-icon-hover)';

  return (
    <div ref={box} className="relative flex h-full min-h-0 flex-col bg-(--ed-tabs)" onKeyDown={onTreeKey}>
      <div className="flex h-[35px] shrink-0 items-center gap-0.5 pr-1 pl-3">
        <span className="mr-auto text-[11px] font-semibold tracking-wide text-(--ed-muted) uppercase">Explorer</span>
        <button type="button" className={headButton} aria-label="New File" title="New File… (in the selected folder)" onClick={() => startNew('file')}>
          <NewFileIcon />
        </button>
        <button type="button" className={headButton} aria-label="New Folder" title="New Folder… (in the selected folder)" onClick={() => startNew('folder')}>
          <NewFolderIcon />
        </button>
        <button type="button" className={headButton} aria-label="Collapse Folders" title="Collapse Folders" onClick={() => setShut(new Set(files.flatMap((f) => [...folderPaths(f.path)]).concat(emptyFolders)))}>
          <CollapseIcon />
        </button>
        {onClose && (
          <button type="button" className={headButton} aria-label="Close the Explorer" title="Close the Explorer" onClick={onClose}>
            <CloseIcon />
          </button>
        )}
      </div>
      <nav aria-label="Explorer" className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <SectionHead open={projectOpen} onToggle={() => setProjectOpen((o) => !o)} label={project} title={'The project’s folder: ' + project + ' (a download is this folder)'} />
        {/* (a click on the empty space below: nothing picked, the next new file goes at the top;
            a drop there: to the top) */}
        {projectOpen && (
          <ul
            role="tree"
            aria-label="Project files"
            aria-multiselectable="true"
            // (the files scroll by themselves, under the two headings, as VS Code's do)
            className={clsx('min-h-0 flex-1 overflow-auto overscroll-contain pb-3 [scrollbar-width:thin]', drop === '' && 'bg-gold/10')}
            onClick={(e) => {
              if (e.target !== e.currentTarget) return;
              setSelected(null);
              setPicked([]);
            }}
            onDragOver={onDragOver}
            onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as globalThis.Node | null) && setDrop(null)}
            onDrop={onDrop}
          >
            {renderNodes(tree, 0, '')}
          </ul>
        )}
        {outputs.length > 0 && (
          <div className={clsx('max-h-1/2 shrink-0 overflow-auto border-t border-(--ed-border) bg-(--ed-tabs) [scrollbar-width:thin]', !projectOpen && 'mt-auto')}>
            <SectionHead open={outputOpen} onToggle={() => setOutputOpen((o) => !o)} label="Kbach output" title="Made by Kbach for what you wrote; not a file of the project" />
            {outputOpen && (
              <ul aria-label="Kbach output" className="pb-3">
                {outputs.map((f) => (
                  <li key={f.id}>
                    <button
                      type="button"
                      title={f.title}
                      onClick={() => onOpen(f.id)}
                      style={indent(0)}
                      className={clsx(
                        row,
                        'outline-none focus-visible:ring-1 focus-visible:ring-gold focus-visible:ring-inset',
                        f.id === active ? 'bg-(--ed-hover) text-(--ed-tab-on-fg)' : 'text-(--ed-fg) hover:bg-(--ed-hover)/60 active:bg-(--ed-hover)/60',
                      )}
                    >
                      <span className="w-3 shrink-0" />
                      {f.icon}
                      <span className="min-w-0 truncate text-(--ed-muted) italic">{f.path}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </nav>
      {menu && menuNode && (
        <div
          ref={leave}
          data-leave="menu"
          role="menu"
          aria-label={many ? menu.targets.length + ' items' : menuNode.name}
          onPointerDown={(e) => e.stopPropagation()}
          style={{ left: menu.x, top: menu.y }}
          className="absolute z-20 w-44 rounded-md border border-(--ed-border) bg-(--ed-bg) p-1 shadow-xl"
        >
          <button type="button" role="menuitem" className={menuItem} onClick={() => startNew('file', menuFolder)}>
            New File…
          </button>
          <button type="button" role="menuitem" className={menuItem} onClick={() => startNew('folder', menuFolder)}>
            New Folder…
          </button>
          <div className="my-1 border-t border-(--ed-border)" />
          <button
            type="button"
            role="menuitem"
            disabled={!menuOwn.length}
            title={menuOwn.length ? 'Then Paste where it goes' : 'The playground runs this file: it stays where it is'}
            className={menuItem}
            onClick={() => {
              setMenu(null);
              setCut(menuOwn);
            }}
          >
            Cut <span className={keyHint}>Ctrl+X</span>
          </button>
          <button
            type="button"
            role="menuitem"
            disabled={!cut}
            className={menuItem}
            onClick={() => {
              setMenu(null);
              paste(menuFolder);
            }}
          >
            Paste <span className={keyHint}>Ctrl+V</span>
          </button>
          <div className="my-1 border-t border-(--ed-border)" />
          <button
            type="button"
            role="menuitem"
            disabled={!menuNode.own || many}
            title={menuNode.own ? undefined : 'The playground runs this file: it keeps its name'}
            className={menuItem}
            onClick={() => {
              setMenu(null);
              setEditing({ kind: 'rename', path: menuNode.path });
            }}
          >
            Rename… <span className={keyHint}>F2</span>
          </button>
          <button
            type="button"
            role="menuitem"
            disabled={!menuOwn.length}
            title={menuOwn.length ? undefined : 'The playground runs this file: it can’t be deleted'}
            className={menuItem}
            onClick={() => {
              setMenu(null);
              onDelete(menuOwn);
              setPicked([]);
            }}
          >
            {many ? 'Delete ' + menuOwn.length + ' items' : 'Delete'} <span className={keyHint}>Del</span>
          </button>
        </div>
      )}
    </div>
  );
}

/** A section's title row, as VS Code's: a chevron and the name in capitals; a click folds it. */
function SectionHead({ open, onToggle, label, title }: { open: boolean; onToggle: () => void; label: string; title: string }) {
  return (
    <button
      type="button"
      aria-expanded={open}
      title={title}
      onClick={onToggle}
      className="flex h-[22px] w-full shrink-0 items-center gap-1 pl-1 text-left text-[11px] font-bold tracking-wide text-(--ed-fg) uppercase outline-none focus-visible:ring-1 focus-visible:ring-gold focus-visible:ring-inset"
    >
      <ChevronRightIcon className={clsx('shrink-0 text-[12px] text-(--ed-icon) transition-transform', open && 'rotate-90')} />
      <span className="min-w-0 truncate">{label}</span>
    </button>
  );
}

/** Every folder above a path. */
function folderPaths(path: string): string[] {
  const parts = path.split('/').slice(0, -1);
  return parts.map((_, i) => parts.slice(0, i + 1).join('/') + '/');
}

/**
 * The box a new name is typed in, as VS Code has it in the tree: Enter takes it, Escape (or an
 * empty name) leaves it; a name that can't be used says why under the box. Leaving the box with a
 * good name takes it too.
 */
function NameBox({ depth, icon, label, initial, onDone }: { depth: number; icon: ReactNode; label: string; initial: string; onDone: (name: string | null) => string | null }) {
  const [value, setValue] = useState(initial);
  const [problem, setProblem] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  // taken or left: a blur after that (the box going away) does nothing
  const done = useRef(false);
  const finish = (name: string | null) => {
    if (done.current) return null;
    const problem = onDone(name);
    if (problem === null) done.current = true;
    return problem;
  };
  useEffect(() => {
    const el = input.current!;
    el.focus();
    // the name selected without its extension, as VS Code does
    const dot = initial.lastIndexOf('.');
    el.setSelectionRange(0, dot > 0 ? dot : initial.length);
  }, [initial]);
  const take = () => setProblem(finish(value.trim() ? value.trim() : null));
  return (
    <li className="relative">
      <div className="flex h-[22px] items-center gap-1 pr-2" style={{ paddingLeft: 8 + depth * 12 + 12 }}>
        {icon}
        <input
          ref={input}
          value={value}
          aria-label={label}
          aria-invalid={!!problem}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          onChange={(e) => {
            setValue(e.target.value);
            setProblem(null);
          }}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === 'Enter') {
              e.preventDefault();
              take();
            } else if (e.key === 'Escape') {
              e.preventDefault();
              finish(null);
            }
          }}
          onBlur={() => {
            // (a good name is taken; anything else leaves the box, as VS Code does)
            if (!value.trim() || finish(value.trim()) !== null) finish(null);
          }}
          className={clsx('h-[20px] min-w-0 flex-1 border bg-(--ed-bg) px-1 font-sans text-[13px] text-(--ed-fg) outline-none', problem ? 'border-[#f14c4c]' : 'border-gold')}
        />
      </div>
      {problem && (
        <p role="alert" className="absolute inset-x-2 top-[22px] z-10 border border-[#f14c4c] bg-[#5a1d1d] px-2 py-1 text-[12px] text-white" style={{ marginLeft: depth * 12 + 12 }}>
          {problem}
        </p>
      )}
    </li>
  );
}
