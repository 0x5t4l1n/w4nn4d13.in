import * as THREE from 'three';
import type { SafeState } from './state';

const WHEELS = 6;
const RADIUS = 1.05;
const START = [2.3, -1.9, 2.8, -2.6, 1.7, -2.2];
const { clamp, lerp } = THREE.MathUtils;
const ease = (t: number) => { const c = clamp(t, 0, 1); return c * c * (3 - 2 * c); };
const span = (t: number, from: number, to: number) => ease((t - from) / (to - from));

type Pose = [x: number, y: number, scale: number, rx: number, ry: number, rz: number];
const mix = (a: Pose, b: Pose, t: number) => a.map((v, i) => lerp(v, b[i], t)) as Pose;

function plate(width: number, height: number, r: number) {
  const x = width / 2, y = height / 2;
  return new THREE.Shape().moveTo(-x + r, -y).lineTo(x - r, -y).quadraticCurveTo(x, -y, x, -y + r)
    .lineTo(x, y - r).quadraticCurveTo(x, y, x - r, y).lineTo(-x + r, y)
    .quadraticCurveTo(-x, y, -x, y - r).lineTo(-x, -y + r).quadraticCurveTo(-x, -y, -x + r, -y) as THREE.Shape;
}

/** A disc with one notch at the top. When all six notches meet, the bar can drop and the safe opens. */
function wheelShape() {
  const half = 0.17, depth = 0.36;
  const from = Math.PI / 2 + Math.asin(half / RADIUS);
  const shape = new THREE.Shape();
  shape.moveTo(-half, RADIUS - depth).lineTo(-half, RADIUS * Math.sin(from));
  shape.absarc(0, 0, RADIUS, from, Math.PI * 2.5 - Math.asin(half / RADIUS), false);
  shape.lineTo(half, RADIUS - depth).closePath();
  const hole = (x: number, y: number, r: number) => shape.holes.push(new THREE.Path().absarc(x, y, r, 0, Math.PI * 2, true) as THREE.Path);
  hole(0, 0, 0.16);
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i - 2) * 0.85;
    hole(Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0.13);
  }
  return shape;
}

function gear(radius: number, teeth: number) {
  const shape = new THREE.Shape();
  for (let i = 0; i <= teeth * 2; i++) {
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const r = radius - (i % 2 ? 0.05 : 0);
    if (i) shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else shape.moveTo(r, 0);
  }
  return shape;
}

/** Long soft lights. Metal looks like metal only when it has something to reflect. */
function studio(renderer: THREE.WebGLRenderer) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#1a1b20');
  const light = (color: string, power: number, width: number, height: number, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(width, height),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }),
    );
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0, 0);
    scene.add(mesh);
  };
  light('#ffffff', 9, 9, 3, 0, 8, 3);
  light('#ffffff', 6, 1.6, 9, -8, 1, 4);
  light('#ffd9b8', 5, 2.4, 8, 8, 0, 2);
  light('#ffffff', 2.4, 6, 1.2, 0, 2, 9);
  light('#9db4ff', 2, 10, 2, 0, -7, 3);
  const generator = new THREE.PMREMGenerator(renderer);
  const texture = generator.fromScene(scene, 0.03).texture;
  generator.dispose();
  return texture;
}

