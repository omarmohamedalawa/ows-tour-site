/* OWS Tour — marketing site
   Vanilla JS, no dependencies. */
(function () {
'use strict';

var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
var lerp = function (a, b, t) { return a + (b - a) * t; };
var smooth = function (a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
  'hero.scroll': ['انزل', 'Scroll'],
  'hero.alt': ['فيلا حديثة عند الغروب بنوافذ مضيئة', 'A modern villa at dusk with warm lit windows'],
  'card.k': ['من الرندر للرابط', 'Render to link'],
  'card.s1': ['ارفع رندر ٢:١', 'Upload a 2:1 render'],
  'card.s2': ['اربط كل باب بغرفته', 'Link each doorway to its room'],
  'card.s3': ['ابعت الرابط باسمك', 'Send the link under your name'],
  'card.meta': ['٣ دقائق للشقة', 'Three minutes per flat'],
  'card.cta': ['شوف إزاي', 'See how'],
  'st1.k': ['الرندر', 'The render'],
  'st1.h': ['رندر واحد، ٢:١، على الشاشة.', 'One render, 2:1, on the screen.'],
  'st1.p': ['تصدّره من 3ds Max أو Corona زي ما هو. مفيش قصّ ولا معالجة.', 'Straight out of 3ds Max or Corona, as it is. No cropping, no processing.'],
  'st1.alt': ['مطبخ حقيقي بإضاءة طبيعية', 'A real kitchen in natural light'],
  'st2.k': ['الرفع', 'The upload'],
  'st2.h': ['ترفعه، وكل صورة تبقى غرفة.', 'You upload it, and every image becomes a room.'],
  'st2.p': ['اسحب كل الرندرات مرة واحدة، وسمّي كل غرفة باسمها. مفيش إعداد معقّد.', 'Drop every render at once and name each room. No fiddly setup.'],
  'st3.k': ['الدخول', 'Step inside'],
  'st3.h': ['الصورة بتكبر لحد ما تبقى إنت واقف جواها.', 'The picture grows until you are standing inside it.'],
  'st3.p': ['الرندر المسطّح بيتحوّل لمشهد تتحرك فيه، من غير أي تطبيق على العميل.', 'The flat render becomes a scene you move through, with nothing for your client to install.'],
  'st4.k': ['المشي', 'The walk'],
  'st4.h': ['الكاميرا تعدّي الباب… لغرفة، وبعدها التانية.', 'The camera passes through a doorway, into a room, then another.'],
  'st4.p': ['كل باب مربوط بالغرفة اللي وراه، فالمشهد بيكمل من غير قطع.', 'Every doorway is linked to the room behind it, so the scene keeps going without a cut.'],
  'st4.next': ['الغرفة اللي بعدها', 'The next room'],
  'st4.alt': ['غرفة نوم بإضاءة شمس', 'A sunlit bedroom'],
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
  'door.hint': ['اضغط الباب', 'Tap the doorway'],
  'door.badge': ['باب مربوط · غرفة واحدة', 'One linked doorway'],
  'door.alt': ['باب مفتوح بيودّي على غرفة', 'An open doorway leading into a room'],
  'white.kicker': ['بعلامتك', 'White label'],
  'white.h': ['عميلك بيشوف اسمك إنت. مش اسمنا.', 'Your client sees your name. Not ours.'],
  'white.p': ['نفس الجولة، بشعار شركتك واسمها ولونها، وعلى الدومين بتاعك. OWS مش بيظهر في أي حاجة بيشوفها العميل.', 'The same tour, with your logo, name and colour, on your own domain. OWS never appears anywhere your client looks.'],
  'white.room1': ['مدخل', 'Entry'],
  'white.room2': ['معيشة', 'Living'],
  'white.room3': ['مطبخ', 'Kitchen'],
  'white.foot': ['جولة من إنتاج', 'A tour by'],
  'white.switch': ['بدّل العلامة وشوف نفس الجولة', 'Switch the brand and watch the same tour'],
  'white.alt': ['معاينة جولة الشقة', 'Apartment tour preview'],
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
  'foot.c3': ['العرض', 'Display'],
  'foot.app': ['استوديو الجولات', 'Tour studio'],
  'foot.lang': ['English', 'Arabic'],
  'foot.theme': ['الوضع الفاتح', 'Light mode'],
  'foot.theme.light': ['الوضع الغامق', 'Dark mode'],
  'foot.legal': ['© ٢٠٢٦ OWS Solutions. صور الشقة من تصوير حقيقي، برخص حرة.', '© 2026 OWS Solutions. The apartment photography is real, under free licences.']
};

var TITLE = {
  ar: 'OWS Tour — جولات ٣٦٠° من رندرك إلى رابط يفتحه عميلك',
  en: 'OWS Tour — a 360° walkthrough from your render, opened with a link'
};
var DESC = {
  ar: 'OWS Tour يحوّل رندر ٢:١ من 3ds Max أو Corona إلى جولة ثلاثية الأبعاد يفتحها عميلك برابط واحد، بعلامتك التجارية، من غير تطبيق.',
  en: 'OWS Tour turns a 2:1 render from 3ds Max or Corona into a 3D walkthrough your client opens with a single link, under your own brand, with nothing to install.'
};

var lang = 'ar', theme = 'dark';
try {
  var sl = localStorage.getItem('owstour-lang'); if (sl === 'en' || sl === 'ar') lang = sl;
  var st = localStorage.getItem('owstour-theme'); if (st === 'en') st = null; if (st === 'light' || st === 'dark') theme = st;
} catch (e) {}

var BRANDS = [
  { logo: ['النور', 'EN'], name: ['النور للتشطيبات', 'El Nour Interiors'], tag: ['تشطيبات وديكور', 'Fit-out and décor'],
    url: 'tour.el-nour.eg/apartment-4b', credit: ['النور للتشطيبات', 'El Nour Interiors'], color: ['#e0a45a', '#e0a45a'] },
  { logo: ['الأثر', 'DA'], name: ['دار الأثر', 'Dar El Athar'], tag: ['تطوير عقاري', 'Property developer'],
    url: 'tour.dar-elathar.eg/villa-12', credit: ['دار الأثر', 'Dar El Athar'], color: ['#8fb3a6', '#8fb3a6'] }
];
var brandIdx = 0;

function setText(el, v) { if (el && el.textContent !== v) el.textContent = v; }

function applyLang(next) {
  lang = next;
  var en = lang === 'en';
  var i = en ? 1 : 0;
  document.documentElement.lang = en ? 'en' : 'ar';
  document.documentElement.dir = en ? 'ltr' : 'rtl';
  $$('[data-i18n]').forEach(function (el) {
    var pair = T[el.getAttribute('data-i18n')];
    if (pair) setText(el, pair[i]);
  });
  $$('[data-i18n-alt]').forEach(function (el) {
    var pair = T[el.getAttribute('data-i18n-alt')];
    if (pair) el.setAttribute('alt', pair[i]);
  });
  setText($('#lang').firstElementChild, en ? 'AR' : 'EN');
  $('#lang').setAttribute('aria-label', en ? 'Switch to Arabic' : 'Switch to English');
  $('#theme').setAttribute('aria-label', en ? 'Switch to light mode' : 'التبديل إلى الوضع الفاتح');
  document.title = TITLE[lang];
  var md = document.querySelector('meta[name="description"]'); if (md) md.setAttribute('content', DESC[lang]);
  var ogt = document.querySelector('meta[property="og:title"]'); if (ogt) ogt.setAttribute('content', en ? 'OWS Tour — a 360° walkthrough from your render' : 'OWS Tour — جولة ٣٦٠° من رندرك إلى رابط');
  var ogd = document.querySelector('meta[property="og:description"]'); if (ogd) ogd.setAttribute('content', en ? 'Upload a 2:1 render, link the doorways, send the link. Your client walks the flat with nothing to install.' : 'ارفع رندر ٢:١، اربط الأبواب، وأرسل الرابط. العميل يمشي في الشقة من غير تطبيق.');
  setText($('#foot-lang'), en ? 'Arabic' : 'English');
  updateThemeLabel();
  $$('#bc-switch button').forEach(function (b) { setText(b, BRANDS[+b.getAttribute('data-brand')].name[i]); });
  setBrand(brandIdx);
  setDoorRoom(currentRoom);
  try { localStorage.setItem('owstour-lang', lang); } catch (e) {}
}

/* ---------------------------------------------------------------- theme */
function applyTheme(next) {
  theme = next;
  document.documentElement.setAttribute('data-theme', theme);
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'light' ? '#f5f0e8' : '#0b0b0c');
  $('#theme').setAttribute('aria-pressed', theme === 'light' ? 'true' : 'false');
  updateThemeLabel();
  try { localStorage.setItem('owstour-theme', theme); } catch (e) {}
}
function updateThemeLabel() {
  var en = lang === 'en';
  var el = $('#foot-theme');
  if (!el) return;
  var k = theme === 'light' ? 'foot.theme.light' : 'foot.theme';
  setText(el, T[k][en ? 1 : 0]);
}
function toggleTheme() { applyTheme(theme === 'dark' ? 'light' : 'dark'); }

/* ---------------------------------------------------------------- header */
var top = $('#top'), lastY = -1;
function onScrollHeader() {
  var y = window.scrollY;
  if (y !== lastY) { top.classList.toggle('is-solid', y > 40); lastY = y; }
}

/* ---------------------------------------------------------------- intro */
var intro = $('#intro'), introDone = false;
function endIntro() {
  if (introDone) return;
  introDone = true;
  intro.classList.add('intro--go');
  setTimeout(function () { intro.classList.add('intro--done'); }, 700);
}
function startIntro() {
  if (REDUCED) { intro.classList.add('intro--done'); introDone = true; return; }
  var seen = false;
  try { seen = sessionStorage.getItem('owstour-seen') === '1'; } catch (e) {}
  if (seen) { intro.classList.add('intro--done'); introDone = true; return; }
  try { sessionStorage.setItem('owstour-seen', '1'); } catch (e) {}
  setTimeout(endIntro, 1500);
  ['wheel', 'touchstart', 'keydown'].forEach(function (ev) {
    window.addEventListener(ev, endIntro, { passive: true, once: true });
  });
  intro.addEventListener('click', endIntro);
}

/* anchors */
$$('a[href^="#"]').forEach(function (a) {
  a.addEventListener('click', function (e) {
    var href = a.getAttribute('href');
    if (href.length < 2) return;
    var t = document.getElementById(href.slice(1));
    if (!t) return;
    e.preventDefault();
    window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY, behavior: REDUCED ? 'auto' : 'smooth' });
  });
});

