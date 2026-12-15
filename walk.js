/* OWS Tour — depth walk.
   Scroll drives a camera that moves into each photograph and back out again.
   One quad per shot, displaced by a monocular depth map. Reversible by design. */
(function () {
'use strict';

var cv = document.getElementById('walk-gl');
var track = document.getElementById('walk');
if (!cv || !track) return;

var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var trackEl = track.querySelector('.walk__track');
var railEl = document.getElementById('walk-rail');
var copyEls = [].slice.call(document.querySelectorAll('.wcopy'));
var navEls = [].slice.call(document.querySelectorAll('#walk-nav button'));

var SHOTS = [
  { c: 'room-ext.webp',     d: 'depth-ext.webp',     amp: 0.62, dolly: 0.10 },
  { c: 'room-living.webp',  d: 'depth-living.webp',  amp: 0.80, dolly: 0.13 },
  { c: 'room-kitchen.webp', d: 'depth-kitchen.webp', amp: 0.80, dolly: 0.13 },
  { c: 'room-bed.webp',     d: 'depth-bed.webp',     amp: 0.80, dolly: 0.13 },
  { c: 'room-hall.webp',    d: 'depth-hall.webp',    amp: 0.74, dolly: 0.14 }
];
var N = SHOTS.length;
var FOV = 52 * Math.PI / 180;
var TAN = Math.tan(FOV / 2);
var BASE = 2.15;                 /* camera distance to the image plane */
var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
var smooth = function (a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

var gl = null;
try { gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }) ||
             cv.getContext('experimental-webgl'); } catch (e) { gl = null; }

function fallback() {
  document.documentElement.classList.add('no-gl');
  if (gl) { try { var l = gl.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); } catch (e) {} }
  gl = null;
}
if (!gl) { fallback(); return; }

var VS = [
  'attribute vec2 aPos;',
  'uniform sampler2D uDepth;',
  'uniform float uCam, uAmp, uAspect, uTan;',
  'uniform vec2 uOff;',
  'varying vec2 vUv;',
  'void main(){',
  '  vUv = aPos * 0.5 + 0.5;',
  '  float d = texture2D(uDepth, vUv).r;',
  '  vec2 e = min(vUv, 1.0 - vUv);',
  '  float edge = smoothstep(0.0, 0.14, min(e.x, e.y));',
  '  float z = (d - 0.55) * uAmp * edge;',
  '  float halfH = uTan * uCam;',
  '  float halfW = halfH * uAspect;',
  '  vec3 p = vec3(aPos.x * halfW * 1.002 + uOff.x, aPos.y * halfH * 1.002 + uOff.y, z);',
  '  vec3 rel = p - vec3(0.0, 0.0, uCam);',
  '  float f = 1.0 / uTan;',
  '  gl_Position = vec4(rel.x * f / uAspect, rel.y * f, 0.0, -rel.z);',
  '}'
].join('\n');

var FS = [
  'precision mediump float;',
  'varying vec2 vUv;',
  'uniform sampler2D uTex;',
  'uniform float uAlpha;',
  'void main(){',
  '  vec3 c = texture2D(uTex, vUv).rgb;',
  '  vec2 q = vUv - 0.5;',
  '  float vig = 1.0 - dot(q, q) * 0.34;',
  '  c *= clamp(vig, 0.72, 1.0) * 1.05;',
  '  gl_FragColor = vec4(c, uAlpha);',
  '}'
].join('\n');

function sh(type, src) {
  var s = gl.createShader(type);
  gl.shaderSource(s, src); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { throw new Error(gl.getShaderInfoLog(s) || 'shader'); }
  return s;
}

var prog;
try {
  prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link');
} catch (e) { fallback(); return; }
gl.useProgram(prog);

var buf = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, buf);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), gl.STATIC_DRAW);
var aPos = gl.getAttribLocation(prog, 'aPos');
gl.enableVertexAttribArray(aPos);
gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

var U = {};
['uDepth','uCam','uAmp','uAspect','uTan','uOff','uTex','uAlpha'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });

function tex() {
  var t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return t;
}

SHOTS.forEach(function (s) { s.tc = tex(); s.td = tex(); s.ok = false; });

function upload(t, img) {
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
}

function load(shot, i) {
  var a = new Image(), b = new Image(), n = 0;
  var done = function () {
    if (++n < 2) return;
    if (a.width && b.width) { upload(shot.tc, a); upload(shot.td, b); shot.ok = true; }
    needs();
  };
  a.onload = done; a.onerror = done;
  b.onload = done; b.onerror = done;
  a.src = shot.c; b.src = shot.d;
  shot._i = i;
}

