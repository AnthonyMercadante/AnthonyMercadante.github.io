import saved from './aircraftRuns.json';

/** Copy and results for the aircraft archive case study. Saved runs come from scripts/record-aircraft-demo.py. */
export const aircraft = {
  name: 'AircraftIdentificationAI',
  title: 'Aircraft photo archive',
  route: '/AircraftIdentifierAI',
  url: 'https://github.com/AnthonyMercadante/AircraftIdentificationAI',
  summary:
    'A 2024 student research project with a museum photo archive, revisited in 2026 with a repeatable pipeline, a review page, and a measured test of a vision model.',
};

export type RunId = keyof typeof saved.runs;
export type StageId = keyof typeof saved.depends;
export type StageStatus = 'done' | 'reused' | 'failed' | 'blocked';

export const statusText: Record<StageStatus, string> = {
  done: 'Ran',
  reused: 'Reused',
  failed: 'Failed',
  blocked: 'Blocked',
};

export const runs: { id: RunId; name: string; text: string }[] = [
  { id: 'first', name: 'First run', text: 'Nothing is saved yet, so every stage runs.' },
  {
    id: 'again',
    name: 'Run it again',
    text: 'Nothing changed. Every saved result is reused, and the catalog file is identical.',
  },
  {
    id: 'edited',
    name: 'Correct a row',
    text: 'One description in the workbook was corrected. The stages that read the workbook run again. Suggestions are reused because the previews came out the same.',
  },
  {
    id: 'broken',
    name: 'Break the rights file',
    text: 'The rights file now has a typing mistake. The stages that need it stop, and the last good catalog stays in place.',
  },
  {
    id: 'resumed',
    name: 'Fix it and resume',
    text: 'The mistake is corrected and the same command runs again. The saved results are still valid, so no work is repeated.',
  },
];

export const stages: { id: StageId; name: string; text: string; input?: string }[] = [
  {
    id: 'inventory',
    name: 'Inventory',
    text: 'Records a checksum for each scan, finds identical files, and checks that images open.',
    input: 'the scans',
  },
  {
    id: 'metadata',
    name: 'Metadata',
    text: 'Reads every catalog row and keeps its original text, sheet, and row number.',
    input: 'the workbook',
  },
  {
    id: 'rights',
    name: 'Rights',
    text: 'Reads which records a person has approved. Anything not listed stays private.',
    input: 'the rights file',
  },
  {
    id: 'match',
    name: 'Match',
    text: 'Links scans to rows by their whole number and leaves unclear cases for a person.',
  },
  {
    id: 'previews',
    name: 'Previews',
    text: 'Makes small copies of approved, matched scans. The originals are never changed.',
  },
  {
    id: 'enrichment',
    name: 'Suggestions',
    text: 'Suggests catalog fields and keeps the line of text behind each one.',
  },
  {
    id: 'catalog',
    name: 'Catalog',
    text: 'Combines the results, lists what needs review, and writes the files a curator opens.',
  },
];

export const stageStatus = (run: RunId, stage: StageId) =>
  saved.runs[run].stages[stage] as StageStatus;
export const stageError = (run: RunId, stage: StageId) => {
  const errors: Partial<Record<StageId, string>> = saved.runs[run].errors;
  return errors[stage]?.replace(/^\w+Error: /, '');
};
export const stageInputs = (stage: StageId) => {
  const before: string[] = saved.depends[stage];
  return before.map((id) => stages.find((item) => item.id === id)!.name);
};

export const legacySteps = [
  {
    name: 'Convert the images',
    text: 'A script copied scans into another format. Two scans with the same name and different types became one file.',
  },
  {
    name: 'Match the catalog',
    text: 'A script compared file names with the workbook and printed the pairs. It did not record which row each answer came from.',
  },
  {
    name: 'Label the aircraft',
    text: 'One script drew boxes with an earlier model. Another rewrote the label files in place.',
  },
  {
    name: 'Split the dataset',
    text: 'A script copied images into training, validation, and test folders inside the repository.',
  },
  {
    name: 'Train the detector',
    text: 'The settings were edited in the code, and the dataset path pointed to one computer.',
  },
];

export interface Scan {
  path: string;
  legacyRow: string;
  status: string;
  rows: string[];
  note: string;
  problem: string;
  rights: string;
  preview: string;
  sameFileAs: string[];
  suggestions: { field: string; status: string; value: string; evidence: string }[];
}
const allScans: Scan[] = saved.scans;

/** The scans worth following, with the reason each one is hard. */
export const followed = [
  ['box-1/1901-5-81-Front-600x400@100dpi.png', 'A number that contains another number'],
  ['box-1/1901.5.2b-Front-600x400@100dpi.png', 'One part of a set'],
  ['box-1/1901.5.1-Front-600x400@100dpi.png', 'A scan with an identical copy'],
  ['box-1/1902.1.4-Front-600x400@100dpi.png', 'Two rows with the same number'],
  ['box-2/1903.2.1-Front-600x400@100dpi.png', 'Only the parts are in the catalog'],
  ['box-1/1901.5.9-Front-600x400@100dpi.png', 'A restricted record'],
  ['box-2/1903.2.1b-Front-600x400@100dpi.png', 'A damaged file'],
  ['box-2/loose photo.png', 'A file with no number'],
].map(([path, reason]) => ({ reason, scan: allScans.find((scan) => scan.path === path)! }));

export const matchText: Record<string, string> = {
  matched: 'Matched to one row',
  conflict: 'Sent to review',
  set_only: 'Sent to review',
  unmatched: 'Sent to review',
  unreadable: 'Sent to review',
};
export const rightsText: Record<string, string> = {
  approved: 'Approved, so a preview may be made',
  restricted: 'Restricted, so no preview is made',
  unknown: 'No decision yet, so no preview is made',
  '': 'No record, so no preview is made',
};

/** docs/enrichment-study.md, second test: 80 invented cards, 312 stated fields, 88 missing ones. */
export const study = [
  { method: 'OCR and rules', correct: 187, wrong: 0, missed: 125, invented: 6, seconds: '1.16' },
  { method: 'Vision model', correct: 311, wrong: 1, missed: 0, invented: 29, seconds: '2.75' },
  { method: 'Checked model', correct: 310, wrong: 1, missed: 1, invented: 26, seconds: '3.91' },
  { method: 'Rules, then model', correct: 311, wrong: 0, missed: 1, invented: 26, seconds: '3.91' },
];

export const curatorDemo = `${process.env.PUBLIC_URL}/demos/aircraft/index.html`;
export const previewUrl = (name: string) => `${process.env.PUBLIC_URL}/demos/aircraft/${name}`;
