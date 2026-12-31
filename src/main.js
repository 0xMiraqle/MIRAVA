import { Jelly, frequency } from './jelly.js';

const SIZE = 1024;                                  // the logo is square
const CENTRE = [522, 510], RADIUS = [397, 294];     // the jelly inside it
const GRID = 64;

const $ = (id) => document.getElementById(id);
const canvas = $('stage');
const jelly = new Jelly();
window.jelly = jelly; // try jelly.hop(1500) in the console

const VERTEX = `
attribute vec2 uv;
uniform vec2 offset, fit;
uniform float squash;
varying vec2 v;
void main() {
  vec2 p = uv * ${SIZE}.0, d = p - vec2(${CENTRE.join('.0,')}.0);
  // 1 inside the jelly, fading to 0 before the edge of the picture. There is
  // more room above and below than at the sides.
  vec2 e = d / vec2(${RADIUS.join('.0,')}.0);
  float n = length(e), room = mix(1.28, 1.7, abs(e.y) / max(n, 0.001));
  float w = 1.0 - smoothstep(1.03, room, n);
  // The top swings further than the base.
  float lean = mix(1.15, 0.7, clamp(d.y / ${RADIUS[1]}.0 * 0.5 + 0.5, 0.0, 1.0));
  p += w * (offset * lean + d * vec2(squash, -squash));
  v = uv;
  vec2 c = (p / ${SIZE}.0 * 2.0 - 1.0) * fit;
  gl_Position = vec4(c.x, -c.y, 0.0, 1.0);
}`;
const FRAGMENT = `
precision mediump float;
uniform sampler2D image;
varying vec2 v;
void main() { gl_FragColor = vec4(texture2D(image, v).rgb, 1.0); }`;

function fail(message) { $('hint').textContent = message; throw new Error(message); }

const gl = canvas.getContext('webgl', { antialias: true }) || fail('This needs WebGL. Try another browser.');
const program = gl.createProgram();
for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) fail(gl.getShaderInfoLog(shader));
  gl.attachShader(program, shader);
}
gl.linkProgram(program);
gl.useProgram(program);
const at = Object.fromEntries(['offset', 'fit', 'squash'].map((n) => [n, gl.getUniformLocation(program, n)]));

const quads = [];
for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) {
  for (const [i, j] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]) quads.push((x + i) / GRID, (y + j) / GRID);
}
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(quads), gl.STATIC_DRAW);
const uv = gl.getAttribLocation(program, 'uv');
gl.enableVertexAttribArray(uv);
gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, 0, 0);

const image = new Image();
image.src = 'assets/logo.png';
await image.decode().catch(() => fail('Could not load the logo. Refresh the page.'));
gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
gl.generateMipmap(gl.TEXTURE_2D);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); // keep the pixels crisp

let side = 1; // side of the picture on screen, in CSS pixels
function resize() {
  const w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  gl.viewport(0, 0, canvas.width, canvas.height);
  side = Math.min(w * 0.98, h * 0.95);
  gl.uniform2f(at.fit, side / w, side / h);
}
addEventListener('resize', resize);
resize();

let last = performance.now();
requestAnimationFrame(function loop(now) {
  requestAnimationFrame(loop);
  jelly.update(Math.min(0.05, (now - last) / 1000));
  last = now;
  gl.uniform2f(at.offset, jelly.x, jelly.y);
  gl.uniform1f(at.squash, jelly.q);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLES, 0, quads.length / 2);
});

/* input */
let down = null, pokes = 0;
const toImage = (e) => [e.clientX, e.clientY].map((v, i) => ((v - (i ? innerHeight : innerWidth) / 2) / side + 0.5) * SIZE);
const count = () => { $('pokes').textContent = ++pokes; $('hint').classList.add('off'); };
const hop = () => { jelly.hop(); count(); };

canvas.addEventListener('pointerdown', (e) => {
  askMotion();
  const [x, y] = toImage(e);
  const inside = Math.hypot((x - CENTRE[0] - jelly.x) / RADIUS[0], (y - CENTRE[1] - jelly.y) / RADIUS[1]) < 1;
  down = { x, y, jx: jelly.x, jy: jelly.y, inside, moved: false };
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  if (!down?.inside) return;
  const [x, y] = toImage(e);
  if (Math.hypot(x - down.x, y - down.y) > 14) down.moved = true;
  if (down.moved) jelly.grab = { x: down.jx + x - down.x, y: down.jy + y - down.y };
});
canvas.addEventListener('pointerup', () => {
  if (!down) return;
  jelly.grab = null;
  if (!down.inside) hop();
  else { if (!down.moved) jelly.poke(CENTRE[0] - down.x, CENTRE[1] - down.y); count(); }
  down = null;
});
canvas.addEventListener('pointercancel', () => { jelly.grab = null; down = null; });
$('hop').onclick = hop;

addEventListener('devicemotion', (e) => {
  const a = e.accelerationIncludingGravity;
  if (a && Math.hypot(a.x, a.y) > 14) jelly.shake(-a.x * 14, a.y * 10);
});
let asked = false;
function askMotion() { // iOS only hands out the accelerometer after a tap
  if (asked) return;
  asked = true;
  globalThis.DeviceMotionEvent?.requestPermission?.().catch(() => {});
}

for (const key of ['firmness', 'wobble']) {
  $(key).oninput = (e) => {
    jelly[key] = +e.target.value;
    $('hz').textContent = frequency(jelly).toFixed(2);
    jelly.shake(0, -160);
  };
}
document.documentElement.dataset.ready = 'true';
