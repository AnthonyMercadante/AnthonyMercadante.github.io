// Keep only the parts of CloudShift's public demo bundle that the case study shows.
// Usage: node scripts/trim-cloudshift-bundle.mjs <path to demo-bundle.json>
import { readFileSync, writeFileSync } from 'node:fs';

const bundle = JSON.parse(readFileSync(process.argv[2], 'utf8'));
if (!bundle.samples.every((sample) => sample.provenance.kind === 'synthetic'))
  throw new Error('Every published sample must be synthetic.');

const samples = bundle.samples.map((s) => ({
  id: s.id,
  title: s.title,
  summary: s.summary,
  readiness: s.scorecard.readiness,
  personDays: s.scorecard.effort.person_days,
  functions: s.functions.map((f) => ({ name: f.name, runtime: f.runtime })),
  mappings: s.trigger_mappings.map((m) => ({
    function: m.function,
    trigger: m.source_trigger,
    identifier: m.source_identifier,
    target: m.recommended_path,
    migrationClass: m.migration_class,
    differences: m.semantic_differences,
    manualSteps: m.manual_steps,
  })),
  risks: s.risks.map((r) => ({
    severity: r.severity,
    function: r.subject,
    message: r.message,
    remediation: r.remediation,
  })),
  unsupported: s.unsupported_cases.map((u) => ({ function: u.function, detail: u.detail })),
  iam: s.iam.functions.map((f) => ({
    function: f.function,
    roles: f.recommended_roles,
    manual: f.manual_items,
  })),
  excerpts: s.excerpts.map((e) => ({ file: e.file, content: e.content })),
  costs: s.cost_scenarios.map(({ scenario, estimate }) => ({
    id: scenario.id,
    title: scenario.title,
    description: scenario.description,
    assumptions: scenario.assumptions,
    status: estimate.status,
    totals: estimate.totals,
    low: estimate.low_volume_totals,
    high: estimate.high_volume_totals,
  })),
  validation: {
    terraform: s.validation.terraform.status,
    notValidated: s.validation.not_validated,
  },
}));

const output = {
  toolVersion: bundle.tool.version,
  pricesDated: bundle.price_catalog.catalog_version,
  samples,
};
const file = new URL('../src/data/cloudShiftBundle.json', import.meta.url);
writeFileSync(file, `${JSON.stringify(output, null, 2)}\n`);
