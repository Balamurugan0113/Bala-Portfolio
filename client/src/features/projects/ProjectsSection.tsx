import type { ReactNode } from 'react';
import { PROJECTS, type Project } from '@shared/const';
import FlowSection from '@/components/FlowSection';
import { BoardArt, ChatArt, LoadArt } from './ProjectArt';

export type SampleOpener = (project: Project, trigger: HTMLButtonElement) => void;

const screens: Record<string, ReactNode> = {
  'info-campus': (
    <img
      src="/info.webp"
      alt="INFO Campus sign-in screen"
      width={1024}
      height={640}
      loading="lazy"
      decoding="async"
    />
  ),
  'tn-scheme-assistant': <ChatArt />,
  loadx: <LoadArt />,
  'real-estate-crm': <BoardArt />,
  intelliq: (
    <img
      src="/intelliq.webp"
      alt="INTELLIQ home page"
      width={1024}
      height={640}
      loading="lazy"
      decoding="async"
    />
  ),
};

function ProjectActions({
  project,
  onOpenSample,
  plain,
}: {
  project: Project;
  onOpenSample: SampleOpener;
  plain?: boolean;
}) {
  const demo = project.links.demo;
  const github = project.links.github;
  const hasAny = Boolean(demo || github || project.hasSample);
  if (!hasAny) return null;

  const secondaryCls = plain ? 'txtlink' : 'btn';
  const buttons = (
    <>
      {demo && (
        <a
          className={plain ? 'txtlink' : 'btn main'}
          href={demo}
          target="_blank"
          rel="noopener noreferrer"
        >
          Live site
        </a>
      )}
      {github && (
        <a
          className={secondaryCls}
          href={github}
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub
        </a>
      )}
      {project.hasSample && (
        <button
          type="button"
          className={secondaryCls}
          onClick={(e) => onOpenSample(project, e.currentTarget)}
        >
          Sample code
        </button>
      )}
    </>
  );

  return plain ? buttons : <div className="acts">{buttons}</div>;
}

export function Films({ onOpenSample }: { onOpenSample: SampleOpener }) {
  const featured = PROJECTS.filter((p) => p.featured);

  return (
    <section className="scene" id="films" aria-label="Featured projects">
      <div className="pin">
        <div className="abs" id="reelTitle">
          <h2>
            Projects
            {Array.from({ length: 9 }, (_, i) => (
              <span
                key={i}
                aria-hidden="true"
                style={{
                  transform: `translateZ(${-(i + 1) * 3}px)`,
                  color: `rgb(${150 - i * 11},${100 - i * 7},${76 - i * 5})`,
                }}
              >
                Projects
              </span>
            ))}
          </h2>
        </div>
        {featured.map((project) => {
          const stackText =
            project.stack.length > 0
              ? `${project.stack.join(', ')}${project.team ? '. Team project.' : ''}`
              : project.team
                ? 'Team project.'
                : '';

          return (
            <article className="abs film" key={project.id}>
              <div className="scr">{screens[project.id]}</div>
              <div className="txt">
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                {stackText && <small>{stackText}</small>}
                <ProjectActions project={project} onOpenSample={onOpenSample} />
              </div>
            </article>
          );
        })}
        <div id="count">1 of {featured.length}</div>
      </div>
    </section>
  );
}

export function MoreWork({ onOpenSample }: { onOpenSample: SampleOpener }) {
  const more = PROJECTS.filter((p) => !p.featured);

  return (
    <FlowSection id="more" title="More work">
      {more.map((project) => (
        <div className="row tl" key={project.id}>
          <h3>{project.title}</h3>
          <p>{project.description}</p>
          <ProjectActions project={project} onOpenSample={onOpenSample} plain />
        </div>
      ))}
    </FlowSection>
  );
}
