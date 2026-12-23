import { lazy } from 'react';
import { Link } from 'react-router-dom';
import PageShell from '../../components/PageShell';
import { DemoFrame } from '../../components/Demo';
import { useCaseStudyMeta } from '../../components/useCaseStudyMeta';
import { demos } from '../../data/demos';
import { tikRune } from '../../data/tikRune';
import './TikRune.css';

const CocoaWalkthrough = lazy(() => import('./CocoaWalkthrough'));

export default function TikRune() {
  useCaseStudyMeta(tikRune.name, tikRune.summary, tikRune.route);
  return (
    <PageShell
      title={tikRune.name}
      eyebrow="Raethexn Technologies / In private development"
      description={tikRune.thesis}
      parent={{ to: '/Projects', label: 'Projects' }}
    >
      <dl className="case-overview">
        <div>
          <dt>Problem</dt>
          <dd>News reaches investors without the steps that connect it to a business.</dd>
        </div>
        <div>
          <dt>Approach</dt>
          <dd>Trace each effect, compare outcomes, and keep evidence on both sides.</dd>
        </div>
        <div>
          <dt>My role</dt>
          <dd>I am building TikRune at Raethexn Technologies.</dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd>In private development. This page is separate from the application.</dd>
        </div>
      </dl>

      <section id="tikrune-demo" className="case-section" aria-labelledby="tikrune-demo-title">
        <p className="eyebrow">Demonstration</p>
        <h2 id="tikrune-demo-title">What would a cocoa shortage change?</h2>
        <DemoFrame
          status={demos.tikRune.status}
          label="Cocoa research walkthrough"
          note="An invented scenario with invented records and generic companies. It is not live research or investment advice."
        >
          <CocoaWalkthrough />
        </DemoFrame>
      </section>

      <section className="case-section" aria-labelledby="tikrune-limits-title">
        <h2 id="tikrune-limits-title">What this example leaves out</h2>
        <div className="case-columns">
          <div>
            <h3>Limits</h3>
            <p>
              Five short records cannot settle a real question. The example gives every record equal
              standing, while real research has to ask how reliable, recent, and independent each
              source is.
            </p>
          </div>
          <div>
            <h3>Read more</h3>
            <p>
              The studio’s{' '}
              <a href={tikRune.url} target="_blank" rel="noopener noreferrer">
                TikRune research page<span className="sr-only"> (opens in a new tab)</span>
              </a>{' '}
              describes the project itself.
            </p>
          </div>
        </div>
      </section>
      <nav className="case-footer" aria-label="More projects">
        <Link className="text-link" to="/Projects">
          <span aria-hidden="true">←</span> All projects
        </Link>
        <Link className="text-link" to="/CloudShift">
          Next: CloudShift <span aria-hidden="true">→</span>
        </Link>
      </nav>
    </PageShell>
  );
}
