/* OWS Tour — marketing site
   Vanilla JS + hand-written WebGL. No dependencies. */
(function () {
'use strict';

var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
var lerp = function (a, b, t) { return a + (b - a) * t; };
var smooth = function (a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
var raf = window.requestAnimationFrame.bind(window);
var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var MOBILE = window.matchMedia('(max-width: 820px)').matches || /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);

/* ---------------------------------------------------------------- i18n */
var T = {
  'intro.sub': ['جولة ٣٦٠° تبدأ من رندر واحد', 'A 360° walkthrough from one render'],
  'nav.story': ['كيف يعمل', 'How it works'],
  'nav.door': ['الأبواب', 'Doorways'],
  'nav.white': ['بعلامتك', 'White label'],
  'nav.plans': ['الأسعار', 'Pricing'],
  'cta.open': ['افتح الجولة', 'Open the tour'],
  'cta.open2': ['افتح جولة حقيقية', 'Open a real tour'],
  'cta.plans': ['شوف الأسعار', 'See pricing'],
  'hero.eyebrow': ['OWS TOUR · جولات ٣٦٠° للعقارات', 'OWS TOUR · 360° walkthroughs for property'],
  'hero.h1': ['حوِّل رندرك إلى جولة ٣٦٠° يفتحها عميلك برابط.', 'Turn your render into a 360° walkthrough your client opens with a link.'],
  'hero.sub': ['ارفع رندر ٢:١، اربط الأبواب، أرسل الرابط. بلا تطبيق على العميل.', 'Upload a 2:1 render, link the doorways, send the link. Nothing for your client to install.'],
  'hero.drag': ['اسحب لتنظر حولك', 'Drag to look around'],
  'hero.scroll': ['انزل', 'Scroll'],
  'st1.k': ['الرندر', 'The render'],
  'st1.h': ['رندر واحد، ٢:١، على الشاشة.', 'One render, 2:1, on the screen.'],
  'st1.p': ['تصدّره من 3ds Max أو Corona زي ما هو. مفيش قصّ ولا معالجة.', 'Straight out of 3ds Max or Corona, as it is. No cropping, no processing.'],
  'st2.k': ['الهيدست', 'The headset'],
  'st2.h': ['وبيلبس الهيدست… وخلاص.', 'And they put the headset on. That is it.'],
  'st2.p': ['من غير تطبيق يتحمّل، ولا كابل. نفس الصفحة اللي بعتها.', 'No app to install, no cable. The same page you sent.'],
  'st3.k': ['الكسر', 'The break'],
  'st3.h': ['الإطار بيفك، والصورة بتلف حواليك.', 'The frame breaks, and the picture wraps around you.'],
  'st3.p': ['الصورة المسطّحة بتكبر لحد ما تبقى إنت واقف جواها.', 'The flat image grows until you are standing inside it.'],
  'st4.k': ['المشي', 'The walk'],
  'st4.h': ['الكاميرا تعدّي الباب… لغرفة، وبعدها التانية.', 'The camera passes through a doorway, into a room, then another.'],
  'st4.p': ['كل باب مربوط بالغرفة اللي وراه، فالمشهد بيكمل من غير قطع.', 'Every doorway is linked to the room behind it, so the scene keeps going without a cut.'],
  'st4.next': ['الغرفة اللي بعدها', 'The next room'],
  'st5.k': ['الرابط', 'The link'],
  'st5.h': ['وترجع تاني رابط على الموبايل.', 'And it comes back as a link on a phone.'],
  'st5.p': ['يفتحه عميلك على أي جهاز، من غير تسجيل، وبعلامتك التجارية.', 'Your client opens it on any device, with no signup, under your brand.'],
  's3.copy': ['انسخ الرابط', 'Copy link'],
  'door.kicker': ['الأبواب', 'Doorways'],
  'door.h': ['القرار الحقيقي هو الباب: يودّي فين؟', 'The real decision is the doorway: where does it lead?'],
  'door.p': ['تحط علامة على كل باب في الرندر، وتختار الغرفة اللي وراه. من هنا الجولة بتبقى مشهد متصل، مش صور متفرقة.', 'Drop a marker on each doorway in the render and choose the room behind it. That is what turns separate images into one continuous scene.'],
  'door.q': ['هذا الباب يودّي فين؟', 'Where does this doorway lead?'],
  'door.opt1': ['غرفة المعيشة', 'Living room'],
  'door.opt2': ['المطبخ', 'Kitchen'],
  'door.opt3': ['غرفة النوم', 'Bedroom'],
  'door.now': ['الباب دلوقتي بيودّي إلى', 'This doorway currently leads to'],
  'door.hint': ['اسحب لتدور، واضغط الباب', 'Drag to look, tap the doorway'],
  'door.badge': ['رندر خارجي · ٢:١', 'Exterior render · 2:1'],
  'white.kicker': ['بعلامتك', 'White label'],
  'white.h': ['عميلك بيشوف اسمك إنت. مش اسمنا.', 'Your client sees your name. Not ours.'],
  'white.p': ['نفس الجولة، بشعار شركتك واسمها ولونها، وعلى الدومين بتاعك. OWS مش بيظهر في أي حاجة بيشوفها العميل.', 'The same tour, with your logo, name and colour, on your own domain. OWS never appears anywhere your client looks.'],
  'white.room1': ['مدخل', 'Entry'],
  'white.room2': ['معيشة', 'Living'],
  'white.room3': ['مطبخ', 'Kitchen'],
  'white.foot': ['جولة من إنتاج', 'A tour by'],
  'white.switch': ['بدّل العلامة وشوف نفس الجولة', 'Switch the brand and watch the same tour'],
  'how.kicker': ['الطريقة', 'The workflow'],
  'how.h': ['أربع خطوات من الملف للرابط.', 'Four steps from file to link.'],
  'how.s1h': ['صدّر الرندر', 'Export the render'],
  'how.s1p': ['من 3ds Max أو Corona، بكاميرا 360، مقاس ٢:١. يفضّل ٤٠٩٦×٢٠٤٨.', 'From 3ds Max or Corona with a 360 camera, 2:1. 4096×2048 is the sweet spot.'],
  'how.s2h': ['ارفع الغرف', 'Upload the rooms'],
  'how.s2p': ['اسحب الصور كلها مرة واحدة. كل صورة بتبقى غرفة باسمها.', 'Drop every image at once. Each one becomes a room with its name.'],
  'how.s3h': ['اربط الأبواب', 'Link the doorways'],
  'how.s3p': ['دوس على الباب في الصورة، واختار الغرفة اللي وراه. دقيقتين للشقة.', 'Click a doorway in the image and pick the room behind it. Two minutes per flat.'],
  'how.s4h': ['ابعت الرابط', 'Send the link'],
  'how.s4p': ['رابط واحد يفتح على أي جهاز، من غير تسجيل. وبعلامتك التجارية.', 'One link that opens on any device, with no signup, under your brand.'],
  'plans.kicker': ['الأسعار', 'Pricing'],
  'plans.h': ['اختار على قد شغلك.', 'Pick what fits the work you do.'],
  'plan.free.n': ['Free', 'Free'],
  'plan.free.d': ['جرّب على شقة واحدة قبل ما تدفع.', 'Try it on one flat before you pay.'],
  'plan.permonth': ['/شهر', '/mo'],
  'plan.free.f1': ['جولة واحدة', 'One tour'],
  'plan.free.f2': ['٦ غرف', '6 rooms'],
  'plan.free.f3': ['رابط مشاركة', 'Shareable link'],
  'plan.free.cta': ['ابدأ', 'Start'],
  'plan.starter.d': ['لمكتب بيشتغل جولة أو اتنين في الشهر.', 'For a studio doing a tour or two a month.'],
  'plan.starter.f1': ['٥ جولات', '5 tours'],
  'plan.starter.f2': ['١٠ غرف للجولة', '10 rooms per tour'],
  'plan.starter.f3': ['رابط بعلامتك', 'Branded link'],
  'plan.cta': ['اختار', 'Choose'],
  'plan.pop': ['الأكثر اختيارًا', 'Most picked'],
  'plan.pro.d': ['للشركة اللي الجولات بقت جزء من العرض.', 'For the firm that sells with tours now.'],
  'plan.pro.f1': ['٢٠ جولة', '20 tours'],
  'plan.pro.f2': ['٢٠ غرفة للجولة', '20 rooms per tour'],
  'plan.pro.f3': ['دومين خاص', 'Your own domain'],
  'plan.pro.f4': ['إحصايات المشاهدة', 'View analytics'],
  'plan.agency.d': ['لفريق كامل بيبيع مشاريع كل أسبوع.', 'For a whole team shipping projects every week.'],
  'plan.agency.f1': ['جولات غير محدودة', 'Unlimited tours'],
  'plan.agency.f2': ['غرف غير محدودة', 'Unlimited rooms'],
  'plan.agency.f3': ['عدة مستخدمين', 'Multiple users'],
  'plan.agency.f4': ['دومين خاص', 'Your own domain'],
  'pay.h': ['أو ادفع للجولة', 'Or pay per tour'],
  'pay.p': ['من غير اشتراك. تدفع للجولة الواحدة وتسيبها منشورة.', 'No subscription. Pay for one tour and leave it published.'],
  'pay.unit': ['للجولة', 'per tour'],
  'plans.note': ['الأسعار بالجنيه المصري شهريًا. أسعار الدولار تقريبية على ٥٤٫٠٩ ج.م للدولار (١٤ ديسمبر ٢٠٢٦).', 'Prices are monthly in Egyptian pounds. Dollar figures are approximate at EGP 54.09 per USD (14 December 2026).'],
  'foot.tag': ['جولات ٣٦٠° للعقارات، من رندر واحد لرابط يفتحه عميلك.', '360° property walkthroughs, from one render to a link your client opens.'],
  'foot.c1': ['المنتج', 'Product'],
  'foot.c2': ['OWS', 'OWS'],
  'foot.c3': ['اللغة', 'Language'],
  'foot.app': ['استوديو الجولات', 'Tour studio'],
  'foot.lang': ['English', 'العربية'],
  'foot.legal': ['© ٢٠٢٦ OWS Solutions. جولة «Apartment 4B, New Cairo» من رندرات حقيقية.', '© 2026 OWS Solutions. The “Apartment 4B, New Cairo” tour uses real renders.']
};

var lang = 'ar';
try { var saved = sessionStorage.getItem('owstour-lang'); if (saved === 'en' || saved === 'ar') lang = saved; } catch (e) {}

function applyLang(next) {
  lang = next;
  var en = lang === 'en';
  document.documentElement.lang = en ? 'en' : 'ar';
  document.documentElement.dir = en ? 'ltr' : 'rtl';
  $$('[data-i18n]').forEach(function (el) {
    var pair = T[el.getAttribute('data-i18n')];
    if (pair) el.textContent = pair[en ? 1 : 0];
  });
  $('#lang').firstElementChild.textContent = en ? 'ع' : 'EN';
  document.title = en
    ? 'OWS Tour — a 360° walkthrough from your render, opened with a link'
    : 'OWS Tour — جولات ٣٦٠° من رندرك إلى رابط يفتحه عميلك';
  try { sessionStorage.setItem('owstour-lang', lang); } catch (e) {}
  document.dispatchEvent(new CustomEvent('langchange', { detail: { lang: lang } }));
}
applyLang(lang);
$('#lang').addEventListener('click', function () { applyLang(lang === 'ar' ? 'en' : 'ar'); });
$('#foot-lang').addEventListener('click', function (e) { e.preventDefault(); applyLang(lang === 'ar' ? 'en' : 'ar'); });

/* ---------------------------------------------------------------- header */
var top = $('#top');
var lastY = -1;
function onScrollHeader() {
  var y = window.scrollY;
  if (y !== lastY) { top.classList.toggle('is-solid', y > 40); lastY = y; }
}

/* ---------------------------------------------------------------- intro */
var intro = $('#intro');
var introDone = false;
function endIntro() {
  if (introDone) return;
  introDone = true;
  intro.classList.add('intro--go');
  setTimeout(function () { intro.classList.add('intro--done'); }, 1050);
  document.documentElement.classList.add('is-ready');
}
function startIntro() {
  if (REDUCED) { intro.classList.add('intro--done'); document.documentElement.classList.add('is-ready'); introDone = true; return; }
  var skip = false;
  try { skip = sessionStorage.getItem('owstour-seen') === '1'; } catch (e) {}
  if (skip) { intro.classList.add('intro--done'); document.documentElement.classList.add('is-ready'); introDone = true; return; }
  try { sessionStorage.setItem('owstour-seen', '1'); } catch (e) {}
  setTimeout(endIntro, 1350);
  window.addEventListener('wheel', endIntro, { passive: true, once: true });
  window.addEventListener('touchstart', endIntro, { passive: true, once: true });
  window.addEventListener('keydown', endIntro, { once: true });
  intro.addEventListener('click', endIntro);
}

/* anchors: smooth scroll */
$$('a[href^="#"]').forEach(function (a) {
  a.addEventListener('click', function (e) {
    var id = a.getAttribute('href');
    if (id.length < 2) return;
    var t = document.getElementById(id.slice(1));
    if (!t) return;
    e.preventDefault();
    window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY, behavior: REDUCED ? 'auto' : 'smooth' });
  });
});

