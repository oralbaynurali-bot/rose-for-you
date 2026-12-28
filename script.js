import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const host = document.querySelector('#rose-stage');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(37, 1, 0.1, 100);
camera.position.set(0, 0, 10.5);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
renderer.outputColorSpace = THREE.SRGBColorSpace;
host.appendChild(renderer.domElement);

const rose = new THREE.Group();
rose.position.y = -.12;
scene.add(rose);
const textMap = makeTextTexture();
const textMaterial = new THREE.MeshBasicMaterial({
  map: textMap,
  transparent: true,
  alphaTest: .08,
  depthWrite: false,
  side: THREE.DoubleSide,
  toneMapped: false
});
const textPlane = new THREE.PlaneGeometry(.30, .075);
const petals = [];
const shades = [0x710b22, 0xa91532, 0xd34b65, 0xf0a4b0];

// A gently cupped petal surface. Each visible mark on it is a small phrase.
function petalPoint(u, v, length, width) {
  const edge = Math.pow(Math.sin(Math.PI * (.07 + u * .86)), .62);
  const across = (v - .5) * width * edge;
  const out = u * length;
  const cup = .22 * Math.sin(Math.PI * u) + .20 * (1 - Math.abs(v - .5) * 2) * Math.sin(Math.PI * u);
  const curl = -.17 * u * u;
  return new THREE.Vector3(across, out, cup + curl + .018);
}

function addPetal(angle, length, width, depth, delay, tilt = 0, base = 0) {
  const group = new THREE.Group();
  group.rotation.z = angle;
  group.rotation.x = tilt;
  group.position.set(-Math.sin(angle) * base, Math.cos(angle) * base, depth);
  group.scale.setScalar(.025);
  group.userData.delay = delay;
  rose.add(group);
  petals.push(group);

  const positions = [];
  const rows = Math.max(7, Math.round(length * 11));
  for (let row = 1; row <= rows; row++) {
    const u = row / (rows + 1);
    const edge = Math.pow(Math.sin(Math.PI * (.07 + u * .86)), .62);
    const span = width * edge;
    const columns = Math.max(1, Math.floor(span / .285));
    for (let col = 0; col < columns; col++) {
      const v = (col + .5) / columns;
      const p = petalPoint(u + (Math.random() - .5) * .006, v, length, width);
      const zJitter = (Math.random() - .5) * .018;
      const angleJitter = (Math.random() - .5) * .10;
      const size = .88 + Math.random() * .22;
      const edge = Math.abs(v - .5) * 2;
      let shadeIndex = Math.min(3, Math.floor((1 - edge) * 4));
      if (Math.sin(angle * 3 + u * 9) > .72) shadeIndex = Math.max(0, shadeIndex - 1);
      if (Math.random() < .16) shadeIndex = Math.max(0, shadeIndex - 1);
      const shade = shades[shadeIndex];
      positions.push({ p: new THREE.Vector3(p.x, p.y, p.z + zJitter), angle: angleJitter, size, shade });
    }
  }

  const words = new THREE.InstancedMesh(textPlane, textMaterial, positions.length);
  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  positions.forEach((word, i) => {
    dummy.position.copy(word.p);
    dummy.rotation.z = word.angle;
    dummy.scale.set(word.size, word.size, 1);
    dummy.updateMatrix();
    words.setMatrixAt(i, dummy.matrix);
    tint.setHex(word.shade);
    words.setColorAt(i, tint);
  });
  words.instanceMatrix.needsUpdate = true;
  if (words.instanceColor) words.instanceColor.needsUpdate = true;
  group.add(words);
}

// Concentric layers curl inward to make a recognizable open rose.
for (let i = 0; i < 12; i++) addPetal(i * Math.PI * 2 / 12 + .08, 1.78, .92, -.24, i * .025, -.04, .34);
for (let i = 0; i < 10; i++) addPetal(i * Math.PI * 2 / 10 + .25, 1.48, .80, -.02, .18 + i * .025, -.02, .22);
for (let i = 0; i < 9; i++) addPetal(i * Math.PI * 2 / 9 + .12, 1.18, .67, .20, .36 + i * .02, .02, .10);
for (let i = 0; i < 7; i++) addPetal(i * 2.399, .82, .52, .39, .54 + i * .016, .06);
for (let i = 0; i < 5; i++) addPetal(i * 2.399, .50, .36, .56, .68 + i * .012, .1);

// The stem uses the same repeated words as the bloom.
const stem = new THREE.Group();
stem.position.z = -.14;
rose.add(stem);
const stemWords = new THREE.InstancedMesh(textPlane, textMaterial, 84);
const stemDummy = new THREE.Object3D();
const stemColor = new THREE.Color(0x9d1834);
let stemIndex = 0;
for (let row = 0; row < 28; row++) for (let col = -1; col <= 1; col++) {
  stemDummy.position.set(Math.sin(row * .11) * .07 + col * .10, -1.06 - row * .066, 0);
  stemDummy.rotation.z = (Math.random() - .5) * .08;
  stemDummy.scale.set(.73, .73, 1);
  stemDummy.updateMatrix();
  stemWords.setMatrixAt(stemIndex, stemDummy.matrix);
  stemWords.setColorAt(stemIndex++, stemColor);
}
stemWords.instanceMatrix.needsUpdate = true;
if (stemWords.instanceColor) stemWords.instanceColor.needsUpdate = true;
stem.add(stemWords);

function makeTextTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '600 48px Georgia, serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('я тебя люблю', 256, 64);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function resize() {
  const w = host.clientWidth, h = host.clientHeight;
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
  rose.rotation.z = t * .045;
  rose.rotation.y = Math.sin(t * .22) * .11;
  rose.position.y = -.12 + Math.sin(t * .65) * .025;
  for (const petal of petals) {
    const progress = THREE.MathUtils.clamp((t - petal.userData.delay) / 1.35, 0, 1);
    const open = 1 - Math.pow(1 - progress, 3);
    petal.scale.setScalar(.025 + open * .975);
  }
  renderer.render(scene, camera);
}
animate();
document.querySelector('#rose-fallback')?.classList.add('hidden');
if (window.Telegram?.WebApp) {
  const tg = window.Telegram.WebApp;
  tg.ready();
  tg.expand();
}
