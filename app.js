/* test switch: ?scene=villa opens the villa test scene instead of the marketing page */
if(location.search.indexOf('scene=villa')>-1){location.replace('villa.html');}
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
  'intro.sub': ['جولة 360° تبدأ من رندر واحد', 'A 360° walkthrough that starts with one render'],
  'nav.story': ['كيف يعمل', 'How it works'],
  'nav.door': ['الأبواب', 'Doorways'],
  'nav.white': ['بعلامتك', 'Your brand'],
  'nav.studio': ['الاستوديو', 'Studio'],
  'nav.plans': ['الأسعار', 'Pricing'],
  'cta.open': ['افتح الجولة', 'Open the tour'],
  'cta.account': ['الحساب', 'Account'],
  'cta.open2': ['افتح جولة حقيقية', 'Open a real tour'],
  'cta.plans': ['الأسعار', 'See pricing'],
  'hero.eyebrow': ['OWS TOUR · جولات 360° للعقارات', 'OWS TOUR · 360° property walkthroughs'],
  'hero.h1': ['حوِّل رندرك إلى جولة ٣٦٠° يفتحها عميلك برابط.', 'Turn your render into a 360° walkthrough your client opens with a link.'],
  'hero.sub': ['ارفع رندر 2:1، اربط الأبواب، وأرسل الرابط. دون أي تطبيق على جهاز العميل.', 'Upload a 2:1 render, link the doorways, send the link. Nothing for your client to install.'],
  'hero.scroll': ['انزل', 'Scroll'],
  'hero.alt': ['فيلا حديثة عند الغروب بنوافذ مضيئة', 'A modern villa at dusk with warm lit windows'],
  'card.k': ['من الرندر إلى الرابط', 'From render to link'],
  'card.s1': ['ارفع رندر ‎2:1‎', 'Upload a 2:1 render'],
  'card.s2': ['اربط كل باب بالغرفة التي يؤدي إليها', 'Link each doorway to its room'],
  'card.s3': ['أرسل الرابط باسم شركتك', 'Send the link under your name'],
  'card.meta': ['٣ دقائق للشقة', 'Three minutes per flat'],
  'card.cta': ['شاهد الطريقة', 'See how it works'],
  'st1.k': ['الرندر', 'The render'],
  'st1.h': ['رندر واحد، بمقاس 2:1.', 'One render, 2:1.'],
  'st1.p': ['صدّره من 3ds Max أو Corona كما هو، ثم ارفعه. كل صورة تصبح غرفة باسمها، بلا قصّ أو معالجة.', 'Export it from 3ds Max or Corona as it is, then upload. Each image becomes a room with its own name. No cropping, no processing.'],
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
  'st2.alt': ['غرفة نوم بإضاءة شمس', 'A sunlit bedroom'],
  'st4.alt': ['غرفة معيشة حديثة بباب زجاجي', 'A modern living room with a glass doorway'],
  'st5.alt': ['غرفة معيشة بإضاءة دافئة', 'A warm living room'],
  'st5.k': ['الرابط', 'The link'],
  'st5.h': ['ويعود رابطًا على الموبايل.', 'And it comes back as a link on a phone.'],
  'st5.p': ['يفتحه عميلك على أي جهاز، دون تسجيل، وبعلامتك التجارية.', 'Your client opens it on any device, with no sign-up, under your brand.'],
  's3.copy': ['انسخ الرابط', 'Copy link'],
  'door.kicker': ['الأبواب', 'Doorways'],
  'door.h': ['القرار الحقيقي هو الباب: إلى أين يؤدي؟', 'The real decision is the doorway: where does it lead?'],
  'door.p': ['ضع علامة على كل باب في الرندر، واختر الغرفة التي وراءه. بهذا تتحول الصور المتفرقة إلى مشهد واحد متصل.', 'Mark every doorway in the render and choose the room behind it. That is what turns separate images into one continuous scene.'],
  'door.q': ['الأبواب المتاحة من هنا', 'Doorways from here'],
  'door.opt1': ['غرفة المعيشة', 'Living room'],
  'door.opt2': ['المطبخ', 'Kitchen'],
  'door.opt3': ['غرفة النوم', 'Bedroom'],
  'door.now': ['الباب ده بيودّي إلى', 'This door leads to'],
  'door.pick': ['اضغط أي باب في الصورة', 'Tap any doorway in the picture'],
  'door.hint': ['اضغط الباب', 'Tap the doorway'],
  'room.entry': ['المدخل', 'Entry'],
  'room.living': ['غرفة المعيشة', 'Living room'],
  'room.kitchen': ['المطبخ', 'Kitchen'],
  'room.bed': ['غرفة النوم', 'Bedroom'],
  'room.out': ['الخارج', 'Outside'],
  'room.hall': ['الممر', 'Hallway'],
  'room.guest': ['حمام الضيوف', 'Guest bathroom'],
  'room.ensuite': ['حمام غرفة النوم', 'Ensuite'],
  'room.dress': ['غرفة الملابس', 'Dressing room'],
  'door.altGuest': ['حمام ضيوف بباب خشب', 'A guest bathroom with a timber door'],
  'door.altDress': ['غرفة ملابس بباب خشب مفتوح على غرفة النوم', 'A dressing room with an open timber door onto the bedroom'],
  'door.altHall': ['ممر بثلاث أبواب خشب وزجاج', 'A hallway with timber and glass doors'],
  'door.altBath': ['حمام بباب خشب مفتوح على الممر', 'A bathroom with an open timber door onto the corridor'],
  'door.in': ['أنت الآن في', 'You are in'],
  'beat.go': ['ادخل أول غرفة', 'Enter the first room'],
  'beat.next': ['امشي للغرفة اللي بعدها', 'Walk into the next room'],
  'beat.link': ['كمّل للرابط', 'Continue to the link'],
  'beat.doors': ['جرّب الأبواب بنفسك', 'Try the doorways yourself'],
  'st3.alt': ['غرفة معيشة حديثة بباب زجاجي', 'A modern living room with a glass doorway'],
  'beat.walk': ['امشِ في البيت', 'Walk through the house'],
  'walk.hint': ['انزل', 'Scroll'],
  'w1.k': ['الوصول', 'Arrival'],
  'w1.h': ['تبدأ من برة البيت.', 'You start outside the house.'],
  'w1.p': ['نفس الفيلا عند الغروب، والكاميرا واقفة على التراس. انزل شوية وهي تعدّي الباب.', 'The villa at dusk, the camera standing on the terrace. Scroll a little and it crosses the threshold.'],
  'w2.k': ['المعيشة', 'Living room'],
  'w2.h': ['وانزل… تلاقي نفسك جوّه.', 'Scroll, and you are inside.'],
  'w2.p': ['الحوائط القريبة بتتحرك أسرع من البحر البعيد، وده اللي بيدّي الإحساس بالعمق.', 'Near walls move faster than the far sea. That is what makes it read as depth.'],
  'w3.k': ['المطبخ', 'Kitchen'],
  'w3.h': ['وتلف حوالين الترابيزة.', 'And turn past the island.'],
  'w3.p': ['كل لقطة بتتحرك جوّه نفسها، وبترجع لورا لو رجعت بالصفحة لفوق.', 'Each frame moves inside itself, and runs backwards when you scroll back up.'],
  'w4.k': ['غرفة النوم', 'Bedroom'],
  'w4.h': ['والباب المشبّك يودّي على السرير.', 'The slatted door leads to the bed.'],
  'w4.p': ['خمس لقطات للمكان، كل واحدة ليها عمقها، ومفيش موديل 3D بيتحمّل في المتصفح.', 'Five frames of the place, each with its own depth, and no 3D model downloading in the browser.'],
  'w5.k': ['الرجوع', 'Back out'],
  'w5.h': ['وترجع تاني من الباب اللي دخلت منه.', 'And back out through the door you came in by.'],
  'w5.p': ['نفس الرندر اللي رفعته اتحوّل لمشهد تمشي فيه، ويرجعلك تاني رابط.', 'The same render you uploaded, turned into a scene you walk through, and back to a link.'],
  'vr.k': ['الهيدست', 'The headset'],
  'vr.h': ['ثم يضع الهيدست… ويدخل الجولة.', 'Then the headset goes on, and they walk in.'],
  'vr.p': ['دون تطبيق يُحمَّل أو كابل. الرابط نفسه يفتح داخل الهيدست.', 'No app to install, no cable. The same link opens inside the headset.'],
  'vr.alt': ['شخص لابس هيدست في غرفة معيشة حديثة', 'A person wearing a headset in a modern living room'],
  'door.badge': ['باب مربوط · غرفة واحدة', 'One linked doorway'],
  'door.alt': ['باب مفتوح بيودّي على غرفة', 'An open doorway leading into a room'],
  'white.kicker': ['بعلامتك', 'White label'],
  'white.h': ['عميلك يرى اسمك أنت، لا اسمنا.', 'Your client sees your name, not ours.'],
  'white.p': ['الجولة نفسها، بشعار شركتك واسمها ولونها، على الرابط الذي ترسله إلى عميلك. لا يظهر اسم OWS في أي شيء يراه العميل.', 'The same tour, carrying your logo, name and colour, on the link you send. OWS never appears anywhere your client looks.'],
  'white.room1': ['مدخل', 'Entry'],
  'white.room2': ['معيشة', 'Living'],
  'white.room3': ['مطبخ', 'Kitchen'],
  'white.foot': ['جولة من إنتاج', 'A tour by'],
  'white.switch': ['بدّل العلامة وشاهد الجولة نفسها', 'Switch the brand, same tour'],
  'white.alt': ['معاينة جولة الشقة', 'Apartment tour preview'],
  'how.kicker': ['الطريقة', 'The workflow'],
  'how.h': ['أربع خطوات من الملف للرابط.', 'Four steps from file to link.'],
  'how.s1h': ['صدّر الرندر', 'Export the render'],
  'how.s1p': ['من 3ds Max أو Corona، بكاميرا 360، مقاس ‎2:1‎. يفضّل ٤٠٩٦×٢٠٤٨.', 'From 3ds Max or Corona with a 360 camera, 2:1. 4096×2048 is the sweet spot.'],
  'how.s2h': ['ارفع الغرف', 'Upload the rooms'],
  'how.s2p': ['اسحب الصور كلها مرة واحدة. كل صورة بتبقى غرفة باسمها.', 'Drop every image at once. Each one becomes a room with its name.'],
  'how.s3h': ['اربط الأبواب', 'Link the doorways'],
  'how.s3p': ['دوس على الباب في الصورة، واختار الغرفة اللي وراه. دقيقتين للشقة.', 'Click a doorway in the image and pick the room behind it. Two minutes per flat.'],
  'how.s4h': ['ابعت الرابط', 'Send the link'],
  'how.s4p': ['رابط واحد يفتح على أي جهاز، من غير تسجيل. وبعلامتك التجارية.', 'One link that opens on any device, with no signup, under your brand.'],
  'studio.kicker': ['الاستوديو', 'The studio'],
  'studio.h': ['الجولة كلها تُبنى في الاستوديو.', 'The whole tour is built in the studio.'],
  'studio.p': ['ترفع صور 360، فيصبح كل ملف غرفة باسمه، ويسألك الاستوديو عن كل باب إلى أين يؤدي. ثم تنشر، فيخرج رابط واحد.', 'Upload your 360 images, and each file becomes a room under its own name. The studio asks where every doorway leads. Then you publish, and one link comes out.'],
  'studio.f1': ['صورة 2:1 لكل غرفة، واسم الملف هو اسم الغرفة.', 'One 2:1 image per room, and the file name becomes the room name.'],
  'studio.f2': ['معالج يمرّ على الأبواب بابًا بابًا ويسأل: إلى أين يؤدي هذا الباب؟', 'A wizard walks the doors one by one and asks where each one leads.'],
  'studio.f3': ['رابط واحد يفتح في أي متصفح، أو على Quest بالدخول إلى الواقع الافتراضي.', 'One link that opens in any browser, or in a Quest headset.'],
  'studio.f4': ['حساب للشركة يضع شعارك واسمك على كل جولة، مع لوحة لكل جولاتك.', 'A company account puts your logo and name on every tour, with a dashboard for all of them.'],
  'studio.cap1': ['جولة منشورة، بعلامة العميل.', 'A published tour, under the client brand.'],
  'studio.cap2': ['الاستوديو: أضف صور 360، ثم انشر.', 'The studio: add 360 images, then publish.'],
  'studio.cta': ['افتح الاستوديو', 'Open the studio'],
  'studio.alt1': ['جولة منشورة تفتح على الموبايل بشعار العميل', 'A published tour opening on a phone under the client brand'],
  'studio.alt2': ['محرر الاستوديو: إضافة صور 360 ثم نشر الجولة', 'The studio editor: adding 360 images, then publishing the tour'],
  'plans.kicker': ['الأسعار', 'Pricing'],
  'plans.h': ['اختر ما يناسب حجم عملك.', 'Pick what fits the work you do.'],
  'plan.free.d': ['جرّب على شقة واحدة قبل أن تدفع.', 'Try it on one flat before you pay.'],
  'plan.permonth': ['/شهر', '/mo'],
  'plan.cur': ['ج.م', 'EGP'],
  'plan.free.f1': ['جولة واحدة', 'One tour'],
  'plan.free.f2': ['٦ غرف', '6 rooms'],
  'plan.free.f3': ['رابط للمشاركة', 'Shareable link'],
  'plan.free.cta': ['ابدأ', 'Start'],
  'plan.starter.d': ['لمكتب ينفّذ جولة أو جولتين في الشهر.', 'For a studio running one or two tours a month.'],
  'plan.starter.f1': ['٥ جولات', '5 tours'],
  'plan.starter.f2': ['١٠ غرف للجولة', '10 rooms per tour'],
  'plan.starter.f3': ['رابط بعلامتك', 'Branded link'],
  'plan.cta': ['اختار', 'Choose'],
  'plan.pop': ['الأكثر اختيارًا', 'Most picked'],
  'plan.pro.d': ['لشركة أصبحت الجولات جزءًا من عرضها.', 'For a firm where tours are part of the pitch.'],
  'plan.pro.f1': ['٢٠ جولة', '20 tours'],
  'plan.pro.f2': ['٢٠ غرفة للجولة', '20 rooms per tour'],
  'plan.agency.d': ['لفريق يسلّم مشاريع كل أسبوع.', 'For a team delivering projects every week.'],
  'plan.agency.f1': ['جولات بلا حد', 'Unlimited tours'],
  'plan.agency.f2': ['غرف بلا حد', 'Unlimited rooms'],
  'plans.note': ['الأسعار شهرية بالجنيه المصري (ج.م). الدولار بـ 50 ج.م.', 'Prices are monthly, in Egyptian pounds (EGP). One dollar is EGP 50.'],
  'plans.noteUsd': ['الأسعار شهرية بالدولار. الدولار بـ 50 ج.م.', 'Prices are monthly, in US dollars. One dollar is EGP 50.'],
  'cur.label': ['العملة', 'Currency'],
  'foot.tag': ['جولات 360° للعقارات، من رندر واحد إلى رابط يفتحه عميلك.', '360° property walkthroughs, from one render to a link your client opens.'],
  'foot.about': ['OWS Tour (أوس تور / اوستور): جولات 360° للعقارات من رندر واحد، لشركات التشطيبات والتطوير العقاري في مصر.', 'OWS Tour turns one render into a 360° property tour for fit-out and development companies in Egypt.'],
  'foot.c1': ['المنتج', 'Product'],
  'foot.c2': ['OWS', 'OWS'],
  'foot.c3': ['العرض', 'Display'],
  'foot.app': ['استوديو الجولات', 'Tour studio'],
  'foot.lang': ['English', 'Arabic'],
  'foot.theme': ['الوضع الفاتح', 'Light mode'],
  'foot.theme.light': ['الوضع الغامق', 'Dark mode'],
  'foot.support': ['الدعم', 'Support'],
  'foot.legal': ['© ٢٠٢٦ OWS Solutions. صور الغرف في الموقع رندرات من إنتاجنا، وليست تصويرًا فوتوغرافيًا.', '© 2026 OWS Solutions. The room imagery on this site is rendered by us, not photographed.'],
};