/* ---------------------------------------------------------------- math */
function mat4() { return new Float32Array(16); }
function ident(m) { m.set([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]); return m; }
function perspective(out, fovy, aspect, near, far) {
  var f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
  out.set([f / aspect,0,0,0, 0,f,0,0, 0,0,(far + near) * nf,-1, 0,0,2 * far * near * nf,0]);
  return out;
}
function rotX(out, a) { var c = Math.cos(a), s = Math.sin(a); out.set([1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]); return out; }
function rotY(out, a) { var c = Math.cos(a), s = Math.sin(a); out.set([c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]); return out; }
function mul4(out, a, b) {
  var o = new Float32Array(16);
  for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) {
    var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k];
    o[i * 4 + j] = s;
  }
  out.set(o); return out;
}

/* ---------------------------------------------------------------- panorama renderer */
var VS = [
  'precision highp float;',
  'attribute vec2 aUV;',
  'uniform mat4 uProj; uniform mat4 uView;',
  'uniform float uMorph; uniform float uRadius; uniform float uCurl;',
  'uniform vec2 uFlatSize; uniform vec3 uFlatPos; uniform vec2 uFlatRot;',
  'uniform vec4 uUVBox;',
  'varying vec2 vUV;',
  'void main(){',
  '  vec2 c = (aUV - 0.5) * uFlatSize;',
  '  vec3 p = vec3(c, 0.0);',
  '  float cx = cos(uFlatRot.x), sx = sin(uFlatRot.x);',
  '  p = vec3(p.x, p.y * cx, p.y * sx);',
  '  float cy = cos(uFlatRot.y), sy = sin(uFlatRot.y);',
  '  p = vec3(p.x * cy, p.y, -p.x * sy);',
  '  p += uFlatPos;',
  '  float phi = (aUV.x - 0.5) * 6.283185307;',
  '  float th = (aUV.y - 0.5) * 3.141592653;',
  '  float ct = cos(th);',
  '  vec3 s = vec3(uRadius * ct * sin(phi), uRadius * sin(th), -uRadius * ct * cos(phi));',
  '  vec3 pos = mix(p, s, uMorph);',
  '  pos.z += sin(3.141592653 * uMorph) * uCurl * cos((aUV.x - 0.5) * 3.141592653);',
  '  vUV = mix(aUV, aUV, 0.0);',
  '  vUV = uUVBox.xy + aUV * (uUVBox.zw - uUVBox.xy);',
  '  gl_Position = uProj * (uView * vec4(pos, 1.0));',
  '}'
].join('\n');

