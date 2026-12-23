import { lazy } from 'react';
import { Link } from 'react-router-dom';
import interview from '../../assets/images/beingInterviewed.jpg';
import { DemoFrame } from '../../components/Demo';
import MediaEmbed from '../../components/MediaEmbed';
import PageShell from '../../components/PageShell';
import StoryLink from '../../components/StoryLink';
import { useCaseStudyMeta } from '../../components/useCaseStudyMeta';
import { aircraft, curatorDemo, study } from '../../data/aircraft';
import { demos } from '../../data/demos';
import './AircraftIdentifierAI.css';

const ArchiveExplorer = lazy(() => import('./ArchiveExplorer'));

const measures = [
  {
    name: 'Scans given the wrong row',
    before: '18 of 171',
    now: 'Those 18 go to the row with their exact number',
    how: 'Both matchers ran on the museum’s scan names and workbook. The exact number decided which was right. No curator checked the result.',
  },
  {
    name: 'Scans left for a person',
    before: 'Not listed',
    now: '56 of 171, each with a reason',
    how: 'The same run. The other 115 matched one row each.',
  },
  {
    name: 'Download needed to try it',
    before: '6.43 GB',
    now: '2.6 MB',
    how: 'The full repository against a clone of the code only. The full repository is still large.',
  },
  {
    name: 'Running it a second time',
    before: 'Every script starts over',
    now: 'All seven stages reused',
    how: 'Invented archive of 17 scans. The second catalog was identical.',
  },
  {
    name: 'Curator time',
    before: 'Not measured',
    now: 'Not measured',
    how: 'This needs a trial with museum staff.',
  },
];