var TITLE = {
  ar: 'OWS Tour | أوس تور — جولات 360° للعقارات من رندرك إلى رابط',
  en: 'OWS Tour | 360° property tours, from your render to one link'
};
var DESC = {
  ar: 'OWS Tour (أوس تور) يحوّل رندر 2:1 من 3ds Max أو Corona إلى جولة 360° يفتحها عميلك برابط واحد، بعلامتك التجارية ومن غير تطبيق. لشركات التشطيبات والتطوير العقاري في مصر.',
  en: 'OWS Tour turns a 2:1 render from 3ds Max or Corona into a 360° property tour your client opens with one link, under your own brand, with nothing to install.'
};

var lang = 'ar', theme = 'dark';
try {
  var sl = localStorage.getItem('owstour-lang'); if (sl === 'en' || sl === 'ar') lang = sl;
  var st = localStorage.getItem('owstour-theme'); if (st === 'en') st = null; if (st === 'light' || st === 'dark') theme = st;
} catch (e) {}

var BRANDS = [
  { logo: ['رواق', 'RQ'], name: ['رواق ستوديو', 'Riwaq Studio'], tag: ['تصميم داخلي وتنفيذ', 'Interior design and fit-out'],
    url: 'omarmohamedalawa.github.io/tour-studio/?t=r8zaheic', credit: ['رواق ستوديو', 'Riwaq Studio'], color: ['#e0a45a', '#e0a45a'] },
  { logo: ['نواة', 'NW'], name: ['نواة للتطوير', 'Nawa Development'], tag: ['تطوير عقاري', 'Property development'],
    url: 'omarmohamedalawa.github.io/tour-studio/?t=r8zaheic', credit: ['نواة للتطوير', 'Nawa Development'], color: ['#8fb3a6', '#8fb3a6'] }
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
  $$('[data-i18n-aria]').forEach(function (el) {
    var pair = T[el.getAttribute('data-i18n-aria')];
    if (pair) el.setAttribute('aria-label', pair[i]);
  });
  setText($('#lang').firstElementChild, en ? 'العربية' : 'EN');
  $('#lang').setAttribute('aria-label', en ? 'Switch to Arabic' : 'Switch to English');
  $('#theme').setAttribute('aria-label', en ? 'Switch to light mode' : 'التبديل إلى الوضع الفاتح');
  document.title = TITLE[lang];
  var md = document.querySelector('meta[name="description"]'); if (md) md.setAttribute('content', DESC[lang]);
  var ogt = document.querySelector('meta[property="og:title"]'); if (ogt) ogt.setAttribute('content', en ? 'OWS Tour | 360° property tours, from your render to one link' : 'OWS Tour | أوس تور — جولة 360° من رندرك إلى رابط');
  var ogd = document.querySelector('meta[property="og:description"]'); if (ogd) ogd.setAttribute('content', en ? 'Upload a 2:1 render, link the doorways, send the link. Your client walks the flat with nothing to install, under your own brand.' : 'ارفع رندر 2:1، اربط الأبواب، وأرسل الرابط. عميلك يمشي في الشقة من غير تطبيق، وباسم شركتك.');
  setText($('#foot-lang'), en ? 'Arabic' : 'English');
  updateThemeLabel();
  $$('#bc-switch button').forEach(function (b) { setText(b, BRANDS[+b.getAttribute('data-brand')].name[i]); });
  setBrand(brandIdx);
  setDoorRoom(currentRoom);
  try { localStorage.setItem('owstour-lang', lang); } catch (e) {}

// Hand the site language to the studio app on the same origin. The studio reads
// its own preference from localStorage 'ts.lang', so the page a visitor lands on
// opens in the language they were already reading. Only on a deliberate click.
$$('a[href*="tour-studio"]').forEach(function (a) {
  a.addEventListener('click', function () {
    try { localStorage.setItem('ts.lang', lang === 'en' ? 'en' : 'ar'); } catch (e) {}
  });
});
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
    window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY, behavior: 'auto' });
  });
});

