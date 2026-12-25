// The portal trick. An invisible doorway marks pixels in the stencil buffer.
// Outside: draw the other world only on marked pixels.
// Inside: draw it everywhere except marked pixels, so the door shows the real room.
import * as THREE from 'three';
import { DOOR, crossed } from './crossing.js';

export class Portal extends THREE.Group {
  constructor() {
    super();
    this.inside = false;
    this.world = new THREE.Group();
    this.clip = new THREE.Plane();
    this.last = null;

    // A shallow box, not a flat sheet: when your eyes are right at the door, a sheet
    // slips in front of the camera's near limit and the picture would flash.
    this.mask = new THREE.Mesh(
      new THREE.BoxGeometry(DOOR.width, DOOR.height, 0.3),
      new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide, stencilWrite: true, stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp })
    );
    this.mask.renderOrder = -10;
    this.add(this.mask, this.world, this.frame());
  }

  frame() {
    const g = new THREE.Group();
    const stone = new THREE.MeshStandardMaterial({ color: '#3a2c27', roughness: 0.55, metalness: 0.3 });
    const light = new THREE.MeshBasicMaterial({ color: '#ffc27a' });
    const { width: w, height: h } = DOOR, t = 0.11;
    const bar = (sx, sy, sz, x, y, material) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), material); m.position.set(x, y, 0); g.add(m); };
    for (const s of [-1, 1]) {
      bar(t, h + t, 0.16, s * (w / 2 + t / 2), (h + t) / 2, stone);
      bar(0.012, h, 0.17, s * (w / 2 + 0.006), h / 2, light);
    }
    bar(w + t * 2, t, 0.16, 0, h + t / 2, stone);
    bar(w, 0.012, 0.17, 0, h + 0.006, light);
    bar(w + t * 2, 0.012, 0.16, 0, 0.006, stone);
    return g;
  }

  setWorld(content) {
    this.world.clear();
    this.world.add(content);
    this.apply();
  }

  // `other` is everything that stands for the real room. A phone does not need it.
  apply(other = this.other) {
    this.other = other;
    const set = (root, func, clip) => root?.traverse((o) => {
      if (!o.material) return;
      o.material.stencilWrite = true;
      o.material.stencilRef = 1;
      o.material.stencilFunc = func;
      if (o.material.clippingPlanes?.length !== clip.length) o.material.needsUpdate = true;
      o.material.clippingPlanes = clip;
    });
    set(this.world, this.inside ? THREE.NotEqualStencilFunc : THREE.EqualStencilFunc, this.inside ? [] : [this.clip]);
    set(other, this.inside ? THREE.EqualStencilFunc : THREE.NotEqualStencilFunc, []);
  }

  // Call once per frame with the viewer's position. Returns true when they cross.
  update(eye) {
    this.updateWorldMatrix(true, false);
    const here = this.worldToLocal(eye.clone());
    // Until you are inside, nothing from the other world may stick out of the door.
    this.clip.set(new THREE.Vector3(0, 0, -1), 0).applyMatrix4(this.matrixWorld);
    this.mask.position.set(0, DOOR.height / 2, here.z > 0 ? -0.15 : 0.15);
    this.mask.visible = this.inside || here.z > 0; // from behind there is only a frame

    const way = this.last ? crossed(this.last, here) : 0;
    this.last = here;
    if (!way || (way > 0) === this.inside) return false;
    this.inside = way > 0;
    this.mask.position.z = here.z > 0 ? -0.15 : 0.15;
    this.mask.visible = true;
    this.apply();
    return true;
  }

  reset() { this.inside = false; this.last = null; this.apply(); }
}
