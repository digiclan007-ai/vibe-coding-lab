import * as THREE from 'three';

export function initScene(canvas, reducedMotion = false) {
  if (!canvas || !window.WebGLRenderingContext) return;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch { return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.z = 7;
  const group = new THREE.Group();
  scene.add(group);
  const geometry = new THREE.TorusKnotGeometry(1.12, 0.012, 180, 8, 2, 5);
  const material = new THREE.MeshBasicMaterial({ color: 0xc5a879, wireframe: false });
  const knot = new THREE.Mesh(geometry, material);
  group.add(knot);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.006, 8, 180), new THREE.MeshBasicMaterial({ color: 0x77634a }));
  ring.rotation.x = 1.05; group.add(ring);
  const resize = () => {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  resize();
  const observer = new ResizeObserver(resize); observer.observe(canvas);
  let frame = 0;
  const draw = () => {
    if (!reducedMotion) { group.rotation.y += 0.0022; group.rotation.x += 0.0008; }
    renderer.render(scene, camera);
    if (!reducedMotion) frame = requestAnimationFrame(draw);
  };
  draw();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && frame) cancelAnimationFrame(frame);
    else if (!document.hidden && !reducedMotion && !frame) draw();
  });
  return () => { cancelAnimationFrame(frame); observer.disconnect(); geometry.dispose(); material.dispose(); renderer.dispose(); };
}
