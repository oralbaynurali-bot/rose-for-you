import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const host = document.querySelector('#rose-stage');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(37, 1, 0.1, 100);
camera.position.z = 11.8;

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
renderer.outputColorSpace = THREE.SRGBColorSpace;
host.appendChild(renderer.domElement);

const rose = new THREE.Group();
rose.position.y = -.12;
scene.add(rose);

const texture = new THREE.TextureLoader().load('./rose-words.png', () => {
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
});
const bloom = new THREE.Mesh(
  new THREE.PlaneGeometry(4.7, 4.82),
  new THREE.MeshBasicMaterial({ map: texture, transparent: true, alphaTest: .025, depthWrite: false, side: THREE.DoubleSide })
);
rose.add(bloom);

function resize() {
  const w = host.clientWidth;
  const h = host.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.position.z = window.innerWidth < 600 ? 11.8 : 10.5;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();
  const progress = THREE.MathUtils.clamp(t / 2.4, 0, 1);
  const open = 1 - Math.pow(1 - progress, 3);
  rose.scale.setScalar(.025 + open * .975);
  rose.rotation.z = t * .065;
  rose.rotation.y = Math.sin(t * .22) * .10;
  rose.rotation.x = Math.sin(t * .18) * .035;
  rose.position.y = -.12 + Math.sin(t * .65) * .025;
  renderer.render(scene, camera);
}
animate();

document.querySelector('#rose-fallback')?.classList.add('hidden');
if (window.Telegram?.WebApp) {
  const tg = window.Telegram.WebApp;
  tg.ready();
  tg.expand();
}