load(SHOTS[0], 0);
var idle = window.requestIdleCallback || function (f) { setTimeout(f, 400); };
idle(function () { for (var i = 1; i < N; i++) load(SHOTS[i], i); });

/* ---------------------------------------------------------------- sizing */
var W = 1, H = 1;
function resize() {
  var dpr = Math.min(window.devicePixelRatio || 1, 1.35);
  var w = Math.round(Math.min(window.innerWidth * dpr, 1800));
  var h = Math.round(window.innerHeight * dpr);
  if (w === W && h === H) return;
  W = w; H = h;
  cv.width = w; cv.height = h;
  cv.style.width = '100%'; cv.style.height = '100%';
  gl.viewport(0, 0, w, h);
  needs();
}
window.addEventListener('resize', resize);

/* ---------------------------------------------------------------- scroll */
function progress() {
  var r = trackEl.getBoundingClientRect();
  var total = r.height - window.innerHeight;
  if (total <= 0) return 0;
  return clamp(-r.top / total, 0, 1);
}

var target = 0, cur = 0, running = false, dirty = true;
function needs() { dirty = true; kick(); }

function kick() {
  if (running) return;
  running = true;
  requestAnimationFrame(frame);
}

function camFor(t, shot) {
  var e = Math.sin(Math.PI * clamp(t, 0, 1));      /* 0 -> 1 -> 0 : in and back out */
  var ee = e * e * (3 - 2 * e) * 0.35 + e * 0.65;  /* a touch of ease on the ends */
  return {
    cam: BASE * (1 - shot.dolly * ee),
    amp: shot.amp * (0.45 + 0.55 * ee),
    ox: 0.026 * ee * (shot._i % 2 ? -1 : 1),
    oy: -0.018 * ee
  };
}

function drawShot(i, alpha, t) {
  var s = SHOTS[i];
  if (!s.ok || alpha <= 0.002) return;
  var c = camFor(t, s);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, s.tc);
  gl.uniform1i(U.uTex, 0);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, s.td);
  gl.uniform1i(U.uDepth, 1);
  gl.uniform1f(U.uCam, c.cam);
  gl.uniform1f(U.uAmp, c.amp);
  gl.uniform1f(U.uAspect, W / H);
  gl.uniform1f(U.uTan, TAN);
  gl.uniform2f(U.uOff, c.ox, c.oy);
  gl.uniform1f(U.uAlpha, alpha);
  gl.drawArrays(gl.TRIANGLES, 0, 6);
}

function frame() {
  running = false;
  var diff = target - cur;
  if (Math.abs(diff) < 0.00035) { cur = target; } else { cur += diff * 0.16; }
  var p = cur;
  var f = p * N;
  var i = Math.min(Math.floor(f), N - 1);
  var t = f - i;

  if (dirty || Math.abs(diff) >= 0.00035) {
    dirty = false;
    gl.clearColor(0.031, 0.031, 0.039, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    drawShot(i, 1, t);
    if (t > 0.88 && i + 1 < N) drawShot(i + 1, smooth(0.88, 1.0, t), 0);
  }

  /* copy + nav */
  for (var k = 0; k < copyEls.length; k++) {
    var si = +copyEls[k].getAttribute('data-s');
    var on = si === i && t < 0.94;
    copyEls[k].classList.toggle('is-on', on);
  }
  for (var m = 0; m < navEls.length; m++) {
    navEls[m].classList.toggle('is-on', +navEls[m].getAttribute('data-s') === i);
  }
  if (railEl) railEl.style.width = (p * 100).toFixed(2) + '%';

  if (Math.abs(target - cur) >= 0.00035) kick();
}

function onScroll() {
  target = progress();
  kick();
}

window.addEventListener('scroll', onScroll, { passive: true });

/* tap a room to walk to it */
navEls.forEach(function (b) {
  b.addEventListener('click', function () {
    var i = +b.getAttribute('data-s');
    var top = trackEl.getBoundingClientRect().top + window.scrollY;
    var total = trackEl.offsetHeight - window.innerHeight;
    var y = top + total * ((i + 0.5) / N);
    window.scrollTo({ top: y, behavior: REDUCED ? 'auto' : 'smooth' });
  });
});

resize();
target = cur = REDUCED ? 0.5 / N : progress();
onScroll();
window.addEventListener('load', onScroll);
})();
