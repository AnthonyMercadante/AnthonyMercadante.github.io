import { useEffect, useState } from 'react';
import { novaReplay } from '../../data/novaReplay';

const last = novaReplay.length - 1;

export default function NovaReplay() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const step = novaReplay[index];

  useEffect(() => {
    if (!playing) return undefined;
    const timer = window.setTimeout(() => {
      if (index < last) setIndex(index + 1);
      if (index >= last - 1) setPlaying(false);
    }, step.seconds * 1000);
    return () => window.clearTimeout(timer);
  }, [playing, index, step.seconds]);

  const goTo = (next: number) => {
    setPlaying(false);
    setIndex(next);
  };

  return (
    <div className="demo-body nova-replay">
      <div className="demo-controls">
        <button
          type="button"
          className="demo-button demo-button-primary"
          onClick={() => {
            if (!playing && index === last) setIndex(0);
            setPlaying(!playing);
          }}
        >
          {playing ? 'Pause' : 'Play'}
        </button>
        <button
          type="button"
          className="demo-button"
          disabled={index === 0}
          onClick={() => goTo(index - 1)}
        >
          Back
        </button>
        <button
          type="button"
          className="demo-button"
          disabled={index === last}
          onClick={() => goTo(index + 1)}
        >
          Next
        </button>
        <button type="button" className="demo-button" onClick={() => goTo(0)}>
          Restart
        </button>
      </div>
      <ol className="nova-replay-steps" aria-label="Replay steps">
        {novaReplay.map(({ phase }, i) => (
          <li key={phase}>
            <button
              type="button"
              className="demo-button"
              aria-current={i === index ? 'step' : undefined}
              onClick={() => goTo(i)}
            >
              {i + 1}. {phase}
            </button>
          </li>
        ))}
      </ol>
      <div className="nova-replay-step" aria-live="polite" aria-atomic="true">
        <p className="nova-replay-state">
          Step {index + 1} of {novaReplay.length}. Nova is: <strong>{step.state}</strong>
        </p>
        <h3>{step.title}</h3>
        {step.transcript.length > 0 && (
          <dl className="nova-replay-transcript">
            {step.transcript.map(({ speaker, text }) => (
              <div key={text}>
                <dt>{speaker}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        )}
        {(step.input || step.output) && (
          <div className="demo-columns nova-replay-data">
            {step.input && (
              <div>
                <h4>What goes in</h4>
                <ul className="demo-list">
                  {step.input.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
            {step.output && (
              <div>
                <h4>What comes out</h4>
                <ul className="demo-list">
                  {step.output.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
        <p className="nova-replay-why">{step.why}</p>
      </div>
    </div>
  );
}
