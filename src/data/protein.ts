/** Structure 1UBQ, from the PDB archive. The file in public/ is the unmodified download. */
export const protein = {
  name: 'Protein structure viewer',
  route: '/ProteinViewer',
  subtitle: 'Ubiquitin in three dimensions',
  summary:
    'A browser viewer that reads a published protein structure and lets visitors rotate it, change how it is drawn, and inspect each residue.',
  tags: ['Three.js', 'Structural biology', 'WebGL'],
  file: `${process.env.PUBLIC_URL}/projects/protein/1ubq.pdb`,
  picture: `${process.env.PUBLIC_URL}/projects/protein/1ubq.webp`,
};
