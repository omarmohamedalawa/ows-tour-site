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
  { k:'ext',     amp: 0.58, push: 0.45, door: [0.47, 0.50], cx: 601 },
  { k:'living',  amp: 0.72, push: 0.55, door: [0.70, 0.50], cx: 501 },
  { k:'kitchen', amp: 0.72, push: 0.55, door: [0.18, 0.48], cx: 534 },
  { k:'bed',     amp: 0.72, push: 0.55, door: [0.18, 0.48], cx: 501 },
  { k:'hall',    amp: 0.68, push: 0.50, door: [0.46, 0.48], cx: 601 }
];
var PORTRAIT = window.matchMedia('(max-aspect-ratio: 1/1)').matches;
var SRCW = 1672, MOBW = 470;
SHOTS.forEach(function (s) {
  s.c = 'assets/room-' + s.k + (PORTRAIT ? '-m' : '') + '.webp';
  s.d = 'assets/depth-' + s.k + (PORTRAIT ? '-m' : '') + '.webp';
  s.ta = PORTRAIT ? (MOBW / 941) : (SRCW / 941);
  s.doorUv = PORTRAIT ? [ (s.door[0] * SRCW - s.cx) / MOBW, s.door[1] ] : [ s.door[0], s.door[1] ];
});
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
  var fb = document.querySelector('.walk__fallback img');
  if (fb) fb.src = PORTRAIT ? 'assets/room-ext-m.webp' : 'assets/room-ext.webp';
  document.documentElement.classList.add('no-gl');
  if (gl) { try { var l = gl.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); } catch (e) {} }
  gl = null;
}
if (!gl) { fallback(); return; }

var VS = [
  'attribute vec2 aPos;',
  'uniform sampler2D uDepth;',
  'uniform float uCam, uAmp, uAspect, uTan, uTexAspect;',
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
  '  float sx = 1.0, sy = 1.0;',
  '  if (uTexAspect > uAspect) { sx = uTexAspect / uAspect; } else { sy = uAspect / uTexAspect; }',
  '  float coverX = 1.0 + abs(uOff.x) / halfW + 0.002;',
  '  float coverY = 1.0 + abs(uOff.y) / halfH + 0.002;',
  '  vec3 p = vec3(aPos.x * halfW * sx * coverX + uOff.x, aPos.y * halfH * sy * coverY + uOff.y, z);',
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
['uDepth','uCam','uAmp','uAspect','uTan','uTexAspect','uOff','uTex','uAlpha'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });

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

function camFor(t, shot, prevPush) {
  t = clamp(t, 0, 1);
  var a = smooth(0.0, 0.55, t);
  var b = smooth(0.42, 1.0, t);
  var settle = smooth(0.0, 0.42, t);
  var enter = prevPush + (0.03 - prevPush) * settle;
  var dolly = enter + (shot.push - enter) * b;
  var cam = BASE * (1 - dolly);
  var du = (shot.doorUv[0] - 0.5), dv = (0.5 - shot.doorUv[1]);
  var halfH = TAN * cam, halfW = halfH * (W / H);
  var k = smooth(0.5, 1.0, t);
  var pan = Math.sin(Math.PI * a) * 0.030 * (shot._i % 2 ? 1 : -1);
  var whip = smooth(0.86, 1.0, t);
  return {
    cam: cam,
    amp: shot.amp,
    ox: -du * 2 * halfW * k + pan + whip * 0.16 * (du >= 0 ? 1 : -1),
    oy: -dv * 2 * halfH * k + whip * 0.05
  };
}

function drawShot(i, alpha, t) {
  var s = SHOTS[i];
  if (!s.ok || alpha <= 0.002) return;
  var c = camFor(t, s, i > 0 ? SHOTS[i - 1].push : 0);
  gl.uniform1f(U.uTexAspect, s.ta);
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
  cur = target;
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
    if (t > 0.90 && i + 1 < N) drawShot(i + 1, smooth(0.90, 1.0, t), 0);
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
