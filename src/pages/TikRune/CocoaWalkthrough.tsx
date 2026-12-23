import { useState } from 'react';
import {
  assess,
  companies,
  event,
  evidence,
  industries,
  OutcomeId,
  outcomes,
  verdictText,
} from '../../data/cocoaScenario';

const stages = ['Event', 'Industries', 'Companies', 'Evidence', 'Thesis'];
const allRecords = evidence.map(({ id }) => id);

export default function CocoaWalkthrough() {
  const [stage, setStage] = useState(0);
  const [outcomeId, setOutcomeId] = useState<OutcomeId>('shortage');
  const [included, setIncluded] = useState(allRecords);
  const outcome = outcomes.find(({ id }) => id === outcomeId)!;

  const reset = () => {
    setStage(0);
    setOutcomeId('shortage');
    setIncluded(allRecords);
  };
  const toggle = (id: string) =>
    setIncluded(included.includes(id) ? included.filter((item) => item !== id) : [...included, id]);

  return (
    <div className="demo-body">
      <ol className="demo-controls" aria-label="Research steps">
        {stages.map((name, i) => (
          <li key={name}>
            <button
              type="button"
              className="demo-button"
              aria-current={i === stage ? 'step' : undefined}
              onClick={() => setStage(i)}
            >
              {i + 1}. {name}
            </button>
          </li>
        ))}
      </ol>

      {stage > 1 && (
        <div className="demo-block" role="group" aria-label="Possible outcome">
          <p className="demo-note">Choose an outcome to test:</p>
          <div className="demo-controls">
            {outcomes.map(({ id, name }) => (
              <button
                key={id}
                type="button"
                className="demo-button"
                aria-pressed={id === outcomeId}
                onClick={() => setOutcomeId(id)}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="demo-block cocoa-stage" aria-live="polite">
        {stage === 0 && (
          <>
            <h3>{event.title}</h3>
            <p>{event.text}</p>
            <p>The research question: which businesses would this change, and for how long?</p>
          </>
        )}
        {stage === 1 && (
          <>
            <h3>The effect moves through three industries</h3>
            <ol className="demo-list">
              {industries.map(({ name, effect }) => (
                <li key={name}>
                  <h4>{name}</h4>
                  <p>{effect}</p>
                </li>
              ))}
            </ol>
          </>
        )}
        {stage === 2 && (
          <>
            <h3>Who is exposed if “{outcome.name.toLowerCase()}”?</h3>
            <dl className="demo-list">
              {companies.map((company) => (
                <div key={company}>
                  <dt>{company}</dt>
                  <dd>{outcome.exposure[company]}</dd>
                </div>
              ))}
            </dl>
            <p className="demo-note">
              Exposure means the business could change. It does not say whether a share price will
              rise or fall.
            </p>
          </>
        )}
        {stage === 3 && (
          <>
            <h3>What do the records say about this outcome?</h3>
            <p>Clear a record to see whether the thesis depends on it.</p>
            <ul className="demo-list">
              {evidence.map(({ id, source, text, readings }) => (
                <li key={id}>
                  <label className="cocoa-record">
                    <input
                      type="checkbox"
                      checked={included.includes(id)}
                      onChange={() => toggle(id)}
                    />
                    <span>
                      <strong>{source}</strong>
                      {text}
                    </span>
                    <span
                      className={
                        readings[outcomeId] === 'supports'
                          ? 'demo-good'
                          : readings[outcomeId] === 'challenges'
                            ? 'demo-warn'
                            : ''
                      }
                    >
                      {readings[outcomeId] === 'neutral'
                        ? 'Says little either way'
                        : readings[outcomeId] === 'supports'
                          ? 'Supports'
                          : 'Challenges'}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </>
        )}
        {stage === 4 && (
          <>
            <h3>{outcome.thesis}</h3>
            <p>
              <strong>{verdictText[assess(outcomeId, included).verdict]}</strong>
            </p>
            <p>What is still unknown: {outcome.uncertainty}</p>
            <div className="cocoa-table">
              <table>
                <caption>
                  All three outcomes, using {included.length} of {evidence.length} records
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Outcome</th>
                    <th scope="col">For</th>
                    <th scope="col">Against</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {outcomes.map(({ id, name }) => {
                    const { supports, challenges, verdict } = assess(id, included);
                    return (
                      <tr key={id}>
                        <th scope="row">{name}</th>
                        <td>{supports}</td>
                        <td>{challenges}</td>
                        <td className="cocoa-verdict">{verdict}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="demo-note">
              The counts show what each record says. They are not a score, a probability, or advice.
            </p>
          </>
        )}
      </div>

      <div className="demo-controls cocoa-nav">
        <button
          type="button"
          className="demo-button"
          disabled={stage === 0}
          onClick={() => setStage(stage - 1)}
        >
          Back
        </button>
        <button
          type="button"
          className="demo-button demo-button-primary"
          disabled={stage === stages.length - 1}
          onClick={() => setStage(stage + 1)}
        >
          Next step
        </button>
        <button type="button" className="demo-button" onClick={reset}>
          Reset
        </button>
      </div>
    </div>
  );
}