/* ---------------------------------------------------------------- story */
var beats = $$('.beat');

function storyFrame() {
  var vh = window.innerHeight;
  for (var i = 0; i < beats.length; i++) {
    var media = beats[i].querySelector('.beat__media');
    if (!media) continue;
    var next = beats[i + 1];
    var cover = next ? clamp(1 - next.getBoundingClientRect().top / vh, 0, 1) : 0;
    media.style.transform = 'scale(' + (1 + 0.05 * cover).toFixed(4) + ')';
    media.style.filter = 'brightness(' + (1 - 0.45 * cover).toFixed(3) + ')';
  }
}

/* ---------------------------------------------------------------- doorway tour */
/* Doorways section: a map, not a single path. Each room has a list of the doors
   that are actually visible in its own render, and each door carries its own
   position, its own label and its own destination.
   Images: room-ext, room-living and room-kitchen are the site's own original VR
   renders. The other five were GENERATED with an image model from the originals
   as references, to match the set's dusk lighting, concrete and timber palette,
   camera height and 16:9 framing: the hallway (room-hall2), the guest bathroom
   (room-guestbath), the ensuite (room-bath), the dressing room (room-dress) and
   the bedroom (room-bed3, regenerated from the original bedroom render so that
   three separate doorways are visible in one frame). They are not photographs
   and they are not part of the Tour Studio tour record. The original bedroom
   render (room-bed.webp) is the reference for that one and is no longer used on
   any page.
   `hot` is measured on the rendered image, as a percentage of that image's width
   and height, and every ring sits on a door that is visible in its own frame.
   Two labels are inferences rather than facts, because a closed or glazed door
   cannot be seen through: the hallway's centre door is labelled kitchen, and the
   living room's second opening is labelled hallway. Everything else is visible
   through its door (living room and bedroom from the hallway, the bedroom from
   the bathroom).
   The map: outside <-> living room, living room <-> hallway, hallway -> kitchen,
   bedroom or bathroom, kitchen -> hallway, bathroom -> bedroom. */
