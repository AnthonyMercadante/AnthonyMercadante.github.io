/** How much of a demo is real. Shown next to every demo so nobody has to guess. */
export type DemoStatusKind = 'interactive' | 'simulated' | 'prerecorded' | 'unavailable';

export const demoStatuses: Record<DemoStatusKind, { label: string; meaning: string }> = {
  interactive: { label: 'Interactive', meaning: 'Runs in your browser and responds to you.' },
  simulated: { label: 'Simulated', meaning: 'A scripted example. No live system is involved.' },
  prerecorded: { label: 'Prerecorded', meaning: 'Real output that was saved earlier.' },
  unavailable: { label: 'Unavailable', meaning: 'There is no demo to show yet.' },
};

export interface Demo {
  project: string;
  title: string;
  summary: string;
  /** Page and section anchor of the demo. */
  to: string;
  status: DemoStatusKind;
}

export const demos: Record<'nova' | 'tikRune' | 'cloudShift' | 'protein' | 'aircraft', Demo> = {
  nova: {
    project: 'Nova',
    title: 'Replay a sales meeting',
    summary: 'Follow one question from the meeting to a lookup, an answer, and a reviewed handoff.',
    to: '/Nova#nova-demo',
    status: 'simulated',
  },
  cloudShift: {
    project: 'CloudShift',
    title: 'Inspect a cloud migration',
    summary: 'Compare AWS samples with the Google Cloud plan, generated code, risks, and cost.',
    to: '/CloudShift#cloudshift-demo',
    status: 'prerecorded',
  },
  protein: {
    project: 'Protein structure viewer',
    title: 'Explore a protein in 3D',
    summary: 'Rotate ubiquitin, change how it is drawn, and inspect each residue.',
    to: '/ProteinViewer#protein-demo',
    status: 'interactive',
  },
  tikRune: {
    project: 'TikRune',
    title: 'Test an investment thesis',
    summary: 'Trace an invented cocoa shortage to companies, then weigh the evidence.',
    to: '/TikRune#tikrune-demo',
    status: 'simulated',
  },
  aircraft: {
    project: 'AircraftIdentificationAI',
    title: 'Repair a photo archive',
    summary: 'Compare 2024 scripts with a pipeline that explains matches and recovers from errors.',
    to: '/AircraftIdentifierAI#aircraft-demo',
    status: 'prerecorded',
  },
};
