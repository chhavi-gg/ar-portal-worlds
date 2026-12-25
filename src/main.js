import * as THREE from 'three';
import { Portal } from './portal.js';
import { WORLDS } from './worlds.js';
import { createRoom } from './room.js';

const $ = (id) => document.getElementById(id);
const say = (text) => { $('status').textContent = text; };
const HELP = 'Drag to look. Hold the walk button, or press W A S D, to go through.';

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, stencil: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.localClippingEnabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.xr.enabled = true;
$('view').append(renderer.domElement);

const scene = new THREE.Scene();
scene.add(new THREE.HemisphereLight('#ffffff', '#8a7a6a', 1.1));
const camera = new THREE.PerspectiveCamera(62, 1, 0.02, 200);
const walker = new THREE.Group();
walker.position.set(0.9, 0, 2.9);
walker.add(camera);
camera.position.y = 1.6;
camera.rotation.order = 'YXZ';
camera.rotation.y = 0.2;
scene.add(walker);

const portal = new Portal(), room = createRoom();
scene.add(portal, room);
portal.apply(room);

let world;
function visit(id) {
  world = WORLDS[id].build();
  portal.setWorld(world);
  const [color, near, far] = world.userData.fog;
  // Fog belongs to the other world only, so the room's materials opt out of it.
  scene.fog = new THREE.Fog(color, near, far);
  for (const b of $('worlds').children) b.setAttribute('aria-pressed', b.dataset.id === id);
}
for (const o of [room, portal.children[2]]) o.traverse((m) => { if (m.material) m.material.fog = false; });
for (const [id, { name }] of Object.entries(WORLDS)) {
  const b = document.createElement('button');
  b.dataset.id = id;
  b.textContent = name;
  b.onclick = () => visit(id);
  $('worlds').append(b);
}
visit('dunes');
say(HELP);

// ---------- desktop preview: look and walk ----------
const keys = new Set();
let forward = false;
addEventListener('keydown', (e) => keys.add(e.code));
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => { keys.clear(); forward = false; });
renderer.domElement.addEventListener('pointermove', (e) => {
  if (!e.buttons || renderer.xr.isPresenting) return;
  camera.rotation.y += e.movementX * 0.004;
  camera.rotation.x = THREE.MathUtils.clamp(camera.rotation.x + e.movementY * 0.004, -1.3, 1.3);
});
$('walk').addEventListener('pointerdown', () => { forward = true; });
for (const type of ['pointerup', 'pointercancel']) addEventListener(type, () => { forward = false; });

const step = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
function walk(seconds) {
  const on = (...codes) => codes.some((c) => keys.has(c));
  step.set(on('KeyD', 'ArrowRight') - on('KeyA', 'ArrowLeft'), 0, on('KeyS', 'ArrowDown') - (on('KeyW', 'ArrowUp') || forward));
  if (!step.lengthSq()) return;
  walker.position.addScaledVector(step.normalize().applyAxisAngle(up, camera.rotation.y), seconds * 1.7);
  const limit = portal.inside ? 14 : 4;
  walker.position.clampScalar(-limit, limit).setY(0);
}

// ---------- AR ----------
const reticle = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.5, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffc27a', fog: false }));
reticle.visible = false;
scene.add(reticle);
let hits = null, placed = false;
const eye = new THREE.Vector3(), spot = new THREE.Vector3();

if (await navigator.xr?.isSessionSupported('immersive-ar').catch(() => false)) $('ar').hidden = false;
$('ar').onclick = async () => {
  try {
    const session = await navigator.xr.requestSession('immersive-ar', {
      requiredFeatures: ['local-floor'], optionalFeatures: ['hit-test', 'dom-overlay'], domOverlay: { root: $('ui') }
    });
    renderer.xr.setReferenceSpaceType('local-floor');
    await renderer.xr.setSession(session);
    walker.position.set(0, 0, 0);
    room.visible = portal.visible = placed = false;
    $('walk').hidden = $('ar').hidden = true;
    portal.reset();
    say('Look at a clear patch of floor, then tap to open the door.');
    const view = await session.requestReferenceSpace('viewer');
    hits = await session.requestHitTestSource?.({ space: view }).catch(() => null);
    session.addEventListener('select', place);
    session.addEventListener('end', () => {
      hits = null;
      reticle.visible = false;
      room.visible = portal.visible = true;
      $('walk').hidden = $('ar').hidden = false;
      portal.position.set(0, 0, 0);
      portal.rotation.set(0, 0, 0);
      walker.position.set(0.9, 0, 2.9);
      camera.position.set(0, 1.6, 0);
      camera.rotation.set(0, 0.2, 0);
      portal.reset();
      resize();
      say(HELP);
    });
  } catch (error) { say(`AR could not start: ${error.message}`); }
};
$('ui').addEventListener('beforexrselect', (e) => { if (e.target.closest('button')) e.preventDefault(); });

function place() {
  if (portal.inside) return; // never move the door while someone is behind it
  renderer.xr.getCamera().getWorldPosition(eye);
  if (reticle.visible) spot.copy(reticle.position);
  else { // no floor found, or a headset without hit testing: 1.6 m straight ahead
    renderer.xr.getCamera().getWorldDirection(spot).setY(0).normalize().multiplyScalar(1.6).add(eye).setY(0);
  }
  portal.position.copy(spot);
  portal.rotation.y = Math.atan2(eye.x - spot.x, eye.z - spot.z); // face the viewer
  portal.visible = placed = true;
  portal.reset();
  say('Walk through the door. Tap again to move it.');
}

// ---------- loop ----------
function resize() {
  if (renderer.xr.isPresenting) return;
  camera.aspect = innerWidth / innerHeight;
  camera.fov = camera.aspect < 1 ? 78 : 62;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
}
addEventListener('resize', resize);
resize();

const clock = new THREE.Clock();
renderer.setAnimationLoop((_, frame) => {
  const seconds = Math.min(clock.getDelta(), 0.1);
  world.userData.tick(clock.elapsedTime);
  const xr = renderer.xr.isPresenting;
  if (!xr) walk(seconds);
  if (xr && frame && hits) {
    const pose = frame.getHitTestResults(hits)[0]?.getPose(renderer.xr.getReferenceSpace());
    reticle.visible = Boolean(pose) && !portal.inside && !placed;
    if (pose) reticle.position.copy(pose.transform.position);
  }
  walker.updateMatrixWorld(true);
  (xr ? renderer.xr.getCamera() : camera).getWorldPosition(eye);
  if (portal.visible && portal.update(eye)) say(portal.inside ? 'You are inside. Turn around to see your room through the door.' : 'Back in your room.');
  renderer.render(scene, camera);
});

// Handy in the browser console, and used to test the project.
window.app = { portal, walker, camera, renderer, visit };