var FS = [
  'precision highp float;',
  'uniform sampler2D uTex;',
  'uniform sampler2D uTex2;',
  'uniform float uMix;',
  'uniform float uBright;',
  'varying vec2 vUV;',
  'void main(){',
  '  vec4 a = texture2D(uTex, vUV);',
  '  vec4 b = texture2D(uTex2, vUV);',
  '  vec4 c = mix(a, b, uMix);',
  '  gl_FragColor = vec4(c.rgb * uBright, 1.0);',
  '}'
].join('\n');

function Pano(canvas, opt) {
  opt = opt || {};
  var gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: false, powerPreference: 'high-performance' })
        || canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false });
  var api = { ok: false, gl: gl, tex: null, ready: false, morph: 0, yaw: 0, pitch: 0, fov: 60 };
  if (!gl) return api;

  function sh(type, src) {
    var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn('shader', gl.getShaderInfoLog(s)); return null; }
    return s;
  }
  var vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return api;
  var prog = gl.createProgram();
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn('link', gl.getProgramInfoLog(prog)); return api; }
  gl.useProgram(prog);

  var NX = MOBILE ? 48 : 96, NY = MOBILE ? 24 : 48;
  var verts = new Float32Array((NX + 1) * (NY + 1) * 2);
  var i = 0;
  for (var y = 0; y <= NY; y++) for (var x = 0; x <= NX; x++) { verts[i++] = x / NX; verts[i++] = y / NY; }
  var idx = new Uint16Array(NX * NY * 6);
  i = 0;
  for (y = 0; y < NY; y++) for (x = 0; x < NX; x++) {
    var a = y * (NX + 1) + x, b = a + 1, c = a + NX + 1, d = c + 1;
    idx[i++] = a; idx[i++] = c; idx[i++] = b; idx[i++] = b; idx[i++] = c; idx[i++] = d;
  }
  var vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
  var ibo = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(prog, 'aUV');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  var U = {};
  ['uProj','uView','uMorph','uRadius','uCurl','uFlatSize','uFlatPos','uFlatRot','uUVBox','uTex','uTex2','uMix','uBright'].forEach(function (n) {
    U[n] = gl.getUniformLocation(prog, n);
  });
  gl.uniform1i(U.uTex, 0);
  gl.uniform1i(U.uTex2, 1);

  var tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([10, 10, 12, 255]));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  api.tex = tex;

  var tex2 = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex2);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([10, 10, 12, 255]));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  function upload(tex, url) {
    return new Promise(function (res) {
      var img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = function () {
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        if (gl.generateMipmap) {
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        }
        res(true);
      };
      img.onerror = function () { res(false); };
      img.src = url;
    });
  }
  api.load2 = function (url) { return upload(tex2, url); };

  api.load = function (url) {
    return new Promise(function (res) {
      var img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = function () {
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        if (gl.generateMipmap) {
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        }
        api.ready = true;
        res(true);
      };
      img.onerror = function () { res(false); };
      img.src = url;
    });
  };

  api.resize = function () {
    var dpr = Math.min(window.devicePixelRatio || 1, MOBILE ? 2 : 2);
    var w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    var h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  };

  var proj = mat4(), view = mat4(), tmp = mat4(), tmp2 = mat4();

  api.draw = function (s) {
    if (!api.ready) return;
    s = s || {};
    var w = canvas.width, h = canvas.height;
    if (!w || !h) return;
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.DEPTH_TEST);
    perspective(proj, (s.fov || 60) * Math.PI / 180, w / h, 0.1, 100);
    rotX(tmp, -(s.pitch || 0));
    rotY(tmp2, (s.yaw || 0));
    mul4(view, tmp, tmp2);
    gl.uniformMatrix4fv(U.uProj, false, proj);
    gl.uniformMatrix4fv(U.uView, false, view);
    gl.uniform1f(U.uMorph, s.morph == null ? 1 : s.morph);
    gl.uniform1f(U.uRadius, s.radius == null ? 10 : s.radius);
    gl.uniform1f(U.uCurl, s.curl || 0);
    gl.uniform2f(U.uFlatSize, s.flatW || 4.4, s.flatH || 2.2);
    gl.uniform3f(U.uFlatPos, s.flatX || 0, s.flatY || 0, s.flatZ == null ? -3 : s.flatZ);
    gl.uniform2f(U.uFlatRot, s.flatRX || 0, s.flatRY || 0);
    gl.uniform4f(U.uUVBox, s.u0 == null ? 0 : s.u0, s.v0 == null ? 0 : s.v0, s.u1 == null ? 1 : s.u1, s.v1 == null ? 1 : s.v1);
    gl.uniform1f(U.uBright, s.bright == null ? 1 : s.bright);
    gl.uniform1f(U.uMix, s.mix || 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, tex2);
    gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
  };

  api.ok = true;
  api.resize();
  return api;
}

