import { lazy, useState } from 'react';
import { Link } from 'react-router-dom';
import PageShell from '../../components/PageShell';
import { DemoFrame } from '../../components/Demo';
import { useCaseStudyMeta } from '../../components/useCaseStudyMeta';
import { demos } from '../../data/demos';
import { protein } from '../../data/protein';
import './ProteinViewer.css';

const StructureViewer = lazy(() => import('./StructureViewer'));

export default function ProteinViewer() {
  const [started, setStarted] = useState(false);
  useCaseStudyMeta(protein.name, protein.summary, protein.route);
  return (
    <PageShell
      title={protein.name}
      eyebrow="Scientific visualization / Three.js"
      description={protein.subtitle}
      parent={{ to: '/Projects', label: 'Projects' }}
    >
      <dl className="case-overview">
        <div>
          <dt>Problem</dt>
          <dd>A structure file is a long list of coordinates, and its shape is hard to see.</dd>
        </div>
        <div>
          <dt>Approach</dt>
          <dd>Read the file in the browser and draw the fold, the atoms, and each residue.</dd>
        </div>
        <div>
          <dt>My role</dt>
          <dd>I work on protein visualization. This viewer is a separate, public example.</dd>
        </div>
        <div>
          <dt>Result</dt>
          <dd>A viewer that works with a mouse, touch, or keyboard and needs no server.</dd>
        </div>
      </dl>

      <section id="protein-demo" className="case-section" aria-labelledby="protein-demo-title">
        <p className="eyebrow">Demonstration</p>
        <h2 id="protein-demo-title">Explore ubiquitin</h2>
        <DemoFrame
          status={demos.protein.status}
          label="Protein structure viewer"
          note="A real, published structure. The viewer reads a copy of the file stored on this site."
        >
          {started ? (
            <StructureViewer />
          ) : (
            <div className="protein-stage">
              <img
                src={protein.picture}
                alt="Ubiquitin drawn as a ribbon, with one long helix packed against a twisted sheet"
                width="1040"
                height="650"
              />
              <div className="protein-start">
                <button
                  type="button"
                  className="demo-button demo-button-primary"
                  onClick={() => setStarted(true)}
                >
                  Open the 3D viewer
                </button>
              </div>
            </div>
          )}
        </DemoFrame>
      </section>

      <section className="case-section" aria-labelledby="protein-about-title">
        <h2 id="protein-about-title">What you are looking at</h2>
        <div className="case-columns">
          <div>
            <h3>The structure in words</h3>
            <p>
              Ubiquitin is a small protein that cells attach to other proteins as a signal. This
              chain has 76 residues. Five strands form a curved sheet, and one long helix lies
              across it. The last few residues form a flexible tail, which is where ubiquitin
              attaches to its targets.
            </p>
          </div>
          <div>
            <h3>What the numbers mean</h3>
            <p>
              The B-factor describes how spread out an atom appears in the crystal data. Higher
              values often mean more movement or less certainty. It is a measurement from this
              experiment and not a prediction score.
            </p>
          </div>
          <div>
            <h3>Data source</h3>
            <p>
              PDB entry{' '}
              <a
                href="https://www.rcsb.org/structure/1UBQ"
                target="_blank"
                rel="noopener noreferrer"
              >
                1UBQ<span className="sr-only"> (opens in a new tab)</span>
              </a>
              , solved by X-ray diffraction at 1.8 Å. S. Vijay-Kumar, C. E. Bugg, and W. J. Cook,
              “Structure of ubiquitin refined at 1.8 Å resolution”, <cite>J. Mol. Biol.</cite> 194,
              531 (1987),{' '}
              <a
                href="https://doi.org/10.1016/0022-2836(87)90679-6"
                target="_blank"
                rel="noopener noreferrer"
              >
                doi:10.1016/0022-2836(87)90679-6
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              . PDB data files are in the public domain under CC0 1.0.
            </p>
          </div>
          <div>
            <h3>Limits</h3>
            <p>
              The viewer shows one chain and leaves out water. It takes helices and strands from the
              file, and works out bonds from the distance between atoms. It is meant for exploring,
              not for research measurements.
            </p>
          </div>
        </div>
      </section>
      <nav className="case-footer" aria-label="More projects">
        <Link className="text-link" to="/Projects">
          <span aria-hidden="true">←</span> All projects
        </Link>
        <Link className="text-link" to="/Nova">
          Next: Nova <span aria-hidden="true">→</span>
        </Link>
      </nav>
    </PageShell>
  );
}