var ROOMS = {
  out:     { hots: [{ to: 'living',  hot: [45, 50] }] },
  living:  { hots: [{ to: 'hall',    hot: [36, 39] },
                    { to: 'out',     hot: [68, 40] }] },
  hall:    { hots: [{ to: 'living',  hot: [20, 43] },
                    { to: 'kitchen', hot: [41, 43] },
                    { to: 'bed',     hot: [60.5, 43] },
                    { to: 'guest',   hot: [82, 43] }] },
  kitchen: { hots: [{ to: 'hall',    hot: [13, 46] }] },
  bed:     { hots: [{ to: 'hall',    hot: [10, 40] },
                    { to: 'ensuite', hot: [25.5, 41] },
                    { to: 'dress',   hot: [41, 41] }] },
  guest:   { hots: [{ to: 'hall',    hot: [79, 45] }] },
  ensuite: { hots: [{ to: 'bed',     hot: [12, 41] }] },
  dress:   { hots: [{ to: 'bed',     hot: [13, 39] }] }
};
var currentRoom = 'out';
function roomLabel(room) { return T['room.' + room][lang === 'en' ? 1 : 0]; }

/* one marker and one panel button per door in the room the visitor stands in */
function buildDoorUI() {
  var hots = ROOMS[currentRoom].hots, box = $('#door-hots'), opts = $('#door-opts');
  var line = $('#door-to');
  var lead = document.getElementById('door-lead');
  function showDoor(h) {
    if (line) setText(line, roomLabel(h.to));
    if (line && line.parentNode) line.parentNode.setAttribute('data-lead', '1');
    if (lead) setText(lead, T['door.now'][lang === 'en' ? 1 : 0]);
  }
  function clearDoor() {
    if (line && line.parentNode) {
      line.parentNode.removeAttribute('data-lead');
      setText(line, '');
    }
    if (lead) setText(lead, T['door.pick'][lang === 'en' ? 1 : 0]);
  }
  if (box) {
    box.innerHTML = '';
    hots.forEach(function (h, i) {
      var b = document.createElement('button');
      /* the exterior render has one door low on the facade, so its label sits above the ring
         instead of hanging down into the pool */
      b.type = 'button'; b.className = 'hotspot' + (i % 2 || currentRoom === 'out' ? ' alt' : ''); b.setAttribute('data-hot', i);
      b.setAttribute('aria-label', roomLabel(h.to));
      b.innerHTML = '<span class="hotspot__ring"></span><span class="hotspot__dot"></span>' +
                    '<span class="hotspot__label"></span>';
      b.querySelector('.hotspot__label').textContent = roomLabel(h.to);
      b.addEventListener('click', function () { setDoorRoom(h.to, true); });
      b.addEventListener('mouseenter', function () { showDoor(h); });
      b.addEventListener('focus', function () { showDoor(h); });
      b.addEventListener('mouseleave', clearDoor);
      b.addEventListener('blur', clearDoor);
      box.appendChild(b);
    });
  }
  if (opts) {
    opts.innerHTML = '';
    opts.setAttribute('data-n', hots.length);
    hots.forEach(function (h) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'opt'; b.setAttribute('data-to', h.to);
      b.textContent = roomLabel(h.to);
      b.addEventListener('click', function () { setDoorRoom(h.to, true); });
      b.addEventListener('mouseenter', function () { showDoor(h); });
      b.addEventListener('focus', function () { showDoor(h); });
      b.addEventListener('mouseleave', clearDoor);
      b.addEventListener('blur', clearDoor);
      opts.appendChild(b);
    });
  }
  clearDoor();
}