/* ---------------------------------------------------------------- stage: hero + story */
var canvas = $('#gl');
var pano = Pano(canvas, {});
var hero = $('#hero'), story = $('#story'), track = $('#story-track'), pin = $('#story-pin');
var scenes = $$('.scene');
var sheetEl = $('#sheet'), personEl = $('#person'), hudEl = $('#hud'), doorpinEl = $('#doorpin'), flashEl = $('#flash');
var phoneEl = $('#phone'), phoneScreen = $('#phone-screen'), storyBar = $('#story-bar'), hint = $('#drag-hint');

var geo = { vw: 0, vh: 0, heroH: 0, trackTop: 0, trackH: 0, sheetW: 0, sheetH: 0, phone: null };
var view = { yaw: 0.95, pitch: -0.06, vyaw: 0, vpitch: 0, drift: 0 };
var pointer = { active: false, x: 0, y: 0 };

function measure() {
  geo.vw = window.innerWidth;
  geo.vh = window.innerHeight;
  geo.heroH = hero.offsetHeight;
  var r = track.getBoundingClientRect();
  geo.trackTop = r.top + window.scrollY;
  geo.trackH = track.offsetHeight;
  geo.sheetW = Math.min(geo.vw * 0.54, 660);
  geo.sheetH = geo.sheetW / 2;
  sheetEl.style.width = geo.sheetW + 'px';
  sheetEl.style.height = geo.sheetH + 'px';
  var pw = geo.vw <= 640 ? Math.min(224, geo.vw * 0.62) : Math.min(272, geo.vw * 0.58);
  var ph = pw * 19.2 / 9, sw = pw - 16, sh = ph - 16;
  geo.phone = { w: sw, h: sh, cx: geo.vw / 2, cy: geo.vh / 2, left: geo.vw / 2 - sw / 2, top: geo.vh / 2 - sh / 2 };
  pano.resize();
  if (doorPano && doorPano.resize) doorPano.resize();
}

