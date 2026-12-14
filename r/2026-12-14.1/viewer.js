// Small 3D view of a note-block machine: the mesh from redstone.js machineMesh (vertex colours already shaded and
// linear, so no lights), orbit controls, framed to fit. One renderer for the page; show(m) swaps the machine.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { machineMesh } from './redstone.js';

export function createViewer(host) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  host.append(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xdfe9f2);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 1000);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.maxPolarAngle = Math.PI * 0.49;
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true });
  let body = null, raf = 0;

  const draw = () => { raf = 0; if (controls.update()) want(); renderer.render(scene, camera); };
  const want = () => { raf ||= requestAnimationFrame(draw); };
  controls.addEventListener('change', want);
  const fit = () => {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); want();
  };
  new ResizeObserver(fit).observe(host);

  function show(m) {
    if (body) { scene.remove(body); body.geometry.dispose(); }
    const mesh = machineMesh(m), g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(mesh.pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(mesh.col, 3));
    g.setIndex(new THREE.BufferAttribute(mesh.idx, 1));
    body = new THREE.Mesh(g, mat);
    scene.add(body);
    const r = Math.hypot(m.sx, m.sz) / 2 + 2; // seen from the front (+z, start button side), a little above
    controls.target.set(0, 0.5, 0);
    camera.position.set(r * 0.55, r * 1.1, r * 1.45);
    camera.far = r * 10; camera.updateProjectionMatrix();
    fit(); want();
  }
  return { show };
}
