{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = Points.calm, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), root = document.documentElement;
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const hover = matchMedia('(hover:hover)').matches, narrow = matchMedia('(max-width:1000px)'), phone = matchMedia('(max-width:760px)'), sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---------- toast and copy ---------- */
let toastT;
const toast = (msg, flag) => { const t = $('#toast'); t.textContent = msg; t.classList.toggle('flag', !!flag); t.classList.add('up'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('up'), flag ? 4200 : 2600); };
const copy = async (text, done) => {
  try { await navigator.clipboard.writeText(text); toast(done); }
  catch { toast('Copying is blocked here. Email: josephho1437@gmail.com'); }
};
/* the phone's own share sheet, or a copied link where there is none */
const SITE = 'https://josephho03.github.io/';
const share = async () => {
  if (navigator.share) { try { await navigator.share({ title: 'Ho Feng Sheng', text: 'Ho Feng Sheng, cybersecurity portfolio', url: SITE }); } catch {} return; }
  try { await navigator.clipboard.writeText(SITE); toast('Link copied'); } catch { toast('The link is josephho03.github.io'); }
};
$$('[data-share]').forEach(b => { b.onclick = () => { openMenu(false); share(); }; });
$('#copymail').onclick = () => copy('josephho1437@gmail.com', 'Email address copied');
$('#copybrief').onclick = () => copy(
`Ho Feng Sheng (Joseph), cybersecurity graduate from Asia Pacific University (APU), Kuala Lumpur.
Open to work in: Singapore (first choice), Johor Bahru, Kuala Lumpur.
Wants to work in: application security, security testing or security operations.
Results: CGPA 3.76/4.00, First Class, Best Student Award 2026, CCNA 2024.
Experience: cybersecurity engineer intern at Ventionex International (Jan-May 2025), testing a web platform with Burp Suite. Project associate and developer intern at Getright Malaysia (Oct-Dec 2023), checking the data and system for a university exam project.
Projects: AegisAI (safe AI for incident response), Detectify (deepfake detection), Globelap (travel films made in the browser).
Languages: English, Mandarin, Malay, Cantonese.
Contact: josephho1437@gmail.com, linkedin.com/in/ho-feng-sheng, github.com/Josephho03`, 'Summary copied. Paste it anywhere.');
$('#phone').onclick = e => { const n = ['+60 16', '733 5171'].join('-'); e.currentTarget.replaceWith(el('a', { href: 'tel:' + n.replace(/[^+\d]/g, ''), textContent: n })); };

/* ---------- five hidden flags ---------- */
const flagText = {
  identity: ['Scan the fingerprint at the top of the page', 'You scanned the fingerprint'],
  source: ['Type source in this terminal and read the hidden note', 'You read the source'],
  patched: ['Break, fix and retest all five flaws', 'You fixed all five flaws'],
  checked: ['Finish the three Getright tasks', 'You did my Getright checks'],
  watcher: ['Take the SOC shift and catch all four intruders', 'You caught all four intruders'],
  shield: ['Play Defend the network under the globe and stop 8 attacks', 'You defended the network'],
  elise: ['Play E, D sharp, E, D sharp, E on the piano', 'You played Für Elise'],
};
const ALL = Object.keys(flagText).length, got = new Set(); try { JSON.parse(localStorage.getItem('flags') || '[]').forEach(f => flagText[f] && got.add(f)); } catch {}
const showFlags = () => { $('#flagn').textContent = `${got.size}/${ALL}`; $('#flagn').classList.toggle('all', got.size === ALL); };
const capture = f => {
  if (got.has(f)) return false; got.add(f); showFlags(); try { localStorage.setItem('flags', JSON.stringify([...got])); } catch {}
  toast(got.size === ALL ? 'Every flag found. Open the terminal and type: flags' : `Flag found: ${flagText[f][1].replace(/^You /, 'you ')}. ${got.size} of ${ALL}.`, true); return true;
};
showFlags();

/* ---------- headings decode as they arrive ---------- */
const glyphs = '01<>/\\{}[]#$%&=+*?';
const decode = (node, span = 620) => {
  const text = node.textContent.trim().replace(/\s+/g, ' ');
  if (calm) { node.classList.add('in'); return; }
  node.setAttribute('aria-label', text);
  const chars = [];
  node.replaceChildren(...text.split(' ').flatMap((w, i) => {
    const word = el('span', { className: 'dw' }, ...[...w].map(c => { const s = el('span', { className: 'dc', textContent: c }); chars.push([s, c]); return s; }));
    word.setAttribute('aria-hidden', 'true'); return i ? [' ', word] : [word];
  }));
  const ws = chars.map(([s]) => s.getBoundingClientRect().width); chars.forEach(([s], i) => { s.style.width = ws[i] + 'px'; });
  node.classList.add('in'); const t0 = performance.now(); let last = 0;
  (function go(t) {
    const k = (t - t0) / span;
    if (t - last > 42) { last = t; chars.forEach(([s, c], i) => { const at = 0.25 + i / chars.length; const live = k < at; if (live || s.textContent !== c) { s.textContent = live ? glyphs[Math.random() * glyphs.length | 0] : c; s.classList.toggle('x', live); } }); }
    if (k < 1.35) requestAnimationFrame(go); else { node.textContent = text; node.removeAttribute('aria-label'); }
  })(t0);
};
const seen = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; seen.unobserve(e.target); if (e.target.matches('h2')) decode(e.target); else e.target.classList.add('in'); }), { rootMargin: '0px 0px -8% 0px' });
$$('.rv,h2').forEach(n => seen.observe(n));

/* ---------- navigation ---------- */
const nav = $('#nav'), links = $$('#links a[href^="#"],#tabs a'), menu = $('#menu'), sections = $$('main>section[id]');
const openMenu = on => { nav.classList.toggle('open', on); menu.setAttribute('aria-expanded', on); menu.textContent = on ? 'Close' : 'Menu'; };
menu.onclick = () => openMenu(!nav.classList.contains('open'));
$('#links').addEventListener('click', e => e.target.closest('a') && openMenu(false));
const cards = $$('.proj');
const fit = () => cards.forEach(c => { c.style.top = phone.matches ? '' : Math.min(0, innerHeight - c.offsetHeight) + 'px'; });
let lastY = 0;
{ const ro = new ResizeObserver(() => fit()); cards.forEach(c => ro.observe(c)); }
const onScroll = () => {
  const H = innerHeight, max = root.scrollHeight - H;
  $('#bar').style.transform = `scaleX(${clamp(scrollY / max, 0, 1)})`;
  nav.classList.toggle('past', scrollY > 24);
  /* phones: the header makes room while reading down, and comes back on the way up */
  const y = clamp(scrollY, 0, max); root.classList.toggle('deep', y > H * 0.5); if (Math.abs(y - lastY) > 7) { root.classList.toggle('down', y > lastY && y > 120); lastY = y; }
  let here = ''; for (const s of sections) if (s.getBoundingClientRect().top < H * 0.45) here = s.id;
  links.forEach(a => a.hash === '#' + here ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  if (phone.matches) cards.forEach(c => { c.style.transform = c.style.filter = ''; });
  else if (!calm) cards.forEach((c, i) => { const n = cards[i + 1]; if (!n) return; const p = clamp(1 - n.getBoundingClientRect().top / H, 0, 1); c.style.transform = p ? `scale(${1 - p * 0.06})` : ''; c.style.filter = p > 0.02 ? `brightness(${1 - p * 0.55})` : ''; });
};
addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', () => { fit(); onScroll(); wire(); });
addEventListener('load', () => { fit(); onScroll(); wire(); });
/* ---------- the pointer: a targeting frame that locks on to whatever can be pressed ---------- */
if (hover && !calm) {
  const aim = $('#aim'), tag = $('span', aim), cur = { x: 0, y: 0, w: 30, h: 30 }, mouse = { x: 0, y: 0 }; let hot = null, live = false;
  const find = () => { const n = document.elementFromPoint(mouse.x, mouse.y); hot = n?.closest('a,button,input,label,#stage0') || null; if (hot?.closest('#keys')) hot = null; if (hot?.matches('.pin')) hot = hot.lastChild; };
  const step = () => {
    const r = hot?.isConnected && hot.getBoundingClientRect(), big = r && (hot.id === 'stage0' || r.width > innerWidth * 0.6 || r.height > innerHeight * 0.75);
    const to = r && !big ? { x: r.left - 7, y: r.top - 7, w: r.width + 14, h: r.height + 14 } : { x: mouse.x - 15, y: mouse.y - 15, w: 30, h: 30 };
    let off = 0; for (const k in to) { cur[k] += (to[k] - cur[k]) * 0.3; off += Math.abs(to[k] - cur[k]); }
    aim.style.transform = `translate(${cur.x}px,${cur.y}px)`; aim.style.width = cur.w + 'px'; aim.style.height = cur.h + 'px';
    if (off > 0.4) requestAnimationFrame(step); else live = false;
  };
  const wake = () => { find(); aim.classList.toggle('lock', !!hot); if (!live) { live = true; requestAnimationFrame(step); } };
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; if (!aim.classList.contains('on')) { cur.x = e.clientX - 15; cur.y = e.clientY - 15; aim.classList.add('on'); } mouse.x = e.clientX; mouse.y = e.clientY; wake(); }, { passive: true });
  addEventListener('scroll', () => aim.classList.contains('on') && wake(), { passive: true });
  addEventListener('pointerdown', () => { aim.classList.remove('shot'); void aim.offsetWidth; aim.classList.add('shot'); });
  root.addEventListener('pointerleave', () => aim.classList.remove('on'));
  aim.say = t => { if (tag.textContent !== t) tag.textContent = t; };
}
const aimSay = t => $('#aim').say?.(t);

/* ---------- hero: name, and the fingerprint scanner ---------- */
const hero = $('#top'), name = $('#name'), stage0 = $('#stage0'), scanBtn = $('#scan'), slog = $('#scanlog');
$$('.w', name).forEach(w => w.replaceChildren(...[...w.textContent].map(c => el('span', { className: 'l', textContent: c }))));
const letters = $$('.l', name), P = { x: -999, y: -999, in: false };
(async () => {
  try { await Promise.race([document.fonts.ready, sleep(900)]); } catch {}
  if (calm) return name.classList.add('in');
  const real = letters.map(l => l.textContent); letters.forEach(l => { l.style.width = l.getBoundingClientRect().width + 'px'; }); name.classList.add('in');
  for (let f = 0; f < 26; f++) { letters.forEach((l, i) => { const live = f < 7 + i * 1.5; l.textContent = live ? glyphs[Math.random() * glyphs.length | 0] : real[i]; l.classList.toggle('x', live); }); await sleep(46); }
  letters.forEach((l, i) => { l.textContent = real[i]; l.classList.remove('x'); l.style.width = ''; });
})();
hero.addEventListener('pointermove', e => { P.x = e.clientX; P.y = e.clientY; P.in = e.pointerType === 'mouse'; });
hero.addEventListener('pointerleave', () => { P.in = false; });
if (hover && !calm) letters.forEach(l => l.addEventListener('pointerenter', async () => {
  if (l.style.width || l.classList.contains('x')) return; const c = l.textContent; l.style.width = l.getBoundingClientRect().width + 'px';
  for (let i = 0; i < 7; i++) { l.textContent = glyphs[Math.random() * glyphs.length | 0]; l.classList.add('x'); await sleep(45); } l.textContent = c; l.classList.remove('x'); l.style.width = '';
}));
const Scan = { on: false, k: 0, back: 0 };
const startScan = () => {
  if (Scan.on || Points.revealTo) return; 
  if (!Points.ok || calm) { Points.revealTo = Points.ok ? 1 : 0; return matched(); }
  Scan.on = true; Scan.k = 0; scanBtn.textContent = 'Scanning';
};
const matched = () => {
  Scan.on = false; Points.scan.k = 0; Points.revealTo = Points.ok ? 1 : 0;
  slog.textContent = phone.matches ? 'Match. Hello, I\'m Joseph.' : 'Match: Ho Feng Sheng. Hello, I\'m Joseph.'; slog.classList.add('ok'); slog.parentElement.classList.add('met'); scanBtn.textContent = 'Hide my face'; capture('identity');
  clearTimeout(Scan.back); Scan.back = setTimeout(hide, 9000);
};
const hide = () => { clearTimeout(Scan.back); Points.revealTo = 0; slog.textContent = idle; slog.classList.remove('ok'); slog.parentElement.classList.remove('met'); scanBtn.textContent = 'Scan the fingerprint'; };
const idle = 'Identity locked'; slog.textContent = idle;
scanBtn.onclick = () => Points.revealTo ? hide() : startScan();
stage0.addEventListener('click', () => Points.revealTo ? hide() : startScan());
if (!Points.ok) { scanBtn.hidden = true; slog.textContent = ''; }
Points.hooks.push((t, dt) => {
  const r = stage0.getBoundingClientRect(); if (r.bottom < 0 && hero.getBoundingClientRect().bottom < 0) { Points.push.r = 0; if (Points.revealTo) hide(); return; }
  if (Scan.on) {
    Scan.k += dt / 1.7; const k = Scan.k < 0.5 ? Scan.k * 2 : 2 - Scan.k * 2;
    Points.scan.y = r.top + r.height * clamp(k, 0, 1); Points.scan.k = 1; slog.textContent = `Reading ${Math.round(clamp(Scan.k, 0, 1) * Points.count).toLocaleString('en')} points`;
    if (Scan.k >= 1) matched();
  }
  /* ridges of the fingerprint glow under the pointer like a UV lamp; the portrait is left alone */
  const lamp = P.in && P.x > r.left - 60 && !calm && !Scan.on && !Points.revealTo && Points.reveal < 0.05; Object.assign(Points.push, { x: P.x, y: P.y, r: lamp ? 95 : 0 });
});