/* drag to look (hero only) */
function onDown(e) {
  if (e.target.closest && e.target.closest('a,button,input,select,textarea')) return;
  pointer.active = true; pointer.x = e.clientX; pointer.y = e.clientY;
  if (hint) hint.classList.add('is-gone');
}
function onMove(e) {
  if (!pointer.active) return;
  var dx = e.clientX - pointer.x, dy = e.clientY - pointer.y;
  pointer.x = e.clientX; pointer.y = e.clientY;
  view.vyaw = -dx * 0.0032; view.vpitch = -dy * 0.0026;
  view.yaw += view.vyaw;
  view.pitch = clamp(view.pitch + view.vpitch, -0.9, 0.9);
  view.drift = 0;
}
function onUp() { pointer.active = false; }
hero.addEventListener('pointerdown', onDown);
window.addEventListener('pointermove', onMove, { passive: true });
window.addEventListener('pointerup', onUp);
window.addEventListener('pointercancel', onUp);

function storyProgress() {
  return clamp((window.scrollY - geo.trackTop) / Math.max(1, geo.trackH - geo.vh), 0, 1);
}
/* how far the pinned section has travelled into place (0 = still below, 1 = pinned) */
function preProgress() {
  return clamp((window.scrollY - (geo.trackTop - geo.vh)) / Math.max(1, geo.vh), 0, 1);
}

function projectDir(dirYaw, dirPitch, camYaw, camPitch, fovDeg, W, H) {
  var dy = dirYaw - camYaw, cp = Math.cos(dirPitch);
  var x = Math.sin(dy) * cp, y0 = Math.sin(dirPitch), z = -Math.cos(dy) * cp;
  var cpp = Math.cos(-camPitch), spp = Math.sin(-camPitch);
  var y1 = y0 * cpp - z * spp, z1 = y0 * spp + z * cpp;
  var tf = Math.tan(fovDeg * Math.PI / 360);
  if (z1 > -0.05) return null;
  return { x: ((x / (-z1 * tf * (W / H))) * 0.5 + 0.5) * W, y: (0.5 - (y1 / (-z1 * tf)) * 0.5) * H };
}

var state = { morph: 0, fov: 62, radius: 10, flatW: 4, flatH: 2, flatZ: -2.4, flatX: 0, flatY: 0,
  flatRX: 0, flatRY: 0, curl: 0, u0: 0, v0: 0, u1: 1, v1: 1, bright: 1, yaw: 0, pitch: 0, mix: 0 };

/* place a flat plane so it lands exactly on a screen rect */
function planeFromRect(rect, fovDeg, d) {
  var tf = Math.tan(fovDeg * Math.PI / 360), asp = geo.vw / geo.vh;
  return {
    w: (rect.w / geo.vw) * 2 * tf * d * asp,
    h: (rect.h / geo.vh) * 2 * tf * d,
    x: ((rect.cx / geo.vw) * 2 - 1) * tf * d * asp,
    y: (1 - (rect.cy / geo.vh) * 2) * tf * d
  };
}

var DOOR1 = { yaw: 2.30, pitch: -0.06 };

