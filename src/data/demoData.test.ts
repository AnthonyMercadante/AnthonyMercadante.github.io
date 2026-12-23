import fs from 'fs';
import path from 'path';
import bundle from './cloudShiftBundle.json';
import { assess, evidence, outcomes } from './cocoaScenario';
import { novaReplay } from './novaReplay';
import { averageBFactor, findBonds, parsePdb } from '../pages/ProteinViewer/pdb';

const pdb = fs.readFileSync(path.join(process.cwd(), 'public/projects/protein/1ubq.pdb'), 'utf8');

test('the Nova replay finishes in under 90 seconds and ends in review', () => {
  expect(novaReplay.reduce((sum, { seconds }) => sum + seconds, 0)).toBeLessThan(90);
  expect(novaReplay[novaReplay.length - 1].state).toBe('Waiting for review');
});

test('cocoa verdicts follow only from the included records', () => {
  const all = evidence.map(({ id }) => id);
  outcomes.forEach(({ id }) => {
    expect(assess(id, all).verdict).toBe('contested');
    expect(assess(id, []).verdict).toBe('untested');
  });
  expect(assess('shortage', ['stocks']).verdict).toBe('supported');
  expect(assess('recovery', ['stocks']).verdict).toBe('challenged');
  expect(assess('shortage', ['products']).verdict).toBe('untested');
});

test('the CloudShift samples cover planned, blocked and unpriced cases', () => {
  expect(bundle.samples).toHaveLength(5);
  expect(bundle.samples.filter(({ readiness }) => readiness === 'blocked')).toHaveLength(1);
  const costs = bundle.samples.flatMap((sample) => sample.costs);
  costs.forEach(({ status, totals }) => expect(totals !== null).toBe(status === 'comparable'));
  expect(new Set(costs.map(({ status }) => status))).toEqual(
    new Set(['comparable', 'missing_input', 'missing_price', 'not_comparable']),
  );
});

test('the published structure has 76 residues, a helix and one connected chain', () => {
  const residues = parsePdb(pdb);
  expect(residues).toHaveLength(76);
  expect(residues.flatMap(({ atoms }) => atoms)).toHaveLength(602);
  expect(residues[47]).toMatchObject({ number: 48, name: 'LYS', fold: 'strand' });
  expect(residues[24].fold).toBe('helix');
  expect(averageBFactor(residues[75])).toBeGreaterThan(averageBFactor(residues[24]));

  const links = new Map(residues.flatMap(({ atoms }) => atoms).map((atom) => [atom, 0]));
  findBonds(residues).forEach((pair) =>
    pair.forEach((atom) => links.set(atom, links.get(atom)! + 1)),
  );
  const counts = Array.from(links.values());
  expect(Math.min(...counts)).toBeGreaterThan(0);
  expect(Math.max(...counts)).toBeLessThanOrEqual(4);
});

test('a damaged structure file is rejected', () => {
  expect(() => parsePdb('<!doctype html><title>Not found</title>')).toThrow(/incomplete/);
  expect(() => parsePdb(pdb.slice(0, 200))).toThrow(/incomplete/);
});