function setDoorRoom(room, animate) {
  if (!ROOMS[room]) return;
  currentRoom = room;
  var media = $('#door-media');
  $$('.door__img').forEach(function (img) {
    img.classList.toggle('is-on', img.getAttribute('data-room') === room);
  });
  if (animate && media) {
    media.classList.add('is-walking');
    setTimeout(function () { media.classList.remove('is-walking'); }, 700);
  }
  buildDoorUI();
  placeHots();
  setTimeout(placeHots, 60);
  setTimeout(placeHots, 720);
  setText($('#door-current'), roomLabel(room));
}

/* markers are measured on the photograph itself, so they stay on their doors at
   every viewport and in both directions */
/* a label pill must never leave the frame: shift it, and if shifting is not
   enough, flip it to the other side of its marker rather than clipping it */
/* NOTE, deliberate: the hallway has four doors spread across 61% of the render
   and a 3:4 phone frame can only show 42% of its width. fitHots() therefore pans
   the image per room and keeps the window holding the most doors, so the hallway
   shows kitchen, bedroom and guest bathroom and the door back to the living room
   is off-frame. That is a choice, not a bug: the panel chips still list all four
   doors and the living room stays reachable from Outside. Do not "fix" it by
   widening the crop or by moving markers off their doors. */
function placeLabel(el, lab, mr, br) {
  /* the pill is centred on its marker; slide it so its own box always sits inside
     the frame. It is re-anchored, never clipped, and the shift keeps it beside its
     own door because the pill is always narrower than the frame. */
  var pad = 6, hw = el.offsetWidth || 64, w = lab.offsetWidth || 0;
  if (!w) return;
  lab.style.right = 'auto';
  el.classList.remove('is-edge');
  var er = el.getBoundingClientRect();
  var cx = er.left + er.width / 2;   /* the marker's real centre, transform included */
  var left = cx - w / 2;
  var minL = mr.left + pad, maxR = mr.right - pad;
  var want = Math.min(Math.max(left, minL), maxR - w);
  if (Math.abs(want - left) > 0.5) lab.style.left = (want - left).toFixed(2) + 'px';
  else lab.style.left = '';
  /* measure the pill's own box once more and take out whatever is left over,
     so a sub-pixel offset in its static position cannot leave it hanging out */
  var lr = lab.getBoundingClientRect(), over = 0;
  if (lr.left < minL) over = minL - lr.left;
  else if (lr.right > maxR) over = maxR - lr.right;
  if (Math.abs(over) > 0.5) lab.style.left = (parseFloat(lab.style.left || 0) + over).toFixed(2) + 'px';
}

