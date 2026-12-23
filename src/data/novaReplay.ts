/**
 * A scripted meeting for the public Nova case study. Every person, company and record is
 * invented. The behaviour shown (wake word, scoped lookups, reviewed updates) comes from
 * the sanitized Nova-Portfolio documentation.
 */
export interface ReplayStep {
  phase: string;
  state: string;
  title: string;
  transcript: { speaker: string; text: string }[];
  input?: string[];
  output?: string[];
  why: string;
  seconds: number;
}

export const novaReplay: ReplayStep[] = [
  {
    phase: 'Meeting',
    state: 'Listening',
    title: 'Nova joins the call',
    transcript: [
      { speaker: 'Rowan, sales lead', text: 'Nova is on the call and can look things up for us.' },
    ],
    why: 'Nova takes part as a meeting bot. It stays quiet until someone uses its name.',
    seconds: 8,
  },
  {
    phase: 'Question',
    state: 'Listening',
    title: 'The customer asks a question',
    transcript: [
      {
        speaker: 'Ellis, Juniper Freight',
        text: 'Could this handle messages from drivers after our dispatch desk closes?',
      },
      { speaker: 'Rowan', text: 'Nova, what do we know about their after-hours process?' },
    ],
    why: 'The first question was for Rowan, so Nova did not answer. The wake word makes the second one a request.',
    seconds: 11,
  },
  {
    phase: 'Lookup',
    state: 'Using a tool',
    title: 'Nova looks up the lead',
    transcript: [],
    input: ['Company: Juniper Freight', 'Topic: after-hours process', 'Access: Rowan’s leads only'],
    output: [
      'Record 1, research note: dispatch closes at 6 pm.',
      'Record 2, call note: drivers leave voicemails overnight.',
    ],
    why: 'The model asks the server to run a lookup. The server decides which records Rowan may see.',
    seconds: 11,
  },
  {
    phase: 'Answer',
    state: 'Speaking',
    title: 'Nova answers from the records',
    transcript: [
      {
        speaker: 'Nova',
        text: 'Dispatch closes at 6 pm, and drivers leave voicemails overnight. I have no record of a budget.',
      },
    ],
    input: ['Record 1', 'Record 2'],
    why: 'The answer uses the two records and says what is missing.',
    seconds: 10,
  },
  {
    phase: 'Qualification',
    state: 'Listening',
    title: 'The reply changes the qualification',
    transcript: [
      {
        speaker: 'Ellis',
        text: 'We have a budget for spring. Our operations director has to sign off.',
      },
    ],
    output: [
      'Need: confirmed by record 2.',
      'Timing: spring, from this call.',
      'Budget: exists, amount unknown.',
      'Decision maker: not on the call.',
    ],
    why: 'Each signal stays separate and keeps its source, so a person can check why the lead qualified.',
    seconds: 13,
  },
  {
    phase: 'Handoff',
    state: 'Waiting for review',
    title: 'Rowan gets a draft to review',
    transcript: [],
    input: ['Four signals', 'Two records', 'Call transcript'],
    output: [
      'Suggested status: qualified, sign-off open.',
      'Suggested task: invite the operations director.',
      'Open question: what is the budget amount?',
    ],
    why: 'Lead updates after a call are suggestions. Nothing changes until Rowan accepts them.',
    seconds: 13,
  },
];
