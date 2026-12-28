import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const host = document.querySelector('#rose-stage');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(37, 1, 0.1, 100);
camera.position.set(0, 0, 10.5);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
host.appendChild(renderer.domElement);
const rose = new THREE.Group(); rose.position.y = -0.15; scene.add(rose);
const textTexture = makeTextTexture();
const textMaterial = new THREE.SpriteMaterial({ map: textTexture, transparent: true, depthWrite: false, blending: THREE.NormalBlending, color: 0xffe4e9, opacity: 1 });
const petals = [];

// A petal lies in the flower's face plane and cups forward toward the viewer.
function petalPoint(u, v, length, width, lift = 0) {
  const edge = Math.pow(Math.sin(Math.PI * (.08 + u * .84)), .62);
  const across = (v - .5) * width * edge;
  const out = u * length;
  const cup = .22 * Math.sin(Math.PI * u) + .19 * (1 - Math.abs(v - .5) * 2) * Math.sin(Math.PI * u);
  const curl = -.16 * u * u;
  return new THREE.Vector3(across, out, cup + curl + lift);
}
function addPetal(angle, length, width, depth, count, delay, tilt = 0) {
  const group = new THREE.Group();
  group.rotation.z = angle;
  group.rotation.x = tilt;
  group.position.z = depth;
  group.scale.setScalar(.025);
  group.userData.delay = delay;
  rose.add(group);
  petals.push(group);

  // The repeated words alone draw each petal; no solid petal mesh is added.
  for (let i = 0; i < count; i++) {
    const u = .08 + Math.random() * .84, v = .10 + Math.random() * .80;
    const p = petalPoint(u, v, length, width, .025);
    const sprite = new THREE.Sprite(textMaterial.clone());
    sprite.position.copy(p);
    const size = .115 + Math.random() * .025;
    sprite.scale.set(size * 3.5, size, 1);
    group.add(sprite);
  }
}

// Four overlapping rings create the open, cupped bloom.
for (let i = 0; i < 12; i++) addPetal(i * Math.PI * 2 / 12 + .08, 2.05, 1.22, -.24, 78, i * .035, -.04);
for (let i = 0; i < 10; i++) addPetal(i * Math.PI * 2 / 10 + .25, 1.73, 1.02, -.02, 88, .30 + i * .03, -.02);
for (let i = 0; i < 9; i++) addPetal(i * Math.PI * 2 / 9 + .12, 1.34, .80, .20, 82, .56 + i * .025, .02);
for (let i = 0; i < 7; i++) addPetal(i * 2.399, .92, .58, .39, 42, .78 + i * .018, .06);
// Small curled petals form the tight spiral at the heart.
for (let i = 0; i < 5; i++) addPetal(i * 2.399, .54, .40, .56, 30, 1.02 + i * .02, .1);

// The stem is also made only from the same visible words.
for (let row = 0; row < 26; row++) {
  const y = -1.02 - row * .075;
  const x = Math.sin(row * .11) * .09;
  for (let col = -1; col <= 1; col++) {
    const word = new THREE.Sprite(textMaterial.clone());
    word.position.set(x + col * .11, y, -.12 + Math.abs(col) * .008);
    word.scale.set(.37, .105, 1);
    rose.add(word);
  }
}
function makeTextTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '600 49px Georgia, serif';
  x.lineJoin = 'round'; x.lineWidth = 4; x.strokeStyle = '#430011'; x.strokeText('я тебя люблю', 256, 65); x.fillStyle = '#d20a35'; x.fillText('я тебя люблю', 256, 65);
  return new THREE.CanvasTexture(c);
}
function resize() {
  const w = host.clientWidth, h = host.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  camera.position.z = window.innerWidth < 600 ? 11.8 : 10.5;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize); resize();
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();
  rose.rotation.z = t * .115;
  rose.rotation.y = Math.sin(t * .28) * .13;
  rose.position.y = -.15 + Math.sin(t * .8) * .035;
  for (const p of petals) {
    const progress = THREE.MathUtils.clamp((t - p.userData.delay) / 1.7, 0, 1);
    const open = 1 - Math.pow(1 - progress, 3);
    p.scale.setScalar(.025 + open * .975);
  }
  renderer.render(scene, camera);
}
animate();
document.querySelector('#rose-fallback')?.classList.add('hidden');
if (window.Telegram?.WebApp) { const tg = window.Telegram.WebApp; tg.ready(); tg.expand(); }