function computeFrame(dt) {
  var p = storyProgress(), pre = preProgress();
  var fov = 62, morph = 1, yaw = view.yaw, pitch = view.pitch, bright = 1, mix = 0, curl = 0, u0 = 0, u1 = 1;
  var inHero = p <= 0.0001;

  if (!pointer.active) {
    view.vyaw *= 0.94; view.vpitch *= 0.94;
    view.yaw += view.vyaw; view.pitch = clamp(view.pitch + view.vpitch, -0.9, 0.9);
    if (!REDUCED && inHero) { view.drift += dt; view.yaw += dt * 0.00005 * (1 - Math.min(1, view.drift / 7)); }
  }

  var sheetS = 1, plane;
  if (inHero) {
    pitch = view.pitch + Math.sin(performance.now() * 0.00013) * 0.01;
    /* collapse into the frame as the story arrives */
    var collapse = smooth(0.55, 1.0, pre);
    if (pre > 0.001) {
      var pinTop = Math.max(0, geo.trackTop - window.scrollY);
      var rect = { cx: geo.vw / 2, cy: pinTop + geo.vh * 0.42, w: geo.sheetW, h: geo.sheetH };
      plane = planeFromRect(rect, 62, 2.4);
      morph = 1 - collapse;
      yaw = lerp(view.yaw, 0, collapse);
      pitch = lerp(pitch, 0, collapse);
      fov = lerp(62, 62, collapse);
    }
    if (!plane) { plane = planeFromRect({ cx: geo.vw / 2, cy: geo.vh * 0.42, w: geo.sheetW, h: geo.sheetH }, 62, 2.4); }
  } else {
    var wrap = smooth(0.40, 0.50, p);
    var toPhone = smooth(0.80, 0.90, p);
    morph = wrap * (1 - toPhone);
    /* beats 1-3 sit on the flat sheet */
    if (p < 0.52) {
      yaw = 0; pitch = 0; fov = 62;
      var sMax = Math.max(geo.vw / geo.sheetW, geo.vh / geo.sheetH) * 1.06;
      sheetS = lerp(1, sMax, smooth(0.30, 0.405, p));
      var rect2 = { cx: geo.vw / 2, cy: geo.vh * 0.42, w: geo.sheetW * sheetS, h: geo.sheetH * sheetS };
      plane = planeFromRect(rect2, 62, 2.4);
    }
    /* beat 4: inside, flying through doorways */
    if (p >= 0.50 && p < 0.84) {
      var seg1 = smooth(0.53, 0.635, p);
      var seg2 = smooth(0.655, 0.75, p);
      mix = smooth(0.622, 0.642, p) - smooth(0.742, 0.762, p);
      if (p < 0.642) {
        yaw = lerp(0.25, DOOR1.yaw, seg1); pitch = lerp(-0.02, -0.05, seg1); fov = lerp(66, 50, seg1);
      } else if (p < 0.762) {
        yaw = lerp(-0.05, 0.55, seg2); pitch = -0.03; fov = lerp(52, 70, seg2);
      } else {
        yaw = lerp(2.55, 2.85, smooth(0.762, 0.84, p)); pitch = -0.05; fov = 64;
      }
    }
    /* beat 5: pull back into the phone */
    if (p >= 0.80) {
      var ph = geo.phone;
      if (ph) {
        plane = planeFromRect({ cx: ph.cx, cy: ph.cy, w: ph.w, h: ph.h }, 62, 2.4);
        var du = clamp((plane.w / plane.h) / 2, 0.02, 1);
        var uc = 0.5 + yaw / (Math.PI * 2);
        u0 = uc - du / 2; u1 = uc + du / 2;
      }
      yaw = lerp(yaw, 0, toPhone); pitch = lerp(pitch, 0, toPhone);
    }
    if (!plane) plane = planeFromRect({ cx: geo.vw / 2, cy: geo.vh * 0.42, w: geo.sheetW, h: geo.sheetH }, 62, 2.4);
  }

  curl = 0.3 * Math.sin(Math.PI * clamp(morph, 0, 1));
  state.morph = morph; state.yaw = yaw; state.pitch = pitch; state.fov = fov; state.bright = bright;
  state.u0 = u0; state.u1 = u1; state.curl = curl; state.mix = clamp(mix, 0, 1);
  state.flatW = plane.w; state.flatH = plane.h; state.flatX = plane.x; state.flatY = plane.y;
  state.flatZ = -2.4; state.flatRX = 0; state.flatRY = 0;

  /* ---- overlays ---- */
  var o = [
    smooth(0.02, 0.07, p) * (1 - smooth(0.13, 0.19, p)),
    smooth(0.19, 0.245, p) * (1 - smooth(0.29, 0.34, p)),
    smooth(0.355, 0.41, p) * (1 - smooth(0.46, 0.51, p)),
    smooth(0.55, 0.60, p) * (1 - smooth(0.73, 0.78, p)),
    smooth(0.82, 0.88, p)
  ];
  for (var k = 0; k < scenes.length; k++) {
    var sc = scenes[k];
    sc.style.opacity = o[k].toFixed(3);
    sc.style.transform = 'translateY(' + ((1 - o[k]) * 16).toFixed(1) + 'px)';
  }
  /* sheet frame + person */
  var sheetVis = inHero ? smooth(0.7, 1, pre) * (1 - smooth(0.36, 0.42, p)) : (1 - smooth(0.36, 0.42, p));
  sheetEl.style.opacity = sheetVis.toFixed(3);
  sheetEl.style.transform = 'translate(-50%,-50%) scale(' + sheetS.toFixed(4) + ')';
  var personVis = inHero ? (1 - smooth(0.86, 1, pre)) : (1 - smooth(0.30, 0.38, p));
  personEl.style.opacity = (personVis * (inHero ? 1 : 1)).toFixed(3);
  var setOn = smooth(0.185, 0.30, p);
  personEl.style.setProperty('--set-y', (setOn * 1).toFixed(3));
  hudEl.style.opacity = (smooth(0.54, 0.60, p) * (1 - smooth(0.76, 0.82, p))).toFixed(3);
  /* flash at each doorway cut */
  var f1 = Math.max(0, 1 - Math.abs(p - 0.632) / 0.016);
  var f2 = Math.max(0, 1 - Math.abs(p - 0.752) / 0.016);
  flashEl.style.opacity = (Math.max(f1, f2) * 0.85).toFixed(3);
  /* door pin */
  var dpv = smooth(0.53, 0.57, p) * (1 - smooth(0.615, 0.632, p));
  if (dpv > 0.002) {
    var pt = projectDir(DOOR1.yaw, DOOR1.pitch, yaw, pitch, fov, geo.vw, geo.vh);
    if (pt) {
      doorpinEl.style.opacity = dpv.toFixed(3);
      doorpinEl.style.left = pt.x.toFixed(1) + 'px';
      doorpinEl.style.top = pt.y.toFixed(1) + 'px';
      doorpinEl.style.transform = 'translate(-50%,-50%) scale(' + (MOBILE ? (0.5 + dpv * 0.55) : (0.7 + dpv * 1.9)).toFixed(3) + ')';
    } else { doorpinEl.style.opacity = 0; }
  } else { doorpinEl.style.opacity = 0; }
  /* phone */
  var po = smooth(0.80, 0.89, p);
  phoneEl.style.opacity = po.toFixed(3);
  phoneEl.style.transform = 'translate(-50%,-50%) scale(' + (0.9 + po * 0.1).toFixed(3) + ')';
  storyBar.style.width = (p * 100).toFixed(1) + '%';

  /* clip the canvas into the phone screen */
  if (po > 0.002 && geo.phone) {
    var g = geo.phone, vw = geo.vw, vh = geo.vh, t = po;
    var i2 = 5;
    canvas.style.clipPath = 'inset(' + (g.top * t + i2 * t).toFixed(1) + 'px ' + ((vw - (g.left + g.w)) * t + i2 * t).toFixed(1) + 'px '
      + ((vh - (g.top + g.h)) * t + i2 * t).toFixed(1) + 'px ' + (g.left * t + i2 * t).toFixed(1) + 'px round ' + (24 * t).toFixed(1) + 'px)';
  } else if (canvas.style.clipPath) {
    canvas.style.clipPath = 'inset(0px 0px 0px 0px round 0px)';
  }
  return p;
}

