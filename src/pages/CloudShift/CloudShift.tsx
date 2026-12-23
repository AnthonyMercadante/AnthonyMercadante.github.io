import { lazy } from 'react';
import { Link } from 'react-router-dom';
import PageShell from '../../components/PageShell';
import { DemoFrame } from '../../components/Demo';
import { useCaseStudyMeta } from '../../components/useCaseStudyMeta';
import { demos } from '../../data/demos';
import { cloudShift } from '../../data/cloudShift';
import './CloudShift.css';

const MigrationExplorer = lazy(() => import('./MigrationExplorer'));

const story = [
  {
    title: 'How it works',
    text: 'CloudShift reads SAM, CloudFormation, Serverless Framework, and synthesized CDK files, along with the Python source. It builds one description of the functions and triggers, maps each trigger to a Google Cloud service, and writes the plan from that. It never calls AWS or Google Cloud, so the code stays on the engineer’s machine.',
  },
  {
    title: 'How it is checked',
    text: 'The project has 254 automated tests, strict type checks, and linting in continuous integration. For these samples, the Terraform was validated and the Python adapters were parsed. Nothing was applied, run, or deployed.',
  },
  {
    title: 'The main trade-off',
    text: 'The tool stops when a choice depends on how a system is used. DynamoDB Streams, for example, has two reasonable targets. CloudShift explains both and leaves the choice to an engineer. That makes it less automatic, but its plan does not hide a guess.',
  },
  {
    title: 'Known limits',
    text: 'Adapters are generated for Python only. The samples are small, so they do not show how the tool performs on a large production repository. It does not detect Lambda@Edge or Step Functions in templates.',
  },
];

export default function CloudShift() {
  useCaseStudyMeta(
    `${cloudShift.name} — ${cloudShift.subtitle}`,
    cloudShift.summary,
    cloudShift.route,
  );
  return (
    <PageShell
      title={cloudShift.name}
      eyebrow="Cloud engineering / Raethexn Technologies"
      description={cloudShift.subtitle}
      parent={{ to: '/Projects', label: 'Projects' }}
    >
      <dl className="case-overview">
        <div>
          <dt>Problem</dt>
          <dd>Moving Lambda functions changes triggers, access, retries, and cost together.</dd>
        </div>
        <div>
          <dt>Approach</dt>
          <dd>Read the code, draft the parts with a clear answer, and flag the rest.</dd>
        </div>
        <div>
          <dt>My role</dt>
          <dd>I designed and built the analysis, code generation, and cost model.</dd>
        </div>
        <div>
          <dt>Result</dt>
          <dd>A working command-line tool that produces a plan for an engineer to review.</dd>
        </div>
      </dl>

      <section
        id="cloudshift-demo"
        className="case-section"
        aria-labelledby="cloudshift-demo-title"
      >
        <p className="eyebrow">Demonstration</p>
        <h2 id="cloudshift-demo-title">Inspect a migration plan</h2>
        <DemoFrame
          status={demos.cloudShift.status}
          label="CloudShift migration explorer"
          note="Saved output from CloudShift, run on five synthetic applications. This page does not run the tool or connect to a cloud account."
        >
          <MigrationExplorer />
        </DemoFrame>
      </section>

      <section className="case-section" aria-labelledby="cloudshift-story-title">
        <p className="eyebrow">Engineering</p>
        <h2 id="cloudshift-story-title">Design and verification</h2>
        <div className="case-columns">
          {story.map(({ title, text }) => (
            <div key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>
      <nav className="case-footer" aria-label="More projects">
        <Link className="text-link" to="/Projects">
          <span aria-hidden="true">←</span> All projects
        </Link>
        <Link className="text-link" to="/ProteinViewer">
          Next: Protein structure viewer <span aria-hidden="true">→</span>
        </Link>
      </nav>
    </PageShell>
  );
}