/* ---------- who I am, one letter at a time ---------- */
{
  const four = [
    ['E', 'Extroverted', "I'm a quieter kind of E. I like being around people and I work well in a crew, but I don't need to be the loudest one there."],
    ['N', 'Intuitive', 'I like asking "what if". What if attackers trick the AI that is guarding you? AegisAI is my answer to that one.'],
    ['F', 'Feeling', 'I notice when someone is stuck. When newer interns joined Ventionex, I showed them how we test.'],
    ['J', 'Judging', 'I finish things. Test, report, ticket, fix, test again. Only then is it closed.'],
  ], say = i => { $('#fourtext').replaceChildren(el('b', { textContent: four[i][1] + '. ' }), four[i][2]); bs.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); };
  const bs = four.map(([a, name], i) => { const b = el('button', { textContent: a, title: name }); b.setAttribute('aria-label', name); b.onclick = () => say(i); if (hover) b.onpointerenter = () => say(i); return b; });
  $('#four').append(...bs); say(0);
}

/* ---------- the graduation photo: colour follows the pointer, a click floods the whole picture ---------- */
{
  const dev = $('#dev'); let full = false, rest;
  const put = e => { const r = dev.getBoundingClientRect(); dev.style.setProperty('--x', e.clientX - r.left + 'px'); dev.style.setProperty('--y', e.clientY - r.top + 'px'); };
  const shrink = () => { if (!full) dev.classList.remove('on'); };
  dev.addEventListener('pointerenter', e => { clearTimeout(rest); dev.classList.remove('tour'); put(e); dev.classList.add('on'); });
  dev.addEventListener('pointermove', put);
  dev.addEventListener('pointerleave', e => { clearTimeout(rest); rest = setTimeout(shrink, e.pointerType === 'mouse' ? 0 : 1500); });
  dev.onclick = e => { if (e.clientX) put(e); full = !full; dev.classList.toggle('full', full); dev.setAttribute('aria-pressed', full); };
  /* one pass of colour on arrival shows that the photo reacts */
  if (!calm) new IntersectionObserver((es, o) => { if (!es[0].isIntersecting) return; o.disconnect(); setTimeout(() => dev.classList.contains('on') || dev.classList.add('tour'), 1300); dev.addEventListener('animationend', () => dev.classList.remove('tour')); }, { threshold: 0.6 }).observe(dev);
}

/* ---------- transcripts and resume open on the page, the PDFs stay one click away ---------- */
{
  const docs = $('#docs'), files = { degree: ['Degree transcript', 'Transcript_Degree.pdf', 2, 'transcript-degree'], diploma: ['Diploma transcript', 'Transcript_Diploma.pdf', 2, 'transcript-diploma'], resume: ['Resume', 'Ho_Feng_Sheng_Resume.pdf', 1, 'resume'] };
  const tabs = Object.entries(files).map(([k, f]) => { const [a, ...more] = f[0].split(' '), b = el('button', {}, a, el('span', { className: 'lg', textContent: more.length ? ' ' + more.join(' ') : '' })); b.onclick = () => show(k); b.k = k; return b; }); $('#dtabs').append(...tabs);
  const show = k => { const [name, pdf, n, img] = files[k]; tabs.forEach(b => b.setAttribute('aria-pressed', b.k === k)); $('#dpdf').href = 'assets/' + pdf; $('#dpages').replaceChildren(...Array.from({ length: n }, (_, i) => el('img', { src: `assets/${img}-${i + 1}.webp`, alt: `${name}, page ${i + 1} of ${n}` }))); $('#dpages').classList.remove('big'); $('#dpages').scrollTo(0, 0); $('#dhint').textContent = 'Tap the page to zoom in'; };
  /* phones: a tap zooms in on that spot, another tap zooms out */
  const sheet = $('#dpages'); sheet.addEventListener('click', e => {
    const im = e.target.closest('img'); if (!im || !phone.matches) return;
    const r = im.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height, big = sheet.classList.toggle('big'); $('#dhint').textContent = big ? 'Drag to read, tap to zoom out' : 'Tap the page to zoom in';
    const q = im.getBoundingClientRect(), b = sheet.getBoundingClientRect(); sheet.scrollLeft += q.left + q.width * fx - b.left - b.width / 2; sheet.scrollTop += q.top + q.height * fy - b.top - b.height / 2;
  });
  window.openDoc = k => { $('#quick').close(); show(k); if (!docs.open) docs.showModal(); };
  $$('[data-doc]').forEach(b => b.addEventListener('click', e => { if (e.ctrlKey || e.metaKey) return; e.preventDefault(); openMenu(false); openDoc(b.dataset.doc); }));
  $('#dclose').onclick = () => docs.close(); $('#qclose').onclick = () => $('#quick').close();
  $$('[data-quick]').forEach(b => { b.onclick = () => $('#quick').showModal(); });
  $$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
}
if (!hover) $('#pianohint').textContent = 'ABRSM Grade 8 piano. Tap or slide along the keys, or brush across the strings. No sound? Turn off silent mode.';

/* ---------- projects ---------- */
const shots = [
  ['Overview', 'aegis-overview', 'Every system in one picture, with a timeline you can play back.'],
  ['Attack range', 'aegis-range', 'Twelve staged attacks to launch, watch and repair. Here, a full intrusion.'],
  ['Hijack the AI', 'aegis-hijack', 'Write a message that tries to trick the AI, and see the gateway refuse it.'],
  ['Live wall', 'aegis-wall', 'Password guessing from a public server log, read by the same rules.'],
];
$('#atabs').append(...shots.map(([label, file, cap], i) => {
  const b = el('button', { textContent: label }); b.setAttribute('aria-pressed', !i);
  b.onclick = () => { $$('#atabs button').forEach(x => x.setAttribute('aria-pressed', x === b)); const im = $('#aimg'); im.style.opacity = 0.15; const n = new Image(); n.onload = n.onerror = () => { im.src = n.src; im.alt = 'AegisAI: ' + cap; im.style.opacity = 1; }; n.src = `assets/${file}.webp`; $('#acap').textContent = cap; };
  return b;
}));
if (!calm && hover) $$('.tilt').forEach(s => {
  s.parentElement.addEventListener('pointermove', e => { const r = s.getBoundingClientRect(); s.style.transform = `perspective(1400px) rotateY(${((e.clientX - r.left) / r.width - 0.5) * 7}deg) rotateX(${(0.5 - (e.clientY - r.top) / r.height) * 6}deg)`; });
  s.parentElement.addEventListener('pointerleave', () => { s.style.transform = ''; });
});