/* ---------------------------------------------------------------- main loop */
var heroVisible = true, lastT = 0, xrSession = null;

function tick(t) {
  raf(tick);
  var dt = Math.min(64, lastT ? t - lastT : 16); lastT = t;
  if (document.hidden) return;
  var p = computeFrame(dt);
  if (p < 1.0001 && window.scrollY < geo.trackTop + geo.trackH + 40) pano.draw(state);
  doorTick(dt);
}

/* ---------------------------------------------------------------- doorway viewer */
var doorCanvas = $('#gl-door');
var doorPano = null, doorReady = false;
var doorView = { yaw: 0.06, pitch: 0.0, dragging: false, x: 0, y: 0, vy: 0 };
var doorHot = { yaw: 0.02, pitch: 0.015 };
var doorEl = $('#door-hotspot'), doorLabel = $('#door-label'), doorTo = $('#door-to');

function doorTick() {
  if (!doorPano || !doorReady || !doorInView) return;
  doorView.yaw += doorView.vy; doorView.vy *= 0.93;
  doorView.yaw = clamp(doorView.yaw, -0.9, 0.9);
  doorView.pitch = clamp(doorView.pitch, -0.4, 0.4);
  doorPano.draw({ morph: 1, yaw: doorView.yaw, pitch: doorView.pitch, fov: 68, radius: 10, bright: 1.02 });
  projectDoor();
}
function projectDoor() {
  var W = doorCanvas.clientWidth, H = doorCanvas.clientHeight;
  if (!W || !H) return;
  var cy = Math.cos(doorHot.yaw - doorView.yaw), sy = Math.sin(doorHot.yaw - doorView.yaw);
  var cp = Math.cos(doorHot.pitch), sp = Math.sin(doorHot.pitch);
  /* direction of the hotspot in camera space */
  var x = sy * cp, y0 = sp, z = -cy * cp;
  var cpp = Math.cos(-doorView.pitch), spp = Math.sin(-doorView.pitch);
  var y1 = y0 * cpp - z * spp, z1 = y0 * spp + z * cpp;
  var tf = Math.tan((68 * Math.PI / 180) / 2);
  if (z1 > -0.02) { doorEl.style.opacity = 0; return; }
  var nx = x / (-z1 * tf * (W / H)), ny = y1 / (-z1 * tf);
  doorEl.style.opacity = 1;
  doorEl.style.left = ((nx * 0.5 + 0.5) * W).toFixed(1) + 'px';
  doorEl.style.top = ((0.5 - ny * 0.5) * H).toFixed(1) + 'px';
}
var doorInView = false;
if ('IntersectionObserver' in window) {
  new IntersectionObserver(function (es) {
    doorInView = es[0].isIntersecting;
    if (doorInView && !doorPano) {
      doorPano = Pano(doorCanvas, {});
      doorPano.load(MOBILE ? 'pano-entrance-2048.webp' : 'pano-entrance-3072.webp').then(function (ok) {
        doorReady = ok;
        doorPano.resize();
        projectDoor();
      });
    }
  }, { rootMargin: '200px' }).observe($('#doorway'));
}
doorCanvas.addEventListener('pointerdown', function (e) {
  doorView.dragging = true; doorView.x = e.clientX; doorView.y = e.clientY; doorCanvas.setPointerCapture(e.pointerId);
});
doorCanvas.addEventListener('pointermove', function (e) {
  if (!doorView.dragging) return;
  var dx = e.clientX - doorView.x, dy = e.clientY - doorView.y;
  doorView.x = e.clientX; doorView.y = e.clientY;
  doorView.yaw = clamp(doorView.yaw - dx * 0.0035, -0.9, 0.9);
  doorView.pitch = clamp(doorView.pitch - dy * 0.0028, -0.4, 0.4);
  doorView.vy = -dx * 0.0012;
});
doorCanvas.addEventListener('pointerup', function () { doorView.dragging = false; });
doorCanvas.addEventListener('pointercancel', function () { doorView.dragging = false; });

