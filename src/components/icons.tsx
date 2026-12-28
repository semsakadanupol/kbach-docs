import { useId, type SVGProps } from 'react';
import { GITHUB_MARK, SITE_ICONS } from './siteIcons.generated';

// The site's icons, all from @kbach/icons, with only the ones used here in the page's script:
// scripts/site-icons.mjs lists them. Sized by the text (1em) and drawn in its color. data-icon is how
// lib/iconMotion.ts finds them, to play their motion.

type P = Omit<SVGProps<SVGSVGElement>, 'children' | 'dangerouslySetInnerHTML'>;

function Icon({ name, ...props }: P & { name: keyof typeof SITE_ICONS }) {
  // an id of its own: a mask shared with an icon in something hidden wouldn't draw
  const id = useId();
  return (
    <svg
      data-icon={name}
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
      dangerouslySetInnerHTML={{ __html: SITE_ICONS[name].replaceAll('$id', id) }}
    />
  );
}

export const SearchIcon = (p: P) => <Icon {...p} name="search" />;
export const SunIcon = (p: P) => <Icon {...p} name="sun" />;
export const MoonIcon = (p: P) => <Icon {...p} name="moon" />;
export const MonitorIcon = (p: P) => <Icon {...p} name="monitor" />;
export const MenuIcon = (p: P) => <Icon {...p} name="menu" />;
export const CloseIcon = (p: P) => <Icon {...p} name="close" />;
export const ReloadIcon = (p: P) => <Icon {...p} name="refresh" />;
export const PlusIcon = (p: P) => <Icon {...p} name="plus" />;
export const CopyIcon = (p: P) => <Icon {...p} name="copy" />;
export const CheckIcon = (p: P) => <Icon {...p} name="check" />;
export const ArrowLeftIcon = (p: P) => <Icon {...p} name="arrow-left" />;
export const ArrowRightIcon = (p: P) => <Icon {...p} name="arrow-right" />;
export const ArrowUpIcon = (p: P) => <Icon {...p} name="arrow-up" />;
export const ChevronRightIcon = (p: P) => <Icon {...p} name="chevron-right" />;
export const ChevronDownIcon = (p: P) => <Icon {...p} name="chevron-down" />;
export const HashIcon = (p: P) => <Icon {...p} name="hash" />;
export const FileIcon = (p: P) => <Icon {...p} name="file" />;
export const InfoIcon = (p: P) => <Icon {...p} name="info" />;
export const BulbIcon = (p: P) => <Icon {...p} name="lightbulb" />;
export const AlertIcon = (p: P) => <Icon {...p} name="alert-triangle" />;
export const StarIcon = (p: P) => <Icon {...p} name="star" />;
export const ExternalIcon = (p: P) => <Icon {...p} name="external-link" />;
export const PlayIcon = (p: P) => <Icon {...p} name="play" />;
export const EyeIcon = (p: P) => <Icon {...p} name="eye" />;
export const PointerIcon = (p: P) => <Icon {...p} name="pointer" />;
export const LayersIcon = (p: P) => <Icon {...p} name="layers" />;
export const PhoneIcon = (p: P) => <Icon {...p} name="smartphone" />;
export const TabletIcon = (p: P) => <Icon {...p} name="tablet" />;
export const RotateIcon = (p: P) => <Icon {...p} name="rotate-device" />;
export const GlobeIcon = (p: P) => <Icon {...p} name="globe" />;
export const PaletteIcon = (p: P) => <Icon {...p} name="palette" />;
export const CodeIcon = (p: P) => <Icon {...p} name="code" />;
export const BoltIcon = (p: P) => <Icon {...p} name="zap" />;
export const ServerIcon = (p: P) => <Icon {...p} name="server" />;
export const TerminalIcon = (p: P) => <Icon {...p} name="terminal" />;
export const WrapIcon = (p: P) => <Icon {...p} name="wrap-text" />;
export const InspectIcon = (p: P) => <Icon {...p} name="inspect" />;
export const KeyboardIcon = (p: P) => <Icon {...p} name="keyboard" />;
export const BookIcon = (p: P) => <Icon {...p} name="book" />;
export const SparklesIcon = (p: P) => <Icon {...p} name="sparkles" />;
export const DotsIcon = (p: P) => <Icon {...p} name="more-horizontal" />;
export const DownloadIcon = (p: P) => <Icon {...p} name="download" />;
export const LinkIcon = (p: P) => <Icon {...p} name="link" />;
export const ShareIcon = (p: P) => <Icon {...p} name="share" />;
export const ResetIcon = (p: P) => <Icon {...p} name="rotate-ccw" />;
export const HistoryIcon = (p: P) => <Icon {...p} name="history" />;
export const TrashIcon = (p: P) => <Icon {...p} name="trash" />;
export const PencilIcon = (p: P) => <Icon {...p} name="edit" />;
export const BugIcon = (p: P) => <Icon {...p} name="bug" />;
export const FilesIcon = (p: P) => <Icon {...p} name="files" />;
export const NewFileIcon = (p: P) => <Icon {...p} name="file-plus" />;
export const NewFolderIcon = (p: P) => <Icon {...p} name="folder-plus" />;
export const ListIcon = (p: P) => <Icon {...p} name="list" />;
export const GridIcon = (p: P) => <Icon {...p} name="grid" />;
export const FolderIcon = (p: P) => <Icon {...p} name="folder" />;
export const LayoutIcon = (p: P) => <Icon {...p} name="layout" />;
export const HelpIcon = (p: P) => <Icon {...p} name="life-buoy" />;
export const SlidersIcon = (p: P) => <Icon {...p} name="sliders" />;
export const ToggleIcon = (p: P) => <Icon {...p} name="toggle-on" />;
export const CollapseIcon = (p: P) => <Icon {...p} name="minus-square" />;

export const GitHubIcon = (p: P) => (
  <svg data-icon="logo" viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true" {...p} dangerouslySetInnerHTML={{ __html: GITHUB_MARK }} />
);

const PANES = { left: 'sidebar', right: 'panel-right', top: 'panel-top', bottom: 'panel-bottom' } as const;

/** The playground's panes: the marked part is where the code sits, the preview takes the rest. */
export const PanesIcon = ({ code, ...p }: P & { code: keyof typeof PANES }) => <Icon {...p} name={PANES[code]} />;