function fitHots() {
  /* when the frame is narrower than the render (a portrait crop on a phone),
     pan the image so this room's doors stay inside the visible window */
  var media = $('#door-media'), img = document.querySelector('.door__img.is-on');
  if (!media || !img || !img.naturalWidth) return;
  var mr = media.getBoundingClientRect();
  if (!mr.width || !mr.height) return;
  var ca = mr.width / mr.height, sa = img.naturalWidth / img.naturalHeight;
  if (!(ca < sa)) { img.style.objectPosition = ''; return; }
  var f = ca / sa;
  var xs = ROOMS[currentRoom].hots.map(function (h) { return h.hot[0] / 100; });
  /* slide the visible window across the render and keep the one that holds the
     most doors, so a room with doors spread wide loses as few as possible */
  var best = null;
  xs.forEach(function (x) {
    [x - f / 2, x + f / 2].forEach(function (start) {
      var s0 = Math.min(Math.max(start, 0), 1 - f);
      var kept = xs.filter(function (y) { return y >= s0 - 1e-6 && y <= s0 + f + 1e-6; }).length;
      var centre = Math.abs((s0 + f / 2) - 0.5);
      if (!best || kept > best.kept || (kept === best.kept && centre < best.centre)) best = { s0: s0, kept: kept, centre: centre };
    });
  });
  var c = best.s0 + f / 2;
  img.style.objectPosition = ((c - f / 2) / (1 - f) * 100).toFixed(2) + '% 45%';
}
function placeHots() {
  fitHots();
  var media = $('#door-media'), sec = document.querySelector('.door');
  var img = document.querySelector('.door__img.is-on');
  var box = $('#door-hots');
  if (!media || !sec || !img || !box) return;
  var iw = img.naturalWidth, ih = img.naturalHeight;
  if (!iw || !ih) { box.style.visibility = 'hidden'; return; }
  box.style.visibility = '';
  var mr = media.getBoundingClientRect(), sr = sec.getBoundingClientRect();
  var br = box.getBoundingClientRect();
  var cs = window.getComputedStyle(img);
  var op = (cs.objectPosition || '50% 36%').replace(',', ' ').split(/\s+/);
  var fx = parseFloat(op[0]) / 100, fy = parseFloat(op[1] !== undefined ? op[1] : op[0]) / 100;
  if (isNaN(fx)) fx = .5;
  if (isNaN(fy)) fy = .36;
  var s = Math.max(mr.width / iw, mr.height / ih);
  var pw = iw * s, ph = ih * s;
  var hots = ROOMS[currentRoom].hots;
  $$('#door-hots .hotspot').forEach(function (el, i) {
    var h = hots[i]; if (!h) return;
    var hx = h.hot[0] / 100, hy = h.hot[1] / 100;
    el.style.left = ((mr.left - br.left) + (mr.width - pw) * fx + hx * pw) + 'px';
    el.style.top = ((mr.top - br.top) + (mr.height - ph) * fy + hy * ph) + 'px';
    var cx = parseFloat(el.style.left) + br.left, cy = parseFloat(el.style.top) + br.top;
    el.style.display = (cx < mr.left - 1 || cx > mr.right + 1 || cy < mr.top - 1 || cy > mr.bottom + 1) ? 'none' : '';
    var lab = el.querySelector('.hotspot__label');
    if (lab) placeLabel(el, lab, mr, br);
  });
}
$$('.door__img').forEach(function (img) {
  img.addEventListener('load', placeHots);
});
window.addEventListener('resize', placeHots);
window.addEventListener('load', placeHots);
buildDoorUI();
placeHots();

