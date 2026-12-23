/**
 * An invented scenario for the public TikRune case study. No record, figure or company here
 * is real, and none of it describes an actual cocoa season.
 */
export type OutcomeId = 'shortage' | 'recovery' | 'recipes';
export type Reading = 'supports' | 'challenges' | 'neutral';

export interface Outcome {
  id: OutcomeId;
  name: string;
  thesis: string;
  exposure: Record<string, string>;
  uncertainty: string;
}
export interface Evidence {
  id: string;
  source: string;
  text: string;
  readings: Record<OutcomeId, Reading>;
}

export const event = {
  title: 'Heavy rain floods cocoa farms',
  text: 'In this scenario, storms damage pods in one large growing region and slow the main harvest.',
};

export const industries = [
  { name: 'Growing', effect: 'Farms harvest fewer usable beans.' },
  { name: 'Processing', effect: 'Grinders compete for beans and may run below capacity.' },
  { name: 'Chocolate and baking', effect: 'Ingredient costs rise when purchase contracts renew.' },
];

export const companies = ['Cocoa processor', 'Chocolate maker', 'Diversified bakery'];

export const outcomes: Outcome[] = [
  {
    id: 'shortage',
    name: 'The shortage lasts',
    thesis: 'Beans stay scarce for more than one season, so chocolate makers face higher costs.',
    exposure: {
      'Cocoa processor': 'High. It needs beans to keep its plants busy.',
      'Chocolate maker': 'High. Cocoa is its main ingredient, and contracts will renew.',
      'Diversified bakery': 'Low. Cocoa is a small part of its costs.',
    },
    uncertainty: 'Nobody in the records says how many trees were lost, as opposed to pods.',
  },
  {
    id: 'recovery',
    name: 'The next harvest recovers',
    thesis: 'The damage affects one harvest, and supply returns before most contracts renew.',
    exposure: {
      'Cocoa processor': 'Medium. It loses volume for one season.',
      'Chocolate maker': 'Low. Existing contracts cover most of the gap.',
      'Diversified bakery': 'Low. The effect may be too small to report.',
    },
    uncertainty: 'The forecast covers rain only. It says nothing about crop disease after a flood.',
  },
  {
    id: 'recipes',
    name: 'Buyers use less cocoa',
    thesis: 'Food companies change recipes, so demand falls even if beans stay scarce.',
    exposure: {
      'Cocoa processor': 'High. Lower demand may outlast the shortage.',
      'Chocolate maker': 'Medium. It can change some products but not its main ones.',
      'Diversified bakery': 'Low. It can change recipes with little effect on sales.',
    },
    uncertainty: 'One company testing recipes does not show that an industry will follow.',
  },
];

export const evidence: Evidence[] = [
  {
    id: 'stocks',
    source: 'Warehouse report',
    text: 'Bean stocks are the lowest in five seasons.',
    readings: { shortage: 'supports', recovery: 'challenges', recipes: 'supports' },
  },
  {
    id: 'arrivals',
    source: 'Port arrivals',
    text: 'Bean deliveries are 18 percent below the same weeks last year.',
    readings: { shortage: 'supports', recovery: 'challenges', recipes: 'neutral' },
  },
  {
    id: 'contracts',
    source: 'Company filing',
    text: 'A chocolate maker has already bought its cocoa for the next nine months.',
    readings: { shortage: 'challenges', recovery: 'supports', recipes: 'challenges' },
  },
  {
    id: 'forecast',
    source: 'Seasonal forecast',
    text: 'Rainfall is expected to return to normal before the next main harvest.',
    readings: { shortage: 'challenges', recovery: 'supports', recipes: 'neutral' },
  },
  {
    id: 'products',
    source: 'Product notice',
    text: 'A bakery group is testing three recipes with less cocoa.',
    readings: { shortage: 'neutral', recovery: 'neutral', recipes: 'supports' },
  },
];

export type Verdict = 'untested' | 'supported' | 'contested' | 'challenged';
export const verdictText: Record<Verdict, string> = {
  untested: 'Untested. No included record supports or challenges it.',
  supported: 'Supported so far. No included record challenges it.',
  contested: 'Contested. The included records point both ways.',
  challenged: 'Challenged. No included record supports it.',
};

export function assess(outcome: OutcomeId, included: string[]) {
  const read = (reading: Reading) =>
    evidence.filter((item) => included.includes(item.id) && item.readings[outcome] === reading);
  const supports = read('supports').length;
  const challenges = read('challenges').length;
  let verdict: Verdict = 'untested';
  if (supports && challenges) verdict = 'contested';
  else if (supports) verdict = 'supported';
  else if (challenges) verdict = 'challenged';
  return { supports, challenges, verdict };
}
