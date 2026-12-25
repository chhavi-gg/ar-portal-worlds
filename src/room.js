// A plain room for the desktop preview. In AR your real room takes its place.
import * as THREE from 'three';

export function createRoom() {
  const room = new THREE.Group();
  const mat = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.9 });
  const add = (geometry, material, x, y, z) => { const m = new THREE.Mesh(geometry, material); m.position.set(x, y, z); room.add(m); return m; };
  const wall = mat('#d8cfc4'), wood = mat('#9a6f4b'), dark = mat('#4d5b57');
  add(new THREE.BoxGeometry(9, 0.1, 9), mat('#b08a66'), 0, -0.06, 1);
  add(new THREE.BoxGeometry(9, 3.2, 0.1), wall, 0, 1.55, -3.5);
  add(new THREE.BoxGeometry(9, 3.2, 0.1), wall, 0, 1.55, 5.5);
  add(new THREE.BoxGeometry(0.1, 3.2, 9), wall, -4.5, 1.55, 1);
  add(new THREE.BoxGeometry(0.1, 3.2, 9), wall, 4.5, 1.55, 1);
  for (let i = 0; i < 12; i++) add(new THREE.BoxGeometry(0.012, 0.004, 9), wood, -4.1 + i * 0.75, -0.008, 1);
  add(new THREE.BoxGeometry(2.4, 0.42, 0.95), dark, -2.9, 0.24, -2.8);
  add(new THREE.BoxGeometry(2.4, 0.55, 0.25), dark, -2.9, 0.62, -3.2);
  add(new THREE.BoxGeometry(1.3, 0.9, 0.04), mat('#b4694a'), -2.9, 1.9, -3.42);
  add(new THREE.CylinderGeometry(0.22, 0.17, 0.4, 32), mat('#c9764f'), 2.9, 0.2, -2.7);
  for (let i = 0; i < 9; i++) {
    const leaf = add(new THREE.SphereGeometry(1, 16, 8).scale(0.1, 0.55, 0.02).translate(0, 0.5, 0), mat('#4c7a52'), 2.9, 0.4, -2.7);
    leaf.rotation.set(0.35 + (i % 3) * 0.2, i * 0.7, 0, 'YXZ');
  }
  add(new THREE.BoxGeometry(9, 0.1, 9), mat('#e9e2d8'), 0, 3.2, 1);
  const light = new THREE.PointLight('#fff0dd', 22, 14);
  light.position.set(1, 2.8, 2.2);
  room.add(light);
  return room;
}