/* story: tap to walk, in step with scrolling */
$$('[data-goto]').forEach(function (el) {
  el.addEventListener('click', function (e) {
    var i = +el.getAttribute('data-goto');
    var target = beats[i];
    if (!target) return;
    e.preventDefault();
    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY, behavior: 'auto' });
  });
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
/* 50 EGP to the dollar, the one rate on the page. The EGP amounts in the markup
   are the source; nothing here carries a dollar figure of its own. */
var EGP_PER_USD = 50;
function money(n) { return '$' + n.toLocaleString('en-US'); }
function fillDollars() {
  $$('[data-egp]').forEach(function (el) {
    if (!el.classList.contains('p-usd')) return;
    var v = el.getAttribute('data-egp');
    var parts = v.split('-');
    el.textContent = parts.length > 1
      ? money(Math.round(+parts[0] / EGP_PER_USD)) + ' – ' + money(Math.round(+parts[1] / EGP_PER_USD))
      : money(Math.round(+parts[0] / EGP_PER_USD));
  });
}
fillDollars();

$$('#cur button').forEach(function (b) {
  b.addEventListener('click', function () {
    var cur = b.getAttribute('data-cur');
    document.documentElement.setAttribute('data-cur', cur);
    $$('#cur button').forEach(function (x) {
      x.classList.toggle('is-on', x === b);
      x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
    });
  });
});

