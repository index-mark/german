/* Fachwerk Deutsch. Exercises, flashcards, translation, stories, progress. No libraries. */
(function () {
'use strict';
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
/* pages live in folders: lessons/, stories/, articles/. The rest is at the top. */
var SRC = (document.currentScript && document.currentScript.getAttribute('src')) || '', FOLDERS = SRC.indexOf('assets/') > -1, ROOT = SRC.replace(/assets\/app\.js.*$/, '');
if (!FOLDERS) ROOT = '';
function url(f) { f = String(f || '').replace(/^.*\//, ''); return !FOLDERS ? f : ROOT + (/^story-/.test(f) ? 'stories/' : /^article-/.test(f) ? 'articles/' : /^[abc][12]-/.test(f) ? 'lessons/' : '') + f; }
function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function btn(cls, text) { var b = el('button', cls); b.type = 'button'; b.textContent = text; return b; }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function shuffleNew(a) { var s = shuffle(a), n = 0; while (a.length > 1 && n++ < 8 && s.every(function (x, i) { return x === a[i]; })) s = shuffle(a); return s; }

/* ---------- progress, kept in this browser only ---------- */
var KEY = 'fachwerk-deutsch', mem = blank();
function blank() { return { sets: {}, miss: {}, tests: {}, cards: {}, opt: {}, tr: {}, days: {}, words: {}, best: {}, pano: {}, done: {} }; }
var LEVELS = { a1: 'A1', a2: 'A2', b1: 'B1', b2: 'B2', c1: 'C1', c2: 'C2' }, GOAL = 20;
try { var raw = JSON.parse(localStorage.getItem(KEY)); if (raw && raw.sets) { mem = blank(); for (var mk in mem) if (raw[mk]) mem[mk] = raw[mk]; } } catch (e) {}
function save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} }
/* one more answer today: feeds the daily goal and the streak */
function tick() { var d = dayNo(); mem.days[d] = (mem.days[d] || 0) + 1; for (var k in mem.days) if (+k < d - 400) delete mem.days[k]; }
function streak() { var d = dayNo(), n = 0; if (!mem.days[d]) d--; while (mem.days[d]) { n++; d--; } return n; }
/* day and night */
(function () { var b = $('#theme'), root = document.documentElement; if (!b) return; function label() { var dark = root.getAttribute('data-theme') === 'dark'; b.setAttribute('aria-label', dark ? 'Switch to day colours' : 'Switch to night colours'); b.title = dark ? 'Day' : 'Night'; } b.addEventListener('click', function () { var t = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; root.setAttribute('data-theme', t); try { localStorage.setItem('fd-theme', t); } catch (e) {} label(); }); label(); })();
(function () { var c = $('.top nav a[aria-current]'); if (c && c.parentNode.scrollWidth > c.parentNode.clientWidth) c.parentNode.scrollLeft = c.offsetLeft - 60; })();
/* study timer: start, pause, reset. It keeps running from page to page */
(function () {
  var box = $('#timer'); if (!box) return; var go = $('.tgo', box), out = $('.ttime', box), re = $('.treset', box), TK = 'fd-timer', t = { on: 0, ms: 0, seen: 0 }, tock;
  function read() { try { var x = JSON.parse(localStorage.getItem(TK)); if (x && x.ms >= 0) t = { on: +x.on || 0, ms: +x.ms || 0, seen: +x.seen || 0 }; else t = { on: 0, ms: 0, seen: 0 }; } catch (e) {} }
  function put() { t.seen = Date.now(); try { localStorage.setItem(TK, JSON.stringify(t)); } catch (e) {} }
  function show() {
    var s = Math.floor(Math.max(0, t.ms + (t.on ? Date.now() - t.on : 0)) / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, two = function (n) { return (n < 10 ? '0' : '') + n; };
    out.textContent = (h ? h + ':' + two(m) : m) + ':' + two(s % 60); box.classList.toggle('on', !!t.on); re.hidden = !t.on && !t.ms;
    var name = t.on ? 'Pause the study timer' : t.ms ? 'Continue the study timer' : 'Start the study timer'; if (go.title !== name) { go.title = name; go.setAttribute('aria-label', name); }
  }
  function run() { clearInterval(tock); if (t.on) tock = setInterval(function () { show(); if (Date.now() - t.seen > 5000) put(); }, 500); show(); }
  read(); /* the site was closed while the timer ran: stop it at the last moment it was open */
  if (t.on && Date.now() - t.seen > 300000) { t.ms += Math.max(0, t.seen - t.on); t.on = 0; put(); }
  go.addEventListener('click', function () { if (t.on) { t.ms += Date.now() - t.on; t.on = 0; } else t.on = Date.now(); put(); run(); });
  re.addEventListener('click', function () { t = { on: 0, ms: 0, seen: 0 }; put(); run(); go.focus({ preventScroll: true }); });
  window.addEventListener('storage', function (e) { if (e.key === TK) { read(); run(); } }); window.addEventListener('pagehide', function () { if (t.on) put(); }); window.addEventListener('pageshow', function (e) { if (e.persisted) { read(); run(); } });
  run();
})();
/* footer: download, upload or reset the progress */
(function () {
  var box = $('#prog'); if (!box) return; var msg = $('.pmsg', box), inp = $('input', box);
  function say(t, acts) { msg.textContent = t; (acts || []).forEach(function (a) { var b = btn(a[2] || '', a[0]); b.addEventListener('click', a[1]); msg.appendChild(b); }); var f = $('button', msg); if (f) f.focus({ preventScroll: true }); msg.scrollIntoView({ block: 'nearest' }); }
  function size(o) { return Object.keys(o).length; }
  function sum(m) { var n = 0; for (var k in m.sets) if (m.sets[k] && m.sets[k].d && size(m.sets[k].d) >= m.sets[k].n && !(m.done || {})[k]) n++; n += size(m.done || {}); return n + (n === 1 ? ' lesson or text' : ' lessons and texts') + ' finished, ' + size(m.words) + ' saved words, ' + size(m.days) + (size(m.days) === 1 ? ' day' : ' days') + ' of practice'; }
  function plain(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
  /* texts from a file may hold simple formatting only */
  function clean(v) { if (typeof v === 'string') return !/<(?!\/?(?:b|i|em|strong|span|br|small)(?:\s+(?:lang|class)="[\w -]*")*\s*\/?>)[a-z\/!?]/i.test(v); if (v && typeof v === 'object') return Object.keys(v).every(function (k) { return clean(k) && clean(v[k]); }); return true; }
  function down() {
    var d = new Date(), two = function (n) { return (n < 10 ? '0' : '') + n; }, a = el('a'), u = URL.createObjectURL(new Blob([JSON.stringify({ site: KEY, saved: d.toISOString(), progress: mem })], { type: 'application/json' }));
    a.href = u; a.download = 'fachwerk-deutsch-progress-' + d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()) + '.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 5000);
    say('Saved as a file: ' + sum(mem) + '.');
  }
  function put(m, text) { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) { say('This browser could not save the progress.'); return; } mem = m; try { sessionStorage.setItem('fd-note', text); } catch (e) {} location.reload(); }
  function no() { say(''); }
  inp.addEventListener('change', function () {
    var f = inp.files[0]; if (!f) return; var rd = new FileReader();
    rd.onload = function () {
      var m = null; inp.value = ''; try { var x = JSON.parse(rd.result); if (x && x.site === KEY && plain(x.progress) && plain(x.progress.sets) && clean(x.progress)) { m = blank(); for (var k in m) if (plain(x.progress[k])) m[k] = x.progress[k]; for (var s in m.sets) if (!plain(m.sets[s]) || !plain(m.sets[s].d)) delete m.sets[s]; } } catch (e) { m = null; }
      if (!m) { say('This is not a progress file from this site. Nothing was changed.'); return; }
      say('The file holds: ' + sum(m) + '. It replaces the progress in this browser (' + sum(mem) + ').', [['Replace', function () { put(m, 'Your progress was loaded.'); }, 'yes'], ['Cancel', no]]);
    };
    rd.onerror = function () { say('The file could not be read.'); }; rd.readAsText(f);
  });
  box.addEventListener('click', function (e) {
    var a = e.target.dataset && e.target.dataset.a; if (a === 'down') down(); if (a === 'up') inp.click();
    if (a === 'reset') say('Delete all progress in this browser? ' + sum(mem) + ' will be gone. This cannot be undone.', [['Download first', down], ['Delete everything', function () { put(blank(), 'Your progress was reset.'); }, 'yes'], ['Cancel', no]]);
  });
  try { var nt = sessionStorage.getItem('fd-note'); if (nt) { sessionStorage.removeItem('fd-note'); msg.textContent = nt; } } catch (e) {}
})();
var calmMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
function cheer() {
  if (calmMotion) return; var w = el('div', 'cheer'), col = ['#FFD21F', '#C8372D', '#2E7D4F', '#5B9BD5']; w.setAttribute('aria-hidden', 'true');
  for (var i = 0; i < 36; i++) { var p = el('i'); p.style.cssText = 'left:' + Math.random() * 100 + '%;background:' + col[i % 4] + ';animation-delay:' + Math.random() * .4 + 's;animation-duration:' + (1.4 + Math.random()) + 's'; w.appendChild(p); }
  document.body.appendChild(w); setTimeout(function () { w.remove(); }, 3200);
}
function pct(id) { var s = mem.sets[id], by = !!mem.done[id]; if (!s || !s.d || !Object.keys(s.d).length) return by ? { done: true, p: null, by: true } : s ? { done: false, p: 0 } : null; var r = 0, t = 0; for (var k in s.d) { r += s.d[k][0]; t += s.d[k][1]; } return { done: by || Object.keys(s.d).length >= s.n, by: by, all: Object.keys(s.d).length >= s.n, p: t ? Math.round(100 * r / t) : 0 }; }
$$('[data-status]').forEach(function (e) { var p = pct(e.dataset.status); if (p) e.textContent = p.done ? '✓' + (p.p === null ? '' : ' ' + p.p + '%') : 'started'; });
$$('[data-done]').forEach(function (e) { var p = pct(e.dataset.done); if (p && p.done) e.classList.add('lit'); });

/* ---------- speech ---------- */
var synth = window.speechSynthesis, voice = null;
function pick() { if (!synth) return; var v = synth.getVoices().filter(function (x) { return /^de/i.test(x.lang); }); voice = v.filter(function (x) { return /de[-_]DE/i.test(x.lang); })[0] || v[0] || null; }
if (synth) { pick(); try { synth.addEventListener('voiceschanged', pick); } catch (e) {} } else document.documentElement.classList.add('nospeech');
var sayTimer = null;
function silent() { if ($('#quiet') || $('#novoice')) return; var n = el('p', '', 'This device has no German voice, so there is no sound. You can add one in its language or text-to-speech settings.'); n.id = 'quiet'; n.setAttribute('role', 'status'); document.body.appendChild(n); setTimeout(function () { n.remove(); }, 7000); }
function clean(t) { return t.replace(/\([^)]*\)/g, '').replace(/\.\.\./g, ' ').replace(/\s+/g, ' ').trim(); }
function speak(t, done, slow) {
  if (!synth) return;
  if (!voice) pick();
  /* other voices would read German with a foreign accent, so stay silent if the device has voices but no German one */
  if (!voice && synth.getVoices().length) { silent(); if (done) setTimeout(done, 1200); return; }
  var u = new SpeechSynthesisUtterance(clean(t)); u.lang = voice ? voice.lang : 'de-DE'; if (voice) u.voice = voice; u.rate = slow ? 0.65 : 0.9; if (done) u.onend = done;
  clearTimeout(sayTimer);
  /* Chrome can drop speech that starts right after a cancel, so wait a moment */
  if (synth.speaking || synth.pending) { synth.cancel(); sayTimer = setTimeout(function () { synth.speak(u); }, 70); } else synth.speak(u);
}
var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
function sayBtn(t) { var b = el('button', 'say', ICON); b.type = 'button'; b.dataset.say = t; b.setAttribute('aria-label', 'Listen: ' + t); return b; }
document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-say]'); if (b) speak(b.dataset.say); });

