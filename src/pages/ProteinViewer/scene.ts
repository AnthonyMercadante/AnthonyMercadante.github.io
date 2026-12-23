import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { Atom, findBonds, Fold, Residue } from './pdb';

export type Style = 'cartoon' | 'atoms';
export const foldColours: Record<Fold, string> = {
  helix: '#ffbe76',
  strand: '#9bd4d1',
  loop: '#b0b7bc',
};
export const elementColours: Record<string, string> = {
  C: '#b0b7bc',
  N: '#7fa6ff',
  O: '#ff8274',
  S: '#f2d95c',
};
const radii: Record<string, number> = { C: 0.42, N: 0.4, O: 0.38, S: 0.5 };
const STEPS = 8;
const SIDES = 12;

export interface ProteinScene {
  setStyle(style: Style): void;
  select(residue: number): void;
  rotate(horizontal: number, vertical: number): void;
  zoom(factor: number): void;
  pan(horizontal: number, vertical: number): void;
  reset(): void;
  dispose(): void;
}

const atomPoint = (residue: Residue, name: string) => {
  const atom = residue.atoms.find((item) => item.name === name);
  return atom ? new THREE.Vector3(...atom.position) : null;
};

/** One tube along the backbone, flattened where the chain forms a helix or a strand. */
function cartoon(residues: Residue[]) {
  const points = residues.map((residue) => atomPoint(residue, 'CA')!);
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal');
  // The peptide oxygen shows which way each ribbon faces. Flip it when neighbours disagree.
  const sides: THREE.Vector3[] = [];
  residues.forEach((residue, i) => {
    const carbon = atomPoint(residue, 'C');
    const oxygen = atomPoint(residue, 'O');
    const side = carbon && oxygen ? oxygen.sub(carbon).normalize() : new THREE.Vector3(0, 1, 0);
    if (i > 0 && side.dot(sides[i - 1]) < 0) side.negate();
    sides.push(side);
  });

  // For each residue, the index where its run of the same fold ends.
  const runEnds = residues.map((_, i) => i);
  for (let i = residues.length - 2; i >= 0; i -= 1)
    if (residues[i].fold === residues[i + 1].fold) runEnds[i] = runEnds[i + 1];

  const positions: number[] = [];
  const colours: number[] = [];
  const indices: number[] = [];
  const total = (residues.length - 1) * STEPS;
  const colour = new THREE.Color();
  for (let ring = 0; ring <= total; ring += 1) {
    const t = ring / total;
    const at = Math.min(Math.floor(ring / STEPS), residues.length - 2);
    const part = ring / STEPS - at;
    const residue = residues[Math.round(ring / STEPS)];
    const centre = curve.getPoint(t);
    const tangent = curve.getTangent(t);
    const wide = sides[at].clone().lerp(sides[at + 1], part);
    wide.addScaledVector(tangent, -wide.dot(tangent)).normalize();
    const thin = new THREE.Vector3().crossVectors(tangent, wide);

    let width = 0.28;
    let height = 0.28;
    if (residue.fold !== 'loop') {
      width = 1.15;
      height = 0.2;
    }
    if (residue.fold === 'strand') {
      // Strands end in an arrowhead that points along the chain.
      const left = runEnds[residues.indexOf(residue)] + 0.5 - ring / STEPS;
      if (left < 1.5) width = Math.max(0.28, 1.9 * (left / 1.5));
    }
    colour.set(foldColours[residue.fold]).convertSRGBToLinear();
    for (let side = 0; side < SIDES; side += 1) {
      const angle = (side / SIDES) * Math.PI * 2;
      const point = centre
        .clone()
        .addScaledVector(wide, Math.cos(angle) * width)
        .addScaledVector(thin, Math.sin(angle) * height);
      positions.push(point.x, point.y, point.z);
      colours.push(colour.r, colour.g, colour.b);
      if (ring < total) {
        const a = ring * SIDES + side;
        const b = ring * SIDES + ((side + 1) % SIDES);
        indices.push(a, b, a + SIDES, b, b + SIDES, a + SIDES);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.55,
      side: THREE.DoubleSide,
    }),
  );
}

function ballAndStick(residues: Residue[]) {
  const atoms = residues.flatMap((residue) => residue.atoms);
  const balls = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 16, 12),
    new THREE.MeshStandardMaterial({ roughness: 0.5 }),
    atoms.length,
  );
  const matrix = new THREE.Matrix4();
  atoms.forEach(({ position, element }, i) => {
    const radius = radii[element] ?? 0.42;
    matrix.makeScale(radius, radius, radius).setPosition(...position);
    balls.setMatrixAt(i, matrix);
    balls.setColorAt(
      i,
      new THREE.Color(elementColours[element] ?? '#ffffff').convertSRGBToLinear(),
    );
  });

  const bonds = findBonds(residues);
  const sticks = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.13, 0.13, 1, 8),
    new THREE.MeshStandardMaterial({ color: '#7d8a92', roughness: 0.6 }),
    bonds.length,
  );
  const up = new THREE.Vector3(0, 1, 0);
  bonds.forEach(([from, to]: [Atom, Atom], i) => {
    const start = new THREE.Vector3(...from.position);
    const line = new THREE.Vector3(...to.position).sub(start);
    const length = line.length();
    matrix.compose(
      start.addScaledVector(line, 0.5),
      new THREE.Quaternion().setFromUnitVectors(up, line.normalize()),
      new THREE.Vector3(1, length, 1),
    );
    sticks.setMatrixAt(i, matrix);
  });
  const group = new THREE.Group();
  group.add(balls, sticks);
  return group;
}

