import { useState } from 'react';
import {
  followed,
  legacySteps,
  matchText,
  previewUrl,
  rightsText,
  RunId,
  runs,
  StageId,
  stageError,
  stageInputs,
  stages,
  stageStatus,
  statusText,
} from '../../data/aircraft';

const views = ['The 2024 steps', 'The pipeline now', 'Follow one scan'];

function LegacyView() {
  return (
    <>
      <h3>Five jobs, each started by hand</h3>
      <p>Someone had to know the order, edit the paths, and check each result.</p>
      <ol className="demo-list archive-steps">
        {legacySteps.map(({ name, text }, i) => (
          <li key={name}>
            <h4>
              {i + 1}. {name}
            </h4>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </>
  );
}

function PipelineView() {
  const [runId, setRunId] = useState<RunId>('first');
  const [stageId, setStageId] = useState<StageId>('match');
  const stage = stages.find(({ id }) => id === stageId)!;
  const inputs = stageInputs(stageId);
  const error = stageError(runId, stageId);
  const choose = (id: RunId) => {
    setRunId(id);
    const failed = stages.find((item) => stageStatus(id, item.id) === 'failed');
    if (failed) setStageId(failed.id);
  };
  return (
    <>
      <h3>One command, seven stages</h3>
      <p>Choose a situation, then a stage. The runs happened in this order.</p>
      <div className="demo-controls archive-runs" role="group" aria-label="Situation">
        {runs.map(({ id, name }) => (
          <button
            key={id}
            type="button"
            className="demo-button"
            aria-pressed={id === runId}
            onClick={() => choose(id)}
          >
            {name}
          </button>
        ))}
      </div>
      <p aria-live="polite">{runs.find(({ id }) => id === runId)!.text}</p>
      <ol className="archive-stages" aria-label="Stages">
        {stages.map(({ id, name }) => {
          const status = stageStatus(runId, id);
          return (
            <li key={id}>
              <button
                type="button"
                className="demo-button"
                aria-pressed={id === stageId}
                onClick={() => setStageId(id)}
              >
                {name}
                <span className={`archive-${status}`}>{statusText[status]}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <div className="archive-detail" aria-live="polite">
        <h4>{stage.name}</h4>
        <p>{stage.text}</p>
        <p>
          Reads: {stage.input ?? inputs.join(', ')}.{' '}
          {error && <span className="demo-warn">Message: {error}</span>}
        </p>
      </div>
    </>
  );
}

function ScanView() {
  const [index, setIndex] = useState(0);
  const { scan } = followed[index];
  const number = (row: string) => <code>{row}</code>;
  const suggestions = scan.suggestions.filter(({ status }) => status === 'observed');
  return (
    <>
      <h3>The same scan, both ways</h3>
      <label className="demo-field archive-select">
        Scan to follow
        <select value={index} onChange={(event) => setIndex(Number(event.target.value))}>
          {followed.map(({ reason }, i) => (
            <option key={reason} value={i}>
              {reason}
            </option>
          ))}
        </select>
      </label>
      <p className="archive-file">
        <code>{scan.path}</code>
      </p>
      <div className="demo-columns" aria-live="polite">
        <div>
          <h4>The 2024 matcher</h4>
          <p>
            {scan.legacyRow ? (
              <>Attached the row numbered {number(scan.legacyRow)}.</>
            ) : (
              'Attached no row.'
            )}
          </p>
          <p>It gave no reason and did not check the image or its rights.</p>
        </div>
        <div>
          <h4>The pipeline now</h4>
          <dl className="archive-facts">
            <div>
              <dt>Match</dt>
              <dd>
                <strong className={scan.status === 'matched' ? 'demo-good' : 'demo-warn'}>
                  {matchText[scan.status]}
                </strong>
                {scan.status === 'matched' ? <>: {number(scan.rows[0])}</> : <>. {scan.note}</>}
              </dd>
            </div>
            <div>
              <dt>File</dt>
              <dd>
                {scan.problem
                  ? 'The image cannot be opened, so it goes to review.'
                  : scan.sameFileAs.length
                    ? 'Opens. An identical copy was found in another folder.'
                    : 'Opens. No identical copy.'}
              </dd>
            </div>
            <div>
              <dt>Rights</dt>
              <dd>{rightsText[scan.rights]}</dd>
            </div>
            {suggestions.length > 0 && (
              <div>
                <dt>Suggested from the text on the scan</dt>
                <dd>
                  <ul>
                    {suggestions.map(({ field, value, evidence }) => (
                      <li key={field}>
                        {field}: {value} <span className="archive-quote">from “{evidence}”</span>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            )}
          </dl>
        </div>
      </div>
      {scan.preview && (
        <img
          className="archive-preview"
          src={previewUrl(scan.preview)}
          alt="Invented scan: a simple drawing of an aircraft above typed text"
          width="1200"
          height="800"
          loading="lazy"
        />
      )}
    </>
  );
}

export default function ArchiveExplorer() {
  const [view, setView] = useState(0);
  const View = [LegacyView, PipelineView, ScanView][view];
  return (
    <div className="demo-body archive-demo">
      <div className="demo-controls" role="group" aria-label="View">
        {views.map((name, i) => (
          <button
            key={name}
            type="button"
            className="demo-button"
            aria-pressed={i === view}
            onClick={() => setView(i)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="demo-block">
        <View />
      </div>
    </div>
  );
}