function pickRoom(btn) {
  $$('#door-opts .opt').forEach(function (b) { b.classList.toggle('is-on', b === btn); });
  var label = btn.textContent;
  doorLabel.textContent = label;
  doorTo.textContent = label;
  doorHot.pitch = 0.015;
}
$$('#door-opts .opt').forEach(function (b) { b.addEventListener('click', function () { pickRoom(b); }); });
doorEl.addEventListener('click', function () {
  var opts = $$('#door-opts .opt');
  var i = opts.findIndex(function (b) { return b.classList.contains('is-on'); });
  pickRoom(opts[(i + 1) % opts.length]);
});

/* ---------------------------------------------------------------- white label */
var BRANDS = [
  { name: { ar: 'النور للتشطيبات', en: 'El Nour Finishing' }, tag: { ar: 'تشطيبات وديكور', en: 'Finishing & interiors' },
    logo: { ar: 'النور', en: 'EN' }, url: 'tour.el-nour.eg/apartment-4b', color: '#d9b978' },
  { name: { ar: 'دار الأثر', en: 'Dar Al Athar' }, tag: { ar: 'تصميم داخلي', en: 'Interior design' },
    logo: { ar: 'الأثر', en: 'DA' }, url: 'tour.dar-alathar.eg/4b', color: '#9fc4ad' }
];
var brandIdx = 0, bc = $('#brandcard');
function setBrand(i) {
  brandIdx = i;
  var b = BRANDS[i];
  $('#bc-name').textContent = b.name[lang] || b.name.ar;
  $('#bc-tag').textContent = b.tag[lang] || b.tag.ar;
  $('#bc-logo').textContent = b.logo[lang] || b.logo.ar;
  $('#bc-logo').style.background = b.color;
  $('#bc-credit').textContent = b.name[lang] || b.name.ar;
  $('#bc-url').textContent = b.url;
  $$('#bc-switch button').forEach(function (btn, k) { btn.classList.toggle('is-on', k === i); });
}
$$('#bc-switch button').forEach(function (btn, k) { btn.addEventListener('click', function () { setBrand(k); }); });
document.addEventListener('langchange', function () { setBrand(brandIdx); });
var bcTimer = null;
function autoBrand() {
  if (REDUCED) return;
  bcTimer = setInterval(function () {
    var r = bc.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.9 && r.bottom > 0) setBrand((brandIdx + 1) % BRANDS.length);
  }, 4600);
}

/* ---------------------------------------------------------------- currency */
document.documentElement.dataset.cur = 'egp';
$$('#cur button').forEach(function (b) {
  b.addEventListener('click', function () {
    document.documentElement.dataset.cur = b.getAttribute('data-cur');
    $$('#cur button').forEach(function (x) { x.classList.toggle('is-on', x === b); });
  });
});

/* ---------------------------------------------------------------- scroll reveal */
function initReveal() {
  var els = $$('.white__head, .how__head, .plans__head, .how__steps li, .plan, .white__stage, .door__copy, .door__panel, .payper, .foot__row');
  if (!('IntersectionObserver' in window) || REDUCED) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
  els.forEach(function (el, i) {
    el.classList.add('rv');
    el.style.transitionDelay = Math.min(i % 4, 3) * 70 + 'ms';
    io.observe(el);
  });
}

/* ---------------------------------------------------------------- boot */
var rsz;
window.addEventListener('resize', function () { clearTimeout(rsz); rsz = setTimeout(measure, 120); });
window.addEventListener('orientationchange', function () { setTimeout(measure, 260); });
window.addEventListener('scroll', onScrollHeader, { passive: true });

measure();
var heroSrc = MOBILE ? 'pano-living-2048.webp' : 'pano-living-4096.webp';
pano.load(heroSrc).then(function (ok) {
  if (!ok) return;
  pano.resize();
  pano.draw(state);
  pano.load2(MOBILE ? 'pano-entrance-2048.webp' : 'pano-entrance-3072.webp');
});
startIntro();
initReveal();
setBrand(0);
autoBrand();
onScrollHeader();
measure();
raf(tick);
setTimeout(measure, 400);
setTimeout(measure, 1200);
window.__owsTour = { pano: pano, state: state, view: view, measure: measure, computeFrame: computeFrame };
})();