/* ---------------------------------------------------------------- story */
var story = $('#story'), track = $('#story-track'), pin = $('#story-pin');
var frameEl = $('#frame'), frameImg = $('#frame-img'), frameMeta = $('.frame__meta');
var scenes = $$('.scene');
var pinEl = $('#pin'), flashEl = $('#flash'), phoneEl = $('#phone'), barEl = $('#story-bar');
var SWAPPED = false;
var geo = { vw: 0, vh: 0, top: 0, h: 0, fw: 0, fh: 0 };

function measure() {
  geo.vw = window.innerWidth;
  geo.vh = window.innerHeight;
  var r = track.getBoundingClientRect();
  geo.top = r.top + window.scrollY;
  geo.h = track.offsetHeight;
  geo.fw = frameEl.offsetWidth;
  geo.fh = frameEl.offsetHeight;
}

function storyFrame() {
  var vw = geo.vw, vh = geo.vh;
  var p = clamp((window.scrollY - geo.top) / Math.max(1, geo.h - vh), 0, 1);
  var cover = Math.max(vw / geo.fw, vh / geo.fh) * 1.02;
  var grow = smooth(0.34, 0.50, p);
  var out = smooth(0.72, 0.84, p);
  var s = lerp(1, cover, grow) * lerp(1, 0.92, out);

  if (p > 0.47 && !SWAPPED) {
    SWAPPED = true;
    frameImg.src = 'in-bed.webp';
    frameImg.setAttribute('data-i18n-alt', 'st4.alt');
    frameImg.alt = lang === 'en' ? 'A sunlit bedroom' : 'غرفة نوم بإضاءة شمس';
  } else if (p <= 0.47 && SWAPPED) {
    SWAPPED = false;
    frameImg.src = 'in-kitchen.webp';
    frameImg.setAttribute('data-i18n-alt', 'st1.alt');
    frameImg.alt = lang === 'en' ? 'A real kitchen in natural light' : 'مطبخ حقيقي بإضاءة طبيعية';
  }

  frameEl.style.transform = 'translate(-50%,-50%) scale(' + s.toFixed(4) + ')';
  frameEl.style.borderRadius = (3 * (1 - grow)).toFixed(1) + 'px';
  frameMeta.style.opacity = (1 - smooth(0.30, 0.40, p)).toFixed(3);
  frameMeta.style.transform = 'translateX(-50%) scale(' + (1 / Math.max(1, s * 0.92)).toFixed(3) + ')';

  var o = [
    smooth(0.02, 0.06, p) * (1 - smooth(0.13, 0.19, p)),
    smooth(0.16, 0.22, p) * (1 - smooth(0.29, 0.35, p)),
    smooth(0.32, 0.38, p) * (1 - smooth(0.45, 0.50, p)),
    smooth(0.52, 0.58, p) * (1 - smooth(0.68, 0.73, p)),
    smooth(0.78, 0.86, p)
  ];
  for (var k = 0; k < scenes.length; k++) {
    scenes[k].style.opacity = o[k].toFixed(3);
    scenes[k].style.transform = 'translateY(' + ((1 - o[k]) * 14).toFixed(1) + 'px)';
  }

  var pinVis = smooth(0.53, 0.59, p) * (1 - smooth(0.65, 0.71, p));
  pinEl.style.opacity = pinVis.toFixed(3);
  pinEl.style.transform = 'translate(-50%,-50%) scale(' + (0.8 + pinVis * 0.25).toFixed(3) + ')';

  var f = Math.max(0, 1 - Math.abs(p - 0.505) / 0.022);
  flashEl.style.opacity = (f * 0.9).toFixed(3);

  var po = smooth(0.76, 0.86, p);
  phoneEl.style.opacity = po.toFixed(3);
  phoneEl.style.transform = 'translate(-50%,-50%) scale(' + (0.9 + po * 0.1).toFixed(3) + ')';

  barEl.style.width = (p * 100).toFixed(1) + '%';
}