export default function AircraftIdentifierAI() {
  useCaseStudyMeta(aircraft.title, aircraft.summary, aircraft.route);
  return (
    <PageShell
      title="Revisiting an aircraft photo archive"
      eyebrow="Applied research / 2024 and 2026"
      description="In 2024 our student team trained a model to find aircraft in museum photographs. Two years later I went back to the part that had been hardest to trust: the data around them."
      parent={{ to: '/MachineLearningProjects', label: 'Machine learning' }}
    >
      <dl className="case-overview">
        <div>
          <dt>Problem</dt>
          <dd>Scans, catalog rows, and results were joined by separate scripts with few checks.</dd>
        </div>
        <div>
          <dt>Approach</dt>
          <dd>One repeatable pipeline, whole-number matching, and a person deciding unclear cases.</dd>
        </div>
        <div>
          <dt>My role</dt>
          <dd>
            In 2024 I wrote the training code and nine of the ten tools. Two teammates wrote the
            catalog matcher. The 2026 pipeline is my follow-up.
          </dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd>Works on an invented archive. The museum has not adopted or reviewed it.</dd>
        </div>
      </dl>

      <section id="aircraft-demo" className="case-section" aria-labelledby="aircraft-demo-title">
        <p className="eyebrow">Demonstration</p>
        <h2 id="aircraft-demo-title">Compare the old and new workflows</h2>
        <DemoFrame
          status={demos.aircraft.status}
          label="Archive workflow comparison"
          note="Saved output from real runs of both matchers and the new pipeline on an invented archive. It includes hard cases on purpose and shows no museum material."
        >
          <ArchiveExplorer />
        </DemoFrame>
      </section>

      <section className="case-section archive-review" aria-labelledby="aircraft-review-title">
        <h2 id="aircraft-review-title">A person makes the final decision</h2>
        <p>
          The review page puts each scan beside its catalog row. A curator can search the records,
          accept or correct a suggestion, and export the decisions. The original row is always kept.{' '}
          <a className="text-link" href={curatorDemo} target="_blank" rel="noopener noreferrer">
            Try the review page <span aria-hidden="true">↗</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
        <img
          src={`${process.env.PUBLIC_URL}/projects/aircraft/review.webp`}
          alt="The review page with a list of invented records, one scan, and its suggested catalog fields"
          width="1280"
          height="800"
          loading="lazy"
        />
      </section>

      <section className="case-section" aria-labelledby="aircraft-measured-title">
        <h2 id="aircraft-measured-title">What was measured</h2>
        <div className="archive-table archive-measures">
          <table>
            <thead>
              <tr>
                <th scope="col">Measure</th>
                <th scope="col">2024</th>
                <th scope="col">Now</th>
                <th scope="col">How it was measured</th>
              </tr>
            </thead>
            <tbody>
              {measures.map(({ name, before, now, how }) => (
                <tr key={name}>
                  <th scope="row">{name}</th>
                  <td data-label="2024">{before}</td>
                  <td data-label="Now">{now}</td>
                  <td data-label="How">{how}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="case-columns">
          <div>
            <h3>Why rows were wrong</h3>
            <p>
              The old matcher looked for a number anywhere in the file name, so the row for 1901.5.8
              could also claim the scan of 1901.5.81. Its authors had already listed this in their
              to-do notes.
            </p>
          </div>
          <div>
            <h3>What this project found in the new code</h3>
            <p>
              Recording the demo above exposed a mistake in the first version of the pipeline. An
              edited row did not always reach the catalog, and a new restriction could be missed.
              Both cases are now fixed and tested.
            </p>
          </div>
        </div>
      </section>

      <section className="case-section" aria-labelledby="aircraft-study-title">
        <h2 id="aircraft-study-title">Does a vision model help?</h2>
        <div className="archive-table" role="group" aria-label="Study results" tabIndex={0}>
          <table>
            <caption>
              80 invented catalog cards with 312 fields stated and 88 left out. Qwen3-VL-2B ran on
              one computer, with no usage charge.
            </caption>
            <thead>
              <tr>
                <th scope="col">Method</th>
                <th scope="col">Correct</th>
                <th scope="col">Wrong</th>
                <th scope="col">Missed</th>
                <th scope="col">Filled in when missing</th>
                <th scope="col">Seconds per card</th>
              </tr>
            </thead>
            <tbody>
              {study.map(({ method, correct, wrong, missed, invented, seconds }) => (
                <tr key={method}>
                  <th scope="row">{method}</th>
                  <td>{correct}</td>
                  <td>{wrong}</td>
                  <td>{missed}</td>
                  <td>{invented}</td>
                  <td>{seconds}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="case-columns">
          <div>
            <h3>Yes, with a person checking</h3>
            <p>
              The model read almost every stated field, but it also filled in about a third of the
              fields that were not there. It is off by default, and each suggestion waits for a
              person.
            </p>
          </div>
          <div>
            <h3>What did not work</h3>
            <p>
              Checking answers against the OCR text removed only 3 of 30 bad answers. It catches
              invented text, but not real text in the wrong field. Combining the rules with the
              model did not clearly help either.
            </p>
          </div>
          <div>
            <h3>What this cannot show</h3>
            <p>
              The cards are typed, in English, and drawn by a program. Real cards have handwriting
              and damage. No real cards or hosted models were tested.
            </p>
          </div>
          <div>
            <h3>Confidence is not accuracy</h3>
            <p>
              The 2024 test results saved detection counts and confidence scores. They show what the
              model reported, not whether it was right, so they are not used as results here.
            </p>
          </div>
        </div>
      </section>

      <section className="case-section" aria-labelledby="aircraft-2024-title">
        <h2 id="aircraft-2024-title">The 2024 project</h2>
        <div className="case-columns">
          <div>
            <MediaEmbed
              src="https://www.youtube.com/embed/L8QHCNwK01g?si=K1i3XGflU49yBJ4m"
              title="Walkthrough of the 2024 tools and training"
            />
          </div>
          <div>
            <MediaEmbed
              src="https://www.youtube.com/embed/eLWxkoEQQEM?si=Xs98ybDqlvF4ecn6"
              title="CHCH News coverage of the project"
              poster={interview}
            />
          </div>
          <div>
            <h3>The research</h3>
            <p>
              Four Mohawk College students worked with the National Air Force Museum of Canada to
              find aircraft in its photographs. We trained YOLOv8 with PyTorch on one GPU, starting
              from random weights, with small Python scripts to prepare the images and labels.
            </p>
          </div>
          <div>
            <h3>The result</h3>
            <p>
              The first long run ended at 0.54 mAP50, a detection score where 1 is perfect, on its
              own validation images. Later runs used different images and classes, so their scores
              cannot be compared.
            </p>
          </div>
        </div>
        <div className="archive-story">
          <StoryLink
            chapter="research"
            label="Trained from scratch, on one GPU, with nobody to ask"
          />
        </div>
      </section>

      <section className="case-section" aria-labelledby="aircraft-next-title">
        <h2 id="aircraft-next-title">Still open</h2>
        <div className="case-columns">
          <div>
            <h3>Next</h3>
            <p>
              The museum still has to say which scans may be public. After that, the useful test is
              real cards with real curators, measuring their time and corrections.
            </p>
          </div>
          <div>
            <h3>Read more</h3>
            <p>
              The{' '}
              <a href={aircraft.url} target="_blank" rel="noopener noreferrer">
                repository<span className="sr-only"> (opens in a new tab)</span>
              </a>{' '}
              has the code, the full study, and the original 2024 documentation.
            </p>
          </div>
        </div>
      </section>
      <nav className="case-footer" aria-label="More projects">
        <Link className="text-link" to="/Projects">
          <span aria-hidden="true">←</span> All projects
        </Link>
        <Link className="text-link" to="/Nova">
          Next: Nova <span aria-hidden="true">→</span>
        </Link>
      </nav>
    </PageShell>
  );
}
