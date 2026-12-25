// Two places to visit, built from code so there is nothing to download.
import * as THREE from 'three';

function randomizer(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

function softDot() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const g = canvas.getContext('2d'), fade = g.createRadialGradient(32, 32, 4, 32, 32, 32);
  fade.addColorStop(0, '#fff');
  fade.addColorStop(1, '#fff0');
  g.fillStyle = fade;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}

function sky(stops, sun) {
  const g = new THREE.SphereGeometry(60, 48, 40), p = g.attributes.position, colors = [], c = new THREE.Color(), d = new THREE.Vector3();
  const list = stops.map(([h, hex]) => [h, new THREE.Color(hex)]);
  const glow = new THREE.Color(sun.glow), dir = new THREE.Vector3(...sun.at).normalize();
  for (let i = 0; i < p.count; i++) {
    d.fromBufferAttribute(p, i).normalize();
    let k = list.findIndex(([h]) => d.y <= h);
    if (k < 0) c.copy(list.at(-1)[1]);
    else if (k === 0) c.copy(list[0][1]);
    else c.copy(list[k - 1][1]).lerp(list[k][1], (d.y - list[k - 1][0]) / (list[k][0] - list[k - 1][0]));
    c.lerp(glow, Math.pow(Math.max(0, d.dot(dir)), sun.tight ?? 12) * 0.7);
    colors.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const group = new THREE.Group();
  const dome = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false }));
  dome.renderOrder = -5;
  const disc = new THREE.Mesh(new THREE.CircleGeometry(sun.size, 48), new THREE.MeshBasicMaterial({ color: sun.color, fog: false, toneMapped: false }));
  disc.position.copy(dir).multiplyScalar(56);
  disc.lookAt(0, 0, 0);
  disc.renderOrder = -4;
  group.add(dome, disc);
  return group;
}

// Rolling ground that stays flat near the door, so nobody walks through a hill.
const height = (x, z, amount) => {
  const far = THREE.MathUtils.smoothstep(Math.hypot(x, z + 3), 5, 22);
  return far * amount * (1.2 + Math.sin(x * 0.22 + z * 0.13) + Math.sin(z * 0.31 - x * 0.09) * 0.8 + Math.sin(x * 0.7 + z * 0.5) * 0.15);
};
function ground(color, amount) {
  const g = new THREE.PlaneGeometry(110, 110, 120, 120).rotateX(-Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i), amount));
  g.computeVertexNormals();
  return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness: 1 }));
}
function rock(random, material, w, h) {
  const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position, v = new THREE.Vector3(), o = random() * 9;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    v.multiplyScalar(1 + 0.16 * Math.sin(v.x * 5 + o) * Math.cos(v.y * 4 + o) + 0.1 * Math.sin(v.z * 9 + o));
    if (v.y < 0) { const taper = 1 + v.y * 0.62; v.x *= taper; v.z *= taper; } else v.y *= 0.35;
    p.setXYZ(i, v.x * w, v.y * h, v.z * w);
  }
  g.computeVertexNormals();
  return new THREE.Mesh(g, material);
}

function dunes() {
  const world = new THREE.Group(), random = randomizer(8), at = [-0.35, 0.16, -1];
  world.add(sky([[-0.05, '#f7a65a'], [0.05, '#ffbd73'], [0.2, '#ef7f6b'], [0.5, '#8a4f86'], [1, '#33295c']], { at, glow: '#ffe9b0', color: '#fff6da', size: 4.2 }));
  const sun = new THREE.DirectionalLight('#ffcf94', 3.2);
  sun.position.set(at[0] * 30, 12, at[2] * 30);
  world.add(ground('#d98a52', 1.5), sun, new THREE.HemisphereLight('#c08ab8', '#a85f3a', 1.5));
  const stone = new THREE.MeshStandardMaterial({ color: '#8c4a3c', roughness: 0.95, flatShading: true });
  const floats = [];
  for (let i = 0; i < 16; i++) {
    const a = -Math.PI / 2 + (random() - 0.5) * (i < 9 ? 1.5 : 5.6), d = 9 + random() * 24, s = 0.7 + random() * 2;
    const island = rock(random, stone, s * 1.5, s * 1.7);
    island.position.set(Math.cos(a) * d, 2.8 + random() * 7, Math.sin(a) * d - 2);
    island.userData = { y: island.position.y, phase: random() * 7 };
    floats.push(island);
    world.add(island);
  }
  // A line of standing stones leads the eye, and the visitor, away from the door.
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) {
    const h = 1 + random() * 1.3 + i * 0.12;
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, h, 6), stone);
    pillar.position.set(s * (1.5 + i * 0.14), h / 2 - 0.05, -2.2 - i * 1.9);
    pillar.rotation.set((random() - 0.5) * 0.12, random() * 3, (random() - 0.5) * 0.12);
    world.add(pillar);
  }
  world.userData = { fog: ['#f0a070', 14, 62], tick(t) { for (const f of floats) { f.position.y = f.userData.y + Math.sin(t * 0.4 + f.userData.phase) * 0.25; f.rotation.y = t * 0.03 + f.userData.phase; } } };
  return world;
}