/* ---------------------------------------------------------------- reveal */
function initReveal() {
  var els = $$('.how__steps li, .plan, .white__head, .how__head, .plans__head, .door__copy, .door__shot, .brandcard, .white__ctrl');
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
/* scroll-linked beat motion removed: the beats no longer pin */
window.addEventListener('resize', function () { storyFrame(); });

/* ---------------------------------------------------------------- boot */
($('#theme')||{addEventListener:function(){}}).addEventListener('click', toggleTheme);
($('#lang')||{addEventListener:function(){}}).addEventListener('click', function () { applyLang(lang === 'ar' ? 'en' : 'ar'); });
($('#foot-lang')||{addEventListener:function(){}}).addEventListener('click', function (e) { e.preventDefault(); applyLang(lang === 'ar' ? 'en' : 'ar'); });
($('#foot-theme')||{addEventListener:function(){}}).addEventListener('click', function (e) { e.preventDefault(); toggleTheme(); });

/* the phone drawer: one button, one panel, closes on a link or on Escape */
(function () {
  var btn = $('#menuToggle'), nav = $('#mainNav');
  if (!btn || !nav) return;
  function close() { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
  btn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  $$('#mainNav a').forEach(function (a) { a.addEventListener('click', close); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
})();

applyTheme(theme);
applyLang(lang);
startIntro();
initReveal();
onScrollHeader();
storyFrame();

window.addEventListener('load', function () { storyFrame(); });
setTimeout(function () { storyFrame(); }, 300);
})();