/* ---------------------------------------------------------------- doorway */
var ROOMS = ['living', 'kitchen', 'bed'];
var currentRoom = 'living';
function roomKey(room) { return room === 'kitchen' ? 'door.opt2' : room === 'bed' ? 'door.opt3' : 'door.opt1'; }
function setDoorRoom(room) {
  currentRoom = room;
  var key = roomKey(room);
  var label = T[key][lang === 'en' ? 1 : 0];
  setText($('#door-label'), label);
  setText($('#door-to'), label);
  $$('#door-opts .opt').forEach(function (b) {
    b.classList.toggle('is-on', b.getAttribute('data-room') === room);
  });
  var hot = $('#door-hotspot');
  hot.setAttribute('aria-label', label);
}
$$('#door-opts .opt').forEach(function (b) {
  b.addEventListener('click', function () { setDoorRoom(b.getAttribute('data-room')); });
});
$('#door-hotspot').addEventListener('click', function () {
  var i = ROOMS.indexOf(currentRoom);
  setDoorRoom(ROOMS[(i + 1) % ROOMS.length]);
});

/* ---------------------------------------------------------------- brand */
var bc = $('#brandcard');
function setBrand(i) {
  brandIdx = i;
  var en = lang === 'en' ? 1 : 0;
  var b = BRANDS[i];
  setText($('#bc-logo'), b.logo[en]);
  setText($('#bc-name'), b.name[en]);
  setText($('#bc-tag'), b.tag[en]);
  setText($('#bc-credit'), b.credit[en]);
  setText($('#bc-url'), b.url);
  var logo = $('#bc-logo');
  logo.style.background = b.color[en];
  bc.style.setProperty('--brand', b.color[en]);
  $$('#bc-switch button').forEach(function (btn) {
    btn.classList.toggle('is-on', +btn.getAttribute('data-brand') === i);
  });
}
$$('#bc-switch button').forEach(function (b) {
  b.addEventListener('click', function () { setBrand(+b.getAttribute('data-brand')); });
});

