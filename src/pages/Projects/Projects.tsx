import { Link } from 'react-router-dom';
import PageShell, { Tags } from '../../components/PageShell';
import StoryLink from '../../components/StoryLink';
import { featuredProjects, archiveCategories } from '../../data/projects';
import { openMemory } from '../../data/openMemory';
import { tikRune } from '../../data/tikRune';
import { nova } from '../../data/nova';
import { aircraft } from '../../data/aircraft';
import { cloudShift } from '../../data/cloudShift';
import { protein } from '../../data/protein';
import { Demo, demos } from '../../data/demos';
import { DemoLink } from '../../components/Demo';

const descriptions: Record<string, string> = {
  Nova: nova.summary,
  TikRune: tikRune.summary,
  OpenMemory: openMemory.summary,
  [cloudShift.name]: cloudShift.summary,
  [protein.name]: protein.summary,
  [aircraft.name]: aircraft.summary,
  'FlowChannel-XR': 'An open-channel water flow simulation for engineering education.',
  'nl2sql-poc': 'A proof of concept for natural language to SQL.',
  StockPeek: 'A command-line project for exploring financial data.',
};
const caseStudies: Record<string, string> = {
  Nova: nova.route,
  TikRune: tikRune.route,
  [cloudShift.name]: cloudShift.route,
  [protein.name]: protein.route,
  OpenMemory: openMemory.route,
  [aircraft.name]: aircraft.route,
  'FlowChannel-XR': '/OpenFlowMachine',
};

const projectDemos: Record<string, Demo> = {
  [nova.name]: demos.nova,
  [tikRune.name]: demos.tikRune,
  [cloudShift.name]: demos.cloudShift,
  [protein.name]: demos.protein,
  [aircraft.name]: demos.aircraft,
};

export default function Projects() {
  return (
    <PageShell
      title="Projects"
      eyebrow="Built / explored / archived"
      description="AI systems, business automation, and a growing record of experiments. The architecture, decisions, and work behind them."
    >
      <section aria-labelledby="open-source-heading">
        <div className="section-heading">
          <h2 id="open-source-heading" className="eyebrow">
            Featured work
          </h2>
          <span className="mono">{featuredProjects.length} projects</span>
        </div>
        <div className="repository-list">
          {featuredProjects.map(({ name, lang, tags, url, studio, chapter, privateRepo }, i) => (
            <article key={name} className="repository-row">
              <span className="entry-number" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <div className="repository-body">
                {name === openMemory.name || url.startsWith('/') ? (
                  <Link to={caseStudies[name]} className="repository-title">
                    <h3>{name}</h3>
                    <span aria-hidden="true">→</span>
                    <span className="sr-only"> case study</span>
                  </Link>
                ) : (
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="repository-title"
                  >
                    <h3>{name}</h3>
                    <span aria-hidden="true">↗</span>
                    <span className="sr-only">
                      {privateRepo ? ' research page' : ' on GitHub'} (opens in a new tab)
                    </span>
                  </a>
                )}
                <p>{descriptions[name]}</p>
                <Tags items={[lang, ...tags]} />
              </div>
              <div className="repository-context">
                {studio && <span className="studio-label">Raethexn Technologies</span>}
                {privateRepo && <span className="studio-label">In private development</span>}
                {name === openMemory.name && (
                  <a className="text-link" href={url} target="_blank" rel="noopener noreferrer">
                    Repository <span aria-hidden="true">↗</span>
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )}
                {caseStudies[name] && (
                  <Link className="text-link" to={caseStudies[name]}>
                    Case study <span aria-hidden="true">→</span>
                  </Link>
                )}
                {projectDemos[name] && <DemoLink demo={projectDemos[name]} />}
                {chapter && <StoryLink chapter={chapter} variant="inline" />}
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="project-collections" aria-labelledby="collections-heading">
        <div className="section-heading">
          <h2 id="collections-heading" className="eyebrow">
            Project archive
          </h2>
          <span>Choose a thread</span>
        </div>
        <div className="collection-index">
          {archiveCategories.map(({ title, route, imageUrl, chapter }) => (
            <article key={route}>
              <Link to={route} className="collection-index-link">
                <img src={imageUrl} alt="" width="56" height="56" loading="lazy" />
                <h3>{title}</h3>
                <span aria-hidden="true">↗</span>
              </Link>
              <StoryLink chapter={chapter} variant="inline" />
            </article>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