/* ---------- comparing typed answers ---------- */
function tidy(s) { return s.trim().replace(/[’`]/g, "'").replace(/\s+/g, ' ').replace(/[.!?,;:]+(?=\s|$)/g, ''); }
function flat(s) { return tidy(s).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss'); }
function judge(v, answers) {
  var t = tidy(v), i, a;
  for (i = 0; i < answers.length; i++) if (t === tidy(answers[i])) return { ok: true, a: answers[i] };
  for (i = 0; i < answers.length; i++) { a = tidy(answers[i]); if (t.toLowerCase() === a.toLowerCase()) return { ok: true, a: answers[i], note: 'Watch the capital letters.' }; }
  for (i = 0; i < answers.length; i++) if (flat(v) === flat(answers[i])) return { ok: true, a: answers[i], note: 'Right, and this is the standard spelling.' };
  return { ok: false, a: answers[0] };
}

/* ---------- one question. done(firstTryRight) is called once ---------- */
function feedback(box, ok, html) {
  var f = $('.fb', box) || box.appendChild(el('div', 'fb')); f.className = 'fb ' + (ok ? 'ok' : 'no'); f.setAttribute('role', 'status');
  f.innerHTML = '<strong class="' + (ok ? 'ok' : 'no') + '">' + (ok ? 'Right.' : 'Not quite.') + '</strong> ' + html; return f;
}
function umlauts(input) {
  var r = el('div', 'row');
  ['ä', 'ö', 'ü', 'ß'].forEach(function (c) { var b = btn('keyb', c); b.setAttribute('aria-label', 'Insert ' + c); b.addEventListener('click', function () { var s = input.selectionStart, v = input.value; if (input.disabled) return; input.value = v.slice(0, s) + c + v.slice(input.selectionEnd); input.focus(); input.setSelectionRange(s + 1, s + 1); }); r.appendChild(b); });
  return r;
}
var Q = {};
Q.choose = function (it, done) {
  var q = el('div', 'q'), l = q.appendChild(el('div', 'line1')), gap = it.q.indexOf('___') > -1;
  var s = l.appendChild(el('div', 's', esc(it.q).replace('___', '<span class="gap">&nbsp;</span>'))); s.lang = 'de';
  var o = q.appendChild(el('div', 'opts')); o.lang = 'de';
  shuffle(it.o).forEach(function (x) {
    var b = btn('o', x); o.appendChild(b);
    b.addEventListener('click', function () {
      var ok = x === it.o[0];
      $$('.o', o).forEach(function (y) { y.disabled = true; if (y.textContent === it.o[0]) y.classList.add('ok'); });
      if (!ok) b.classList.add('no');
      if (gap) { var g = $('.gap', s); g.textContent = it.o[0]; g.classList.add('ok'); l.appendChild(sayBtn(it.q.replace('___', it.o[0]))); }
      feedback(q, ok, it.w); done(ok);
    });
  });
  return q;
};
function settle(i, tag) { var d = el(tag, 'in ok'); d.textContent = i.value; d.lang = 'de'; i.replaceWith(d); }
Q.type = function (it, done) {
  var q = el('div', 'q'), l = q.appendChild(el('div', 'line1')), s = l.appendChild(el('div', 's')); s.lang = 'de';
  s.appendChild(document.createTextNode(it.b));
  var i = s.appendChild(el('input', 'in')), tries = 0, over = false, longest = Math.max.apply(null, it.a.map(function (x) { return x.length; }));
  i.type = 'text'; i.style.width = Math.min(24, Math.max(6, longest + 3)) + 'ch'; i.autocomplete = 'off'; i.autocapitalize = 'off'; i.spellcheck = false; i.setAttribute('autocorrect', 'off');
  i.setAttribute('aria-label', 'Missing word' + (it.h ? ', hint: ' + it.h : ''));
  s.appendChild(document.createTextNode(it.z));
  if (it.h) s.appendChild(el('span', 'hint', ' (' + esc(it.h) + ')'));
  var r = umlauts(i), c = btn('check', 'Check'); r.appendChild(c); q.appendChild(r);
  function end(a) { over = true; i.value = a; settle(i, 'span'); r.remove(); l.appendChild(sayBtn(it.b + a + it.z)); }
  function go() {
    if (over || !i.value.trim()) { i.focus(); return; }
    var j = judge(i.value, it.a); tries++;
    if (j.ok) { end(j.a); feedback(q, true, (j.note ? j.note + ' ' : '') + it.w); if (tries === 1) done(true); }
    else if (tries === 1) { i.classList.add('no'); feedback(q, false, 'Here is a hint: ' + it.w + ' Try once more.'); done(false); i.focus(); i.select(); }
    else { end(j.a); feedback(q, false, 'The answer is <b lang="de">' + esc(j.a) + '</b>. ' + it.w); }
  }
  c.addEventListener('click', go); i.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } });
  return q;
};
Q.order = function (it, done) {
  var q = el('div', 'q'), l = q.appendChild(el('div', 'line1')); l.appendChild(el('div', 's', esc(it.en)));
  var b = q.appendChild(el('div', 'build')), cars = b.appendChild(el('ol', 'parts')), tray = q.appendChild(el('div', 'tray')); cars.lang = tray.lang = 'de';
  var end1 = (it.p[it.p.length - 1].match(/[.!?]+$/) || [''])[0], rest = it.p.slice(1).map(function (x) { return x.replace(/[.!?]+$/, ''); }), placed = [], tries = 0, over = false, order = shuffleNew(rest.map(function (_, i) { return i; }));
  var goal = it.p.join(' '), good = [goal].concat(it.alt || []).map(tidy);
  function car(text, f) { var li = el('li', 'part'), x = btn('', text); if (f) { x.addEventListener('click', f); x.setAttribute('aria-label', 'Take out: ' + text); } li.appendChild(x); cars.appendChild(li); }
  function draw() {
    cars.innerHTML = ''; tray.innerHTML = ''; car(it.p[0], null);
    placed.forEach(function (n) { car(rest[n], function () { if (over) return; placed = placed.filter(function (m) { return m !== n; }); b.className = 'build'; draw(); }); });
    order.forEach(function (n) { if (placed.indexOf(n) > -1) return; var x = btn('o', rest[n]); x.addEventListener('click', function () { placed.push(n); draw(); if (placed.length === rest.length) test(); else { var nx = $('.o', tray); if (nx) nx.focus(); } }); tray.appendChild(x); });
  }
  function finish() { over = true; b.className = 'build ok'; tray.remove(); l.appendChild(sayBtn(goal)); }
  function test() {
    tries++;
    var got = tidy([it.p[0]].concat(placed.map(function (n) { return rest[n]; })).join(' '));
    if (good.indexOf(got) > -1) { finish(); feedback(q, true, '<span lang="de">' + esc(it.p[0] + ' ' + placed.map(function (n) { return rest[n]; }).join(' ') + end1) + '</span>'); if (tries === 1) done(true); return; }
    b.className = 'build no';
    var f = feedback(q, false, 'Tap a part to take it out, or start again.'), row = f.appendChild(el('div', 'row')), a = btn('small', 'Start again'), s = btn('small', 'Show the answer');
    a.addEventListener('click', function () { placed = []; b.className = 'build'; draw(); f.remove(); });
    s.addEventListener('click', function () { placed = rest.map(function (_, i) { return i; }); draw(); finish(); feedback(q, false, 'The sentence is <b lang="de">' + esc(goal) + '</b>'); });
    row.appendChild(a); row.appendChild(s); if (tries === 1) done(false);
  }
  draw(); return q;
};
Q.fix = function (it, done) {
  var q = el('div', 'q'), l = q.appendChild(el('div', 'line1')), s = l.appendChild(el('div', 's fixs')); s.lang = 'de'; var over = false;
  function add(t, bad) {
    var b = btn('', t); s.appendChild(b); s.appendChild(document.createTextNode(' '));
    b.addEventListener('click', function () {
      if (over) return; over = true; $$('button', s).forEach(function (x) { x.disabled = true; });
      var x = $('[data-bad]', s); x.classList.add('x'); x.after(el('span', 'c', esc(it.c))); if (!bad) b.classList.add('miss');
      l.appendChild(sayBtn(it.b + it.c + it.z)); feedback(q, bad, it.w); done(bad);
    });
    if (bad) b.dataset.bad = 1;
  }
  it.b.split(/\s+/).filter(Boolean).forEach(function (t) { add(t, false); });
  add(it.x, true);
  var z = it.z, m = z.match(/^[.,!?]+/); if (m) { s.lastChild.remove(); s.appendChild(document.createTextNode(m[0] + ' ')); z = z.slice(m[0].length); }
  z.split(/\s+/).filter(Boolean).forEach(function (t) { add(t, false); });
  return q;
};
Q.listen = function (it, done) {
  var q = el('div', 'q'), r = q.appendChild(el('div', 'row')), p = btn('small', 'Play'), sl = btn('small', 'Play slowly'), i = el('input', 'in'), tries = 0, over = false;
  r.style.marginTop = 0; r.appendChild(p); r.appendChild(sl);
  p.addEventListener('click', function () { speak(it.s); i.focus(); }); sl.addEventListener('click', function () { speak(it.s, null, true); i.focus(); });
  i.type = 'text'; i.style.cssText = 'display:block;width:100%;margin-top:.7rem'; i.autocomplete = 'off'; i.spellcheck = false; i.lang = 'de'; i.setAttribute('aria-label', 'Write the sentence you hear'); q.appendChild(i);
  var k = umlauts(i), c = btn('check', 'Check'); k.appendChild(c); q.appendChild(k);
  function go() {
    if (over || !i.value.trim()) return; var j = judge(i.value, [it.s]); tries++;
    if (j.ok) { over = true; i.value = it.s; settle(i, 'div'); k.remove(); feedback(q, true, j.note || ''); if (tries === 1) done(true); return; }
    var g = flat(i.value).split(' '), html = it.s.split(' ').map(function (w) { return g.indexOf(flat(w)) > -1 ? esc(w) : '<b>' + (tries > 1 ? esc(w) : '_'.repeat(Math.max(2, tidy(w).length))) + '</b>'; }).join(' ');
    i.classList.add('no'); feedback(q, false, (tries > 1 ? 'The sentence is: ' : 'These words are right, listen again for the rest: ') + '<span lang="de">' + html + '</span>');
    if (tries === 1) done(false); else { over = true; i.disabled = true; k.remove(); }
  }
  c.addEventListener('click', go); i.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } });
  return q;
};
/* whole-set tasks: done(right, total) */
/* compare two sentences word by word: marks words of v that the answer does not contain */
function wordsOf(x) { return flat(x).split(' ').filter(Boolean); }
function closest(v, list) { var w = wordsOf(v), best = list[0], top = -99; list.forEach(function (a) { var t = wordsOf(a), n = w.filter(function (x) { return t.indexOf(x) > -1; }).length - Math.abs(t.length - w.length) / 10; if (n > top) { top = n; best = a; } }); return best; }
function marked(v, a) { var t = wordsOf(a); return v.trim().split(/\s+/).map(function (w) { var i = t.indexOf(flat(w)); if (i > -1) { t.splice(i, 1); return esc(w); } return '<span class="x">' + esc(w) + '</span>'; }).join(' '); }
var SHORT = { "i'm": 'i am', "don't": 'do not', "doesn't": 'does not', "didn't": 'did not', "can't": 'cannot', "couldn't": 'could not', "isn't": 'is not', "aren't": 'are not', "wasn't": 'was not', "won't": 'will not', "wouldn't": 'would not', "shouldn't": 'should not', "haven't": 'have not', "hasn't": 'has not', "i've": 'i have', "i'd": 'i would', "i'll": 'i will', "it's": 'it is', "that's": 'that is', "he's": 'he is', "she's": 'she is', "we're": 'we are', "they're": 'they are', "you're": 'you are', "what's": 'what is', "there's": 'there is', "let's": 'let us' };
function english(x) { return tidy(x.replace(/\([^)]*\)/g, '')).toLowerCase().split(' ').map(function (w) { return SHORT[w] || w; }).join(' ').replace(/can not/g, 'cannot'); }
/* answers may contain choices such as {a/b}: expand() lists every sentence they allow */
function expand(p) { var out = [''], re = /\{([^}]*)\}/g, last = 0, m; while ((m = re.exec(p))) { var fix = p.slice(last, m.index), o = m[1].split('/'), nx = []; out.forEach(function (x) { o.forEach(function (y) { nx.push(x + fix + y); }); }); out = nx; last = re.lastIndex; } return out.map(function (x) { return (x + p.slice(last)).replace(/\s+/g, ' ').trim(); }); }
function models(it) { var all = it.a.map(expand), r = [all[0][0]], more = it.a.length > 1 ? all.slice(1).map(function (x) { return x[0]; }) : [all[0][all[0].length - 1]]; more.forEach(function (x) { if (r.indexOf(x) < 0 && r.length < 3) r.push(x); }); return r; }
/* spellings that are equally correct */
function same(x) { return flat(x).replace(/\bgerne\b/g, 'gern').replace(/\bzuhause\b/g, 'zu hause').replace(/\bnachhause\b/g, 'nach hause').replace(/\binfrage\b/g, 'in frage').replace(/\bso dass\b/g, 'sodass').replace(/\bmit hilfe\b/g, 'mithilfe').replace(/\bauf grund\b/g, 'aufgrund').replace(/\bkennen gelernt\b/g, 'kennengelernt').replace(/\banstatt\b/g, 'statt').replace(/\bok\b/g, 'okay'); }
function judgeTr(v, it) { var all = [].concat.apply([], it.a.map(expand)), j = judge(v, all), i; if (j.ok) return j; for (i = 0; i < all.length; i++) if (same(v) === same(all[i])) return { ok: true, a: v.trim() }; return { ok: false, all: all }; }
Q.tr = function (it, done) {
  var toDe = it.dir !== 'de', best = models(it), q = el('div', 'q one'), l = q.appendChild(el('div', 'line1')), shown = it.en.replace(/\s*\([^)]*\)/g, ''), hint = (it.en.match(/\(([^)]*)\)/) || [])[1];
  var s = l.appendChild(el('div', 's', esc(toDe ? shown : best[0]) + (toDe && hint ? ' <span class="hint">(' + esc(hint) + ')</span>' : ''))); s.lang = toDe ? 'en' : 'de';
  if (!toDe) l.appendChild(sayBtn(best[0]));
  var i = q.appendChild(el('textarea', 'in trin')), tries = 0, over = false, told = false; i.rows = 2; i.setAttribute('autocomplete', 'off'); i.setAttribute('autocapitalize', 'off'); i.spellcheck = false; i.setAttribute('autocorrect', 'off'); i.lang = toDe ? 'de' : 'en';
  i.setAttribute('aria-label', 'Your translation into ' + (toDe ? 'German' : 'English'));
  var r = toDe ? umlauts(i) : el('div', 'row'), c = btn('check', 'Check'), h = btn('mini', 'Show the words'), a = btn('mini', 'Show the answer'); q.appendChild(r); r.appendChild(c); if (toDe) r.appendChild(h); r.appendChild(a);
  function tell(ok) { if (!told) { told = true; done(ok); } }
  function model() { var m = toDe ? best : [shown]; return '<b lang="' + (toDe ? 'de' : 'en') + '">' + esc(m[0]) + '</b>' + (m.length > 1 ? '<br>Also right: ' + m.slice(1).map(function (x) { return '<span lang="de">' + esc(x) + '</span>'; }).join('<br>Also right: ') : ''); }
  function end() { over = true; i.disabled = true; setTimeout(function () { if (i.scrollHeight > i.clientHeight && i.clientHeight) i.style.height = i.scrollHeight + 4 + 'px'; }, 0); r.remove(); var b = $('.bank', q); if (b) b.remove(); if (toDe) l.appendChild(sayBtn(best[0])); }
  function selfCheck(f) { f.appendChild(el('p', 'ask', 'Compare the two. There is often more than one good translation.')); var w = f.appendChild(el('div', 'row')), y = btn('small', 'Mine is right too'), n = btn('small', 'Mine was wrong'); w.appendChild(y); w.appendChild(n); y.addEventListener('click', function () { w.remove(); i.className = 'in trin ok'; tell(true); }); n.addEventListener('click', function () { w.remove(); i.className = 'in trin no'; tell(false); }); }
  function check() {
    if (over) return; if (!i.value.trim()) { i.focus(); return; } tries++;
    if (toDe) {
      var j = judgeTr(i.value, it);
      if (j.ok) { i.value = j.a; end(); i.className = 'in trin ok'; feedback(q, true, (j.note ? j.note + ' ' : '') + it.w + (best.length > 1 ? '<br>' + model() : '')); tell(tries === 1); return; }
      if (tries === 1) { i.classList.add('no'); var f1 = feedback(q, false, '<span class="diff" lang="de">' + marked(i.value, closest(i.value, j.all)) + '</span><br>Look at the marked words, or at the word order if nothing is marked. Hint: ' + it.w + '<br>Try once more. If you think yours is right, press "Show the answer" and compare.'); $('strong', f1).textContent = 'Not the same yet.'; i.focus(); return; }
      end(); selfCheck(feedback(q, false, '<span class="diff" lang="de">' + marked(i.value, closest(i.value, j.all)) + '</span><br>' + model() + '<br>' + it.w)); return;
    }
    var ok = english(i.value) === english(it.en); end();
    if (ok) { i.className = 'in trin ok'; feedback(q, true, it.w); tell(true); return; }
    var g = feedback(q, false, ''); g.className = 'fb'; g.innerHTML = 'One good translation: ' + model() + '<br>' + it.w; selfCheck(g);
  }
  h.addEventListener('click', function () { if ($('.bank', q)) return; var b = el('div', 'bank'); b.lang = 'de'; shuffleNew(best[0].replace(/[.!?,:]/g, '').split(' ')).forEach(function (w) { b.appendChild(el('span', '', esc(w))); }); r.after(b); i.focus(); });
  a.addEventListener('click', function () { if (over) return; var had = i.value.trim(); end(); var f = feedback(q, false, ''); f.className = 'fb'; f.innerHTML = model() + '<br>' + it.w; if (had) selfCheck(f); else tell(false); });
  c.addEventListener('click', check); i.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); check(); } });
  return q;
};
function matchTask(set, done) {
  var w = el('div', 'pairs'), L = w.appendChild(el('div')), R = w.appendChild(el('div')), sel = null, miss = {}, left = set.pairs.length; w.lang = 'de';
  var msg = el('div');
  function tap(b, side, i) {
    if (b.disabled) return;
    if (!sel || sel.side === side) { if (sel) { sel.b.classList.remove('sel'); sel.b.setAttribute('aria-pressed', 'false'); } if (sel && sel.b === b) { sel = null; return; } sel = { b: b, side: side, i: i }; b.classList.add('sel'); b.setAttribute('aria-pressed', 'true'); return; }
    var a = sel; sel = null; a.b.classList.remove('sel'); a.b.setAttribute('aria-pressed', 'false');
    var same = a.i === i || set.pairs[a.i][0] === set.pairs[i][0] || set.pairs[a.i][1] === set.pairs[i][1];
    if (same) { [a.b, b].forEach(function (x) { x.classList.add('ok'); x.disabled = true; }); left--; msg.innerHTML = ''; if (!left) done(set.pairs.length - Object.keys(miss).length, set.pairs.length); }
    else { miss[side ? a.i : i] = 1; feedback(msg, false, 'These two do not belong together. Try another pair.'); [a.b, b].forEach(function (x) { x.classList.add('no'); setTimeout(function () { x.classList.remove('no'); }, 700); }); }
  }
  shuffle(set.pairs.map(function (_, i) { return i; })).forEach(function (i) { var b = btn('o', set.pairs[i][0]); b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', function () { tap(b, 0, i); }); L.appendChild(b); });
  shuffle(set.pairs.map(function (_, i) { return i; })).forEach(function (i) { var b = btn('o', set.pairs[i][1]); b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', function () { tap(b, 1, i); }); R.appendChild(b); });
  var box = el('div', 'q'); box.appendChild(w); box.appendChild(msg); return box;
}
function sortTask(set, done) {
  var box = el('div', 'q'), tray = box.appendChild(el('div', 'tray')), bins = el('div', 'bins'), sel = null, right = 0, n = 0, all = [], msg = el('div'); tray.lang = 'de';
  set.cats.forEach(function (c, i) { c[1].forEach(function (w) { all.push([w, i]); }); });
  function choose(b, x) { $$('.o', tray).forEach(function (y) { y.classList.remove('sel'); y.setAttribute('aria-pressed', 'false'); }); sel = { b: b, x: x }; b.classList.add('sel'); b.setAttribute('aria-pressed', 'true'); }
  shuffle(all).forEach(function (x) { var b = btn('o', x[0]); b.setAttribute('aria-pressed', 'false'); b._x = x; b.addEventListener('click', function () { choose(b, x); }); tray.appendChild(b); });
  var B = set.cats.map(function (c, i) {
    var d = btn('bin', ''); d.innerHTML = '<b>' + esc(c[0]) + '</b>'; bins.appendChild(d);
    d.addEventListener('click', function () {
      if (!sel) { if (n < all.length) feedback(msg, false, 'First tap a word above, then tap the box it belongs to.'); return; }
      var x = sel.x, ok = x[1] === i; sel.b.remove(); sel = null; n++; if (ok) right++;
      B[x[1]].appendChild(el('span', ok ? '' : 'was', esc(x[0]) + (ok ? '' : ' ✗'))).lang = 'de';
      feedback(msg, ok, '<b lang="de">' + esc(x[0]) + '</b> belongs to <b>' + esc(set.cats[x[1]][0]) + '</b>.');
      var nx = $('.o', tray); if (nx) choose(nx, nx._x); else done(right, all.length);
    }); return d;
  });
  box.appendChild(bins); box.appendChild(msg); choose($('.o', tray), $('.o', tray)._x); return box;
}

/* ---------- a set of questions ---------- */
var root = $('#exercises'), dataEl = $('#data'), data = dataEl ? JSON.parse(dataEl.textContent) : {};
function size(s) { return s.items ? s.items.length : s.pairs ? s.pairs.length : s.cats.reduce(function (n, c) { return n + c[1].length; }, 0); }
function renderSet(set, si, report) {
  var box = el('section', 'set');
  function fill() {
    box.innerHTML = '<h3>' + esc(set.n) + '</h3><p class="ins">' + set.title + '</p>';
    var total = size(set), right = 0, n = 0;
    function end() {
      var s = box.appendChild(el('div', 'score')); s.setAttribute('role', 'status'); s.appendChild(el('span', '', right + ' of ' + total + ' right first time')); var b = btn('small redo', 'Do this set again'); b.addEventListener('click', fill); s.appendChild(b); report(si, right, total, true);
    }
    function whole(r) { right = r; n = total; end(); }
    if (set.t === 'match') box.appendChild(matchTask(set, whole));
    else if (set.t === 'sort') box.appendChild(sortTask(set, whole));
    else {
      if (set.t === 'listen' && (!synth)) box.appendChild(el('p', 'tip', 'Your browser cannot read text aloud, so this dictation will not work here.'));
      set.items.forEach(function (it, i) {
        box.appendChild(Q[set.t](it, function (ok) { n++; if (ok) right++; note(set.t, it, ok, data.file, data.title); if (n === total) end(); else report(si, right, n, false); }));
      });
    }
  }
  fill(); return box;
}
function keyOf(t, it) { return t + '|' + (t === 'tr' ? it.dir + it.en : it.q || it.s || (it.p ? it.p.join(' ') : it.b + it.a + it.x + it.z)); }
function note(t, it, ok, file, title) { var k = keyOf(t, it); tick(); if (ok) { if (data.review && mem.miss[k]) mem.miss[k].ok = 1; } else if (t !== 'listen') { mem.miss[k] = { t: t, it: it, f: file, l: title }; if (data.lv) mem.miss[k].lv = data.lv; } save(); }

/* the button at the end of a lesson: done, also without all the exercises */
var markBox = function () {};
function markPage() {
  var nav = $('.pn'); if (!nav || !/^[abc][12]-\d\d$/.test(data.id)) return;
  var box = el('div', 'mark'); nav.parentNode.insertBefore(box, nav); box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Lesson status');
  markBox = function (focus) {
    var p = pct(data.id), b; box.innerHTML = ''; box.classList.toggle('is', !!(p && p.done));
    if (p && p.done) {
      box.appendChild(el('p', '', '<strong>✓ Lesson complete.</strong> ' + (p.all ? 'You finished all the exercises.' : 'Its window on the home page is lit.')));
      if (p.by && !p.all) { b = btn('small', 'Undo'); b.setAttribute('aria-label', 'Undo: mark as not complete'); b.addEventListener('click', function () { delete mem.done[data.id]; save(); markBox(true); }); }
    } else {
      box.appendChild(el('p', '', '<strong>Finished with this lesson?</strong> You can mark it even if some exercises are still open.'));
      b = btn('check', 'Mark as complete'); b.addEventListener('click', function () { mem.done[data.id] = 1; save(); markBox(true); cheer(); });
    }
    if (b) { box.appendChild(b); if (focus) b.focus({ preventScroll: true }); }
  };
  markBox();
}
function lessonPage() {
  markPage();
  var many = data.sets.length > 1, total = data.sets.reduce(function (n, s) { return n + size(s); }, 0), live = {}, boxes = [], chips = [];
  var m = root.appendChild(el('div', 'meter', '<i><b></b></i><span></span>')), nav = many ? root.appendChild(el('div', 'chips')) : null, end0 = null;
  if (nav) nav.setAttribute('aria-label', 'Exercise sets');
  function st() { var x = mem.sets[data.id] || (mem.sets[data.id] = { d: {} }); x.n = data.sets.length; return x; }
  function doneSets() { var x = mem.sets[data.id]; return x ? Object.keys(x.d).filter(function (k) { return +k < data.sets.length; }).length : 0; }
  function show() { var n = 0; for (var k in live) n += live[k]; $('b', m).style.width = (many ? 100 * doneSets() / data.sets.length : 100 * n / total) + '%'; $('span', m).textContent = many ? doneSets() + ' of ' + data.sets.length + ' sets finished' + (n ? ', ' + n + ' answers in this visit' : '') : n ? n + ' of ' + total + ' done' : total + ' questions'; }
  function mark(i) { var d = (mem.sets[data.id] || { d: {} }).d[i]; if (chips[i]) { chips[i].classList.toggle('done', !!d); $('small', chips[i]).textContent = d ? d[0] + '/' + d[1] : size(data.sets[i]); } }
  function go(i, focus) { boxes.forEach(function (b, k) { b.hidden = k !== i; }); chips.forEach(function (c, k) { c.setAttribute('aria-pressed', k === i); }); if (focus) { var top = nav.getBoundingClientRect().top; window.scrollBy({ top: top - 60, behavior: calmMotion ? 'auto' : 'smooth' }); } }
  function finished(quiet) {
    if (end0) end0.remove(); if (doneSets() < data.sets.length) return;
    markBox(); var p = pct(data.id).p; end0 = root.appendChild(el('div', 'finish', '<strong>' + (many ? 'Lesson finished' : 'Well read') + ': ' + p + '% right first time.</strong> ' + (p >= 80 ? 'This one is yours.' : 'Repeat the weaker sets once and it will stick.') + '<div class="weak"></div>' + (data.next ? ' <a class="btn" href="' + url(data.next[0]) + '">Next: ' + esc(data.next[1]) + '</a>' : ''))); if (!quiet) { end0.setAttribute('role', 'status'); cheer(); }
    var wk = $('.weak', end0), dd = mem.sets[data.id].d; function rate(i) { return dd[i] ? dd[i][0] / dd[i][1] : 1; } if (many) data.sets.map(function (s, i) { return i; }).filter(function (i) { return rate(i) < .8; }).sort(function (x, y) { return rate(x) - rate(y); }).slice(0, 4).forEach(function (i) { var s = data.sets[i]; { var b = btn('small', s.n + ' ' + dd[i][0] + '/' + dd[i][1]); b.addEventListener('click', function () { var re = $('.redo', boxes[i]); if (re) re.click(); go(i, true); }); wk.appendChild(b); } }); if (!wk.children.length) wk.remove();
  }
  data.sets.forEach(function (s, i) {
    var box = renderSet(s, i, function (si, r, n, end) {
      live[si] = Math.max(n, live[si] || 0); var x = st();
      if (end) { var old = x.d[si]; if (!old || r / n >= old[0] / old[1]) x.d[si] = [r, n]; } save(); show(); mark(si);
      if (end) {
        if (many) { var nx = -1; for (var k = 1; k < data.sets.length; k++) { var j = (si + k) % data.sets.length; if (!x.d[j]) { nx = j; break; } } if (nx > -1) { var b = btn('check', 'Next set: ' + data.sets[nx].n); b.addEventListener('click', function () { go(nx, true); }); var sc = $$('.score', boxes[si]); sc[sc.length - 1].appendChild(b); } }
        finished();
      }
    });
    boxes.push(box);
    if (many) { var c = btn('chip', ''); c.innerHTML = esc(s.n) + ' <small></small>'; c.addEventListener('click', function () { go(i); }); chips.push(c); nav.appendChild(c); }
    root.appendChild(box); mark(i);
  });
  if (many) { var first = 0, d = (mem.sets[data.id] || { d: {} }).d; while (first < data.sets.length && d[first]) first++; go(first === data.sets.length ? 0 : first); }
  show(); finished(true);
}
var INS = { choose: 'Choose the right word.', type: 'Write the missing word.', order: 'Put the parts in order.', fix: 'One part is wrong. Tap it.' };
function testPage() {
  function run() {
    root.innerHTML = '';
    var items = shuffle(data.pool).slice(0, 20), i = 0, right = 0, weak = {};
    var m = root.appendChild(el('div', 'meter', '<i><b></b></i><span></span>')), box = root.appendChild(el('section', 'set'));
    function step() {
      $('b', m).style.width = 100 * i / items.length + '%'; $('span', m).textContent = i < items.length ? 'Question ' + (i + 1) + ' of ' + items.length : 'Finished'; box.innerHTML = '';
      if (i === items.length) {
        var best = mem.tests[data.id] || 0, p = Math.round(100 * right / items.length); mem.tests[data.id] = Math.max(best, p); save(); if (p >= 80) cheer();
        box.appendChild(el('h3', '', right + ' of ' + items.length + ' right')); box.appendChild(el('p', '', (p >= 80 ? 'You have ' + data.test + ' grammar well under control.' : p >= 60 ? 'A solid base. A few rules need another look.' : 'Some rules are not firm yet. Repeat the lessons below, then try again.') + (best ? ' Your best result so far: ' + Math.max(best, p) + '%.' : '')));
        var ks = Object.keys(weak); if (ks.length) { box.appendChild(el('p', '', 'Lessons to repeat:')); var u = box.appendChild(el('ul', 'links')); ks.forEach(function (k) { var a = el('a', '', esc(weak[k])); a.href = url(k); u.appendChild(el('li')).appendChild(a); }); }
        var b = btn('check', 'Take a new test'); b.addEventListener('click', run); box.appendChild(b); b.focus(); return;
      }
      var x = items[i]; box.appendChild(el('p', 'ins', INS[x.t]));
      var q = Q[x.t](x.it, function (ok) {
        if (ok) right++; else weak[x.l] = x.lt; note(x.t, x.it, ok, x.l, x.lt);
        var r = box.appendChild(el('div', 'score')), b = btn('check', i + 1 < items.length ? 'Next question' : 'See my result'); b.addEventListener('click', function () { i++; step(); }); r.appendChild(b); if (ok || x.t === 'choose' || x.t === 'fix') b.focus({ preventScroll: true });
      });
      box.appendChild(q);
    }
    step();
  }
  run();
}
function verbPage() {
  var rows = $$('#verbtable tbody tr'), f = $('#vf');
  f.addEventListener('input', function () { var v = flat(f.value), n = 0; rows.forEach(function (r) { var hit = flat(r.textContent).indexOf(v) > -1; r.hidden = !hit; if (hit) n++; }); $('#vnone').hidden = n > 0; $('#verbtable').hidden = n === 0; });
  function run() {
    root.innerHTML = ''; var names = ['', 'present: er / sie / es', 'Präteritum: er / sie / es', 'Perfekt: er / sie / es'];
    var items = shuffle(data.verbs).slice(0, 10).map(function (v) { var k = 1 + Math.floor(Math.random() * 3); return { b: 'er ', a: [v[k]], z: '', h: v[0] + ', ' + names[k].split(':')[0], w: '<b lang="de">' + esc(v[0] + ', ' + v[1] + ', ' + v[2] + ', ' + v[3]) + '</b>' }; });
    items.forEach(function (it) { it.w0 = it.w; });
    root.appendChild(renderSet({ t: 'type', n: 'Write the verb form', title: 'For the Perfekt write the helper verb too, for example <b lang="de">hat gemacht</b>.', items: items }, 0, function (a, b, c, end) { if (end && !$('.more', root)) { var m = btn('check more', 'Ten new verbs'); m.addEventListener('click', run); root.appendChild(m); } }));
  }
  run();
}

/* ---------- stories ---------- */
function storyPage() {
  var st = $('#story'), pop = null, owner = null;
  function close() { if (pop) { pop.remove(); pop = null; } if (owner) { owner.classList.remove('on'); owner = null; } }
  function open(w) {
    var again = owner === w; close(); if (again) return; owner = w; w.classList.add('on');
    var d = w.dataset, a = d.a, head = a ? a + ' ' + d.l : w.textContent, why = d.why || (d.k && data.keys && data.keys[d.k - 1]) || '';
    pop = el('div', '', '<p class="t" lang="de">' + (a ? '<span class="art ' + a.slice(0, 3) + (d.n === '2' ? ' plur' : '') + '">' + esc(a) + '</span> ' + esc(d.l) : esc(w.textContent)) + '</p>'
      + (a ? '<p class="form">' + (d.n === '2' ? 'plural only' : { der: 'masculine', die: 'feminine', das: 'neuter' }[a] || 'masculine or feminine') + (d.p ? ', plural: <span lang="de">die ' + esc(d.p) + '</span>' : '') + '</p>' + (d.l !== w.textContent ? '<p class="form">In the text: <span lang="de">' + esc(w.textContent) + '</span>' + (d.n === '1' ? ' (plural)' : '') + '</p>' : '') : d.v ? '<p class="form">from <span lang="de">' + esc(d.v) + '</span></p>' : '')
      + '<p class="mean">' + esc(d.m || '') + '</p>' + (why ? '<p class="r">' + why + '</p>' : '')); pop.id = 'pop'; pop.setAttribute('role', 'status');
    if (d.m && !/\(name\)$/.test(d.m)) {
      var de = a ? head : d.v || w.textContent, sv = btn('savew', mem.words[de] ? 'Saved in My words' : 'Save word'); sv.setAttribute('aria-pressed', !!mem.words[de]);
      sv.addEventListener('click', function () { if (mem.words[de]) delete mem.words[de]; else mem.words[de] = [d.m, a && d.p && d.n !== '2' ? 'die ' + d.p : '']; save(); sv.setAttribute('aria-pressed', !!mem.words[de]); sv.textContent = mem.words[de] ? 'Saved in My words' : 'Save word'; }); pop.appendChild(sv);
    }
    if (synth) pop.prepend(sayBtn(head)); document.body.appendChild(pop);
    var r = w.getClientRects()[0], x = Math.min(Math.max(16, r.left), document.documentElement.clientWidth - pop.offsetWidth - 16), below = r.bottom + pop.offsetHeight + 12 < innerHeight || r.top < pop.offsetHeight + 12;
    pop.style.left = x + scrollX + 'px'; pop.style.top = (below ? r.bottom + 8 : r.top - pop.offsetHeight - 8) + scrollY + 'px';
  }
  document.addEventListener('click', function (e) { var w = e.target.closest('.w,.hl'); if (w) open(w); else if (!e.target.closest('#pop')) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  $$('.key').forEach(function (b) { b.addEventListener('click', function () { var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); st.classList.toggle('off' + b.dataset.key, !on); }); });
  function en(line, on) { $('.en', line).hidden = !on; var t = $('.ten', line); t.setAttribute('aria-expanded', on); t.textContent = on ? 'Hide English' : 'English'; }
  $$('.line').forEach(function (l) { $('.ten', l).addEventListener('click', function () { en(l, $('.en', l).hidden); }); });
  $('#allen').addEventListener('click', function () { var on = this.getAttribute('aria-pressed') !== 'true'; this.setAttribute('aria-pressed', on); this.textContent = on ? 'Hide all English' : 'Show all English'; $$('.line').forEach(function (l) { en(l, on); }); });
  var pa = $('#playall'), run = 0;
  function stop() { run++; if (synth) synth.cancel(); $$('.playing').forEach(function (x) { x.classList.remove('playing'); }); pa.textContent = 'Play the story'; pa.dataset.on = ''; }
  pa.addEventListener('click', function () {
    if (pa.dataset.on) { stop(); return; } pa.dataset.on = 1; pa.textContent = 'Stop'; var my = ++run, ls = $$('.line');
    (function next(i) { $$('.playing').forEach(function (x) { x.classList.remove('playing'); }); if (my !== run) return; if (i >= ls.length) { stop(); return; } ls[i].classList.add('playing'); speak($('.say', ls[i]).dataset.say, function () { if (my === run) next(i + 1); }); })(0);
  });
  window.addEventListener('pagehide', function () { if (synth) synth.cancel(); });
  var info = $('#gapinfo');
  /* colour the nouns, and a small Artikel quiz made from the words of this text */
  $('#arts').addEventListener('click', function () { var on = this.getAttribute('aria-pressed') !== 'true'; this.setAttribute('aria-pressed', on); st.classList.toggle('arts', on); });
  $('#hunt').addEventListener('click', function () {
    var old = $('#huntbox'); if (old) { old.remove(); return; }
    var seen = {}, all = $$('[data-a]', st).filter(function (w) { var d = w.dataset; if (d.n === '2' || !/^(der|die|das)$/.test(d.a) || seen[d.l]) return false; seen[d.l] = 1; return true; }).map(function (w) { return [w.dataset.a, w.dataset.l, w.dataset.m]; });
    var box = el('section', 'set'); box.id = 'huntbox'; $('.tools', st).after(box); artQuiz(box, shuffle(all).slice(0, 10), function () { box.remove(); });
  });
  $$('[data-gap]').forEach(function (b) {
    b.addEventListener('click', function () {
      close(); $$('[data-gap]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      $$('.gapsel').forEach(function (x) { x._w.hidden = false; x.remove(); });
      var k = b.dataset.gap; info.hidden = k === '0'; if (k === '0') return;
      var ws = $$('.hl.k' + k + ':not(.long)', st), opts = ws.map(function (w) { return w.textContent; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).sort(function (a, c) { return a.localeCompare(c, 'de'); }), left = ws.length, right = 0;
      function tell() { info.textContent = left ? 'Choose the missing words in the text. ' + (ws.length - left) + ' of ' + ws.length + ' found.' : 'All gaps filled, ' + right + ' of ' + ws.length + ' right first time. Tap a coloured word to see its rule.'; }
      ws.forEach(function (w, i) {
        var s = el('select', 'in gapsel'), tries = 0; s._w = w; s.setAttribute('aria-label', 'Gap ' + (i + 1)); s.innerHTML = '<option value="">...</option>' + opts.map(function (o) { return '<option>' + esc(o) + '</option>'; }).join('');
        w.hidden = true; w.after(s);
        s.addEventListener('change', function () { if (!s.value) return; tries++; if (s.value === w.textContent) { if (tries === 1) right++; left--; w.hidden = false; s.remove(); tell(); } else { s.classList.add('no'); info.textContent = '"' + s.value + '" is not the word used here. Open the English line for help, or try another one.'; } });
      });
      tell();
    });
  });
}

/* der, die or das: n words, one after the other */
function artQuiz(box, list, close) {
  var i = 0, right = 0, bad = [];
  function step() {
    if (i === list.length) {
      box.innerHTML = '<h3>' + right + ' of ' + list.length + ' right</h3>' + (bad.length ? '<p>Look at these again: ' + bad.map(function (x) { return '<b lang="de" class="' + GCOL[x[0]] + '">' + esc(x[0] + ' ' + x[1]) + '</b>'; }).join(', ') + '</p>' : '<p>Every Artikel was right.</p>'); if (!bad.length && list.length > 4) cheer(); save();
      var b = btn('small', 'Close'); b.addEventListener('click', close); box.appendChild(b); return;
    }
    var x = list[i]; box.innerHTML = '<p class="ins">Artikel hunt, word ' + (i + 1) + ' of ' + list.length + '</p><p class="huntword" lang="de"><span class="gap">&nbsp;</span> ' + esc(x[1]) + ' <span class="hint">' + esc(x[2]) + '</span></p>'; var o = box.appendChild(el('div', 'opts')); o.lang = 'de';
    ['der', 'die', 'das'].forEach(function (a) { var b = btn('o ab ' + a, a); o.appendChild(b); b.addEventListener('click', function () { var ok = a === x[0]; tick(); if (ok) right++; else bad.push(x); $$('.o', o).forEach(function (y) { y.disabled = true; if (y.textContent === x[0]) y.classList.add('ok'); }); if (!ok) b.classList.add('no'); $('.gap', box).textContent = x[0]; speak(x[0] + ' ' + x[1]); i++; var n = btn('check', i < list.length ? 'Next word' : 'Result'); n.addEventListener('click', step); var r = box.appendChild(el('div', 'score')); r.appendChild(n); n.focus({ preventScroll: true }); }); });
  }
  if (!list.length) { box.textContent = 'No nouns found.'; return; } step();
}
var GCOL = { der: 'g-m', die: 'g-f', das: 'g-n' };

/* ---------- home ---------- */
function home() {
  var ol = $('#hero'), cap = $('#herocap');
  /* 1. the verb second toy */
  var parts = { s: 'ich', t: 'heute', m: 'mit Anna', p: 'im Garten' }, says = { s: 'I am having breakfast with Anna in the garden today. The neutral order.', t: 'Today I am having breakfast with Anna in the garden. You stress the day.', m: 'With Anna I am having breakfast in the garden today. You stress the person.', p: 'In the garden I am having breakfast with Anna today. You stress the place.' }, first = 's', nodes = {};
  function cap1(x) { return x.charAt(0).toUpperCase() + x.slice(1); }
  ['s', 'v', 't', 'm', 'p'].forEach(function (k) { var li = el('li', 'part' + (k === 'v' ? ' part-v' : '')), b = btn('', k === 'v' ? 'frühstücke' : parts[k]); b.lang = 'de'; if (k === 'v') b.setAttribute('aria-disabled', 'true'); li.appendChild(b); li.appendChild(el('small')); nodes[k] = li; b.addEventListener('click', function () { if (k === 'v') { cap.textContent = 'The verb stays in position 2. Tap one of the others.'; return; } first = k; draw(true); }); });
  function draw(anim) {
    var old = {}; if (anim) for (var k in nodes) old[k] = nodes[k].getBoundingClientRect();
    var order = [first, 'v'].concat(['s', 't', 'm', 'p'].filter(function (x) { return x !== first; })), had = document.activeElement;
    order.forEach(function (k, i) { ol.appendChild(nodes[k]); if (k !== 'v') $('button', nodes[k]).textContent = i === 0 ? cap1(parts[k]) : parts[k]; $('small', nodes[k]).textContent = i + 1; });
    if (had && ol.contains(had)) had.focus({ preventScroll: true });
    cap.textContent = says[first];
    if (anim && !calmMotion && ol.animate) for (var j in nodes) { var r = nodes[j].getBoundingClientRect(), dx = old[j].left - r.left, dy = old[j].top - r.top; if (dx || dy) nodes[j].animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' }); }
  }
  draw(false);

  /* 2. words hidden in the picture; the ones already found are remembered */
  var hots = $$('.hot'), word = $('#word'), fc = $('#fcount');
  function nFound() { return hots.filter(function (h) { return mem.pano[h.dataset.w.split('|')[0]]; }).length; }
  function count() { var n = nFound(); hots.forEach(function (h) { var w = h.dataset.w.split('|'); if (mem.pano[w[0]]) h.setAttribute('aria-label', w[0] + ', ' + w[1]); }); fc.textContent = n ? n + ' of ' + hots.length + ' found' : ''; return n; }
  function hit(h) {
    var w = h.dataset.w.split('|'), fresh = !mem.pano[w[0]]; hots.forEach(function (x) { x.classList.toggle('now', x === h); });
    mem.pano[w[0]] = 1; save(); var n = count(), tip = '';
    if (fresh && n === hots.length) { tip = ' That was the last one. You found them all!'; cheer(); }
    else if (n === hots.length - 1 || n === hots.length - 2) { var left = hots.filter(function (x) { return !mem.pano[x.dataset.w.split('|')[0]]; }); if (left.length && left.every(function (x) { return !x.getClientRects().length; })) tip = document.documentElement.dataset.theme === 'dark' ? ' The rest only shows by day: use the button at the top right.' : ' The rest only shows at night: use the button at the top right.'; }
    word.innerHTML = '<b lang="de" class="' + GCOL[w[0].slice(0, 3)] + '">' + esc(w[0]) + '</b> ' + esc(w[1]) + '. <span class="en">Plural: <span lang="de">' + esc(w[2]) + '</span></span>' + tip; word.appendChild(sayBtn(w[0])); speak(w[0]);
  }
  hots.forEach(function (h) { h.addEventListener('click', function () { hit(h); }); h.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(h); } }); });
  count();

  /* 3. the street: finished lessons light their window */
  var stat = {}, tipBox = $('#wintip'), idle = 'Point at a window to see which lesson is behind it.';
  data.lessons.forEach(function (l) { stat[l[0]] = pct(l[0]); });
  var next = data.lessons.filter(function (l) { return !stat[l[0]] || !stat[l[0]].done; })[0], any = Object.keys(mem.sets).length + Object.keys(mem.done).length;
  if (any && next) idle = 'Next light: ' + next[2]; if (window.matchMedia && matchMedia('(hover: none)').matches && !any) idle = '';
  tipBox.textContent = idle;
  $$('.win,.door').forEach(function (w) {
    var p = stat[w.dataset.win], t = w.getAttribute('aria-label'); if (p) { w.classList.add(p.done ? 'on' : 'half'); t += p.done ? ' (finished' + (p.p === null ? '' : ', ' + p.p + '%') + ')' : ' (started)'; w.setAttribute('aria-label', t); }
    ['mouseenter', 'focus'].forEach(function (e) { w.addEventListener(e, function () { tipBox.textContent = t; }); }); ['mouseleave', 'blur'].forEach(function (e) { w.addEventListener(e, function () { tipBox.textContent = idle; }); });
  });
  function litIn(lv) { return data.lessons.filter(function (l) { return l[0].indexOf(lv) === 0 && stat[l[0]] && stat[l[0]].done; }).length; }
  $$('[data-house]').forEach(function (h) { if ((mem.tests['test-' + h.dataset.house] || 0) >= 80) h.classList.add('passed'); });
  $$('[data-lit]').forEach(function (e) { var n = litIn(e.dataset.lit), all = data.lessons.filter(function (l) { return l[0].indexOf(e.dataset.lit) === 0; }).length; if (n) e.textContent = n === all ? 'All ' + all + ' lights are on' : n + ' of ' + all + ' lights on'; });
  $$('[data-lvbar]').forEach(function (e) { var all = data.lessons.filter(function (l) { return l[0].indexOf(e.dataset.lvbar) === 0; }).length, n = litIn(e.dataset.lvbar); e.innerHTML = '<i><b style="width:' + 100 * n / all + '%"></b></i><span>' + n + ' of ' + all + ' finished</span>'; });
  if (any && next) { var g = $('#go'); g.href = url(next[1]); g.textContent = 'Continue: ' + next[2]; }
  var lit = litIn(''); if (lit) $('#lit').textContent = lit + ' of ' + data.lessons.length + ' windows lit';

  /* 4. today */
  var today = mem.days[dayNo()] || 0, sk = streak(), wd = data.wotd[dayNo() % data.wotd.length];
  $('#goal').textContent = today >= GOAL ? today + ' answers today. Goal reached!' : today + ' of ' + GOAL + ' answers. ' + (today ? 'Keep going.' : 'Ready when you are.'); $('.goalbar b').style.width = Math.min(100, 100 * today / GOAL) + '%';
  $('#streak').textContent = sk ? (sk === 1 ? '1 day' : sk + ' days in a row') : 'One answer a day bakes a pretzel.';
  for (var wk = 6; wk >= 0; wk--) $('#week').appendChild(el('i', mem.days[dayNo() - wk] ? 'on' : '', '<svg viewBox="0 0 32 28"><path d="M9.5 23.5C12 19 14.5 16.5 17 12.5 19 8 20 4 24 4 29 4 30 10 28 15 26 21 21 25 16 25 11 25 6 21 4 15 2 10 3 4 8 4 12 4 13 8 15 12.5 17.5 16.5 20 19 22.5 23.5"/></svg>'));
  var wp = $('#wotd'); wp.innerHTML = '<b lang="de" class="' + GCOL[wd[0].slice(0, 3)] + '">' + esc(wd[0]) + '</b><br>' + esc(wd[1]) + (wd[2] ? '<br><span class="en" lang="de">' + esc(wd[2]) + '</span>' : ''); wp.appendChild(sayBtn(wd[0]));

  /* 5. the word train. Each step: part, its form when something follows, Artikel, meaning, note */
  var T = [['hand', 'hand', 'die', 'the hand', ''], ['schuh', 'schuh', 'der', 'the glove, a "hand shoe"', 'der Schuh'], ['fach', 'fach', 'das', 'the glove compartment in a car', 'das Fach'], ['lampe', 'lampen', 'die', 'the lamp in the glove compartment', 'die Lampe'], ['schalter', 'schalter', 'der', 'the switch for that lamp', 'der Schalter'], ['reparatur', 'reparatur', 'die', 'the repair of that switch', 'die Reparatur'], ['termin', 'termin', 'der', 'the appointment for that repair', 'der Termin'], ['bestätigung', 'bestätigung', 'die', 'the confirmation of that appointment', 'die Bestätigung']], at = 2;
  var box = $('#wtrain'), add = btn('check', 'Add a wagon'), off = btn('small', 'Take one off'), hear = btn('small', 'Listen'); [add, off, hear].forEach(function (b) { $('#wbtns').appendChild(b); });
  function noun() { return T[at - 1][2] + ' ' + cap1(T.slice(0, at).map(function (x, i) { return i < at - 1 ? x[1] : x[0]; }).join('')); }
  function rail(anim) {
    box.innerHTML = ''; T.slice(0, at).forEach(function (x, i) { var t = i < at - 1 ? x[1] : x[0]; box.appendChild(el('span', 'wg' + (i === at - 1 ? ' last' : ''), esc(i ? t : cap1(t)))); });
    box.scrollLeft = 9999; if (anim && !calmMotion && box.animate) box.lastChild.animate([{ transform: 'translateX(120px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
    var x = T[at - 1]; $('#wword').innerHTML = '<span class="' + GCOL[x[2]] + '">' + x[2] + '</span>' + esc(noun().slice(3)); $('#wmean').textContent = cap1(x[3]) + '.' + (x[4] ? ' It is ' + x[2] + ' because of ' + x[4] + '.' : '') + (at > 4 ? (at === T.length ? ' You will not find it in a dictionary, but every German would understand it. The train is full.' : ' Not in a dictionary, but correct.') : '');
    add.disabled = at === T.length; off.disabled = at === 1;
  }
  add.addEventListener('click', function () { if (at < T.length) { at++; rail(true); if (at === T.length) { cheer(); off.focus({ preventScroll: true }); } } }); off.addEventListener('click', function () { if (at > 1) { at--; rail(); if (at === 1) add.focus({ preventScroll: true }); } }); hear.addEventListener('click', function () { speak(noun()); });
  rail();
  $('#any').addEventListener('click', function () { var fresh = data.st.filter(function (s) { return !pct(s[0]); }), L = fresh.length ? fresh : data.st; location.href = url(L[Math.floor(Math.random() * L.length)][1]); });
  var pano = $('#pano'); if (pano.scrollWidth > pano.clientWidth + 5) word.textContent += ' Swipe the picture to see all of it.';
  if (pano.scrollWidth > pano.clientWidth + 5) pano.scrollLeft = (pano.scrollWidth - pano.clientWidth) * .12;
}

/* ---------- flashcards: spaced repetition ----------
   Every card remembers a step (0 to 6) and the day it is due again, separately for each direction.
   Knew it: one step up, the card rests for 1, 3, 7, 16, 35 or 90 days.
   Not yet: back to step 0, and it returns a few cards later in the same round until you know it. */
var REST = [0, 1, 3, 7, 16, 35, 90];
function dayNo() { var d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); }
function cardPage() {
  var C = data.cards, D = data.decks, f = $('#setup'), stage = $('#stage'), topic = $('#topic'), amount = $('#amount'), auto = $('#auto'), slow = $('#slow'), shown = 40;
  var names = { a1: 'A1', a2: 'A2', b1: 'B1', b2: 'B2', c1: 'C1', c2: 'C2', my: 'My words' }, kinds = ['Word', 'Phrase', 'Sentence'], S = null;
  D.push(['my', 'Words you saved']); Object.keys(mem.words).forEach(function (w) { C.push([D.length - 1, 0, w, mem.words[w][0], mem.words[w][1]]); });
  function val(n) { return $('input[name=' + n + ']:checked', f).value; }
  function set(n, v) { var x = $('input[name=' + n + '][value="' + v + '"]', f); if (x) x.checked = true; }
  function id(c, dir) { return (dir || val('dir')) + '|' + D[c[0]][0] + '|' + c[2]; }
  function state(c) { return mem.cards[id(c)]; }
  function pool() { var lv = val('lv'), k = val('kind'), t = topic.value; return C.filter(function (c) { return (lv === 'all' || D[c[0]][0] === lv) && (k === 'all' || c[1] === +k) && (t === 'all' || c[0] === +t); }); }
  function split() { var now = dayNo(), o = { fresh: [], due: [], rest: [], strong: 0 }; pool().forEach(function (c) { var s = state(c); if (!s) o.fresh.push(c); else { (s[1] <= now ? o.due : o.rest).push(c); if (s[0] >= 4) o.strong++; } }); return o; }
  function topics() { var lv = val('lv'), old = topic.value; topic.innerHTML = '<option value="all">All topics, one after the other</option>'; D.forEach(function (d, i) { if (lv !== 'all' && d[0] !== lv) return; var o = el('option', '', esc((lv === 'all' ? names[d[0]] + ': ' : '') + d[1])); o.value = i; topic.appendChild(o); }); topic.value = old; if (topic.selectedIndex < 0) topic.value = 'all'; }
  function count(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  function info() {
    var o = split(), all = o.fresh.length + o.due.length + o.rest.length, learning = all - o.fresh.length - o.strong, b = $('.btn', f), n = Math.min(+amount.value, o.due.length + o.fresh.length);
    $('#known').innerHTML = '<span class="pbar" aria-hidden="true"><i class="p3" style="flex:' + o.strong + '"></i><i class="p2" style="flex:' + learning + '"></i><i class="p1" style="flex:' + o.fresh.length + '"></i></span><span><b>' + o.strong + '</b> known well, <b>' + learning + '</b> learning, <b>' + o.fresh.length + '</b> new' + (o.due.length ? '. <b>' + o.due.length + '</b> due for review today' : '') + '.</span>';
    b.textContent = n ? 'Start with ' + count(n, 'card') : 'Nothing is due today. Practise anyway'; b.disabled = !all;
  }
  function gender(c) { if (c[1]) return ''; return /^der /.test(c[2]) ? 'g-m' : /^das /.test(c[2]) ? 'g-n' : /^die /.test(c[2]) ? (/^die (Eltern|Schulden|Unterlagen|Daten|Arbeitsbedingungen|Leute|Klamotten)$/.test(c[2]) ? 'g-p' : 'g-f') : ''; }
  function voiceText(c) { return c[4] ? c[2] + ', ' + c[4] : c[2]; }
  function say(c) { speak(voiceText(c), null, slow.checked); }
  function list() {
    var v = flat($('#cf').value), p = pool().filter(function (c) { return !v || flat(c[2] + ' ' + c[3] + ' ' + c[4]).indexOf(v) > -1; }), b = $('#clist tbody'); b.innerHTML = '';
    p.slice(0, shown).forEach(function (c) { var tr = el('tr'), td = el('td'); td.appendChild(sayBtn(voiceText(c))); tr.appendChild(td); var g = el('td', '', '<span class="' + gender(c) + '">' + esc(c[2]) + '</span>'); g.lang = 'de'; tr.appendChild(g); var pl = el('td', '', esc(c[4])); pl.lang = 'de'; tr.appendChild(pl); tr.appendChild(el('td', '', esc(c[3]))); b.appendChild(tr); });
    $('#cmore').hidden = p.length <= shown; if (!p.length) b.innerHTML = '<tr><td colspan="4">' + (val('lv') === 'my' && !v ? 'No saved words yet. Open a <a href="' + url('stories.html') + '">story</a>, tap a word and press "Save word".' : 'No card found. Try another word or another level.') + '</td></tr>';
  }
  function refresh() { topics(); info(); shown = 40; list(); var lv = val('lv'); document.body.className = lv === 'all' ? '' : 'lv-' + lv; mem.opt.fc = { lv: lv, dir: val('dir'), kind: val('kind'), auto: auto.checked, slow: slow.checked, n: amount.value, topic: topic.value }; save(); }
  function mode(on) { f.hidden = on; $('#browse').hidden = on; stage.hidden = !on; if (!on) { S = null; if (synth) synth.cancel(); info(); } }

  /* a round: cards that are due come first, then new ones in the order of the topics */
  function start(cards) {
    var n = +amount.value, o = split();
    if (!cards) { cards = shuffle(o.due).slice(0, n); cards = cards.concat(o.fresh.slice(0, n - cards.length)); if (!cards.length) cards = shuffle(o.rest).slice(0, n); cards = shuffle(cards); }
    S = { queue: cards.slice(), total: cards.length, done: 0, first: 0, again: [], last: null, dir: val('dir') }; mode(true); show(); if (window.innerWidth < 700 || stage.getBoundingClientRect().top < 0) stage.scrollIntoView({ block: 'start' });
  }
  function rest(n) { return n === 1 ? 'tomorrow' : 'in ' + n + ' days'; }
  function show() {
    if (!S.queue.length) return finish();
    var c = S.queue[0], de1 = S.dir === 'de', side = 0, seen = false, old = mem.cards[id(c, S.dir)], retry = S.again.indexOf(c) > -1, step = retry ? 1 : Math.min(6, (old ? old[0] : 0) + 1);
    stage.innerHTML = ''; stage.appendChild(el('div', 'cinfo', '<span>' + names[D[c[0]][0]] + ', ' + esc(D[c[0]][1]) + '</span><span>' + S.done + ' of ' + S.total + ' done</span>'));
    stage.appendChild(el('div', 'meter', '<i><b style="width:' + 100 * S.done / S.total + '%"></b></i>'));
    var card = el('button', 'card'), bar = el('div', 'rate'), tools = el('div', 'cbar'); card.type = 'button'; stage.appendChild(card); stage.appendChild(bar); stage.appendChild(tools);
    var L = function (t) { return t.length > 24 ? ' long' : ''; };
    var de = '<span class="w1' + L(c[2]) + ' ' + gender(c) + '" lang="de">' + esc(c[2]) + '</span>' + (c[4] ? '<span class="pl" lang="de">' + esc(c[4]) + '</span>' : ''), en = '<span class="w1' + L(c[3]) + '">' + esc(c[3]) + '</span>';
    function german() { return (side === 0) === de1; }
    function draw(turn) {
      card.className = 'card' + (side ? ' turned' : '') + (turn ? ' turnin' : '');
      card.innerHTML = '<span class="kind">' + (german() ? 'German' : 'English') + '</span>' + (german() ? de : en) + (side ? '<span class="other"' + (de1 ? ' lang="de"' : '') + '>' + esc(de1 ? c[2] : c[3]) + '</span>' : '<span class="turn">' + (de1 ? 'What does it mean?' : 'How do you say it in German?') + ' Tap to turn.</span>');
      /* the German side is read aloud every time it appears */
      if (german() && auto.checked) say(c);
    }
    function flip() { side = 1 - side; seen = true; draw(true); rate(); }
    function rate() {
      bar.innerHTML = ''; if (!seen) return;
      var no = btn('again', ''), yes = btn('knew', ''); no.innerHTML = '<strong>Not yet</strong><span>comes back in this round</span>'; yes.innerHTML = '<strong>I knew it</strong><span>next time ' + rest(REST[step]) + '</span>';
      no.addEventListener('click', function () { answer(false); }); yes.addEventListener('click', function () { answer(true); }); bar.appendChild(no); bar.appendChild(yes);
    }
    function answer(ok) {
      tick(); var k = id(c, S.dir); S.last = { k: k, old: mem.cards[k], queue: S.queue.slice(), done: S.done, first: S.first, again: S.again.slice() };
      S.queue.shift();
      if (ok) { mem.cards[k] = [step, dayNo() + REST[step]]; S.done++; if (!retry) S.first++; }
      else { mem.cards[k] = [0, dayNo()]; if (!retry) S.again.push(c); S.queue.splice(Math.min(4, S.queue.length), 0, c); }
      save(); show();
    }
    S.key = function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (seen && (e.key === '1' || e.key === 'ArrowLeft')) { e.preventDefault(); answer(false); } else if (seen && (e.key === '2' || e.key === 'ArrowRight')) { e.preventDefault(); answer(true); }
      else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); flip(); } else if (e.key === 's' && (seen || de1)) say(c);
    };
    if (synth) { var sp = btn('small', 'Listen again'); sp.addEventListener('click', function () { if (!seen && !de1) { flip(); return; } say(c); }); tools.appendChild(sp); }
    if (S.last) { var u = btn('mini', 'Back to the last card'); u.addEventListener('click', undo); tools.appendChild(u); }
    var q = btn('mini', 'End this round'); q.addEventListener('click', function () { if (S.done) { S.queue = []; finish(true); } else mode(false); }); tools.appendChild(q);
    card.addEventListener('click', flip); draw(false); card.focus({ preventScroll: true });
  }
  function undo() { var l = S.last; if (!l) return; if (l.old) mem.cards[l.k] = l.old; else delete mem.cards[l.k]; save(); S.queue = l.queue; S.done = l.done; S.first = l.first; S.again = l.again; S.last = null; show(); }
  function finish(early) {
    S.key = null; if (synth) synth.cancel(); var o = split(), left = o.due.length + o.fresh.length, n = Math.min(+amount.value, left), ag = S.again.slice(); stage.innerHTML = '';
    var b = stage.appendChild(el('div', 'result')); b.setAttribute('role', 'status');
    b.innerHTML = '<h2>' + (early ? 'Round ended' : 'Round finished') + '</h2><p class="lead">' + S.first + ' of ' + (early ? S.done : S.total) + ' known at the first try.' + (ag.length ? ' These were difficult:' : '') + '</p>' + (ag.length ? '<ul>' + ag.map(function (c) { return '<li><b lang="de" class="' + gender(c) + '">' + esc(c[2]) + '</b> ' + esc(c[3]) + '</li>'; }).join('') + '</ul>' : '') + '<p>' + (left ? 'There are ' + count(o.fresh.length, 'new card') + ' and ' + count(o.due.length, 'card') + ' due for review in this selection.' : 'You have seen every card in this selection. Come back tomorrow for your reviews.') + '</p>';
    var bar = stage.appendChild(el('div', 'cbar')), m;
    if (n) { m = btn('check', 'Next ' + count(n, 'card')); m.addEventListener('click', function () { start(); }); bar.appendChild(m); }
    if (ag.length) { m = btn('small', 'Repeat the difficult ones'); m.addEventListener('click', function () { start(shuffle(ag)); }); bar.appendChild(m); }
    m = btn('small', 'Choose other cards'); m.addEventListener('click', function () { mode(false); f.scrollIntoView({ block: 'start' }); }); bar.appendChild(m); bar.firstChild.focus({ preventScroll: true });
  }
  document.addEventListener('keydown', function (e) { if (S && S.key) S.key(e); });
  var o = mem.opt.fc || {}, hash = location.hash.slice(1); if (o.dir) { set('lv', o.lv); set('dir', o.dir); set('kind', o.kind); auto.checked = o.auto; slow.checked = o.slow; if (o.n) amount.value = o.n; } if (names[hash]) set('lv', hash);
  topics(); if (o.topic && topic.querySelector('option[value="' + o.topic + '"]')) topic.value = o.topic;
  f.addEventListener('change', refresh); f.addEventListener('submit', function (e) { e.preventDefault(); start(); });
  $('#cf').addEventListener('input', function () { shown = 40; list(); }); $('#cmore').addEventListener('click', function () { shown += 80; list(); });
  if (!synth) $('#novoice').hidden = false; else setTimeout(function () { pick(); $('#novoice').hidden = !!voice; }, 1500);
  refresh();
}

/* ---------- translation: one sentence at a time, in rounds ----------
   A round holds every sentence of a level, separately for each direction.
   A sentence that has been practised does not come back before the round is finished. */
function hashOf(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); }
function translatePage() {
  var f = $('#setup'), LV = LEVELS, all = [], topic = $('#trtopic'), want = 'all';
  data.tr.forEach(function (s, si) { s.items.forEach(function (x) { all.push({ id: hashOf(x.en), lv: s.lv, set: si, t: s.t, f: s.f, lt: s.lt, k: s.f.slice(0, 5), en: x.en, a: x.a, w: x.w }); }); });
  function val(n) { return $('input[name=' + n + ']:checked', f).value; }
  function whole() { return all.filter(function (x) { return x.lv === val('lv'); }); }
  function level() { return want === 'all' ? whole() : whole().filter(function (x) { return x.k === want; }); }
  function round() {
    var k = val('lv') + '-' + val('dir'), R = mem.tr[k];
    if (!R) {
      R = mem.tr[k] = { r: 1, done: {}, later: [] };
      /* sets finished in the older version of this page count as practised */
      whole().forEach(function (x) { if (mem.sets['tr-' + x.set + '-' + val('dir')]) R.done[x.id] = 1; });
      if (whole().every(function (x) { return x.id in R.done; })) R.done = {};
    }
    return R;
  }
  function topics(R) {
    var L = whole(), seen = [], by = {}; L.forEach(function (x) { if (!by[x.k]) { by[x.k] = { n: 0, d: 0, t: x.lt }; seen.push(x.k); } by[x.k].n++; if (x.id in R.done) by[x.k].d++; });
    if (want !== 'all' && !by[want]) want = 'all';
    seen.sort(); topic.innerHTML = '<option value="all">All topics, mixed (' + L.length + ' sentences)</option>' + seen.map(function (k) { var b = by[k]; return '<option value="' + k + '">' + (+k.slice(3)) + '. ' + esc(b.t) + ' (' + (b.d ? b.d + ' of ' : '') + b.n + ')</option>'; }).join(''); topic.value = want;
  }
  function draw() {
    var R = round(); topics(R); var L = level(), dir = val('dir'), name = LV[val('lv')], open = L.filter(function (x) { return !(x.id in R.done); }), n = L.length - open.length, what = want === 'all' ? name + ', round ' + R.r : name + ', ' + L[0].lt;
    document.body.className = 'lv-' + val('lv'); mem.opt.tr = { lv: val('lv'), dir: dir, topic: want }; root.innerHTML = '';
    var m = root.appendChild(el('div', 'meter still', '<i><b style="width:' + 100 * n / L.length + '%"></b></i><span></span>')); function count(k) { $('b', m).style.width = 100 * k / L.length + '%'; $('span', m).textContent = what + ': ' + k + ' of ' + L.length + ' sentences practised'; } count(n);
    var box = root.appendChild(el('section', 'set'));
    if (!open.length) { save(); return finish(box, R, L, name); }
    var cur = open.filter(function (x) { return x.id === R.cur; })[0];
    if (!cur) { var now = open.filter(function (x) { return R.later.indexOf(x.id) < 0; }); if (!now.length) { R.later = []; now = open; } cur = now[Math.floor(Math.random() * now.length)]; R.cur = cur.id; }
    save();
    box.appendChild(el('h3', '', 'Translate into ' + (dir === 'en' ? 'German' : 'English'))); box.appendChild(el('p', 'ins', esc(cur.t)));
    var foot = el('div', 'score'), later = btn('mini', 'Skip for now');
    var q = box.appendChild(Q.tr({ en: cur.en, a: cur.a, w: cur.w, dir: dir, lv: cur.lv }, function (ok) {
      R.done[cur.id] = ok ? 1 : 0; R.cur = null; note('tr', { en: cur.en, a: cur.a, w: cur.w, dir: dir, lv: cur.lv }, ok, cur.f, cur.lt);
      var k = L.filter(function (x) { return x.id in R.done; }).length; count(k);
      foot.innerHTML = ''; var nx = btn('check', k < L.length ? 'Next sentence' : want === 'all' ? 'Finish the round' : 'Finish this topic'); nx.addEventListener('click', function () { draw(); var i = $('.trin', root); if (i) i.focus({ preventScroll: true }); }); foot.appendChild(nx);
      foot.appendChild(el('span', 'plain', (ok ? '' : 'Saved in <a href="' + url('review.html') + '">My mistakes</a>. ') + 'Rule: <a href="' + url(cur.f) + '">' + esc(cur.lt) + '</a>')); nx.focus({ preventScroll: true });
    }));
    later.addEventListener('click', function () { R.later.push(cur.id); R.cur = null; draw(); }); if (open.length > 1) foot.appendChild(later); box.appendChild(foot);
  }
  function finish(box, R, L, name) {
    var right = L.filter(function (x) { return R.done[x.id] === 1; }).length, wrong = L.length - right, one = want !== 'all'; cheer();
    box.appendChild(el('h3', '', one ? 'Topic finished: ' + esc(L[0].lt) : name + ', round ' + R.r + ' finished')); box.appendChild(el('p', '', 'You have practised all ' + L.length + ' sentences. ' + right + ' were right first time.' + (wrong ? ' The other ' + wrong + ' are waiting in <a href="' + url('review.html') + '">My mistakes</a>.' : '')));
    var b = btn('check', one ? 'Practise this topic again' : 'Start round ' + (R.r + 1)), r = box.appendChild(el('div', 'score')); b.addEventListener('click', function () { if (one) L.forEach(function (x) { delete R.done[x.id]; }); else { R.r++; R.done = {}; } R.later = []; R.cur = null; draw(); }); r.appendChild(b);
    if (one) { var ks = $$('option', topic).map(function (o) { return o.value; }), nx = ks[ks.indexOf(want) + 1]; if (nx) { var c = btn('small', 'Next topic'); c.addEventListener('click', function () { want = nx; draw(); }); r.appendChild(c); } }
  }
  var o = mem.opt.tr || {}, hash = location.hash.slice(1); ['lv', 'dir'].forEach(function (n) { var x = o[n] && $('input[name=' + n + '][value=' + o[n] + ']', f); if (x) x.checked = true; }); if (o.topic) want = o.topic;
  if (LV[hash.slice(0, 2)]) { $('input[name=lv][value=' + hash.slice(0, 2) + ']', f).checked = true; want = /^\w\d-\d\d$/.test(hash) ? hash : 'all'; }
  topic.addEventListener('change', function (e) { e.stopPropagation(); want = topic.value; draw(); });
  f.addEventListener('submit', function (e) { e.preventDefault(); }); f.addEventListener('change', function (e) { if (e.target.name === 'lv') want = 'all'; draw(); }); draw();
}

/* ---------- games ---------- */
function gamesPage() {
  var f = $('#setup'), stage = $('#stagebox'), menu = $('#games'), timer = null, onKey = null;
  var G = [['mix', 'Daily mix', 'Ten questions from the lessons, new every day.'], ['sprint', 'Artikel sprint', 'der, die or das? As many as you can in 60 seconds.'], ['judge', 'Right or wrong?', 'Is the German correct? Trust your ear, then see the rule.'], ['memory', 'Memory', 'Turn the cards and find six German and English pairs.']];
  function lv() { return $('input[name=lv]:checked', f).value; } function li() { return Object.keys(LEVELS).indexOf(lv()); }
  function bestKey(g) { return g + '-' + lv() + (g === 'mix' ? '-' + dayNo() : ''); }
  function stop() { clearInterval(timer); timer = null; onKey = null; }
  function draw() {
    stop(); stage.hidden = true; menu.hidden = false; f.hidden = false; menu.innerHTML = ''; document.body.className = 'lv-' + lv(); mem.opt.game = lv(); save();
    G.forEach(function (g) { var b = btn('game', ''), v = mem.best[bestKey(g[0])]; b.innerHTML = '<strong>' + g[1] + '</strong><span>' + g[2] + '</span><small>' + (v == null ? (g[0] === 'mix' ? 'Not played today' : 'No score yet') : (g[0] === 'mix' ? 'Today: ' + v + ' of 10' : g[0] === 'memory' ? 'Best: ' + v + ' turns' : 'Best: ' + v)) + '</small>'; b.addEventListener('click', function () { play(g[0]); }); menu.appendChild(b); });
  }
  function play(g) { stop(); menu.hidden = true; f.hidden = true; stage.hidden = false; stage.innerHTML = ''; ({ mix: mix, sprint: sprint, judge: judgeIt, memory: memory })[g](); stage.scrollIntoView({ block: 'start', behavior: calmMotion ? 'auto' : 'smooth' }); }
  function result(g, v, text, better, extra) {
    stop(); var k = bestKey(g), old = mem.best[k], top = old == null || (better === 'low' ? v < old : v > old); if (top) mem.best[k] = v; save();
    stage.innerHTML = ''; var r = stage.appendChild(el('div', '', '<h3>' + text + '</h3><p>' + (top && old != null ? 'A new best score!' : old != null && !top ? 'Your best so far: ' + old + '.' : '') + '</p>' + (extra || ''))); r.setAttribute('role', 'status'); if (top && v) cheer();
    var s = stage.appendChild(el('div', 'score')), a = btn('check', 'Play again'), b = btn('small', 'Other games'); a.addEventListener('click', function () { play(g); }); b.addEventListener('click', draw); s.appendChild(a); s.appendChild(b); a.focus({ preventScroll: true });
  }
  function head(t) { var h = stage.appendChild(el('div', 'ghead', '<strong>' + LEVELS[lv()] + ', ' + t + '</strong><span></span>')), q = btn('mini', 'Stop'); q.addEventListener('click', draw); h.appendChild(q); return $('span', h); }
  function seeded(a) { var s = dayNo() * 7919 + li() * 104729; function rnd() { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; } a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mix() {
    var items = seeded(data.mix.filter(function (x) { return x[0] === li(); })).slice(0, 10), i = 0, right = 0, info = head('Daily mix'), box = stage.appendChild(el('div'));
    (function step() {
      if (i === items.length) return result('mix', right, right + ' of ' + items.length + ' right' + (right >= 8 ? '. Strong!' : '. Come back tomorrow for ten new ones.'));
      var x = items[i]; info.textContent = 'Question ' + (i + 1) + ' of ' + items.length; box.innerHTML = ''; box.appendChild(el('p', 'ins', INS[x[1]]));
      box.appendChild(Q[x[1]](x[2], function (ok) { if (ok) right++; note(x[1], x[2], ok, x[3], x[4]); var r = box.appendChild(el('div', 'score')), b = btn('check', i + 1 < items.length ? 'Next question' : 'See my result'); b.addEventListener('click', function () { i++; step(); }); r.appendChild(b); r.appendChild(el('span', 'plain', 'Rule: <a href="' + url(x[3]) + '">' + esc(x[4]) + '</a>')); if (ok || x[1] === 'choose') b.focus({ preventScroll: true }); }));
    })();
  }
  function sprint() {
    var list = shuffle(data.nouns.filter(function (x) { return x[0] === li(); })), i = 0, n = 0, run = 0, bad = [], left = 60, info = head('Artikel sprint'), box = stage.appendChild(el('div', 'sprint')), lock = false;
    function tell() { info.textContent = left + ' seconds, ' + n + ' right' + (run > 2 ? ', ' + run + ' in a row' : ''); }
    function step() { var x = list[i % list.length]; box.innerHTML = '<p class="huntword" lang="de">' + esc(x[2]) + '</p><p class="en">' + esc(x[3]) + '</p>'; var o = box.appendChild(el('div', 'opts three')); o.lang = 'de'; ['der', 'die', 'das'].forEach(function (a) { var b = btn('o ab ' + a, a); b.addEventListener('click', function () { hit(a); }); o.appendChild(b); }); lock = false; }
    function hit(a) { if (lock) return; lock = true; var x = list[i % list.length], ok = a === x[1]; tick(); if (ok) { n++; run++; } else { run = 0; if (!bad.some(function (y) { return y === x; })) bad.push(x); } $$('.o', box).forEach(function (b) { b.disabled = true; if (b.textContent === x[1]) b.classList.add('ok'); else if (b.textContent === a) b.classList.add('no'); }); tell(); i++; setTimeout(function () { if (timer) step(); }, ok ? 260 : 1100); }
    onKey = function (e) { var k = { '1': 'der', '2': 'die', '3': 'das' }[e.key]; if (k) { e.preventDefault(); hit(k); } };
    timer = setInterval(function () { left--; tell(); if (left <= 0) result('sprint', n, n + ' right in 60 seconds', 'high', bad.length ? '<p>To remember:</p><ul class="cols2">' + bad.slice(0, 12).map(function (x) { return '<li><b lang="de" class="' + GCOL[x[1]] + '">' + x[1] + ' ' + esc(x[2]) + '</b> ' + esc(x[3]) + '</li>'; }).join('') + '</ul>' : ''); }, 1000);
    tell(); step(); stage.appendChild(el('p', 'sub', 'With a keyboard: 1 = der, 2 = die, 3 = das.'));
  }
  function judgeIt() {
    var list = shuffle(data.fix.filter(function (x) { return x[0] === li(); })).slice(0, 10), i = 0, right = 0, info = head('Right or wrong?'), box = stage.appendChild(el('div'));
    (function step() {
      if (i === list.length) return result('judge', right, right + ' of ' + list.length + ' judged correctly');
      var x = list[i], good = Math.random() < .5, t = (x[1] + (good ? x[3] : x[2]) + x[4]).replace(/\s+/g, ' '); t = t.charAt(0).toUpperCase() + t.slice(1); info.textContent = 'Sentence ' + (i + 1) + ' of ' + list.length; box.innerHTML = ''; box.appendChild(el('p', 'huntword small2', esc(t))).lang = 'de'; var o = box.appendChild(el('div', 'opts three'));
      [['Right', true], ['Wrong', false]].forEach(function (c) { var b = btn('o', c[0]); b.addEventListener('click', function () { var ok = c[1] === good; tick(); save(); if (ok) right++; $$('.o', o).forEach(function (y) { y.disabled = true; }); b.classList.add(ok ? 'ok' : 'no'); feedback(box, ok, (good ? 'The sentence is correct. ' : 'Correct is: <b lang="de">' + esc((x[1] + x[3] + x[4]).replace(/\s+/g, ' ')) + '</b> ') + x[5]); i++; var r = box.appendChild(el('div', 'score')), nx = btn('check', i < list.length ? 'Next sentence' : 'See my result'); nx.addEventListener('click', step); r.appendChild(nx); nx.focus({ preventScroll: true }); }); o.appendChild(b); });
    })();
  }
  function memory() {
    var ps = shuffle(data.pairs.filter(function (x) { return x[0] === li(); })), use = [], seen = {}; ps.forEach(function (p) { if (use.length < 6 && !seen[p[2]]) { seen[p[2]] = 1; use.push(p); } });
    var cards = shuffle(use.reduce(function (a, p, k) { return a.concat([[k, p[1], 'de'], [k, p[2], 'en']]); }, [])), open = [], found = 0, turns = 0, info = head('Memory'), g = stage.appendChild(el('div', 'mem')); info.textContent = '0 turns';
    cards.forEach(function (c, n) { var b = btn('mcard', ''); b.setAttribute('aria-label', 'Card ' + (n + 1)); b.addEventListener('click', function () {
      if (open.length === 2 || b.classList.contains('up')) return; b.classList.add('up'); b.textContent = c[1]; b.lang = c[2]; b.setAttribute('aria-label', c[1]); if (c[2] === 'de') speak(c[1]); open.push([c, b]);
      if (open.length === 2) { turns++; tick(); info.textContent = turns + (turns === 1 ? ' turn' : ' turns'); var a = open[0], z = open[1]; if (a[0][0] === z[0][0]) { found++; a[1].classList.add('ok'); z[1].classList.add('ok'); open = []; if (found === use.length) setTimeout(function () { result('memory', turns, 'All pairs found in ' + turns + ' turns', 'low', '<ul class="cols2">' + use.map(function (p) { return '<li><b lang="de">' + esc(p[1]) + '</b> ' + esc(p[2]) + '</li>'; }).join('') + '</ul>'); }, 700); } else setTimeout(function () { [a, z].forEach(function (y) { y[1].classList.remove('up'); y[1].textContent = ''; }); open = []; }, 1100); }
    }); g.appendChild(b); });
  }
  document.addEventListener('keydown', function (e) { if (onKey && !e.altKey && !e.ctrlKey && !e.metaKey) onKey(e); });
  var hash = location.hash.slice(1), want = LEVELS[hash] ? hash : mem.opt.game || (mem.opt.tr || {}).lv; if (LEVELS[want]) $('input[name=lv][value=' + want + ']', f).checked = true;
  f.addEventListener('submit', function (e) { e.preventDefault(); }); f.addEventListener('change', draw); draw(); if (hash === 'mix') play('mix');
}

/* ---------- my mistakes: they stay until you delete them ---------- */
function reviewPage() {
  var tab = null, part = 'open', lv = 'all', names = LEVELS;
  function level(m) { return m.it.lv || m.lv || (/^(?:article-)?(a1|a2|b1|b2|c1|c2)-/.exec(m.f || '') || [])[1] || ''; }
  function keys(t, p, l) { return Object.keys(mem.miss).filter(function (k) { var m = mem.miss[k]; return (m.t === 'tr') === (t === 'tr') && (!p || (p === 'ok') === !!m.ok) && (l === 'all' || level(m) === l); }); }
  function pick(row, text, on, fn) { var b = btn('', text); b.setAttribute('aria-pressed', on); b.addEventListener('click', fn); row.appendChild(b); }
  function text(m) { var it = m.it; if (m.t === 'tr') { var g = models(it)[0], e = it.en.replace(/\s*\([^)]*\)/g, ''); return [e, g]; } return ['', m.t === 'choose' ? (it.q.indexOf('___') > -1 ? it.q.replace('___', it.o[0]) : it.q + ' ' + it.o[0]) : m.t === 'type' ? it.b + it.a[0] + it.z : m.t === 'order' ? it.p.join(' ') : it.b + it.c + it.z]; }
  function draw() {
    root.innerHTML = '';
    if (!Object.keys(mem.miss).length) { root.appendChild(el('p', 'tip', 'Nothing here yet. Do the practice in any lesson, for example <a href="' + url('a1-01-alphabet-sounds.html') + '">lesson 1</a>, or <a href="' + url('translate.html') + '">translate some sentences</a>. The questions you miss will appear here.')); return; }
    if (!tab) tab = keys('tr', 'open', 'all').length || !keys('ex', null, 'all').length ? 'tr' : 'ex';
    var nav = root.appendChild(el('div', 'setup wide filters')), r1 = nav.appendChild(el('div', 'trnav')), r2 = nav.appendChild(el('div', 'trnav')), r3 = nav.appendChild(el('div', 'trnav'));
    pick(r1, 'Translation (' + keys('tr', null, 'all').length + ')', tab === 'tr', function () { tab = 'tr'; part = 'open'; lv = 'all'; draw(); }); pick(r1, 'Lesson exercises (' + keys('ex', null, 'all').length + ')', tab === 'ex', function () { tab = 'ex'; part = 'open'; lv = 'all'; draw(); });
    pick(r2, 'All levels', lv === 'all', function () { lv = 'all'; draw(); }); Object.keys(names).forEach(function (l) { pick(r2, names[l] + ' (' + keys(tab, null, l).length + ')', lv === l, function () { lv = l; draw(); }); });
    pick(r3, 'To repeat (' + keys(tab, 'open', lv).length + ')', part === 'open', function () { part = 'open'; draw(); }); pick(r3, 'Corrected (' + keys(tab, 'ok', lv).length + ')', part === 'ok', function () { part = 'ok'; draw(); });
    var ks = shuffle(keys(tab, part, lv)), area = root.appendChild(el('div'));
    if (!ks.length) area.appendChild(el('p', 'tip', part === 'open' ? 'Nothing to repeat in this selection. Well done!' : 'Nothing corrected yet. A mistake moves here when you redo it correctly.'));
    else if (tab === 'tr') one(area, ks, 0); else batch(area, ks);
    listing(keys(tab, part, lv));
  }
  function answered(m, ok) { note(m.t, m.it, ok, m.f, m.l); }
  function one(area, ks, n) {
    area.innerHTML = ''; var k = ks[n], m = mem.miss[k], box = area.appendChild(el('section', 'set')), foot = el('div', 'score');
    box.appendChild(el('h3', '', 'Translate into ' + (m.it.dir === 'de' ? 'English' : 'German'))); box.appendChild(el('p', 'ins', (n + 1) + ' of ' + ks.length + (level(m) ? ', level ' + names[level(m)] : '')));
    box.appendChild(Q.tr(m.it, function (ok) { answered(m, ok); foot.innerHTML = ''; var b = btn('check', n + 1 < ks.length ? 'Next sentence' : 'Finish'); b.addEventListener('click', function () { if (n + 1 < ks.length) { one(area, ks, n + 1); $('.trin', area).focus({ preventScroll: true }); } else draw(); }); foot.appendChild(b); foot.appendChild(el('span', 'plain', (ok ? (part === 'open' ? 'Moved to Corrected. ' : '') : 'It stays in To repeat. ') + (m.f && m.f !== 'translate.html' ? 'Rule: <a href="' + esc(url(m.f)) + '">' + esc(m.l) + '</a>' : ''))); b.focus({ preventScroll: true }); }));
    if (n + 1 < ks.length) { var sk = btn('mini', 'Skip for now'); sk.addEventListener('click', function () { one(area, ks, n + 1); }); foot.appendChild(sk); } box.appendChild(foot);
  }
  function batch(area, ks) {
    var box = area.appendChild(el('section', 'set')), b10 = ks.slice(0, 10), n = 0; box.appendChild(el('p', 'ins', ks.length + (ks.length === 1 ? ' question' : ' questions') + '.' + (ks.length > 10 ? ' Here are ten of them.' : '')));
    b10.forEach(function (k) { var m = mem.miss[k], q = Q[m.t](m.it, function (ok) { answered(m, ok); if (!ok && m.f) q.after(el('p', 'fb', 'Read the rule again: <a href="' + esc(url(m.f)) + '">' + esc(m.l) + '</a>')); if (++n === b10.length) { var r = box.appendChild(el('div', 'score')), b = btn('check', 'Continue'); b.addEventListener('click', draw); r.appendChild(b); } }); box.appendChild(q); });
  }
  function listing(ks) {
    if (!ks.length) return; var d = root.appendChild(el('details', 'all')); d.appendChild(el('summary', '', 'Show this list with the answers (' + ks.length + ')')); var u = d.appendChild(el('ul', 'examples'));
    ks.forEach(function (k) { var x = text(mem.miss[k]), li = el('li'); li.appendChild(sayBtn(x[1])); li.appendChild(el('span', '', '<span class="de" lang="de">' + esc(x[1]) + '</span>' + (x[0] ? '<span class="en">' + esc(x[0]) + '</span>' : ''))); var b = btn('mini', 'Remove'); b.setAttribute('aria-label', 'Remove: ' + x[1]); b.addEventListener('click', function () { delete mem.miss[k]; save(); li.remove(); }); li.appendChild(b); u.appendChild(li); });
  }
  draw();
  var rb = $('#reset'), armed = false; rb.addEventListener('click', function () { if (!armed) { armed = true; rb.textContent = 'Tap again to delete all results and mistakes'; return; } mem = blank(); save(); armed = false; rb.textContent = 'Progress deleted'; tab = null; draw(); });
}

/* ---------- small machines inside lessons ---------- */
var ONE = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'], TEN = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];
function numWord(n) {
  function cut(w) { return w.replace(/eins$/, 'ein'); }
  if (n < 20) return ONE[n];
  if (n < 100) return (n % 10 ? cut(ONE[n % 10]) + 'und' : '') + TEN[Math.floor(n / 10)];
  if (n < 1000) return cut(ONE[Math.floor(n / 100)]) + 'hundert' + (n % 100 ? numWord(n % 100) : '');
  if (n < 1e6) return cut(numWord(Math.floor(n / 1000))) + 'tausend' + (n % 1000 ? numWord(n % 1000) : '');
  var m = Math.floor(n / 1e6); return (m === 1 ? 'eine Million' : cut(numWord(m)) + ' Millionen') + (n % 1e6 ? ' ' + numWord(n % 1e6) : '');
}
function timeWords(h, m) {
  function H(x) { return ONE[x % 12 || 12]; }
  var nx = h + 1, e = { 0: (h % 12 === 1 ? 'ein' : H(h)) + ' Uhr', 5: 'fünf nach ' + H(h), 10: 'zehn nach ' + H(h), 15: 'Viertel nach ' + H(h), 20: 'zwanzig nach ' + H(h), 25: 'fünf vor halb ' + H(nx), 30: 'halb ' + H(nx), 35: 'fünf nach halb ' + H(nx), 40: 'zwanzig vor ' + H(nx), 45: 'Viertel vor ' + H(nx), 50: 'zehn vor ' + H(nx), 55: 'fünf vor ' + H(nx) }[m];
  return { day: e, off: (h === 1 ? 'ein' : h === 21 ? 'einundzwanzig' : numWord(h)) + ' Uhr' + (m ? ' ' + numWord(m) : '') };
}
function talk(fn) { var s = sayBtn(''); s.removeAttribute('data-say'); s.setAttribute('aria-label', 'Listen'); s.addEventListener('click', fn); return s; }
var W = {};
W.alphabet = function (w) {
  var names = { A: 'ah', B: 'beh', C: 'tseh', D: 'deh', E: 'eh', F: 'eff', G: 'geh', H: 'hah', I: 'ee', J: 'yot', K: 'kah', L: 'ell', M: 'emm', N: 'enn', O: 'oh', P: 'peh', Q: 'koo', R: 'err', S: 'ess', T: 'teh', U: 'oo', V: 'fow', W: 'veh', X: 'iks', Y: 'üpsilon', Z: 'tsett', Ä: 'a-umlaut', Ö: 'o-umlaut', Ü: 'u-umlaut', ß: 'ess-tsett' };
  var box = w.appendChild(el('div', 'letters')), out = w.appendChild(el('p', 'out')); box.lang = 'de'; out.setAttribute('role', 'status'); out.textContent = 'Tap a letter.';
  Object.keys(names).forEach(function (k) { var b = btn('', k); b.setAttribute('aria-label', 'Letter ' + k); b.addEventListener('click', function () { $$('.on', box).forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); out.textContent = k + ' is called "' + names[k] + '"'; speak(k === 'ß' ? 'Eszett' : k); }); box.appendChild(b); });
};
W.numbers = function (w) {
  var r = w.appendChild(el('div', 'wrow')), l = el('label', '', 'Type a number '), i = el('input', 'in'), cur = ''; i.type = 'text'; i.inputMode = 'numeric'; i.value = '47'; i.style.width = '11ch'; l.appendChild(i); r.appendChild(l); if (synth) r.appendChild(talk(function () { if (cur) speak(cur); }));
  var out = w.appendChild(el('p', 'out')), sub = w.appendChild(el('p', 'sub')); out.lang = 'de'; out.setAttribute('role', 'status');
  function show() { var n = parseInt(i.value.replace(/[^\d]/g, ''), 10); if (isNaN(n) || n > 999999999) { out.textContent = ''; sub.textContent = 'Type a whole number up to 999,999,999.'; cur = ''; return; } cur = numWord(n); out.textContent = cur; sub.textContent = n > 20 && n < 100 && n % 10 ? 'Ones first: ' + (n % 10) + ', then und, then ' + Math.floor(n / 10) * 10 + '.' : n === 16 || n === 17 ? 'Some letters drop out: sech-, sieb-.' : ''; }
  i.addEventListener('input', show); show();
  if (!synth) return;
  w.appendChild(el('h3', '', 'Listen and type the digits')); var g = w.appendChild(el('div', 'wrow')), sel = el('select', 'in'), p = btn('small', 'Play a number'), a = el('input', 'in'), c = btn('check', 'Check'), t = null, fb = w.appendChild(el('div')); sel.setAttribute('aria-label', 'Range'); sel.innerHTML = '<option value="20">0 to 20</option><option value="100" selected>0 to 100</option><option value="1000">0 to 1,000</option>'; a.type = 'text'; a.inputMode = 'numeric'; a.style.width = '8ch'; a.setAttribute('aria-label', 'The number you hear'); [sel, p, a, c].forEach(function (x) { g.appendChild(x); });
  function play() { if (t === null) { t = Math.floor(Math.random() * (+sel.value + 1)); a.value = ''; fb.innerHTML = ''; } p.textContent = 'Play again'; speak(numWord(t)); a.focus(); }
  function check() { if (t === null || !a.value.trim()) return; var ok = +a.value.replace(/[^\d]/g, '') === t; feedback(fb, ok, ok ? '<b lang="de">' + numWord(t) + '</b>' : 'Listen again. Ones come first, then the tens.'); if (ok) { t = null; p.textContent = 'Next number'; } }
  p.addEventListener('click', play); c.addEventListener('click', check); sel.addEventListener('change', function () { t = null; p.textContent = 'Play a number'; }); a.addEventListener('keydown', function (e) { if (e.key === 'Enter') check(); });
};
W.clock = function (w) {
  var box = w.appendChild(el('div', 'clockbox')), t = 14 * 60 + 30, task = null, ticks = ''; for (var k = 0; k < 12; k++) { var an = k * Math.PI / 6; ticks += '<text x="' + (100 + 72 * Math.sin(an)).toFixed(1) + '" y="' + (107 - 72 * Math.cos(an)).toFixed(1) + '" text-anchor="middle" font-size="19" font-weight="650">' + (k || 12) + '</text>'; }
  box.innerHTML = '<svg class="clock" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="93" fill="#fff" stroke="#15232B" stroke-width="7"/>' + ticks + '<path class="hh" d="M100 100V58" stroke="#15232B" stroke-width="8" stroke-linecap="round"/><path class="mm" d="M100 100V30" stroke="#B92A22" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="100" r="6" fill="#15232B"/></svg><div></div>';
  var side = box.lastChild, r = side.appendChild(el('div', 'wrow')), out = side.appendChild(el('p', 'out')), sub = side.appendChild(el('p', 'sub')); out.lang = 'de'; out.setAttribute('role', 'status');
  function words(x) { return timeWords(Math.floor(x / 60), x % 60); }
  function dig(x) { return Math.floor(x / 60) + ':' + (x % 60 < 10 ? '0' : '') + x % 60; }
  function show() { t = (t + 1440) % 1440; $('.hh', box).setAttribute('transform', 'rotate(' + t / 2 % 360 + ' 100 100)'); $('.mm', box).setAttribute('transform', 'rotate(' + t % 60 * 6 + ' 100 100)'); if (task === null) { out.textContent = 'Es ist ' + words(t).day + '.'; sub.innerHTML = 'Official, ' + dig(t) + ': <b lang="de">' + words(t).off + '</b>'; } }
  [['1 hour back', -60], ['5 min back', -5], ['5 min on', 5], ['1 hour on', 60]].forEach(function (b) { var x = btn('small', b[0]); x.addEventListener('click', function () { t += b[1]; show(); }); r.appendChild(x); });
  if (synth) r.appendChild(talk(function () { speak('Es ist ' + words(task === null ? t : task).day); }));
  var g = side.appendChild(el('div', 'wrow')); g.style.marginTop = '1rem'; var n = btn('check', 'Give me a time to set'), c = btn('check', 'Check'), fb = side.appendChild(el('div')); c.hidden = true; g.appendChild(n); g.appendChild(c);
  n.addEventListener('click', function () { do { task = 60 * (1 + Math.floor(Math.random() * 12)) + 5 * Math.floor(Math.random() * 12); } while (task % 720 === t % 720); out.textContent = 'Es ist ' + words(task).day + '.'; sub.textContent = 'Set the clock to this time, then press Check.'; fb.innerHTML = ''; c.hidden = false; n.textContent = 'Another time'; });
  c.addEventListener('click', function () { var ok = task % 720 === t % 720, m = task % 60; feedback(fb, ok, ok ? 'The clock shows ' + (Math.floor(task / 60) % 12 || 12) + ':' + (m < 10 ? '0' : '') + m + '.' : (m >= 25 && m <= 35 ? '<b lang="de">halb</b> looks forward to the next hour.' : '<b lang="de">nach</b> means past, <b lang="de">vor</b> means to.') + ' Try again.'); if (ok) { c.hidden = true; task = null; } });
  show();
};
W.map = function (w) {
  var B = { L1: ['die Bäckerei', 60, 330], L2: ['die Apotheke', 60, 205], L3: ['die Schule', 60, 80], R1: ['die Bank', 330, 330], R2: ['das Museum', 330, 205], R3: ['das Kino', 330, 80], T: ['das Rathaus', 195, 8] };
  var T = [['L1', 'Nehmen Sie die erste Straße links. Das Gebäude ist auf der linken Seite.', 'Take the first street on the left. The building is on the left-hand side.'], ['L2', 'Nehmen Sie die erste Straße links. Das Gebäude ist auf der rechten Seite.', 'Take the first street on the left. The building is on the right-hand side.'], ['L3', 'Gehen Sie geradeaus. Nehmen Sie die zweite Straße links. Das Gebäude ist auf der rechten Seite.', 'Go straight on. Take the second street on the left. The building is on the right-hand side.'], ['R1', 'Nehmen Sie die erste Straße rechts. Das Gebäude ist auf der rechten Seite.', 'Take the first street on the right. The building is on the right-hand side.'], ['R2', 'Gehen Sie geradeaus. Nehmen Sie die zweite Straße rechts. Das Gebäude ist auf der rechten Seite.', 'Go straight on. Take the second street on the right. The building is on the right-hand side.'], ['R3', 'Nehmen Sie die zweite Straße rechts. Das Gebäude ist auf der linken Seite.', 'Take the second street on the right. The building is on the left-hand side.'], ['T', 'Gehen Sie immer geradeaus, bis zum Ende der Straße.', 'Go straight on all the way to the end of the street.']];
  var svg = '<svg class="map" viewBox="0 0 520 450" role="group" aria-label="Map of a small town"><path class="road" d="M260 450V62M0 300H520M0 175H520"/><text class="rn" x="10" y="305">Gartenstraße</text><text class="rn" x="10" y="180">Marktstraße</text>';
  for (var k in B) svg += '<g class="b" data-b="' + k + '" tabindex="0" role="button" aria-label="' + B[k][0] + '"><rect x="' + B[k][1] + '" y="' + B[k][2] + '" width="130" height="58"/><text x="' + (B[k][1] + 65) + '" y="' + (B[k][2] + 34) + '">' + B[k][0] + '</text></g>';
  svg += '<path d="M260 417l-13 26h26z" fill="#B92A22"/><text x="284" y="440" font-size="15" font-weight="650" fill="#B92A22">Sie sind hier</text></svg>';
  var q = w.appendChild(el('p', 'out')), sub = w.appendChild(el('p', 'sub')), r = w.appendChild(el('div', 'wrow')), m = w.appendChild(el('div', '', svg)), fb = w.appendChild(el('div')), order = shuffle(T), n = 0, cur, done = false; q.lang = 'de'; q.setAttribute('role', 'status'); q.style.marginTop = 0; r.style.marginTop = '.7rem'; m.style.marginTop = '1rem';
  var e = btn('small', 'Show English'), nx = btn('check', 'Next route'); if (synth) r.appendChild(talk(function () { speak(cur[1]); })); r.appendChild(e); r.appendChild(nx);
  function next() { cur = order[n++ % order.length]; done = false; q.textContent = cur[1]; sub.textContent = 'You start at the red arrow and walk up the map. Tap the building you reach.'; fb.innerHTML = ''; $$('.b', m).forEach(function (x) { x.classList.remove('ok', 'no'); }); }
  e.addEventListener('click', function () { sub.textContent = cur[2]; }); nx.addEventListener('click', next);
  function hit(g) { if (done) return; var ok = g.dataset.b === cur[0]; g.classList.add(ok ? 'ok' : 'no'); if (ok) { done = true; feedback(fb, true, 'You have reached <b lang="de">' + B[cur[0]][0] + '</b>.'); } else feedback(fb, false, 'That is <b lang="de">' + B[g.dataset.b][0] + '</b>. Imagine you are walking: after a turn, left and right turn with you.'); }
  $$('.b', m).forEach(function (g) { g.addEventListener('click', function () { hit(g); }); g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); hit(g); } }); }); next();
};
W.compound = function (w) {
  var A = { Hand: 'hand', Haus: 'house', Regen: 'rain', Kühl: 'cool', Kinder: 'children', Schlaf: 'sleep' }, Z = { schuh: ['der', 'shoe', 'm'], tür: ['die', 'door', 'f'], schirm: ['der', 'shield', 'm'], schrank: ['der', 'cupboard', 'm'], garten: ['der', 'garden', 'm'], zimmer: ['das', 'room', 'n'], tasche: ['die', 'bag', 'f'] };
  var real = { Handschuh: 'glove', Handtasche: 'handbag', Haustür: 'front door', Hausschuh: 'slipper', Regenschirm: 'umbrella', Kühlschrank: 'fridge', Kühltasche: 'cool bag', Kindergarten: 'nursery school', Kinderzimmer: "children's room", Kinderschuh: "child's shoe", Schlafzimmer: 'bedroom' }, a = 'Hand', z = 'schuh', found = {};
  function row(o, f) { var d = w.appendChild(el('div', 'wrow')); d.style.marginBottom = '.7rem'; d.lang = 'de'; Object.keys(o).forEach(function (k) { var b = btn('o', k); b.addEventListener('click', function () { f(k); show(); }); b.dataset.k = k; d.appendChild(b); }); return d; }
  var r1 = row(A, function (k) { a = k; }), r2 = row(Z, function (k) { z = k; }), out = w.appendChild(el('p', 'out')), sub = w.appendChild(el('p', 'sub')); out.setAttribute('role', 'status');
  function show() { $$('.o', r1).forEach(function (b) { b.classList.toggle('sel', b.dataset.k === a); }); $$('.o', r2).forEach(function (b) { b.classList.toggle('sel', b.dataset.k === z); }); var word = a + z, m = real[word], g = Z[z]; if (m) found[word] = 1; out.innerHTML = '<span class="g-' + g[2] + '" lang="de">' + g[0] + ' ' + word + '</span> '; if (synth) out.appendChild(sayBtn(g[0] + ' ' + word)); sub.textContent = (m ? A[a] + ' + ' + g[1] + ' = ' + m + '.' : A[a] + ' + ' + g[1] + '. Not a usual word, but it is built correctly.') + ' Real words found: ' + Object.keys(found).length + ' of ' + Object.keys(real).length + '.'; }
  show();
};
/* a link such as flashcards.html#b2 also works while the page is already open */
if (data.id === 'cards' || data.id === 'translate' || data.id === 'games') window.addEventListener('hashchange', function () { location.reload(); });
$$('[data-widget]').forEach(function (w) { W[w.dataset.widget](w); });

if (data.id === 'home') home();
else if (data.id === 'games') gamesPage();
else if (data.id === 'cards') cardPage();
else if (data.id === 'translate') translatePage();
else if (data.verbs) verbPage();
else if (data.review) reviewPage();
else if (data.pool) testPage();
else if (data.sets) lessonPage();
if ($('#story')) storyPage();
})();