/** Throws when the browser cannot create a WebGL context. */
export function createScene(
  canvas: HTMLCanvasElement,
  residues: Residue[],
  onSelect: (residue: number) => void,
  onLost: () => void,
): ProteinScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.outputEncoding = THREE.sRGBEncoding;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 1, 400);
  scene.add(new THREE.HemisphereLight('#ffffff', '#40515c', 0.75), camera);
  const lamp = new THREE.DirectionalLight('#ffffff', 0.6);
  lamp.position.set(20, 30, 40);
  camera.add(lamp);

  const model = new THREE.Group();
  const styles: Record<Style, THREE.Object3D> = {
    cartoon: cartoon(residues),
    atoms: ballAndStick(residues),
  };
  styles.atoms.visible = false;
  model.add(styles.cartoon, styles.atoms);
  const centre = new THREE.Vector3();
  residues.forEach((residue) => centre.add(atomPoint(residue, 'CA')!));
  model.position.copy(centre.divideScalar(residues.length)).negate();
  scene.add(model);

  const marker = new THREE.Mesh(
    new THREE.SphereGeometry(1, 24, 16),
    new THREE.MeshStandardMaterial({ color: '#fff0d5', transparent: true, opacity: 0.55 }),
  );
  model.add(marker);

  let frame = 0;
  const draw = () => {
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0;
        renderer.render(scene, camera);
      });
  };
  const controls = new OrbitControls(camera, canvas);
  controls.minDistance = 18;
  controls.maxDistance = 130;
  controls.addEventListener('change', draw);
  // The page keeps scrolling normally until someone chooses to use the canvas.
  controls.enableZoom = false;
  const focus = () => {
    controls.enableZoom = true;
  };
  const blur = () => {
    controls.enableZoom = false;
  };
  canvas.addEventListener('focus', focus);
  canvas.addEventListener('blur', blur);

  const reset = () => {
    controls.target.set(0, 0, 0);
    camera.position.set(8, 6, camera.aspect < 1 ? 82 : 66);
    controls.update();
    draw();
  };
  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    draw();
  };
  resize();
  reset();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  let pressed: { x: number; y: number } | null = null;
  const down = (event: PointerEvent) => {
    canvas.focus({ preventScroll: true });
    pressed = { x: event.clientX, y: event.clientY };
  };
  const up = (event: PointerEvent) => {
    if (!pressed || Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) > 6) return;
    const box = canvas.getBoundingClientRect();
    const pointer = new THREE.Vector2(
      ((event.clientX - box.left) / box.width) * 2 - 1,
      1 - ((event.clientY - box.top) / box.height) * 2,
    );
    const ray = new THREE.Raycaster();
    ray.setFromCamera(pointer, camera);
    const [hit] = ray.intersectObject(styles.cartoon.visible ? styles.cartoon : styles.atoms, true);
    if (!hit) return;
    const point = model.worldToLocal(hit.point.clone());
    let nearest = residues[0].number;
    let best = Infinity;
    residues.forEach(({ number, atoms }) =>
      atoms.forEach(({ name, position }) => {
        if (styles.cartoon.visible && name !== 'CA') return;
        const gap = point.distanceToSquared(new THREE.Vector3(...position));
        if (gap < best) {
          best = gap;
          nearest = number;
        }
      }),
    );
    onSelect(nearest);
  };
  const lost = (event: Event) => {
    event.preventDefault();
    onLost();
  };
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('webglcontextlost', lost);

  return {
    setStyle(style) {
      styles.cartoon.visible = style === 'cartoon';
      styles.atoms.visible = style === 'atoms';
      draw();
    },
    select(number) {
      const residue = residues.find((item) => item.number === number);
      if (residue) marker.position.copy(atomPoint(residue, 'CA')!);
      marker.scale.setScalar(1.7);
      draw();
    },
    rotate(horizontal, vertical) {
      const offset = new THREE.Spherical().setFromVector3(
        camera.position.clone().sub(controls.target),
      );
      offset.theta += horizontal;
      offset.phi += vertical;
      offset.makeSafe();
      camera.position.setFromSpherical(offset).add(controls.target);
      controls.update();
      draw();
    },
    zoom(factor) {
      const offset = camera.position.clone().sub(controls.target);
      offset.setLength(
        THREE.MathUtils.clamp(offset.length() * factor, controls.minDistance, controls.maxDistance),
      );
      camera.position.copy(controls.target).add(offset);
      controls.update();
      draw();
    },
    pan(horizontal, vertical) {
      const move = new THREE.Vector3(horizontal, vertical, 0).applyQuaternion(camera.quaternion);
      camera.position.add(move);
      controls.target.add(move);
      controls.update();
      draw();
    },
    reset,
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      controls.dispose();
      canvas.removeEventListener('focus', focus);
      canvas.removeEventListener('blur', blur);
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('webglcontextlost', lost);
      scene.traverse((item) => {
        if (item instanceof THREE.Mesh) {
          item.geometry.dispose();
          (item.material as THREE.Material).dispose();
        }
      });
      renderer.dispose();
    },
  };
}
