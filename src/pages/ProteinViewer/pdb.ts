/** A small reader for the PDB fields this viewer needs: one chain, atoms, helices, strands. */
export type Vector = [number, number, number];
export type Fold = 'helix' | 'strand' | 'loop';
export interface Atom {
  name: string;
  element: string;
  position: Vector;
  bFactor: number;
}
export interface Residue {
  number: number;
  name: string;
  fold: Fold;
  atoms: Atom[];
}

export function parsePdb(text: string, chain = 'A'): Residue[] {
  const residues = new Map<number, Residue>();
  const ranges: { fold: Fold; from: number; to: number }[] = [];

  text.split(/\r?\n/).forEach((line) => {
    const record = line.slice(0, 6).trim();
    if (record === 'HELIX' && line[19] === chain)
      ranges.push({
        fold: 'helix',
        from: Number(line.slice(21, 25)),
        to: Number(line.slice(33, 37)),
      });
    if (record === 'SHEET' && line[21] === chain)
      ranges.push({
        fold: 'strand',
        from: Number(line.slice(22, 26)),
        to: Number(line.slice(33, 37)),
      });
    // Alternate positions other than the first are skipped.
    if (record !== 'ATOM' || line[21] !== chain || !' A'.includes(line[16])) return;
    const number = Number(line.slice(22, 26));
    const position = [30, 38, 46].map((at) => Number(line.slice(at, at + 8))) as Vector;
    if (!Number.isInteger(number) || position.some((value) => !Number.isFinite(value))) return;
    if (!residues.has(number))
      residues.set(number, { number, name: line.slice(17, 20).trim(), fold: 'loop', atoms: [] });
    const name = line.slice(12, 16).trim();
    residues.get(number)!.atoms.push({
      name,
      element: line.slice(76, 78).trim() || name[0],
      position,
      bFactor: Number(line.slice(60, 66)),
    });
  });

  const result = Array.from(residues.values()).sort((a, b) => a.number - b.number);
  result.forEach((residue) => {
    const range = ranges.find(({ from, to }) => residue.number >= from && residue.number <= to);
    if (range) residue.fold = range.fold;
  });
  if (result.length < 4 || result.some(({ atoms }) => !atoms.some(({ name }) => name === 'CA')))
    throw new Error('The structure file is incomplete.');
  return result;
}

export const averageBFactor = ({ atoms }: Residue) =>
  atoms.reduce((sum, atom) => sum + atom.bFactor, 0) / atoms.length;

const distance = (a: Vector, b: Vector) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** Covalent bonds, judged by distance within a residue and from C to the next residue's N. */
export function findBonds(residues: Residue[]): [Atom, Atom][] {
  const bonds: [Atom, Atom][] = [];
  residues.forEach(({ atoms }, r) => {
    atoms.forEach((atom, i) =>
      atoms.slice(i + 1).forEach((other) => {
        const limit = atom.element === 'S' || other.element === 'S' ? 2 : 1.75;
        if (distance(atom.position, other.position) < limit) bonds.push([atom, other]);
      }),
    );
    const carbon = atoms.find(({ name }) => name === 'C');
    const nitrogen = residues[r + 1]?.atoms.find(({ name }) => name === 'N');
    if (carbon && nitrogen && distance(carbon.position, nitrogen.position) < 1.75)
      bonds.push([carbon, nitrogen]);
  });
  return bonds;
}