/* ---------------------------------------------------------------- currency */
$$('#cur button').forEach(function (b) {
  b.addEventListener('click', function () {
    var cur = b.getAttribute('data-cur');
    document.documentElement.setAttribute('data-cur', cur);
    $$('#cur button').forEach(function (x) { x.classList.toggle('is-on', x === b); });
  });
});

/* ---------------------------------------------------------------- reveal */
function initReveal() {
  var els = $$('.how__steps li, .plan, .payper, .white__head, .how__head, .plans__head, .door__copy, .door__shot, .brandcard, .white__ctrl');
  if (REDUCED || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('rv', 'in'); }); return; }
  els.forEach(function (e) { e.classList.add('rv'); });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
  els.forEach(function (e) { io.observe(e); });
}

/* ---------------------------------------------------------------- loop */
var ticking = false;
function onScroll() {
  onScrollHeader();
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(function () { storyFrame(); ticking = false; });
  }
}
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', function () { measure(); storyFrame(); });

/* ---------------------------------------------------------------- boot */
$('#theme').addEventListener('click', toggleTheme);
$('#lang').addEventListener('click', function () { applyLang(lang === 'ar' ? 'en' : 'ar'); });
$('#foot-lang').addEventListener('click', function (e) { e.preventDefault(); applyLang(lang === 'ar' ? 'en' : 'ar'); });
$('#foot-theme').addEventListener('click', function (e) { e.preventDefault(); toggleTheme(); });

applyTheme(theme);
applyLang(lang);
startIntro();
measure();
initReveal();
onScrollHeader();
storyFrame();

window.addEventListener('load', function () { measure(); storyFrame(); });
setTimeout(function () { measure(); storyFrame(); }, 300);
})();
