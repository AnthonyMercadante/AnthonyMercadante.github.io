import React, { useEffect, useRef, useState } from 'react';
import { protein } from '../../data/protein';
import { averageBFactor, parsePdb, Residue } from './pdb';
import { createScene, elementColours, foldColours, ProteinScene, Style } from './scene';

const foldNames = { helix: 'Helix', strand: 'Beta strand', loop: 'Loop or turn' };
const elementNames: Record<string, string> = {
  C: 'Carbon',
  N: 'Nitrogen',
  O: 'Oxygen',
  S: 'Sulfur',
};
const aminoAcids: Record<string, string> = {
  ALA: 'Alanine',
  ARG: 'Arginine',
  ASN: 'Asparagine',
  ASP: 'Aspartic acid',
  CYS: 'Cysteine',
  GLN: 'Glutamine',
  GLU: 'Glutamic acid',
  GLY: 'Glycine',
  HIS: 'Histidine',
  ILE: 'Isoleucine',
  LEU: 'Leucine',
  LYS: 'Lysine',
  MET: 'Methionine',
  PHE: 'Phenylalanine',
  PRO: 'Proline',
  SER: 'Serine',
  THR: 'Threonine',
  TRP: 'Tryptophan',
  TYR: 'Tyrosine',
  VAL: 'Valine',
};
const TURN = Math.PI / 12;

export default function StructureViewer() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ProteinScene | null>(null);
  const [residues, setResidues] = useState<Residue[]>([]);
  const [problem, setProblem] = useState<'file' | 'webgl' | null>(null);
  const [style, setStyle] = useState<Style>('cartoon');
  const [selected, setSelected] = useState(48);

  useEffect(() => {
    const request = new AbortController();
    fetch(protein.file, { signal: request.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.text();
      })
      .then((text) => setResidues(parsePdb(text)))
      .catch(() => {
        if (!request.signal.aborted) setProblem('file');
      });
    return () => request.abort();
  }, []);

  useEffect(() => {
    if (!residues.length || !canvas.current) return undefined;
    try {
      scene.current = createScene(canvas.current, residues, setSelected, () => setProblem('webgl'));
    } catch {
      setProblem('webgl');
    }
    return () => {
      scene.current?.dispose();
      scene.current = null;
    };
  }, [residues]);

  useEffect(() => scene.current?.setStyle(style), [style, residues]);
  useEffect(() => scene.current?.select(selected), [selected, residues]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const turns: Record<string, [number, number]> = {
      ArrowLeft: [-TURN, 0],
      ArrowRight: [TURN, 0],
      ArrowUp: [0, -TURN],
      ArrowDown: [0, TURN],
    };
    const turn = turns[event.key];
    if (turn && event.shiftKey) scene.current?.pan(turn[0] * 10, -turn[1] * 10);
    else if (turn) scene.current?.rotate(...turn);
    else if (event.key === '+' || event.key === '=') scene.current?.zoom(0.85);
    else if (event.key === '-') scene.current?.zoom(1.18);
    else if (event.key === '0') scene.current?.reset();
    else return;
    event.preventDefault();
  };

  const residue = residues.find(({ number }) => number === selected);
  const controls: [string, () => void][] = [
    ['Turn left', () => scene.current?.rotate(-TURN, 0)],
    ['Turn right', () => scene.current?.rotate(TURN, 0)],
    ['Tilt up', () => scene.current?.rotate(0, -TURN)],
    ['Tilt down', () => scene.current?.rotate(0, TURN)],
    ['Zoom in', () => scene.current?.zoom(0.85)],
    ['Zoom out', () => scene.current?.zoom(1.18)],
    ['Move left', () => scene.current?.pan(3, 0)],
    ['Move right', () => scene.current?.pan(-3, 0)],
    ['Move up', () => scene.current?.pan(0, -3)],
    ['Move down', () => scene.current?.pan(0, 3)],
    ['Reset view', () => scene.current?.reset()],
  ];
  const legend =
    style === 'cartoon'
      ? (['helix', 'strand', 'loop'] as const).map((fold) => [foldNames[fold], foldColours[fold]])
      : Object.entries(elementNames).map(([symbol, name]) => [name, elementColours[symbol]]);

  return (
    <div className="protein-viewer">
      <div className="protein-stage">
        {problem ? (
          <>
            <img
              src={protein.picture}
              alt="Ubiquitin drawn as a ribbon"
              width="1040"
              height="650"
            />
            <p className="protein-problem" role="alert">
              {problem === 'webgl'
                ? 'Your browser could not start 3D graphics, so this is a still picture.'
                : 'The structure file could not be loaded, so this is a still picture.'}
            </p>
          </>
        ) : (
          <>
            {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
            <canvas
              ref={canvas}
              tabIndex={0}
              role="application"
              onKeyDown={onKeyDown}
              aria-label="3D model of ubiquitin. Arrow keys rotate, Shift with arrow keys moves, plus and minus zoom, and zero resets."
            />
            {!residues.length && (
              <p className="protein-problem" role="status">
                Loading the structure…
              </p>
            )}
          </>
        )}
      </div>
      <div className="demo-body">
        {!problem && (
          <>
            <p className="demo-note">
              Drag to rotate. Pinch or scroll to zoom after selecting the model. Drag with two
              fingers or the right mouse button to move it. Select any part to inspect it.
            </p>
            <div className="demo-controls protein-controls" role="group" aria-label="View controls">
              {controls.map(([label, action]) => (
                <button key={label} type="button" className="demo-button" onClick={action}>
                  {label}
                </button>
              ))}
            </div>
            <div className="protein-style">
              <div className="demo-controls" role="group" aria-label="Drawing style">
                {(['cartoon', 'atoms'] as const).map((name) => (
                  <button
                    key={name}
                    type="button"
                    className="demo-button"
                    aria-pressed={style === name}
                    onClick={() => setStyle(name)}
                  >
                    {name === 'cartoon' ? 'Ribbon' : 'Atoms and bonds'}
                  </button>
                ))}
              </div>
              <ul className="protein-legend" aria-label="Colour legend">
                {legend.map(([name, colour]) => (
                  <li key={name}>
                    <span style={{ background: colour }} aria-hidden="true" />
                    {name}
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
        {residue && (
          <div className="demo-block demo-columns">
            <div>
              <label className="demo-field">
                Residue in chain A
                <select
                  value={selected}
                  onChange={(event) => setSelected(Number(event.target.value))}
                >
                  {residues.map(({ number, name }) => (
                    <option key={number} value={number}>
                      {number}. {aminoAcids[name] ?? name}
                    </option>
                  ))}
                </select>
              </label>
              <p className="demo-note protein-hint">
                {problem
                  ? 'The pale sphere in the picture marks lysine 48.'
                  : 'The pale sphere marks the selected residue.'}{' '}
                Cells often use lysine 48 to join one ubiquitin to another.
              </p>
            </div>
            <dl className="protein-facts" aria-live="polite">
              <div>
                <dt>Selected</dt>
                <dd>
                  {aminoAcids[residue.name] ?? residue.name} {residue.number}
                </dd>
              </div>
              <div>
                <dt>Shape here</dt>
                <dd>{foldNames[residue.fold]}</dd>
              </div>
              <div>
                <dt>Atoms in the file</dt>
                <dd>{residue.atoms.length}</dd>
              </div>
              <div>
                <dt>Average B-factor</dt>
                <dd>{averageBFactor(residue).toFixed(1)} Å²</dd>
              </div>
            </dl>
          </div>
        )}
      </div>
    </div>
  );
}