/* ---------- detectify: my own scan page, with sample files ---------- */
{
  const noise = i => { const v = Math.sin(i * 91.7) * 43758.5; return v - Math.floor(v); }, F = 32;
  const why = {
    fakeV: ['Temporal inconsistencies detected across frames', 'Unnatural facial texture and blending artifacts', 'Inconsistent lighting and shadows over time'], realV: ['Consistent facial features and motion across frames', 'No significant pixel-level anomalies detected'],
    fakeI: ['Unusual skin texture and edge blending detected in facial regions.', 'Pixel-level artifacts suggest synthetic generation or heavy manipulation.'], realI: ['No strong signs of deepfake-style manipulation.'], filt: ['Strong visual distortion or filter-like effects were detected on the face.', 'Pixel-level structure suggests overlays or visual effects.'],
  };
  const samples = {
    video: [{ f: 'boss_needs_cash.mp4', v: 'bad', t: 'Deepfake Detected', m: 'Video likely manipulated (deepfake).', d: [0.8, 0.75, 0.85], y: why.fakeV, at: [0, -0.46] }, { f: 'team_update.mp4', v: 'good', t: 'No Deepfake Detected', m: 'Video appears authentic.', d: [0.2, 0.25, 0.15], y: why.realV }],
    image: [{ f: 'new_profile.png', v: 'bad', t: 'Deepfake Detected', m: 'Strong indicators of facial manipulation were detected.', d: [0.86, 0.5, 0.8], y: why.fakeI, at: [0, 0.1] }, { f: 'party_filter.jpg', v: 'mid', t: 'Filtered / Visually Manipulated', m: 'Strong signs of filters, but not classic face swapping.', d: [0.72, 0.55, 0.78], y: why.filt, ears: true }, { f: 'id_photo.jpg', v: 'good', t: 'Authentic Media', m: 'No strong signs of deepfake-style facial manipulation detected.', d: [0.18, 0.22, 0.16], y: why.realI }],
  };
  const stages = { video: ['Finding the face in every frame', 'Reading each frame', 'Comparing the frames over time'], image: ['Reading the photo', 'Measuring texture and light', 'Checking the pixels'] };
  let mode = 'video', file = null, state = 'idle', run = 0, f = 0, prog = 0, dragged = -99, vis = false;
  const cv = $('#head'), c = cv.getContext('2d'), drop = $('#drop'), msg = $('#dropmsg'), info = $('#frameinfo'), res = $('#dres'), range = $('#frame');
  const surf = (u, v) => {
    const w = v < 0 ? Math.sqrt(Math.max(0, 1 - Math.abs(v) ** 3.4)) * (0.86 - 0.34 * Math.abs(v) ** 1.5) : Math.sqrt(Math.max(0, 1 - v ** 2.9)) * (0.86 + 0.05 * Math.sin(v * 3.1)), a = u * 1.45;
    let z = Math.cos(a) * w * 0.95; z += 0.24 * Math.exp(-((u / 0.11) ** 2)) * Math.exp(-(((v + 0.12) / 0.17) ** 2)) + 0.07 * Math.exp(-((u / 0.5) ** 2)) * Math.exp(-(((v - 0.26) / 0.08) ** 2)) - 0.09 * Math.exp(-(((Math.abs(u) - 0.3) / 0.13) ** 2)) * Math.exp(-(((v - 0.1) / 0.09) ** 2)) + 0.05 * Math.exp(-((u / 0.25) ** 2)) * Math.exp(-(((v + 0.48) / 0.1) ** 2));
    return [Math.sin(a) * w, v * 1.16, z];
  };
  const ring2 = (cx, cy, rx, ry, n = 22) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * 6.2832; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; }), lines = [];
  for (let i = -6; i <= 6; i++) lines.push({ p: Array.from({ length: 41 }, (_, k) => [i / 6, k / 20 - 1]), w: 0.34 });
  for (let j = -9; j <= 9; j++) lines.push({ p: Array.from({ length: 41 }, (_, k) => [k / 20 - 1, j / 10]), w: 0.34 });
  [-1, 1].forEach(s => lines.push({ p: ring2(s * 0.3, 0.1, 0.13, 0.045), w: 1 }, { p: ring2(s * 0.3, 0.1, 0.035, 0.04, 12), w: 1 }, { p: Array.from({ length: 12 }, (_, k) => [s * (0.15 + k * 0.03), 0.23 + 0.045 * Math.sin(k / 11 * 3.1)]), w: 1 }));
  lines.push({ p: ring2(0, -0.46, 0.2, 0.06), w: 1 }, { p: Array.from({ length: 14 }, (_, k) => [-0.19 + k * 0.0292, -0.46 + 0.012 * Math.sin(k * 0.9)]), w: 1 }, { p: [[-0.1, -0.12], [-0.08, -0.18], [-0.03, -0.17], [0, -0.2], [0.03, -0.17], [0.08, -0.18], [0.1, -0.12]], w: 1 }, { p: [[0.05, 0.14], [0.045, 0.02], [0.06, -0.1]], w: 0.6 });
  const edited = i => !!file?.at && (mode === 'image' || (i >= 17 && i <= 24)), known = () => state === 'done';
  const draw = (t = 0) => {
    const W = cv.clientWidth, H = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!W) return; if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H); if (!file) return;
    const fr = Math.round(f) % F, yaw = mode === 'video' ? Math.sin(f / F * 6.2832) * 0.55 : -0.22, cy = Math.cos(yaw), sy = Math.sin(yaw), R = Math.min(H * 0.4, W * 0.46), b = edited(fr), [eu, ev] = file.at || [0, 0], wide = mode === 'image' ? 0.62 : 0.34;
    const at = ([u, v]) => { let [x, y, z] = surf(u, v); const near = b ? Math.exp(-(((u - eu) / wide) ** 2 + ((v - ev) / 0.2) ** 2)) : 0; if (near > 0.02) { const q = Math.floor(v * 14) + fr * 7; x += (noise(q) - 0.5) * 0.22 * near; y += (noise(q + 9) - 0.5) * 0.06 * near; } return [W / 2 + (x * cy + z * sy) * R, H / 2 - y * R, -x * sy + z * cy, near]; };
    for (const l of lines) for (let i = 1; i < l.p.length; i++) {
      const a = at(l.p[i - 1]), e = at(l.p[i]), z = (a[2] + e[2]) / 2; if (z < -0.12) continue; const n = known() ? Math.max(a[3], e[3]) : 0;
      c.strokeStyle = n > 0.3 ? `rgba(255,86,71,${0.45 + 0.5 * l.w})` : `rgba(255,190,150,${l.w * clamp(z + 0.45, 0.1, 1)})`; c.lineWidth = l.w > 0.5 ? 1.8 : 1; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(e[0], e[1]); c.stroke();
    }
    if (file.ears) { c.strokeStyle = known() ? '#facc15' : '#ffbe96'; c.lineWidth = 2; [-1, 1].forEach(s => { const a = at([s * 0.62, 0.72]), e = at([s * 0.2, 0.9]), m = [(a[0] + e[0]) / 2 + s * R * 0.12, Math.min(a[1], e[1]) - R * 0.34]; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(m[0], m[1]); c.lineTo(e[0], e[1]); c.stroke(); }); }
    if (known() && b) { const m = at(file.at), s = R * (mode === 'image' ? 0.62 : 0.36); c.strokeStyle = '#ff5647'; c.lineWidth = 2; c.strokeRect(m[0] - s, m[1] - s * 0.55, s * 2, s * 1.1); }
    if (state === 'busy') { const y = H * (0.5 - 0.46 * Math.cos(prog * 15)); const g = c.createLinearGradient(0, y - 34, 0, y); g.addColorStop(0, '#f9731600'); g.addColorStop(1, '#f9731655'); c.fillStyle = g; c.fillRect(0, y - 34, W, 34); c.fillStyle = '#f97316'; c.fillRect(0, y, W, 2); }
  };
  const bars = Array.from({ length: F }, () => el('i')); $('#bars').append(...bars);
  const setF = (v, hand) => {
    f = v; const i = Math.round(f) % F; range.value = i; bars.forEach((x, k) => x.classList.toggle('now', k === i));
    if (known()) { info.textContent = mode === 'image' ? '' : edited(i) ? `Frame ${i + 1}: the mouth does not match` : `Frame ${i + 1}: nothing unusual`; info.classList.toggle('bad', edited(i)); range.setAttribute('aria-valuetext', info.textContent); }
    if (hand) dragged = performance.now(); draw();
  };
  range.oninput = () => setF(+range.value, true);
  const icon = { bad: 'M8 8l8 8M16 8l-8 8', good: 'M7.5 12.5l3 3 6-7', mid: 'M12 7v6M12 16.5v.5' };
  const tray = () => $('#tray').replaceChildren(...samples[mode].map(s => { const b = el('button', { textContent: s.f }); b.setAttribute('aria-pressed', file === s); grabbable(b, s); return b; }));
  const reset = () => { run++; file = null; state = 'idle'; f = 0; msg.hidden = false; drop.className = 'drop'; info.textContent = ''; info.classList.remove('bad'); $('#barbox').hidden = true; res.replaceChildren(el('p', { className: 'dhint', textContent: mode === 'video' ? 'One of these two clips is fake. Scan both, then drag along the frames to see where it slips.' : 'One photo is fake, one only has a filter, and one is real. Detectify tells them apart.' })); tray(); draw(); };
  const scan = async s => {
    const me = ++run; file = s; state = 'busy'; f = 0; prog = 0; msg.hidden = true; drop.className = 'drop busy'; info.classList.remove('bad'); $('#barbox').hidden = true; tray();
    const bar = el('i'), line = el('p', { className: 'dstep' }); res.replaceChildren(el('p', { className: 'dt1', textContent: `Analyzing ${mode}...` }), el('div', { className: 'dbarline' }, bar), line);
    const t0 = performance.now(), T = calm ? 300 : 2600;
    while (prog < 1) { prog = Math.min(1, (performance.now() - t0) / T); bar.style.width = prog * 100 + '%'; line.textContent = stages[mode][Math.min(2, prog * 3 | 0)]; if (mode === 'video') f = (prog * 20) % F; draw(); await new Promise(r => setTimeout(r, 30)); if (me !== run) return; }
    state = 'done'; drop.className = 'drop ' + s.v; $('#barbox').hidden = mode === 'image';
    bars.forEach((b, i) => { b.style.height = 12 + (edited(i) ? 62 + 22 * noise(i + 3) : 8 + 17 * noise(i)) + '%'; b.className = edited(i) ? 'bad' : ''; });
    const again = el('button', { className: 'dagain', textContent: `Analyze Another ${mode === 'video' ? 'Video' : 'Image'}` }); again.onclick = reset;
    const head = el('div', { className: 'dverd ' + s.v }); head.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="${icon[s.v]}"/></svg>`; head.append(el('p', {}, el('b', { textContent: s.t }), s.m));
    const meters = el('div', { className: 'dmet' }, ...['Facial Texture Analysis', 'Lighting & Shadow Check', 'Pixel-Level Artifacts'].map((n, i) => { const b = el('i'); b.style.width = s.d[i] * 100 + '%'; return el('p', {}, n, el('span', {}, b)); }));
    res.replaceChildren(head, meters, el('p', { className: 'dwhy', textContent: 'Why this result?' }), el('ul', {}, ...s.y.map(x => el('li', { textContent: x }))), again);
    setF(mode === 'video' && s.at ? 20 : 0, true);
  };
  /* a file can be dragged onto the box, or just pressed */
  function grabbable(b, s) {
    let st = null, ghost = null;
    b.onclick = () => { if (b.moved) { b.moved = false; return; } scan(s); };
    b.onpointerdown = e => { if (e.pointerType !== 'mouse') return; st = [e.clientX, e.clientY]; b.moved = false; b.setPointerCapture(e.pointerId); };
    b.onpointermove = e => { if (!st) return; if (!ghost && Math.hypot(e.clientX - st[0], e.clientY - st[1]) > 8) { ghost = el('div', { className: 'ghost', textContent: s.f }); document.body.append(ghost); b.moved = true; } if (ghost) { ghost.style.transform = `translate(${e.clientX + 12}px,${e.clientY + 10}px)`; drop.classList.toggle('over', over(e)); } };
    const over = e => { const r = drop.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; };
    b.onpointerup = b.onpointercancel = e => { if (ghost) { ghost.remove(); ghost = null; drop.classList.remove('over'); if (e.type === 'pointerup' && over(e)) scan(s); } st = null; };
  }
  $$('#dtmode button').forEach(b => { b.onclick = () => { mode = b.dataset.m; $$('#dtmode button').forEach(x => x.setAttribute('aria-pressed', x === b)); reset(); }; });
  $$('#dttabs button').forEach(b => { b.onclick = () => { $$('#dttabs button').forEach(x => { x.setAttribute('aria-pressed', x === b); $('#dt-' + x.dataset.t).hidden = x !== b; }); draw(); fit(); }; });
  new IntersectionObserver(es => { vis = es[0].isIntersecting; }).observe(cv);
  let was = performance.now(); const loop = t => { requestAnimationFrame(loop); const dt = Math.min(0.1, (t - was) / 1000); was = t; if (vis && !calm && known() && mode === 'video' && t - dragged > 3500) setF((f + dt * 5) % F); }; requestAnimationFrame(loop);
  addEventListener('resize', () => draw()); reset();

  /* the quiz, with the questions from the app */
  const qs = [
    ['What is a deepfake?', ['AI-generated synthetic media that appears authentic', 'A type of social media filter', 'A video editing software', 'A photography technique'], "AI can copy a person's face or voice well enough to fool people who know them."],
    ['Which technology is mainly used to create deepfakes?', ['Deep learning neural networks', 'Blockchain', 'Cloud computing', 'Virtual reality'], 'Neural networks learn a face from examples, then draw it doing something new.'],
    ['What is a common sign of a deepfake video?', ['Unnatural blinking or facial movements', 'High video quality', 'Clear audio', 'Bright lighting'], 'Movement is hard to fake. That is why my video model compares frames over time.'],
    ['Why are deepfakes a security threat?', ['They can be used for impersonation, fraud and misinformation', 'They use too much bandwidth', 'They are too expensive to create', 'They require special equipment'], 'A call from your boss asking for cash is much harder to doubt when it looks like your boss.'],
  ];
  const Q = $('#dt-quiz'); let qi = 0, pts = 0;
  const ask = () => {
    if (qi === qs.length) { const b = el('button', { className: 'dagain', textContent: 'Try again' }); b.onclick = () => { qi = pts = 0; ask(); }; return Q.replaceChildren(el('p', { className: 'dth', textContent: `You scored ${pts} of ${qs.length}` }), el('p', { className: 'dhint', textContent: pts === qs.length ? 'You would be hard to fool.' : 'Now you know what to look for.' }), b); }
    const [q, os, exp] = qs[qi], order = os.map((o, i) => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]), bar = el('i'), out = el('div', { className: 'dexp' }); bar.style.width = (qi + 1) / qs.length * 100 + '%'; out.setAttribute('aria-live', 'polite');
    const bs = order.map(i => { const b = el('button', { textContent: os[i] }); b.onclick = () => { if (out.children.length) return; if (!i) pts++; b.classList.add(i ? 'no' : 'yes'); bs[order.indexOf(0)].classList.add('yes'); const n = el('button', { className: 'dagain', textContent: qi < qs.length - 1 ? 'Next question' : 'See my score' }); n.onclick = () => { qi++; ask(); }; out.append(el('p', {}, el('b', { textContent: i ? 'Not quite. ' : 'Correct. ' }), exp), n); }; return b; });
    Q.replaceChildren(el('p', { className: 'dq' }, el('span', { textContent: `Question ${qi + 1} of ${qs.length}` }), el('b', { textContent: `Score: ${pts}` })), el('div', { className: 'dbarline' }, bar), el('p', { className: 'dth', textContent: q }), el('div', { className: 'dopts' }, ...bs), out);
  };
  ask();
}

/* ---------- Ventionex: break a made-up app, raise the ticket, retest the fix ---------- */
const S = { i: 0, role: 'admin', age: 90, name: '<img src=x onerror=steal()>', codes: 120, busy: 0 };
const fixed = Array(5).fill(false), found = Array(5).fill(false), retested = Array(5).fill(false);
const seg = (label, opts, get, set) => { const g = el('div', { className: 'seg' }); g.setAttribute('role', 'group'); g.setAttribute('aria-label', label); opts.forEach(([v, t]) => { const b = el('button', { textContent: t }); b.setAttribute('aria-pressed', get() === v); b.onclick = () => { set(v); $$('button', g).forEach(x => x.setAttribute('aria-pressed', x === b)); drawReq(); }; g.append(b); }); return [el('span', { textContent: label }), g]; };
const slide = (id, label, max, get, set, text) => { const o = el('output', { textContent: text() }), r = el('input', { type: 'range', min: 1, max, value: get(), id }); r.setAttribute('aria-label', label); r.oninput = () => { set(+r.value); o.textContent = text(); drawReq(); }; return [r, o]; };
const flaws = [
  { name: 'Permission bypass', sev: 'Critical', bug: 'A viewer can make themselves an admin', want: 'The server takes the role from the session, never from the browser',
    brief: 'You are signed in as a viewer, and only admins may change roles. But the browser tells the server who is asking. What if it lies?',
    ctl: () => seg('Tell the server I am', [['viewer', 'a viewer'], ['admin', 'an admin']], () => S.role, v => { S.role = v; }),
    req: () => `POST /api/users/42/role\nCookie: session=viewer-7f3a\n\n{ "requestedBy": "[[${S.role}]]",\n  "newRole": "admin" }`,
    run: f => f ? ['403 Forbidden\n\n{ "error": "This account\n  cannot change roles" }', 'safe', 'The fix holds.', 'The server now ignores what the browser claims and looks up the role itself.']
      : S.role === 'admin' ? ['200 OK\n\n{ "user": 42,\n  "role": "[[admin]]" }', 'hit', 'You just made yourself an admin.', 'The server trusted a value that the browser controls. Write it up so the developers can fix it.']
      : ['403 Forbidden\n\n{ "error": "Admins only" }', '', 'Refused, as it should be.', 'Now tell the server you are an admin.'] },
  { name: 'Code flooding', sev: 'High', bug: 'One-time codes can be requested without limit, and all of them work', want: 'A new code cancels the old one, with a wait before the next request',
    brief: 'Signing in needs a six-digit code sent by text. You can press Resend as often as you like. What does that get you?',
    ctl: () => slide('codes', 'Number of codes to request', 200, () => S.codes, v => { S.codes = v; }, () => `${S.codes} ${S.codes === 1 ? 'code' : 'codes'}`),
    req: () => `POST /api/login/resend   [[x ${S.codes}]]\n\n{ "email": "mara@example.com" }`,
    run: f => S.codes < 20 ? [`200 OK\n\n{ "sent": ${S.codes} }`, '', 'That could be someone with bad reception.', 'Ask for a lot more codes and see whether anything stops you.']
      : f ? [`Request 1         200 Code sent\nRequests 2 to ${S.codes}   429 Please wait\n\nOnly the newest code works`, 'safe', 'The fix holds.', 'One code at a time, one minute apart. Mara gets her phone back too.']
      : [`200 OK\n\n{ "sent": ${S.codes},\n  "stillValid": [[${S.codes}]] }`, 'hit', 'Every code you asked for still works.', `One random guess now has a 1 in ${Math.round(1e6 / S.codes).toLocaleString('en')} chance instead of 1 in 1,000,000. Raise a ticket.`] },
  { name: 'Expired token', sev: 'High', bug: 'Sign-in tokens keep working after they expire', want: 'The server checks the expiry time on every request',
    brief: 'A sign-in token should stop working after 15 minutes. You found an old one on a shared computer. Choose its age and use it.',
    ctl: () => slide('age', 'Token age in minutes', 120, () => S.age, v => { S.age = v; }, () => `${S.age} minutes old`),
    req: () => `GET /api/reports\nAuthorization: Bearer eyJhbG...\n\nissued  [[${S.age} min ago]]\nexpires after 15 min`,
    run: f => S.age <= 15 ? ['200 OK\n\n{ "reports": 12 }', '', 'That token is still valid.', 'This is normal. Make it older than 15 minutes and try again.']
      : f ? ['401 Unauthorized\n\n{ "error": "Token expired" }', 'safe', 'The fix holds.', 'A stolen token is now worthless within minutes.']
      : ['200 OK\n\n{ "reports": [[12]] }', 'hit', `A token from ${S.age} minutes ago still works.`, 'The expiry time was written in the token, but nobody checked it. Raise a ticket.'] },
  { name: 'Password guessing', sev: 'High', bug: 'No limit on sign-in attempts', want: 'Five attempts, then a wait that grows with each failure',
    brief: 'Attackers try long lists of common passwords. Send 20 guesses within a few seconds and see whether anyone stops you.',
    ctl: () => [el('span', { textContent: '20 guesses for one account' })],
    req: () => `POST /api/login   [[x 20]]\n\n{ "email": "mara@example.com",\n  "password": "..." }`,
    steps: f => Array.from({ length: 20 }, (_, i) => f && i >= 5 ? '429' : '401'),
    run: f => f ? ['Guesses 1 to 5    401 Wrong password\nGuesses 6 to 20   429 Too many attempts\n\nTry again in 15 minutes', 'safe', 'The fix holds.', 'A limit per account turns minutes of guessing into years.']
      : ['Guesses 1 to 20   401 Wrong password\n\n[[20 of 20 were checked]]', 'hit', 'Nobody stopped you.', 'Each guess was wrong, but you could send a million more. Raise a ticket.'] },
  { name: 'Stored XSS', sev: 'Critical', bug: 'Code in a location name runs for everyone who opens the map', want: 'Names are escaped and shown as plain text',
    brief: 'Places on the site map have names, and everyone who opens the map sees them. Save a name that contains code instead of words.',
    ctl: () => { const t = el('input', { type: 'text', value: S.name, maxLength: 90, id: 'rname', spellcheck: false, autocomplete: 'off' }); t.setAttribute('aria-label', 'Location name'); t.oninput = () => { S.name = t.value; drawReq(); }; return [t]; },
    req: () => `POST /api/locations\n\n{ "name": "[[${S.name}]]" }`,
    run: f => { const code = /<\s*[a-z!/]|javascript:/i.test(S.name); return !code ? [`201 Created\n\nAn admin opens the map and sees:\n${S.name}`, '', 'Just an ordinary name.', 'Put an HTML tag in it, such as <img src=x onerror=steal()>.']
      : f ? [`201 Created\n\nAn admin opens the map and sees:\n${S.name}`, 'safe', 'The fix holds.', 'The browser prints the tag as text and runs nothing.']
      : ['201 Created\n\nAn admin opens the map.\n[[Your code runs in the admin\'s browser]]', 'hit', 'Your code ran as the admin.', 'The page put your text straight into its HTML. Raise a ticket. This is a simulation, so nothing ran here.']; } },
];
const paint = (pre, str) => pre.replaceChildren(...str.split(/\[\[|\]\]/).map((t, i) => i % 2 ? el('mark', { textContent: t }) : t));
const drawReq = () => paint($('#req'), flaws[S.i].req());
const say = (a, b) => $('#verdict').replaceChildren(el('b', { textContent: a }), b);
const picks = flaws.map((f, i) => { const b = el('button', {}, f.name, el('i')); b.onclick = () => open(i); return b; });
$('#pick').append(...picks);
const mark = () => {
  const i = S.i;
  picks.forEach((b, k) => { b.setAttribute('aria-pressed', k === i); b.classList.toggle('f', found[k]); b.classList.toggle('r', retested[k]); b.setAttribute('aria-label', `${flaws[k].name}${retested[k] ? ', fixed and retested' : found[k] ? ', found' : ''}`); });
  $('#ticket').hidden = !found[i] || fixed[i]; $('#ticket').classList.toggle('solid', found[i] && !fixed[i]); $('#send').classList.toggle('solid', !found[i] || fixed[i]);
  $('#send').textContent = retested[i] ? 'Send it again' : fixed[i] ? 'Retest the fix' : found[i] ? 'Send it again' : 'Send the attack';
  if (retested.every(Boolean)) capture('patched');
  score();
};
const card = (i, st) => { const f = flaws[i], t = $('#tick'); t.hidden = false; t.replaceChildren(el('p', { className: 'tid' }, el('b', { textContent: `DEMO-${101 + i}` }), el('span', { className: 'sev', textContent: f.sev }), el('span', { className: 'st' + (st > 1 ? ' ok' : ''), textContent: ['Open', 'With the developers', 'Fixed, ready to retest', 'Closed'][st] })), el('p', { className: 'bug', textContent: f.bug }), el('p', { textContent: 'Suggested fix: ' + f.want + '.' })); };
const open = i => { S.i = i; S.busy++; const f = flaws[i]; $('#brief').textContent = f.brief; $('#ctl').replaceChildren(...f.ctl()); drawReq(); $('#res').textContent = 'Nothing sent yet.'; $('#tick').hidden = true; if (fixed[i]) card(i, retested[i] ? 3 : 2); say(retested[i] ? 'This one is closed.' : fixed[i] ? 'The developers say it is fixed.' : 'Your move.', retested[i] ? 'Pick another flaw, or send the attack again.' : fixed[i] ? 'Send the same attack again to make sure.' : 'Send the attack and read what comes back.'); mark(); };
$('#ticket').onclick = async () => {
  const i = S.i, me = ++S.busy, nap = ms => calm ? 0 : sleep(ms); $('#ticket').hidden = true;
  card(i, 0); say('Ticket raised.', 'It has what a developer needs: the problem, how serious it is, and a way to fix it.'); await nap(900); if (me !== S.busy) return mark();
  card(i, 1); await nap(1100); if (me !== S.busy) return mark();
  fixed[i] = true; card(i, 2); $('#res').textContent = 'Nothing sent since the fix.'; say('The developers say it is fixed.', 'That is only a claim until someone retests it. Send the same attack again.'); mark();
};
$('#send').onclick = async () => {
  const i = S.i, f = flaws[i], on = fixed[i], me = ++S.busy, res = $('#res');
  if (f.steps && !calm) { let t = ''; for (const [n, s] of f.steps(on).entries()) { t += s + (n % 7 === 6 ? '\n' : '  '); res.textContent = t; await sleep(65); if (me !== S.busy) return; } }
  else if (!calm) { res.textContent = 'Sending...'; await sleep(320); if (me !== S.busy) return; }
  const [out, kind, a, b] = f.run(on); paint(res, out); say(a, b);
  if (kind === 'hit') { found[i] = true; res.classList.remove('hit'); void res.offsetWidth; res.classList.add('hit'); }
  if (kind === 'safe' && found[i]) { retested[i] = true; card(i, 3); }
  mark();
};

/* ---------- Getright: make the data, the API and the requirements right ---------- */
const doneG = Array(3).fill(false), bench = $('#taskbench');
const vG = (a, b) => $('#gverdict').replaceChildren(el('b', { textContent: a }), b);
const finish = i => { if (!doneG[i]) { doneG[i] = true; tBtns[i].classList.add('f'); } score(); if (doneG.every(Boolean)) capture('checked'); };
const tasks = [
  { name: 'Clean the data', make() {
    const list = [['Mon 09:00  Hall A  Daniel', 0], ['Mon 09:00  Hall B  Aina', 1], ['Mon 14:00  Hall A  Priya', 0], ['Tue 09:00  Hall A  Wei', 2], ['Tue 09:00  Hall B  Wei', 2], ['Tue 14:00  Hall A  Kumar', 3], ['Tue 14:00  Hall B  Aina', 0]], hit = new Set();
    const tell = { 1: ['Aina is teaching then.', 'Networks runs on Monday at 09:00, so she cannot watch an exam.'], 2: ['Wei is in two halls at once.', 'The system would have accepted both.'], 3: ['Nobody called Kumar works here.', 'The name is not on the lecturer list, so it is a typo or an old record.'] };
    const rows = list.map(([t, k]) => { const b = el('button', { textContent: t }); b.onclick = () => { if (!k) { b.classList.add('no'); return vG('That one is fine.', 'Compare the name, the day and the time with the lecturer timetable.'); } rows.forEach((r, j) => { if (list[j][1] === k) r.className = 'got'; }); hit.add(k); if (hit.size === 3) { finish(0); vG('All three clashes found.', 'I did this by hand with real timetables, staff lists and module records, before they went into the system.'); } else vG(...tell[k]); }; return b; });
    bench.replaceChildren(el('p', { className: 'brief', textContent: 'It is exam week. The invigilator list has to agree with the timetable before it goes into the system. Press the three entries that clash.' }),
      el('div', { className: 'panes' }, el('div', {}, el('h3', { className: 'ph', textContent: 'Lecturer timetable' }), el('pre', { textContent: 'Mon 09:00  Aina    Networks\nMon 14:00  Daniel  Databases\nTue 09:00  Priya   Java\nTue 14:00  Wei     Statistics\n\nLecturers:\nAina, Daniel, Priya, Wei' })), el('div', {}, el('h3', { className: 'ph', textContent: 'Invigilator list' }), el('div', { className: 'log' }, ...rows))), el('p', { className: 'verdict', id: 'gverdict' }));
    vG('Your move.', 'Nobody can teach and watch an exam at the same time.');
  } },
  { name: 'Test the API', make() {
    const cs = [
      ['POST /invigilators\n\n{ "name": "Priya",\n  "slot": "Mon 14:00" }', 'Adds the person and answers 201.', '201 Created\n\n{ "id": 31, "name": "Priya" }', true, 'It does what the manual says.'],
      ['POST /invigilators\n\n{ "name": "Priya",\n  "slot": "Mon 14:00" }', 'Refuses anyone who is already booked for that slot.', '201 Created\n\n{ "id": 32, "name": "Priya" }', false, 'Priya is now booked twice. The green 201 hides it.'],
      ['GET /exams?week=42', 'Lists every exam that week. Week 42 has six.', '200 OK\n\n{ "week": 42, "count": 5 }', false, 'One exam is missing. A 200 only means the server answered, not that it was right.'],
      ['DELETE /exams/99', 'Answers 404 when the exam does not exist.', '404 Not Found\n\n{ "error": "No exam 99" }', true, 'An error can be the correct answer.'],
    ]; let n = 0, right = 0;
    const req = el('pre'), resp = el('pre', { textContent: 'Nothing sent yet.' }), man = el('p', { className: 'man' }), sendB = el('button', { className: 'btn solid', textContent: 'Send request' }), P1 = el('button', { className: 'btn', textContent: 'Pass' }), F1 = el('button', { className: 'btn', textContent: 'Fail' });
    resp.setAttribute('aria-live', 'polite'); const lock = on => { P1.disabled = F1.disabled = on; }, show = () => { const c = cs[n]; req.textContent = c[0]; resp.textContent = 'Nothing sent yet.'; man.replaceChildren(el('b', { textContent: `Test ${n + 1} of 4. The manual says: ` }), c[1]); sendB.hidden = false; sendB.textContent = 'Send request'; lock(true); };
    sendB.onclick = () => { if (sendB.textContent === 'Next test') return show(); if (sendB.textContent === 'Start again') { n = right = 0; return show(); } resp.textContent = cs[n][2]; sendB.hidden = true; lock(false); vG('Does it match the manual?', 'Mark it pass or fail.'); };
    const judge = v => { const c = cs[n], ok = v === c[3]; if (ok) right++; lock(true); sendB.hidden = false; n++; if (n === 4) { sendB.textContent = 'Start again'; if (right === 4) finish(1); vG(right === 4 ? 'Four out of four.' : `${right} out of 4.`, `${c[4]} ${right === 4 ? 'I ran checks like these in Postman.' : 'Start again and compare each answer with the manual.'}`); } else { sendB.textContent = 'Next test'; vG(ok ? 'Right.' : 'Look again.', c[4]); } };
    P1.onclick = () => judge(true); F1.onclick = () => judge(false);
    bench.replaceChildren(el('p', { className: 'brief', textContent: 'The user manual says how the system should behave. Send each request, compare the answer with the manual, and mark it.' }), man,
      el('div', { className: 'panes' }, el('div', {}, el('h3', { className: 'ph', textContent: 'Request' }), req), el('div', {}, el('h3', { className: 'ph', textContent: 'Response' }), resp)), el('div', { className: 'act' }, sendB, P1, F1), el('p', { className: 'verdict', id: 'gverdict' }));
    show(); vG('Your move.', 'Send the first request.');
  } },
  { name: 'Report the bug', make() {
    const cs = [
      ['The exam list for week 42 is one exam short.', [['The exam list is wrong.', 0, 'Wrong how? A developer would have to find the problem again before fixing it.'], ['Week 42: Databases, Tuesday 09:00, is in the timetable but not in the exam list. Expected six exams, got five.', 1, 'It says where, what was expected and what happened.'], ['Please rebuild the exam page.', 0, 'That asks for a big change and never says what is broken.']]],
      ['Two people have the same hall at the same time.', [['Book Hall A for Monday 14:00, then book it again under another name. The second booking is accepted. It should be refused.', 1, 'Anyone can follow the steps and see it happen.'], ['Halls sometimes get double booked.', 0, '"Sometimes" means nobody can repeat it, so nobody can prove it is fixed.'], ['Staff should be more careful with bookings.', 0, 'People slip. The system should not let it happen.']]],
      ["A lecturer can open marks for a module they don't teach.", [['Security problem on the marks page!!!', 0, 'Loud, but it tells nobody what to do.'], ['Hide the marks page from the menu.', 0, 'Anyone who knows the address can still open it. I later tested for exactly this kind of flaw.'], ['Sign in as a Java lecturer and open the Networks marks. They load. Access should be refused. High priority.', 1, 'Steps, result, expected result and how urgent it is.']]],
    ]; let n = 0;
    const quote = el('p', { className: 'quote' }), box = el('div', { className: 'opts' }), next = el('button', { className: 'btn solid', textContent: 'Next bug', hidden: true });
    const show = () => { next.hidden = true; quote.textContent = cs[n][0]; box.replaceChildren(...cs[n][1].map(([t, ok, w]) => { const b = el('button', { textContent: t }); b.onclick = () => { if (!next.hidden || $('.yes', box)) return; b.classList.add(ok ? 'yes' : 'no'); if (!ok) return vG('A developer would have to guess.', w); if (++n === 3) { finish(2); vG('All three reported.', w + ' A clear report saves everyone a second round.'); } else { next.hidden = false; vG('That one can be fixed.', w); } }; return b; })); };
    next.onclick = () => { show(); vG('Your move.', 'Pick the report a developer can act on.'); };
    bench.replaceChildren(el('p', { className: 'brief', textContent: 'You found three bugs while testing the exam system. Pick the report that a developer can fix without asking you anything.' }), quote, box, el('div', { className: 'act' }, next), el('p', { className: 'verdict', id: 'gverdict' }));
    show(); vG('Your move.', 'Which report would you send?');
  } },
];
const tBtns = tasks.map((t, i) => { const b = el('button', { className: 'one' }, t.name, el('i')); b.onclick = () => openTask(i); return b; }); $('#tasks').append(...tBtns);
const openTask = i => { tBtns.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); tasks[i].make(); $('#gverdict').setAttribute('aria-live', 'polite'); };

/* ---------- defend: one line in each log is the intruder ---------- */
const cases = [
  { name: 'Sign-in log', brief: 'Four successful and failed sign-ins on a Tuesday morning. Pick the line that should worry you.', bad: 3,
    log: ['09:14  mara    signed in        Kuala Lumpur', '09:16  daniel  wrong password   Johor Bahru', '09:17  daniel  signed in        Johor Bahru', '09:21  mara    signed in        Warsaw'],
    hit: ['Impossible travel.', 'Mara was in Kuala Lumpur seven minutes earlier. Someone else has the password: end both sessions, reset it, and check what the Warsaw one touched.'],
    miss: ['', 'One wrong password and then the right one, from the usual city. That is just a typo.', 'The usual city, right after a typo. Nothing odd here.'], first: 'A normal morning sign-in, but remember where it came from.' },
  { name: 'Web server log', brief: 'Requests to an online shop. One of them took far more than it should have.', bad: 2,
    log: ["GET  /search?q=o'brien+shoes          200    4 KB", 'POST /login                           401    1 KB', "GET  /product?id=18'+OR+'1'='1        200  912 KB", 'GET  /product?id=18                   200    6 KB'],
    hit: ['SQL injection, and it worked.', 'The added condition is always true, so the shop answered with every product row instead of one. The size gives it away. The fix is a parameterised query.'],
    first: "An apostrophe can look suspicious, but this is only a customer searching for O'Brien.", miss: ['', 'One failed sign-in. Worth counting, not worth waking anyone.', '', 'The same page asked for politely. Compare its size with the others.'] },
  { name: 'Night traffic', brief: 'Data leaving machines between two and three in the morning. Three of these happen every night.', bad: 2,
    log: ['02:00  backup-01     to  backup vault      41 GB', '02:10  database-01   to  database-02      2.1 GB', '02:13  reception-pc  to  203.0.113.50     6.4 GB', '02:20  laptop-22     to  update server    310 MB'],
    hit: ['Data is being stolen.', 'A reception computer has no reason to send 6 GB to an unknown address at night. Cut it off from the network first, then find out what left.'],
    first: 'The biggest number, but backups are supposed to be big.', miss: ['', 'One database copying itself to its twin. Routine.', '', 'A laptop talking to the update server. Healthy, in fact.'] },
  { name: 'Programs started', brief: 'What opened what on an office laptop. One program had no business starting the other.', bad: 2,
    log: ['explorer.exe   started  chrome.exe', 'services.exe   started  svchost.exe', 'winword.exe    started  powershell.exe -enc SQBFAFgA', 'explorer.exe   started  outlook.exe'],
    hit: ['A booby-trapped document.', 'Word does not need PowerShell, least of all with a scrambled command. Someone opened a malicious file: isolate the laptop and keep the document as evidence.'],
    first: 'The user opened a browser. Fine.', miss: ['', 'Windows starting its own service. It looks technical, and it is normal.', '', 'The user opened their email. Fine.'] },
];
const caught = Array(4).fill(false); let ci = 0, side = 'A';
const cBtns = cases.map((k, i) => { const b = el('button', { className: 'one' }, k.name, el('i')); b.onclick = () => openCase(i); return b; }); $('#cases').append(...cBtns);
const openCase = i => {
  ci = i; const k = cases[i]; $('#cbrief').textContent = k.brief; cBtns.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
  $('#log').replaceChildren(...k.log.map((t, j) => { const b = el('button', { textContent: t }); if (caught[i] && j === k.bad) b.className = 'got'; b.onclick = () => judge(j, b); return b; }));
  verdict(caught[i] ? k.hit : ['Your shift.', 'Read all four lines before you choose.']);
};
const verdict = ([a, b]) => $('#cverdict').replaceChildren(el('b', { textContent: a }), b);
const judge = (j, b) => {
  const k = cases[ci]; $$('#log button').forEach(x => x.classList.remove('no'));
  if (j !== k.bad) { b.classList.add('no'); return verdict(['False alarm.', j ? k.miss[j] : k.first]); }
  b.className = 'got'; caught[ci] = true; cBtns[ci].classList.add('f'); verdict(k.hit); score(); if (caught.every(Boolean)) capture('watcher');
};
const rigs = { A: ['#attack', '#sideA', 'At Ventionex my job was to attack the platform before anyone else did. Find the flaw, raise a ticket, then retest the fix.'], G: ['#check', '#sideG', "At Getright I worked on a university's exam project, checking its data and testing its system. Here is a small version of that."], D: ['#defend', '#sideD', "I was selected for APU's SOC Elite Programme, which trains people to watch over a network. One line in each log is the intruder."] };
const setSide = s => { side = s; for (const k in rigs) { $(rigs[k][0]).hidden = k !== s; $(rigs[k][1]).setAttribute('aria-pressed', k === s); } $('#about').textContent = rigs[s][2]; score(); };
for (const k in rigs) $(rigs[k][1]).onclick = () => setSide(k);
$$('[data-lab]').forEach(b => { b.onclick = () => { setSide(b.dataset.lab); $('#lab').scrollIntoView(); }; });
function score() {
  const a = found.filter(Boolean).length, b = retested.filter(Boolean).length, c = caught.filter(Boolean).length, g = doneG.filter(Boolean).length;
  $('#score').textContent = side === 'A' ? (b === 5 ? 'All five found, reported and retested. Now try the Getright tasks.' : `Found ${a} of 5. Retested ${b} of 5.`) : side === 'G' ? (g === 3 ? 'All three done. The exams can go ahead.' : `Finished ${g} of 3.`) : c === 4 ? 'All four caught. Good shift.' : `Caught ${c} of 4.`;
}
open(0); openTask(0); openCase(0); setSide('A');

/* ---------- experience: a globe to fly around, with the places that matter pinned on it ---------- */
const jobs = $$('#jobs>li'), st2 = $('#stage2'), world = $('#world'), G = Points.globe, orbit = $('#orbit'), ox = orbit.getContext('2d'), info = $('#pinfo');
const HOME = [101.69, 3.14], clampLat = v => clamp(v, -75, 75);
const places = {
  sg: { at: [103.82, 1.35], view: [103.79, 1.4, 66], name: 'Singapore', side: 'br', head: 'Singapore, my first choice', text: "This is where I'd like to work next. It's just across the causeway from home." },
  jb: { at: [103.74, 1.49], view: [103.79, 1.44, 66], name: 'Johor Bahru', side: 'tr', head: 'Johor Bahru, home', text: 'I live here, and I did my cybersecurity internship here at Ventionex.', job: 0 },
  kl: { at: HOME, view: [101.9, 3, 24], name: 'Kuala Lumpur', side: 'top', head: 'Kuala Lumpur, where I studied', text: 'APU is here. So is Getright, where I did my diploma internship.', job: 1 },
  ma: { at: [-71.3, 42.2], view: [-66, 38, 2.1], name: 'Massachusetts', side: 'top', head: 'Massachusetts, summer 2026', text: 'My Work and Travel summer, in two American supermarkets.', job: 2 },
};
const REGION = [102.75, 2.25, 15], EARTH = [109, 9, 1];
let at = null, job = -1, started = false, grab = null, spin = 0, awake = false, game = null, arcs = [];
const fly = ([lon, lat, z]) => { spin = 0; Object.assign(G, { toLon: lon, toLat: lat, toZoom: z }); };
const tell = (head, text, n) => {
  info.replaceChildren(el('p', {}, el('b', { textContent: head }), text));
  if (n != null && n !== job) { const b = el('button', { className: 'more', textContent: 'See this job' }); b.onclick = () => { const r = jobs[n].getBoundingClientRect(); scrollTo({ top: scrollY + r.top - (narrow.matches ? 90 : 0), behavior: calm ? 'auto' : 'smooth' }); }; info.append(b); }
};
const pins = Object.entries(places).map(([k, p]) => { const b = el('button', { className: 'pin ' + p.side }, el('i'), el('b', { textContent: p.name })); b.k = k; b.p = p; b.onclick = () => visitPlace(k); $('#pins').append(b); return b; });
const group = el('button', { className: 'pin tr group' }, el('i'), el('b', { textContent: 'Malaysia and Singapore' })); group.onclick = () => region(); $('#pins').append(group);
const choose = k => { at = k; pins.forEach(b => b.setAttribute('aria-pressed', b.k === k)); };
const visitPlace = k => { if (game) return; choose(k); const p = places[k]; fly(p.view); if (phone.matches && p.job != null) { markJob(job = p.job); swipe(job); } tell(p.head, p.text, p.job); };
const region = () => { choose(null); fly(REGION); tell('Home, studies and next stop', 'Press a place to fly in, or drag the map around.'); };
const earth = () => { choose(null); fly(EARTH); tell('Three of my four places are neighbours', 'Zoom in with the plus button, or press the label.'); };
/* each job has its own view: home ground for the Malaysian ones, a flight across the world for the summer in America */
const views = [['jb', [102.95, 2.1, 15]], ['kl', [102.55, 2.45, 15]], ['ma', places.ma.view], [null, REGION]];
const go = i => { if (i === job) return; job = i; jobs.forEach((j, k) => j.classList.toggle('on', k === i)); if (game || !started) return; const [k, v] = views[i]; choose(k); fly(v); k ? tell(places[k].head, places[k].text, places[k].job) : tell('Malaysia, in between', 'Event crews, web pages and piano lessons, alongside my studies.'); };
/* phones: the jobs are cards to swipe, and the globe flies to the card you stop on */
const rail = $('#jobs'), jobTabs = ['Ventionex', 'Getright', 'USA', 'Part-time'].map((t, i) => { const b = el('button', { textContent: t }); b.onclick = () => swipe(i); $('#jobbar').append(b); return b; });
const leftOf = i => jobs[i].offsetLeft - jobs[0].offsetLeft, swipe = i => rail.scrollTo({ left: leftOf(i), behavior: calm ? 'auto' : 'smooth' });
const markJob = i => jobTabs.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); markJob(0);
let settled; rail.addEventListener('scroll', () => {
  if (!phone.matches) return; const d = jobs.map((_, i) => Math.abs(leftOf(i) - rail.scrollLeft)), i = d.indexOf(Math.min(...d)); markJob(i);
  clearTimeout(settled); settled = setTimeout(() => { started = true; go(i); }, 120);
}, { passive: true });
const jobIO = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && !narrow.matches && go(jobs.indexOf(e.target))), { rootMargin: '-50% 0px -49% 0px' }); jobs.forEach(j => jobIO.observe(j));
earth();
/* the whole planet first, then the first flight in */
new IntersectionObserver((es, o) => { if (!es[0].isIntersecting) return; o.disconnect(); setTimeout(() => { started = true; if (game || grab || at || G.toZoom > 1) return; if (narrow.matches) region(); else { const i = Math.max(0, job); job = -1; go(i); } }, calm ? 0 : 1700); }, { threshold: 0.6 }).observe(st2);

/* zoom: the buttons, two fingers, a double click, or the wheel once the globe has been pressed */
const most = () => { const d = Math.hypot(Points.turn(G.toLon - 103), G.toLat - 2.5); return d < 5 ? 90 : d < 16 ? 9 : 4; };
const zoomBy = (f, p) => {
  if (game) return; const z0 = G.toZoom, z1 = clamp(z0 * f, 1, 90); if (p && z1 > z0) { const k = 1 - z0 / z1; G.toLon = Points.turn(G.toLon + Points.turn(p[0] - G.toLon) * k); G.toLat = clampLat(G.toLat + (p[1] - G.toLat) * k); }
  G.toZoom = Math.min(z1, most()); spin = 0; started = true;
};
$('#zin').onclick = () => { if (G.toZoom < 1.5 && !at) return region(); const p = at && places[at].at; zoomBy(2.1, p); };
$('#zout').onclick = () => { zoomBy(1 / 2.1); if (G.toZoom < 1.6) earth(); };
st2.addEventListener('dblclick', e => zoomBy(2.4, Points.pick?.(e.clientX, e.clientY)));
world.addEventListener('wheel', e => { if (game || !(e.ctrlKey || awake) || e.target.closest('.deck')) return; if (!e.ctrlKey && G.toZoom <= 1 && e.deltaY > 0) return; e.preventDefault(); zoomBy(Math.exp(-clamp(e.deltaY, -120, 120) * (e.ctrlKey ? 0.012 : 0.0035)), Points.pick?.(e.clientX, e.clientY)); }, { passive: false });
world.addEventListener('pointerleave', () => { awake = false; if (hover) aimSay(''); });

const fingers = new Map(); let pinch = 0;
const perPx = () => 57.3 / (Math.max(60, Points.lens.r) * Points.zoom) * 1.15;
st2.addEventListener('pointerdown', e => {
  awake = true; fingers.set(e.pointerId, [e.clientX, e.clientY]);
  if (game) { const q = nearest(e.clientX, e.clientY, e.pointerType === 'mouse' ? 48 : 62); if (q) block(q); return; }
  if (fingers.size === 2) { const [a, b] = [...fingers.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); grab = null; return; }
  grab = { x: e.clientX, y: e.clientY, lon: G.lon, lat: G.lat, lx: e.clientX, lt: performance.now(), moved: false }; spin = 0; try { st2.setPointerCapture(e.pointerId); } catch {}
});
st2.addEventListener('pointermove', e => {
  if (hover) { const p = !grab && !game && Points.pick?.(e.clientX, e.clientY), n = Points.zoom > 8 ? 2 : 1; aimSay(p ? `${Math.abs(p[1]).toFixed(n)} ${p[1] < 0 ? 'S' : 'N'}  ${Math.abs(p[0]).toFixed(n)} ${p[0] < 0 ? 'W' : 'E'}` : ''); }
  if (fingers.has(e.pointerId)) fingers.set(e.pointerId, [e.clientX, e.clientY]);
  if (fingers.size === 2 && pinch) { const [a, b] = [...fingers.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); zoomBy(d / pinch); pinch = d; return; }
  if (!grab) return; if (Math.hypot(e.clientX - grab.x, e.clientY - grab.y) > 6) grab.moved = started = true; if (!grab.moved) return;
  const k = perPx(); G.lon = G.toLon = Points.turn(grab.lon - (e.clientX - grab.x) * k); G.lat = G.toLat = clampLat(grab.lat + (e.clientY - grab.y) * k * (e.pointerType === 'mouse' || Points.zoom > 1.5 ? 1 : 0)); if (G.toZoom > most()) G.toZoom = most();
  const t = performance.now(); if (t > grab.lt) { spin = spin * 0.6 - (e.clientX - grab.lx) / (t - grab.lt) * 1000 * k * 0.4; grab.lx = e.clientX; grab.lt = t; }
});
const drop = e => { fingers.delete(e.pointerId); if (fingers.size < 2) pinch = 0; if (grab && performance.now() - grab.lt > 80) spin = 0; grab = null; };
st2.addEventListener('pointerup', drop); st2.addEventListener('pointercancel', drop);

/* the game: made-up attacks race towards Kuala Lumpur, and a press on one stops it */
const raid = $('#raid'), rh = $('#raidh'), rt = $('#raidt'), rb = $('#raidgo'), cells = Array.from({ length: 12 }, () => el('i')); $('#cells').append(...cells);
const kinds = ['Phishing', 'Port scan', 'Stolen token', 'SQL injection', 'Fake login page', 'Password guessing', 'Code flooding', 'Stored XSS', 'Bot traffic', 'Deepfake call', 'Malware', 'Ransomware'];
const from = [[121.47, 31.23], [139.69, 35.69], [151.21, -33.87], [77.21, 28.61], [55.27, 25.2], [115.86, -31.95], [126.98, 37.57], [67.01, 24.86], [120.98, 14.6], [36.82, -1.29], [116.4, 39.9], [72.88, 19.08], [130.84, -12.46], [47.5, -18.9]];
const startGame = () => { world.classList.remove('over'); if (phone.matches) world.scrollIntoView({ block: 'start' }); fly([103, 9, 1]); choose(null); arcs = []; spin = 0; cells.forEach(c => { c.className = ''; }); game = { sent: 0, stopped: 0, lost: 0, next: 1.1, shake: 0, mix: from.map(p => [Math.random(), p]).sort((a, b) => a[0] - b[0]).map(x => x[1]) }; world.classList.add('game'); rh.textContent = 'Attack on Kuala Lumpur'; rt.textContent = 'Press the red signals before they land.'; rb.textContent = 'Stop'; };
const endGame = done => {
  const g = game; game = null; arcs = []; world.classList.remove('game'); world.classList.toggle('over', !!done); rb.textContent = done ? 'Play again' : 'Start';
  if (done) { const ok = g.stopped >= 8; rh.textContent = `You stopped ${g.stopped} of 12`; rt.textContent = ok ? 'The network survived. Nice shift.' : 'The network went down. You need eight.'; if (ok) capture('shield'); }
  else { cells.forEach(c => { c.className = ''; }); rh.textContent = 'Defend the network'; rt.textContent = raidText; }
  region();
};
const raidText = rt.textContent; rb.onclick = () => game ? endGame(false) : startGame();
const mark2 = (i, c) => { cells[i].className = c; };
const block = A => { A.cut = 0.001; A.stop = A.t; game.stopped++; mark2(A.n, 'ok'); rt.textContent = `${A.kind} stopped.`; };
const along = (A, t) => { const a = Points.ball(...A.a), b = Points.ball(...A.b), om = Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1)) || 1e-6, p = Math.sin((1 - t) * om) / Math.sin(om), q = Math.sin(t * om) / Math.sin(om), h = 1 + Math.sin(t * Math.PI) * A.h; return Points.spot(a.map((v, i) => (v * p + b[i] * q) * h)); };
const behind = p => p.z < 0 && p.r < 1;
const nearest = (x, y, bd) => { let best = null; arcs.forEach(A => { if (A.cut) return; const p = along(A, clamp(A.t, 0, 1)), d = Math.hypot(p.x - x, p.y - y); if (d < bd && !behind(p)) { bd = d; best = A; } }); return best; };

let drawn = false;
Points.hooks.push((t, dt) => {
  if (!Points.ok) return; const r = world.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) { if (game) endGame(false); return; }
  if (!grab && Math.abs(spin) > 0.2 && !calm) { const s = clamp(spin, -260, 260) * dt; G.lon = Points.turn(G.lon + s); G.toLon = G.lon; spin *= Math.exp(-dt * (Points.zoom > 1.5 ? 4.5 : 1.9)); }
  const b = orbit.getBoundingClientRect(), L = Points.lens, Z = Points.zoom, ready = Math.abs(Points.mix - 1) < 0.14, close = Z > 5;
  for (const n of [...pins, group]) {
    const p = Points.project(...(n.p ? n.p.at : HOME)), local = n === group || n.k !== 'ma', on = ready && !game && p.z > 0.15 && Math.hypot(p.x - L.x, p.y - L.y) < L.r * 0.97 && (n === group ? !close : !local || close);
    n.classList.toggle('on', on); n.style.transform = `translate(${p.x - b.left}px,${p.y - b.top}px)`;
    if (on) { const w = n.lastChild, half = w.offsetWidth / 2, x = p.x - b.left; w.style.marginLeft = n.classList.contains('top') ? clamp(0, half + 4 - x, b.width - half - 4 - x) + 'px' : Math.min(0, b.width - 4 - (x + 18 + half * 2)) + 'px'; }
  }
  if (game && ready) { game.next -= dt; if (game.next <= 0 && game.sent < 12) { const n = game.sent++; game.next = 1.2; arcs.push({ n, kind: kinds[n], a: game.mix[n], b: HOME, t: 0, dur: 4.9 - n * 0.13, h: 0.24 }); rh.textContent = `Attack ${game.sent} of 12`; } }
  const d = Math.min(2, devicePixelRatio || 1), W = b.width, H = b.height; if (orbit.width !== Math.round(W * d) || orbit.height !== Math.round(H * d)) { orbit.width = Math.round(W * d); orbit.height = Math.round(H * d); drawn = true; }
  const scope = ready && Z > 1.04; if (!scope && !game && !drawn) return;
  ox.setTransform(d, 0, 0, d, 0, 0); ox.clearRect(0, 0, W, H); drawn = scope || !!game; if (!drawn) return;
  const X = L.x - b.left, Y = L.y - b.top;
  /* zoomed in, the globe becomes a scope: a ring with a mark every ten degrees */
  if (scope) {
    const a = clamp((Z - 1.04) * 2, 0, 1), R = L.r * 1.025; ox.strokeStyle = `rgba(88,230,192,${0.55 * a})`; ox.lineWidth = 1.5; ox.beginPath(); ox.arc(X, Y, R, 0, 7); ox.stroke();
    ox.beginPath(); for (let i = 0; i < 36; i++) { const w = i * Math.PI / 18, l = i % 9 ? 6 : 15; ox.moveTo(X + Math.cos(w) * R, Y + Math.sin(w) * R); ox.lineTo(X + Math.cos(w) * (R + l), Y + Math.sin(w) * (R + l)); } ox.stroke();
    if (close && !calm) { const [p, q] = [places.jb, places.sg].map(x => Points.project(...x.at)); if (Math.hypot(p.x - q.x, p.y - q.y) > 26) { ox.strokeStyle = '#ffb02e'; ox.lineWidth = 2; ox.setLineDash([5, 6]); ox.lineDashOffset = -t * 16 % 11; ox.beginPath(); ox.moveTo(p.x - b.left, p.y - b.top); ox.lineTo(q.x - b.left, q.y - b.top); ox.stroke(); ox.setLineDash([]); } }
  }
  if (!game || !ready) return;
  /* the shield over Kuala Lumpur loses a piece for every attack that lands */
  const k = Points.project(...HOME), kx = k.x - b.left, ky = k.y - b.top; game.shake = Math.max(0, game.shake - dt * 2.4); const sh = game.shake * 7 * Math.sin(t * 70);
  ox.lineWidth = 4; for (let i = 0; i < 5; i++) { ox.strokeStyle = i < 5 - game.lost ? '#58e6c0' : 'rgba(255,86,71,.35)'; const w = t * 0.5 + i * 1.2566; ox.beginPath(); ox.arc(kx + sh, ky, 27, w, w + 1); ox.stroke(); }
  ox.fillStyle = '#ffb02e'; ox.beginPath(); ox.arc(kx + sh, ky, 6, 0, 7); ox.fill();
  ox.font = '600 14px "Mona Sans",sans-serif'; ox.textBaseline = 'middle';
  arcs = arcs.filter(A => {
    if (A.cut) { A.cut += dt; if (A.cut > 0.7) return false; } else A.t += dt / A.dur;
    const head = clamp(A.cut ? A.stop : A.t, 0, 1), fade = A.cut ? 1 - A.cut / 0.7 : 1, tone = A.cut ? '88,230,192' : '255,86,71';
    let was = along(A, 0); ox.lineWidth = 2.4; ox.lineCap = 'round';
    for (let i = 1; i <= 36; i++) { const u = head * i / 36, q = along(A, u); ox.strokeStyle = `rgba(${tone},${(behind(q) ? 0.08 : 0.12 + 0.78 * (i / 36)) * fade})`; ox.beginPath(); ox.moveTo(was.x - b.left, was.y - b.top); ox.lineTo(q.x - b.left, q.y - b.top); ox.stroke(); was = q; }
    if (!behind(was)) {
      const x = was.x - b.left, y = was.y - b.top; ox.fillStyle = A.cut ? `rgba(${tone},${fade})` : '#fff'; ox.beginPath(); ox.arc(x, y, 6, 0, 7); ox.fill(); ox.strokeStyle = `rgba(${tone},${0.9 * fade})`; ox.beginPath(); ox.arc(x, y, A.cut ? 10 + A.cut * 70 : 13 + Math.sin(t * 9) * 2, 0, 7); ox.stroke();
      const w = ox.measureText(A.kind).width, lx = clamp(x + 20, 4, W - w - 18); ox.fillStyle = `rgba(8,11,13,${0.82 * fade})`; ox.fillRect(lx, y - 12, w + 14, 24); ox.fillStyle = A.cut ? `rgba(88,230,192,${fade})` : '#ffb8b0'; ox.fillText(A.kind, lx + 7, y + 1);
    }
    if (A.t >= 1 && !A.cut) { game.lost++; game.shake = 1; mark2(A.n, 'no'); rt.textContent = `${A.kind} got through.`; return false; }
    return true;
  });
  if (game.stopped + game.lost === 12 && !arcs.length) endGame(true);
});

/* ---------- skills ---------- */
const evidence = {
  vx: ['Ventionex', 'Cybersecurity internship'], gr: ['Getright', 'Exam project, data and system checks'], ae: ['AegisAI', 'Safe AI for incident response'], de: ['Detectify', 'Deepfake detection'],
  gl: ['Globelap', 'Travel films in the browser'], mo: ['University coursework', 'Labs, reports and presentations'], ct: ['Contests and training', 'CTFs, forensics, CCNA'],
};
const skills = {
  'Security testing': [['Web application testing', 'vx', 'Finding security flaws in websites and web platforms.'], ['OWASP Top 10', 'vx', 'The best-known list of serious web application risks.'], ['Burp Suite', 'vx', 'Catching and changing web requests in flight.'], ['Sign-in and sessions', 'vx', 'Testing passwords, one-time codes, tokens and sessions.'], ['Access control', 'vx ae', 'Making sure people can only do what their role allows.'], ['Cross-site scripting', 'vx', "Stopping other people's code from running in your page."], ['API testing', 'gr', 'Checking in Postman what an API accepts, returns and refuses.'], ['Nmap and Nessus', '', 'Mapping a network and scanning it for known weaknesses.'], ['Metasploit', '', 'Confirming that a weakness can really be exploited.']],
  'Defence': [['Incident response', 'ae', 'Detecting an attack, containing it and proving recovery.'], ['Digital forensics', 'mo ct', 'Working out what happened from what was left behind.'], ['Intrusion detection', 'mo ae', 'Telling an attack apart from a normal day.'], ['AI security', 'ae de', 'Hidden orders, deepfakes, and AI that needs checking.'], ['MITRE ATT&CK', 'ae', 'A shared map of how attackers work.'], ['Security reporting', 'vx', 'Evidence, impact and a fix that a developer can act on.']],
  'Networks': [['CCNA', 'ct', 'Routing, switching and network security basics from Cisco.'], ['Wireshark', 'ct mo', 'Reading network traffic packet by packet.'], ['Packet Tracer', 'mo', 'Designing and simulating networks.'], ['Wireless security', 'mo', 'Testing how well a Wi-Fi network is protected.'], ['Linux', 'mo', 'Kali and Ubuntu, for security work.']],
  'Building': [['Python', 'ae de gl', 'Backends, machine learning and tooling.'], ['TypeScript', 'ae de gl', 'The interfaces of all three projects.'], ['React', 'ae de gl', 'Interfaces made from reusable parts.'], ['FastAPI', 'ae de', 'APIs in Python, including the ones that serve my models.'], ['PostgreSQL', 'ae de', 'Accounts, scans, incidents and audit logs.'], ['PyTorch', 'de', 'Training both deepfake models.'], ['Docker', 'ae', 'Packing services into separate containers.']],
  'AI and media': [['Claude', 'ae de gl', 'My AI partner for building, debugging and reviewing.'], ['ChatGPT', 'ae de gl mo', 'Ideas, drafts and second opinions.'], ['Gemini', 'mo', 'Research and long documents.'], ['Canva', 'mo', 'Slides, posters and quick layouts.'], ['Video editing', 'mo', 'Cutting footage down to the parts worth watching.']],
};
const flat = Object.values(skills).flat(), sBtn = new Map(), eBtn = new Map();
for (const [g, list] of Object.entries(skills)) $('#sk').append(el('section', {}, el('h3', { textContent: g }), el('div', {}, ...list.map(([n]) => { const b = el('button', { textContent: n }); sBtn.set(n, b); return b; }))));
for (const [k, [a, b]] of Object.entries(evidence)) { const n = el('button', {}, a, el('small', { textContent: b })); eBtn.set(k, n); $('#ev').append(n); }
let pinned = ['s', 'Burp Suite'], shown = pinned;
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
function wire(sel = shown) {
  shown = sel; const [kind, id] = sel, pairs = [];
  flat.forEach(([n, ks]) => ks.split(' ').filter(Boolean).forEach(k => { if (kind === 's' ? n === id : k === id) pairs.push([n, k]); }));
  const on = new Set(pairs.flat());
  sBtn.forEach((b, n) => { b.classList.toggle('on', on.has(n)); b.setAttribute('aria-pressed', kind === 's' && n === id); });
  eBtn.forEach((b, k) => { b.classList.toggle('on', on.has(k)); b.setAttribute('aria-pressed', kind === 'e' && k === id); });
  if (kind === 's') { const s = flat.find(x => x[0] === id), used = pairs.map(p => evidence[p[1]][0].replace(/^(University|Contests|Freelance)/, m => m.toLowerCase())); $('#note').replaceChildren(el('b', { textContent: id + ' ' }), `${s[2]} ${used.length ? 'Used in ' + list(used) + '.' : 'Part of my toolkit.'}`); }
  else $('#note').replaceChildren(el('b', { textContent: evidence[id][0] + ' ' }), `${pairs.length} ${pairs.length === 1 ? 'skill' : 'skills'} used here.`);
  const box = $('#patch').getBoundingClientRect(), svg = $('#wires');
  if (narrow.matches) return svg.replaceChildren();
  svg.innerHTML = pairs.map(([n, k]) => { const a = sBtn.get(n).getBoundingClientRect(), b = eBtn.get(k).getBoundingClientRect(), x = a.left + a.width / 2 - box.left, y = a.bottom - box.top, g = y + 6, X = b.left - box.left, Y = b.top + b.height / 2 - box.top, edge = $('#sk').offsetWidth, m = (edge + X) / 2, d = `M${x} ${y}Q${x} ${g} ${x + 8} ${g}H${edge}C${m} ${g} ${m} ${Y} ${X} ${Y}`; return `<path pathLength="1" d="${d}"/><path class="run" d="${d}"/>`; }).join('');
}
const bind = (map, kind) => map.forEach((b, id) => { b.onclick = () => wire(pinned = [kind, id]); if (hover) { b.onpointerenter = () => wire([kind, id]); b.onpointerleave = () => wire(pinned); } });
bind(sBtn, 's'); bind(eBtn, 'e'); wire();
const settle = () => { fit(); onScroll(); wire(); }; document.fonts?.ready.then(settle); document.fonts?.addEventListener?.('loadingdone', settle);

/* ---------- results ---------- */
$('#mods').append(...[['Advanced Cyber Security', 'A+'], ['Advanced Software Security', 'A+'], ['Implementation of Secure Systems', 'A+'], ['Deep Learning for Intrusion Detection', 'A+'], ['Investigation', 'A+'], ['Vulnerability Assessment and Penetration Testing', 'A'], ['Cloud Infrastructure and Services', 'A'], ['System and Network Administration', 'A'], ['Switching and Routing Essentials', 'A'], ['Final Year Project', 'A']].map(([a, g], i) => { const l = el('li', { className: g === 'A+' ? 'top' : '' }, a, el('b', { textContent: g })); l.style.setProperty('--i', i); return l; }));
const acts = (id, rows) => $(id).append(...rows.map(([d, a, b]) => el('li', {}, el('span', { textContent: d }), el('b', { textContent: a }), el('p', { textContent: b }))));
acts('#acts', [['2024', 'CCNA', 'Cisco networking'], ['April 2025', 'UM Cybersecurity Summit CTF', 'Preliminary round, Universiti Malaya'], ['September 2024', 'Network analysis with Wireshark', 'A PayNet workshop held at APU'], ['August 2024', 'APU NetAcad', 'A two-day Cisco networking competition'], ['2024', '3108 CTF: Kembara Tuah', 'A capture-the-flag contest by Bahtera Siber'], ['2024', 'Bank Robbery Heist', 'A digital forensics game on campus'], ['2024', 'SOC Elite Programme', 'Selected for training in security operations at APU']]);
acts('#clubs', [['2021', 'Chinese New Year volunteer', 'With the APU Chinese Language and Cultural Society'], ['Member', 'APU Music Club', 'Where the piano comes along'], ['Member', 'Red Hat Club', 'Learning Linux and Red Hat tools with others']]);

/* ---------- piano ---------- */
const pc = "awsedftgyhujkolp;", keys = [], whites = [0, 2, 4, 5, 7, 9, 11], names = ['C', 'C sharp', 'D', 'D sharp', 'E', 'F', 'F sharp', 'G', 'G sharp', 'A', 'A sharp', 'B'];
let ac, out, wn = 0;
for (let i = 0; i < 17; i++) {
  const w = whites.includes(i % 12), b = el('button', { textContent: pc[i].toUpperCase(), className: w ? '' : 'b' });
  b.setAttribute('aria-label', names[i % 12] + (i < 12 ? ' 4' : ' 5')); b.dataset.k = i;
  if (w) wn++; else b.style.left = `calc(${wn * 10}% - 3%)`;
  keys.push(b); $('#keys').append(b);
}
const sound = () => { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); out = ac.createDynamicsCompressor(); out.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); };
let played = '';
const strike = (i, v = 1, hand = false) => {
  if (hand) { played = (played + ',' + i).slice(-24); if (played.endsWith(',16,15,16,15,16')) capture('elise'); }
  Points.notes[i] = Math.min(1.4, v);
  const b = keys[i]; b.classList.add('dn'); clearTimeout(b.t); b.t = setTimeout(() => b.classList.remove('dn'), 170);
  if (!ac || ac.state === 'closed') return;
  const f = 440 * 2 ** ((60 + i - 69) / 12), t = ac.currentTime + 0.005, lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(f * 9, t); lp.frequency.exponentialRampToValueAtTime(f * 2.2, t + 1.2); lp.connect(out);
  [[1, 0.2, 2.2], [2.001, 0.085, 1.4], [3.004, 0.04, 0.9], [4.01, 0.022, 0.6], [5.02, 0.012, 0.35]].forEach(([m, a, d]) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a * v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(lp); o.start(t); o.stop(t + d + 0.05); });
};
const held = new Map();
const kb = $('#keys');
kb.addEventListener('pointerdown', e => { const k = e.target.dataset?.k; if (k == null) return; e.preventDefault(); sound(); stopTune(); held.set(e.pointerId, k); strike(+k, 1, true); });
addEventListener('pointermove', e => { if (!held.has(e.pointerId)) return; const k = document.elementFromPoint(e.clientX, e.clientY)?.dataset?.k; if (k != null && k !== held.get(e.pointerId)) { held.set(e.pointerId, k); strike(+k, 1, true); } });
['pointerup', 'pointercancel'].forEach(n => addEventListener(n, e => { held.delete(e.pointerId); }));
kb.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset.k && !e.repeat) { e.preventDefault(); sound(); strike(+e.target.dataset.k, 1, true); } });
const piano = $('#piano'), inPiano = () => { const r = piano.getBoundingClientRect(); return r.top < innerHeight * 0.6 && r.bottom > innerHeight * 0.4; };
addEventListener('keydown', e => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || /input|textarea/i.test(e.target.tagName) || !inPiano()) return; const i = pc.indexOf(e.key.toLowerCase()); if (i >= 0) { sound(); stopTune(); strike(i, 1, true); } });
let py = null;
piano.addEventListener('pointermove', e => {
  if (held.size || e.target.closest('#keys,button')) { py = null; return; }
  const r = $('#stage3').getBoundingClientRect(), y = 1 - (e.clientY - r.top) / r.height * 2, at = (0.86 - y) / 0.084;
  if (py != null) { const a = Math.min(py, at), b = Math.max(py, at); for (let i = Math.ceil(a); i <= Math.floor(b); i++) if (i >= 0 && i < 17) strike(i, 0.45); } py = at;
});
piano.addEventListener('pointerleave', () => { py = null; });
const tune = [[16, 1], [15, 1], [16, 1], [15, 1], [16, 1], [11, 1], [14, 1], [12, 1], [9, 3], [0, 1], [4, 1], [9, 1], [11, 3], [4, 1], [8, 1], [11, 1], [12, 3], [4, 1], [16, 1], [15, 1], [16, 1], [15, 1], [16, 1], [11, 1], [14, 1], [12, 1], [9, 3], [0, 1], [4, 1], [9, 1], [11, 3], [4, 1], [12, 1], [11, 1], [9, 4]];
let playing = 0; const elise = $('#elise');
const stopTune = () => { playing++; elise.textContent = 'Play the opening of Für Elise'; };
elise.onclick = async () => {
  if (elise.textContent === 'Stop') return stopTune();
  sound(); const me = ++playing; elise.textContent = 'Stop';
  for (const [n, d] of tune) { if (me !== playing) return; strike(n, 0.85); await new Promise(r => setTimeout(r, d * 190)); }
  if (me === playing) stopTune();
};

/* ---------- terminal ---------- */
const term = $('#term'), tout = $('#tout'), tin = $('#tin'), past = []; let pi = 0;
const print = (...ls) => { ls.forEach(l => tout.append(l instanceof Node ? el('p', {}, l) : el('p', { textContent: l }))); tout.scrollTop = tout.scrollHeight; };
const link = (t, h) => el('a', { textContent: t, href: h, target: '_blank', rel: 'noopener' });
const visit = id => {  if (innerWidth < 760) closeTerm(); $(id).scrollIntoView(); };
const sites = { aegisai: 'https://josephho03.github.io/AegisAI/', detectify: 'https://detectify-psi.vercel.app/', globelap: 'https://globelap.pages.dev', linkedin: 'https://www.linkedin.com/in/ho-feng-sheng/', github: 'https://github.com/Josephho03', instagram: 'https://www.instagram.com/joseph_ho1501/', youtube: 'https://www.youtube.com/@josephho0115' };
const cmds = {
  help: () => print('whoami       who I am, in three lines', 'projects     the three things I built', 'open NAME    aegisai, detectify, globelap, linkedin, github, instagram, youtube', 'skills, experience, results, contact   go there', 'resume, transcript   read them here', 'source       read the note hidden in this page', 'flags        seven are hidden on this page', 'clear, exit'),
  whoami: () => print('Ho Feng Sheng, but call me Joseph.', 'Cybersecurity graduate from APU, Kuala Lumpur. Best Student Award 2026.', 'I break web apps with permission, and I build them too.', 'Open to work: Singapore first, then Johor Bahru and Kuala Lumpur.'),
  projects: () => { print('aegisai      lets AI investigate attacks, but never decide', 'detectify    spots deepfakes in photos and videos', 'globelap     turns a trip into a film, inside the browser', 'Type open and a name to visit one.'); },
  open: a => { const k = (a[0] || '').toLowerCase(); if (!sites[k]) return print('Open what? Try: open aegisai'); print(link(sites[k], sites[k])); window.open(sites[k], '_blank', 'noopener'); },
  skills: () => visit('#skills'), experience: () => visit('#experience'), results: () => visit('#results'), lab: () => visit('#lab'), piano: () => visit('#piano'),
  contact: () => { print('josephho1437@gmail.com'); visit('#contact'); },
  resume: () => { print('Opening my resume.'); openDoc('resume'); }, transcript: () => { print('Opening my transcripts.'); openDoc('degree'); },
  flags: () => { Object.entries(flagText).forEach(([k, [hint, done]]) => print(`[${got.has(k) ? 'x' : ' '}] ${got.has(k) ? done : 'Hint: ' + hint}`)); print(got.size === ALL ? 'All of them. Email me with "7/7" in the subject and tell me which one was hardest.' : `${got.size} of ${ALL} found.`); },
  source: () => print('<!--', 'You read the source. Good instinct.', 'FLAG{view_source_first}', '-->', 'Now type: submit FLAG{view_source_first}'),
  submit: a => print(a.join(' ').trim() === 'FLAG{view_source_first}' ? (capture('source') ? 'Correct. You read the source.' : 'You already have that one.') : 'That is not a flag.'),
  scan: () => { visit('#top'); startScan(); }, clear: () => tout.replaceChildren(), exit: () => closeTerm(), ls: () => print('about.txt  projects/  resume.pdf  .secret'),
  cat: a => a[0] === 'about.txt' ? cmds.whoami() : a[0] === '.secret' ? print('Nice try. Type source instead.') : a[0] === 'resume.pdf' ? cmds.resume() : print('No such file. Try ls.'),
  sudo: a => a.join(' ').toLowerCase() === 'hire joseph' ? (print('Permission granted.', 'Best next step: josephho1437@gmail.com'), copy('josephho1437@gmail.com', 'Email address copied')) : print('Only one sudo command works here: sudo hire joseph'),
};
const run = line => {
  const t = line.trim(); if (!t) return; past.push(t); pi = past.length; const q = el('p', { className: 'q', textContent: '$ ' + t }); tout.append(q);
  const [c, ...a] = t.split(/\s+/), f = Object.hasOwn(cmds, c.toLowerCase()) && cmds[c.toLowerCase()]; f ? f(a) : print(`I don't know "${c}". Type help to see what I do know.`); tout.scrollTop = tout.scrollHeight;
};
const openTerm = () => { if (!term.hidden) return tin.focus(); term.hidden = false; if (!tout.children.length) print('Last login: you, just now.', 'Type a command, or press one below.'); if (!phone.matches) tin.focus({ preventScroll: true }); };
if (window.visualViewport) { const v = visualViewport, lift = () => { term.style.bottom = phone.matches && v.scale < 1.05 ? Math.max(0, innerHeight - v.height - v.offsetTop) + 'px' : ''; }; v.addEventListener('resize', lift); v.addEventListener('scroll', lift); }
function closeTerm() { if (term.hidden) return; const inside = term.contains(document.activeElement); term.hidden = true; if (inside) $('#termbtn').focus({ preventScroll: true }); }
$('#termbtn').onclick = () => { openMenu(false); term.hidden ? openTerm() : closeTerm(); }; $('#termx').onclick = closeTerm;
$('#tform').onsubmit = e => { e.preventDefault(); const v = tin.value; tin.value = ''; run(v); };
tin.onkeydown = e => { if (e.key === 'ArrowUp' && pi > 0) { e.preventDefault(); tin.value = past[--pi]; } else if (e.key === 'ArrowDown') { e.preventDefault(); pi = Math.min(past.length, pi + 1); tin.value = past[pi] || ''; } };
$('#tchips').append(...['whoami', 'projects', 'flags', 'resume', 'sudo hire joseph'].map(c => { const b = el('button', { type: 'button', textContent: c }); b.onclick = () => run(c); return b; }));
addEventListener('keydown', e => {
  if (e.key === 'Escape') { openMenu(false); closeTerm(); }
  if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !/input|textarea/i.test(e.target.tagName)) { e.preventDefault(); openTerm(); }
});
console.log('%cYou opened the console. Good instinct.%c\nThere is a flag in the page source. Press / for a terminal to submit it.', 'color:#ffb02e;font-size:16px;font-weight:700', '');

