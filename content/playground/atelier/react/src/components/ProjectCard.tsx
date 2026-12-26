import { clsx } from '@kbach/react';
import { Icon } from '@kbach/icons/react';
import type { Project } from '../data/projects';
import { Building } from './Building';

/** One project: its building, its kind, and where and when. size is how much of the grid it takes. */
export function ProjectCard({ project }: { project: Project }) {
  const { title, place, year, kind, size } = project;
  return (
    <a
      href="#"
      style={{ viewTransitionName: 'project-' + title.toLowerCase().replace(/\W+/g, '-') }}
      className={clsx(
        'group flex flex-col',
        size === 'wide' && 'md:col-span-2',
        size === 'tall' && 'md:row-span-2',
      )}
    >
      <div className="relative min-h-64 flex-1 overflow-hidden rounded-[1.25rem]">
        <Building shape={project.shape} sky={project.sky} />
        <span className="absolute top-4 left-4 rounded-full bg-bone/85 px-3 py-1 text-xs font-semibold text-ink backdrop-blur">
          {kind}
        </span>
        <span className="absolute right-4 bottom-4 grid size-10 translate-y-2 place-items-center rounded-full bg-bone text-ink opacity-0 transition duration-300 group-hover:(translate-y-0 opacity-100)">
          <Icon name="arrow-up-right" className="size-5" />
        </span>
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <h3 className="font-serif text-2xl text-balance">{title}</h3>
        <p className="shrink-0 text-sm text-ash">
          {place}, {year}
        </p>
      </div>
    </a>
  );
}
