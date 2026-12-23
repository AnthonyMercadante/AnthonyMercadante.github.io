import { useState } from 'react';
import bundle from '../../data/cloudShiftBundle.json';

type Totals = { aws_usd: number; gcp_usd: number } | null;

const triggerNames: Record<string, string> = {
  api_gateway_http: 'API Gateway HTTP',
  sqs: 'SQS queue',
  sns: 'SNS topic',
  s3: 'S3 object event',
  cloudwatch_scheduled: 'CloudWatch schedule',
  dynamodb_streams: 'DynamoDB Streams',
  cognito: 'Cognito hook',
};
const costGaps: Record<string, string> = {
  missing_input: 'No total. The handler’s duration has not been measured.',
  missing_price: 'No total. No official price was found for one of the services.',
  not_comparable: 'No total. Some functions have no agreed target yet.',
};
const views = ['Mapping', 'Generated files', 'Risks and access', 'Cost and effort'];
const usd = (value: number) =>
  value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });

export default function MigrationExplorer() {
  const [sampleId, setSampleId] = useState(bundle.samples[0].id);
  const [view, setView] = useState(0);
  const [mappingIndex, setMappingIndex] = useState(0);
  const [fileIndex, setFileIndex] = useState(0);
  const sample = bundle.samples.find(({ id }) => id === sampleId)!;
  const mapping = sample.mappings[mappingIndex];
  const excerpt = sample.excerpts[fileIndex];

  /** A function is blocked by its own risks even when its trigger has a clear target. */
  const statusOf = (item: { function: string; migrationClass: string }) => {
    if (sample.risks.some((r) => r.function === item.function && r.severity === 'blocker'))
      return 'Blocked';
    return item.migrationClass === 'recommended' ? 'Planned, needs review' : 'Manual';
  };
  const chooseSample = (id: string) => {
    setSampleId(id);
    setMappingIndex(0);
    setFileIndex(0);
  };

  return (
    <div className="demo-body">
      <label className="demo-field">
        Sample application
        <select value={sampleId} onChange={(event) => chooseSample(event.target.value)}>
          {bundle.samples.map(({ id, title }) => (
            <option key={id} value={id}>
              {title}
            </option>
          ))}
        </select>
      </label>
      <p className="cloudshift-summary" aria-live="polite">
        {sample.summary}{' '}
        <strong className={sample.readiness === 'blocked' ? 'demo-warn' : 'demo-good'}>
          {sample.readiness === 'blocked'
            ? 'Result: blocked until an engineer decides.'
            : 'Result: ready for an engineer to review.'}
        </strong>
      </p>
      <div className="demo-controls" role="group" aria-label="Part of the migration plan">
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

      <div className="demo-block" role="region" aria-label={views[view]}>
        {view === 0 && (
          <div className="demo-columns">
            <div>
              <h3>AWS trigger to Google Cloud</h3>
              <ul className="cloudshift-mappings">
                {sample.mappings.map((item, i) => (
                  <li key={`${item.function}-${item.identifier}`}>
                    <button
                      type="button"
                      className="demo-button"
                      aria-pressed={i === mappingIndex}
                      onClick={() => setMappingIndex(i)}
                    >
                      <strong>{item.function}</strong>
                      <span>
                        {triggerNames[item.trigger] ?? item.trigger}
                        {item.identifier && `: ${item.identifier}`}
                      </span>
                      <span className={statusOf(item).startsWith('Planned') ? '' : 'demo-warn'}>
                        {statusOf(item)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div aria-live="polite">
              <h3>{mapping.target}</h3>
              <p className="demo-note">
                {mapping.migrationClass === 'recommended'
                  ? 'The tool found a target and generated a starting point.'
                  : 'The tool lists options but generates nothing for this trigger.'}
              </p>
              {mapping.differences.length > 0 && (
                <details open>
                  <summary>What would behave differently</summary>
                  <ul className="demo-list">
                    {mapping.differences.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </details>
              )}
              {mapping.manualSteps.length > 0 && (
                <details>
                  <summary>What an engineer still has to do</summary>
                  <ul className="demo-list">
                    {mapping.manualSteps.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
          </div>
        )}

        {view === 1 && (
          <>
            <label className="demo-field">
              Generated file
              <select
                value={fileIndex}
                onChange={(event) => setFileIndex(Number(event.target.value))}
              >
                {sample.excerpts.map(({ file }, i) => (
                  <option key={file} value={i}>
                    {file}
                  </option>
                ))}
              </select>
            </label>
            <pre className="cloudshift-code" tabIndex={0} aria-label={`Excerpt of ${excerpt.file}`}>
              <code>{excerpt.content}</code>
            </pre>
            <p className="demo-note">
              This is an excerpt.{' '}
              {sample.validation.terraform === 'passed' &&
                'The generated Terraform passed “terraform validate”. '}
              {sample.validation.notValidated.join(' ')}
            </p>
          </>
        )}

        {view === 2 && (
          <div className="demo-columns">
            <div>
              <h3>Risks</h3>
              {sample.risks.length === 0 ? (
                <p>The tool raised no risk flags. Each mapping still lists manual steps.</p>
              ) : (
                <ul className="demo-list">
                  {sample.risks.map((risk) => (
                    <li key={risk.function + risk.message}>
                      <strong className="demo-warn">
                        {risk.severity === 'blocker' ? 'Blocker' : 'Manual work'}
                      </strong>{' '}
                      <strong>{risk.function}</strong>
                      <p>{risk.message}</p>
                      <p className="demo-note">{risk.remediation}</p>
                    </li>
                  ))}
                </ul>
              )}
              {sample.unsupported.length > 0 && (
                <>
                  <h4>Not generated</h4>
                  <ul className="demo-list">
                    {sample.unsupported.map((item) => (
                      <li key={item.function + item.detail}>
                        <strong>{item.function}</strong>
                        <p>{item.detail}</p>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
            <div>
              <h3>Suggested access roles</h3>
              <ul className="demo-list">
                {sample.iam.map((item) => (
                  <li key={item.function}>
                    <strong>{item.function}</strong>
                    {item.roles.map((role) => (
                      <code key={role}>{role}</code>
                    ))}
                    {item.roles.length === 0 && <p>No role suggested.</p>}
                    {item.manual.map((text) => (
                      <p key={text}>Manual: {text}</p>
                    ))}
                  </li>
                ))}
              </ul>
              <p className="demo-note">
                Roles come from the triggers and the AWS clients named in the code. The tool does
                not read the original AWS policies.
              </p>
            </div>
          </div>
        )}

        {view === 3 && (
          <>
            <h3>Modelled monthly cost</h3>
            <ul className="demo-list">
              {sample.costs.map((cost) => {
                const totals = cost.totals as Totals;
                const low = cost.low as Totals;
                const high = cost.high as Totals;
                return (
                  <li key={cost.id} className="demo-columns">
                    <div>
                      <h4>{cost.title}</h4>
                      <p>{cost.description}</p>
                    </div>
                    {totals && low && high ? (
                      <dl className="cloudshift-cost">
                        <div>
                          <dt>AWS</dt>
                          <dd>{usd(totals.aws_usd)}</dd>
                          <dd className="demo-note">
                            {usd(low.aws_usd)} to {usd(high.aws_usd)}
                          </dd>
                        </div>
                        <div>
                          <dt>Google Cloud</dt>
                          <dd>{usd(totals.gcp_usd)}</dd>
                          <dd className="demo-note">
                            {usd(low.gcp_usd)} to {usd(high.gcp_usd)}
                          </dd>
                        </div>
                      </dl>
                    ) : (
                      <p className="demo-warn">{costGaps[cost.status]}</p>
                    )}
                  </li>
                );
              })}
            </ul>
            <p className="demo-note">
              Ranges show half and double the assumed traffic. Prices are public list prices in US
              dollars, dated {bundle.pricesDated}. This is not a bill, a quote, or a savings claim.
              It leaves out logging, databases, networking, discounts, and the migration work.
            </p>
            <details>
              <summary>Usage assumptions</summary>
              <ul className="demo-list">
                {sample.costs[0].assumptions.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </details>
            <div className="demo-block">
              <h3>Engineering effort</h3>
              <p>
                About {sample.personDays.low} to {sample.personDays.high} person-days. The range is
                a planning assumption based on the risks and manual steps. Nobody measured it.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