function nightGarden() {
  const world = new THREE.Group(), random = randomizer(21), at = [0.3, 0.42, -1];
  world.add(sky([[-0.05, '#0d2b3c'], [0.08, '#11384a'], [0.35, '#0f1f45'], [1, '#070b22']], { at, glow: '#8fd8ff', color: '#eaf8ff', size: 3, tight: 30 }));
  const moon = new THREE.DirectionalLight('#8fc6ff', 1.6);
  moon.position.set(8, 14, -20);
  world.add(ground('#1c4a42', 1.1), moon, new THREE.HemisphereLight('#4a78c0', '#0c2a26', 1.2));

  const stars = [], v = new THREE.Vector3();
  for (let i = 0; i < 900; i++) {
    v.set(random() - 0.5, random() * 0.5 + 0.03, random() - 0.5).normalize().multiplyScalar(54);
    stars.push(v.x, v.y, v.z);
  }
  const starShape = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(stars, 3));
  world.add(new THREE.Points(starShape, new THREE.PointsMaterial({ color: '#dcecff', size: 0.22, fog: false })));

  const stem = new THREE.MeshStandardMaterial({ color: '#cfe8df', roughness: 0.7, emissive: '#2a6b66', emissiveIntensity: 0.5 });
  const caps = ['#33e0c8', '#ff6fb5', '#8f7bff'].map((c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.75, roughness: 0.4, side: THREE.DoubleSide }));
  const cap = new THREE.LatheGeometry([[0, 0.55], [0.25, 0.52], [0.55, 0.38], [0.82, 0.14], [0.95, -0.08], [0.86, -0.05], [0.4, 0.1], [0.1, 0.12]].map(([x, y]) => new THREE.Vector2(x, y)), 40);
  for (let i = 0; i < 70; i++) {
    const side = random() < 0.5 ? -1 : 1, z = -1.6 - random() * 24, x = side * (1.1 + random() * random() * 15);
    const h = 0.25 + Math.pow(random(), 2.2) * (Math.abs(x) > 2.4 ? 4.6 : 1.1), y = height(x, z, 1.1);
    const s = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.045 + 0.01, h * 0.075 + 0.02, h, 12), stem);
    s.position.set(x, y + h / 2, z);
    const c = new THREE.Mesh(cap, caps[Math.floor(random() * 3)]);
    c.scale.setScalar(h * 0.36 + 0.06);
    c.position.set(x, y + h, z);
    c.rotation.set((random() - 0.5) * 0.25, 0, (random() - 0.5) * 0.25);
    world.add(s, c);
  }
  const flies = new Float32Array(180 * 3), home = [];
  for (let i = 0; i < 180; i++) home.push([(random() - 0.5) * 12, 0.3 + random() * 2.6, -0.8 - random() * 14, random() * 7]);
  const flyShape = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(flies, 3));
  const swarm = new THREE.Points(flyShape, new THREE.PointsMaterial({ color: '#ffe58a', size: 0.05, map: softDot(), transparent: true, depthWrite: false }));
  swarm.frustumCulled = false;
  world.add(swarm);
  world.userData = { fog: ['#0d2b3c', 8, 46], tick(t) {
    home.forEach(([x, y, z, o], i) => flies.set([x + Math.sin(t * 0.5 + o) * 0.5, y + Math.sin(t * 0.9 + o * 2) * 0.25, z + Math.cos(t * 0.4 + o) * 0.5], i * 3));
    flyShape.attributes.position.needsUpdate = true;
  } };
  return world;
}

export const WORLDS = { dunes: { name: 'Sunset dunes', build: dunes }, garden: { name: 'Night garden', build: nightGarden } };