function painted(size: [number, number], draw: (g: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = size;
  const g = canvas.getContext('2d')!;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  draw(g);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

const dialFace = (font: string) => painted([1024, 1024], (g) => {
  g.translate(512, 512);
  g.fillStyle = g.strokeStyle = '#f2ede3';
  for (let i = 0; i < 100; i++) {
    const long = i % 10 === 0;
    g.save();
    g.rotate((i / 100) * Math.PI * 2);
    g.fillRect(long ? -5 : -2.5, -496, long ? 10 : 5, long ? 66 : i % 5 ? 32 : 48);
    if (long) { g.font = `62px ${font}`; g.fillText(String(i), 0, -378); }
    g.restore();
  }
});

function build(font: string) {
  const enamel = new THREE.MeshPhysicalMaterial({ color: '#ff4514', roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.12 });
  const door = new THREE.MeshPhysicalMaterial({ color: '#25262c', metalness: 0.35, roughness: 0.4, clearcoat: 0.8, clearcoatRoughness: 0.2 });
  const steel = new THREE.MeshStandardMaterial({ color: '#d3d6da', metalness: 1, roughness: 0.2 });
  const brass = new THREE.MeshStandardMaterial({ color: '#e0a93f', metalness: 1, roughness: 0.27 });
  const dark = new THREE.MeshStandardMaterial({ color: '#17181c', metalness: 0.5, roughness: 0.5 });
  const lining = new THREE.MeshStandardMaterial({ color: '#2a2b31', roughness: 0.9, emissive: '#f2ede3', emissiveIntensity: 0, side: THREE.BackSide });
  const glow = new THREE.MeshBasicMaterial({ color: '#17181c' });

  const mesh = (parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0) => {
    const item = new THREE.Mesh(geometry, material);
    item.position.set(x, y, z);
    item.castShadow = item.receiveShadow = true;
    parent.add(item);
    return item;
  };
  const solid = (shape: THREE.Shape, depth: number, bevel = 0.06) => new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 28,
  });
  const round = (r: number, length: number, axis: 'x' | 'y' | 'z', r2 = r) => {
    const geometry = new THREE.CylinderGeometry(r, r2, length, 56);
    if (axis === 'x') geometry.rotateZ(Math.PI / 2);
    if (axis === 'z') geometry.rotateX(Math.PI / 2);
    return geometry;
  };

  const root = new THREE.Group();
  const shell = plate(5.6, 5.6, 0.45);
  shell.holes.push(plate(4.72, 4.72, 0.24));
  mesh(root, solid(shell, 4.2, 0.08), enamel, 0, 0, -4.2);
  mesh(root, new THREE.BoxGeometry(5.3, 5.3, 0.2), enamel, 0, 0, -4.2);
  mesh(root, new THREE.BoxGeometry(4.7, 4.7, 4), lining, 0, 0, -2.05).castShadow = false;
  mesh(root, new THREE.PlaneGeometry(4.6, 4.6), glow, 0, 0, -3.98).castShadow = false;
  for (const x of [-2, 2]) for (const z of [-0.7, -3.4]) mesh(root, round(0.3, 0.35, 'y', 0.24), dark, x, -2.98, z);

  const hinge = new THREE.Group();
  hinge.position.set(-2.38, 0, 0.02);
  root.add(hinge);
  for (const y of [-1.5, 1.5]) mesh(root, round(0.16, 0.95, 'y'), steel, -2.42, y, 0.16);
  mesh(hinge, solid(plate(4.55, 4.55, 0.22), 0.42, 0.05), door, 2.38, 0, -0.4);
  const trim = plate(4.2, 4.2, 0.16);
  trim.holes.push(plate(4.08, 4.08, 0.12));
  mesh(hinge, solid(trim, 0.03, 0), brass, 2.38, 0, 0.06);
  const bolts = [-1.4, 0, 1.4].map((y) => mesh(hinge, round(0.2, 0.8, 'x'), steel, 4.6, y, -0.2));

  const name = new THREE.Mesh(
    new THREE.PlaneGeometry(2.9, 0.725),
    new THREE.MeshStandardMaterial({
      transparent: true, roughness: 0.5,
      map: painted([1024, 256], (g) => { g.font = `172px ${font}`; g.fillStyle = '#f2ede3'; g.fillText('w4nn4d13', 512, 132, 980); }),
    }),
  );
  name.position.set(2.38, 1.76, 0.075);
  hinge.add(name);

  const handle = new THREE.Group();
  handle.position.set(2.38, -1.76, 0.1);
  hinge.add(handle);
  mesh(handle, round(0.25, 0.3, 'z'), steel, 0, 0, 0.12);
  mesh(handle, new THREE.CapsuleGeometry(0.12, 1.5, 8, 20).rotateZ(Math.PI / 2), steel, 0, 0, 0.32);
  const socket = new THREE.Object3D();
  socket.position.set(2.38, -0.08, 0.1);
  hinge.add(socket);
  mesh(socket, round(1.36, 0.05, 'z'), dark, 0, 0, -0.02);

  /* The dial, its rod and the wheels move as one piece, in the door or out of it. */
  const mechanism = new THREE.Group();
  const dial = new THREE.Group();
  mechanism.add(dial);
  mesh(dial, round(1.26, 0.14, 'z', 1.3), steel, 0, 0, 0.08);
  mesh(dial, round(1.16, 0.03, 'z'), dark, 0, 0, 0.16);
  const face = new THREE.Mesh(new THREE.CircleGeometry(1.15, 72), new THREE.MeshStandardMaterial({ map: dialFace(font), transparent: true, roughness: 0.6 }));
  face.position.z = 0.18;
  dial.add(face);
  mesh(dial, solid(gear(0.6, 34), 0.42, 0.05), brass, 0, 0, 0.2);
  mesh(dial, round(0.4, 0.03, 'z'), steel, 0, 0, 0.69);
  mesh(dial, new THREE.BoxGeometry(0.07, 0.3, 0.03), dark, 0, 0.2, 0.7);
  const marker = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.16, 3), new THREE.MeshBasicMaterial({ color: '#ff4d1d' }));
  marker.position.set(0, 1.42, 0.05);
  marker.rotation.z = Math.PI;
  socket.add(marker);

  const rod = mesh(mechanism, round(0.13, 1, 'z'), steel);
  const bar = mesh(mechanism, new THREE.BoxGeometry(0.26, 0.26, 1), steel);
  const geometry = solid(wheelShape(), 0.12, 0.025);
  geometry.translate(0, 0, -0.06);
  const wheels = START.map(() => {
    const material = brass.clone();
    material.emissive.set('#ff3a08');
    material.emissiveIntensity = 0;
    return { item: mesh(mechanism, geometry, material), material };
  });

  return { root, hinge, bolts, handle, socket, mechanism, dial, rod, bar, wheels, lining, glow };
}

