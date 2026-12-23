import React, { Suspense } from 'react';
import { Link } from 'react-router-dom';
import { Demo, demos, demoStatuses, DemoStatusKind } from '../data/demos';
import './Demo.css';

export function DemoStatus({ status }: { status: DemoStatusKind }) {
  return <span className={`demo-status demo-status-${status}`}>{demoStatuses[status].label}</span>;
}

/** The one call to action used wherever a project offers a demo. */
export function DemoLink({ demo }: { demo: Demo }) {
  return (
    <span className="demo-link">
      <Link className="text-link" to={demo.to} aria-label={`Try demo: ${demo.project}`}>
        Try demo <span aria-hidden="true">→</span>
      </Link>
      <DemoStatus status={demo.status} />
    </span>
  );
}

export function DemoIndex() {
  return (
    <section className="demo-index" aria-labelledby="demo-index-title">
      <div className="section-heading">
        <h2 id="demo-index-title" className="eyebrow">
          Try the work
        </h2>
        <span>No account needed</span>
      </div>
      <ul>
        {Object.values(demos).map((demo) => (
          <li key={demo.to}>
            <DemoStatus status={demo.status} />
            <Link to={demo.to}>
              <h3>{demo.title}</h3>
              <span aria-hidden="true">→</span>
            </Link>
            <p>
              <strong>{demo.project}.</strong> {demo.summary}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

class DemoBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

interface DemoFrameProps {
  status: DemoStatusKind;
  /** What is invented, saved or real in this demo. */
  note: string;
  label: string;
  children: React.ReactNode;
}

/** Status, disclosure, loading and failure states shared by every demo. */
export function DemoFrame({ status, note, label, children }: DemoFrameProps) {
  return (
    <div className="demo-frame" role="region" aria-label={label}>
      <div className="demo-disclosure">
        <DemoStatus status={status} />
        <p>{note}</p>
      </div>
      <DemoBoundary
        fallback={
          <p className="demo-message" role="alert">
            This demo couldn’t load. The rest of the page still works, and reloading may fix it.
          </p>
        }
      >
        <Suspense
          fallback={
            <p className="demo-message" role="status">
              Loading the demo…
            </p>
          }
        >
          {children}
        </Suspense>
      </DemoBoundary>
    </div>
  );
}