/* phones: the chosen task slides to the middle of its row */
$$('.pick').forEach(p => new MutationObserver(() => { const b = $('[aria-pressed=true]', p); if (b && phone.matches) p.scrollTo({ left: b.offsetLeft - p.offsetLeft - (p.clientWidth - b.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' }); }).observe(p, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-pressed'] }));

/* ---------- hiring: pick a role and a place, and the first email is written ---------- */
{
  const roles = [['Security testing', 'a security testing role'], ['Application security', 'an application security role'], ['Security operations', 'a security operations role'], ['Something else', 'a role']], spots = ['Singapore', 'Johor Bahru', 'Kuala Lumpur'];
  const send = $('#dsend'), stage = $('#stage4'), to = send.getAttribute('href'); let ro = 0, pl = 0;
  const write = () => {
    const [name, what] = roles[ro], place = spots[pl], other = ro === 3, subject = `${other ? 'A' : name} role in ${place}`, ask = 'Are you free for a call this week?';
    $('#dsub').textContent = subject; $('#dmsg').replaceChildren('Hi Joseph, we have ', el('mark', { textContent: what }), ' in ', el('mark', { textContent: place }), `. ${ask}`);
    send.href = `${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`Hi Joseph,\n\nWe have ${what} in ${place}. ${ask}\n\n`)}`;
    [...$('#drole').children].forEach((b, i) => b.setAttribute('aria-pressed', i === ro)); [...$('#dplace').children].forEach((b, i) => b.setAttribute('aria-pressed', i === pl));
  };
  const row = (id, names, set) => $(id).append(...names.map((t, i) => { const b = el('button', { textContent: t }); b.onclick = () => { set(i); write(); }; return b; }));
  row('#drole', roles.map(x => x[0]), i => { ro = i; }); row('#dplace', spots, i => { pl = i; }); write();
  /* the plane takes off with the message, then comes back round from the other side */
  let flying = false;
  send.addEventListener('click', async () => {
    if (calm || flying) return; flying = true; const go = (x, y, ms, ease) => stage.animate([{ translate: getComputedStyle(stage).translate }, { translate: `${x}px ${y}px` }], { duration: ms, easing: ease, fill: 'forwards' }).finished;
    await go(innerWidth, -innerHeight * 0.45, 1000, 'cubic-bezier(.5,0,.9,.5)'); await go(-innerWidth * 1.3, 40, 1, 'linear'); await go(0, 0, 1500, 'cubic-bezier(.1,.7,.2,1)');
    stage.getAnimations().filter(a => !(a instanceof CSSAnimation)).forEach(a => a.cancel()); flying = false;
  });
}
fit(); onScroll(); window.siteReady = true;
}