export function mountSafe(canvas: HTMLCanvasElement, state: SafeState, font: string) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.environment = studio(renderer);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 80);
  camera.position.z = 14;
  const sun = new THREE.DirectionalLight('#fff4e6', 2.4);
  sun.position.set(-4, 7, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
  scene.add(sun);

  const safe = build(font);
  scene.add(safe.root, safe.mechanism);

  let portrait = false;
  let time = 0;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const home = { p: new THREE.Vector3(), q: new THREE.Quaternion(), s: new THREE.Vector3() };
  const away = { p: new THREE.Vector3(), q: new THREE.Quaternion() };
  const euler = new THREE.Euler();
  const lit = new THREE.Color('#fff6e6');
  const unlit = new THREE.Color('#17181c');

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    portrait = width <= height;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  const place = () => {
    const wide = clamp(camera.aspect / 1.6, 0.62, 1.1);
    const hero: Pose = portrait ? [-0.16, 0.45, 0.4, 0.14, -0.5, 0] : [2.5 * wide, 0.62, 0.72 * Math.min(1, wide), 0.14, -0.52, 0.02];
    const opened: Pose = portrait ? [0.22, 0.1, 0.34, 0.08, -0.34, 0] : [0.9 * wide, 0, 0.86 * wide, 0.08, -0.34, 0];
    const ending: Pose = portrait ? [-0.12, -1.05, 0.4, 0.12, -0.4, 0] : [0, -1.25, 0.66 * wide, 0.12, -0.42, 0];

    /* 1 while the mechanism is out in front, 0 while it sits in the door. */
    const out = state.contact > 0 ? 0 : ease(state.enter) - span(state.open, 0.2, 0.5);
    let pose = state.open > 0 ? mix(hero, opened, span(state.open, 0.15, 0.4)) : hero;
    if (state.contact > 0) {
      pose = [...ending] as Pose;
      pose[4] -= (1 - ease(state.contact)) * 0.55;
      pose[1] -= (1 - ease(state.contact)) * 2.2;
    }
    const calm = 1 - out;
    const drop = 1 - state.intro;
    safe.root.position.set(pose[0], pose[1] + drop * 9 - out * 11 + state.leave * 0.8, -out * 4);
    safe.root.scale.setScalar(pose[2]);
    safe.root.rotation.set(
      pose[3] + pointer.y * 0.1 + Math.sin(time * 0.9) * 0.015,
      pose[4] + pointer.x * 0.2 + Math.sin(time * 0.7) * 0.05 * calm + drop * 1.9,
      pose[5] + drop * -0.35 + out * 0.5,
    );

    const swing = state.contact > 0 ? 1 - span(state.contact, 0.3, 0.78) : span(state.open, 0.66, 1);
    const locked = state.contact > 0 ? span(state.contact, 0.78, 0.92) : 1 - span(state.open, 0.55, 0.68);
    safe.hinge.rotation.y = swing * -1.95;
    safe.bolts.forEach((bolt) => { bolt.position.x = 4.15 + locked * 0.45; });
    safe.handle.rotation.z = (1 - locked) * -Math.PI / 2;
    safe.lining.emissiveIntensity = swing * 0.55;
    safe.glow.color.lerpColors(unlit, lit, swing);

    safe.root.updateMatrixWorld(true);
    safe.socket.matrixWorld.decompose(home.p, home.q, home.s);

    /* The wheel being worked stays at one spot while the rest of the row slides past. */
    const gap = lerp(0.2, portrait ? 1.35 : 1.5, out);
    const back = lerp(0.72, 1.7, out);
    const depth = (i: number) => -(back + i * gap);
    const active = clamp(state.pick - 0.5, 0, WHEELS - 1);
    const settled = Math.floor(active) + span(active % 1, 0.3, 0.95);
    const overview = Math.max(span(state.open, 0, 0.16), 1 - span(state.enter, 0.6, 1));
    const zoom = lerp(portrait ? 0.92 : 1.42 * wide, portrait ? 0.36 : 0.82 * wide, overview);
    euler.set(0.16 + pointer.y * 0.06, lerp(-0.88, -0.98, overview) + pointer.x * 0.12 + Math.sin(time * 0.6) * 0.02, 0);
    away.q.setFromEuler(euler);
    away.p.set(0, 0, -depth(lerp(settled, 1.8, overview))).applyQuaternion(away.q).multiplyScalar(zoom);
    away.p.x += lerp(portrait ? 0 : 2.6 * wide, portrait ? 0 : 0.5, overview);
    away.p.y += lerp(portrait ? 1.5 : 0, 0.4, overview);

    safe.mechanism.position.lerpVectors(home.p, away.p, out);
    safe.mechanism.quaternion.slerpQuaternions(home.q, away.q, out);
    safe.mechanism.scale.setScalar(lerp(home.s.x, zoom, out));

    const at = clamp(Math.floor(state.pick), 0, WHEELS - 1);
    const part = state.pick >= WHEELS ? 1 : state.pick - at;
    let turning = 0;
    safe.wheels.forEach(({ item, material }, i) => {
      const done = i < at ? 1 : i === at ? span(part, 0.05, 0.62) : 0;
      if (i <= at) turning += done * START[i] * -1.5;
      item.position.z = depth(i);
      item.rotation.z = START[i] * (1 - done);
      material.emissiveIntensity = (i < at ? 1 : i === at ? span(part, 0.6, 0.74) : 0) * 0.62;
    });
    const length = back + (WHEELS - 1) * gap + 0.3;
    safe.rod.scale.z = length;
    safe.rod.position.z = -length / 2;
    safe.bar.scale.z = (WHEELS - 1) * gap + 0.5;
    const fallen = state.contact > 0 ? 1 : span(state.open, 0.05, 0.18);
    safe.bar.position.set(0, RADIUS + lerp(0.42, -0.16, fallen), depth((WHEELS - 1) / 2));
    safe.dial.rotation.z = turning + state.spin + state.leave * 3 + drop * 7 + (state.contact > 0 ? ease(state.contact) * 9 : 0) + Math.sin(time * 0.5) * 0.12;
  };

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  return {
    render(delta: number) {
      if (!state.paused) {
        time += delta;
        pointer.x += (pointer.tx - pointer.x) * Math.min(1, delta * 5);
        pointer.y += (pointer.ty - pointer.y) * Math.min(1, delta * 5);
      }
      place();
      renderer.render(scene, camera);
    },
    aim(x: number, y: number) { pointer.tx = x; pointer.ty = y; },
  };
}
