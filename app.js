'use strict';
const APP_VERSION = 11; // bei jeder Änderung zusammen mit CACHE in sw.js erhöhen

/* ---------- Speicher (IndexedDB, nur auf diesem Gerät) ---------- */
const emptyState = () => ({ v: 1, custom: [], notes: {}, steps: {}, sessions: [], active: null, theme: 'gruen', chart: 'trend', plan: null, extra: [] });
let state = emptyState();
let db;

function openDb() {
  return new Promise((ok, fail) => {
    const r = indexedDB.open('fitness', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => fail(r.error);
  });
}
function loadState() {
  return new Promise((ok, fail) => {
    const r = db.transaction('kv').objectStore('kv').get('state');
    r.onsuccess = () => ok(r.result || emptyState());
    r.onerror = () => fail(r.error);
  });
}
async function save() {
  if (window.DEMO) return true; // Testversion: nichts dauerhaft speichern
  const put = () => new Promise((ok, fail) => {
    const tx = db.transaction('kv', 'readwrite');
    tx.objectStore('kv').put(state, 'state');
    tx.oncomplete = ok;
    tx.onerror = tx.onabort = () => fail(tx.error);
  });
  try {
    try { await put(); }
    catch { db = await openDb(); await put(); } // iOS trennt die Verbindung manchmal im Hintergrund
    return true;
  } catch (e) {
    toast('Speichern fehlgeschlagen. Prüfe den freien Speicherplatz.');
    return false;
  }
}

/* ---------- Helfer ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const enc = encodeURIComponent;
const fmt = n => n.toLocaleString('de-DE', { maximumFractionDigits: 2 });
const fmtInput = n => String(n).replace('.', ',');
const day = t => new Date(t).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const shortDay = t => new Date(t).toLocaleDateString('de-DE', { day: 'numeric', month: 'numeric' });
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const plural = (n, one, many) => `${fmt(n)} ${n === 1 ? one : many}`;
const exercises = () => [...STANDARD_EXERCISES, ...OPTIONAL_EXERCISES.filter(e => state.extra.includes(e.id)), ...state.custom];
const exById = id => allExercises().find(e => e.id === id);
const exName = id => exById(id)?.name || 'Gelöschte Übung';
const stepOf = ex => state.steps[ex.id] || ex.step || 2.5;
const bucket = pos => pos <= 2 ? 1 : pos <= 4 ? 2 : 3;
const BUCKETS = { 1: '1.–2. Übung', 2: '3.–4. Übung', 3: 'ab 5. Übung' };
const unitR = ex => ex?.hold ? 's' : 'Wdh.';
const setText = (s, ex, kg = ' kg') => s.w ? `${fmt(s.w)}${kg} × ${s.r}${ex?.hold ? ' s' : ''}` : `${s.r} ${unitR(ex)}`;
const shortSet = (s, ex) => setText(s, ex, '');
const homeExercises = () => OPTIONAL_EXERCISES.filter(e => e.home).sort((a, b) => a.home === b.home ? 0 : a.home === 'kg' ? -1 : 1).sort((a, b) => a.home === b.home ? HOME_LATE.includes(a.id) - HOME_LATE.includes(b.id) : 0);

let toastTimer, undoSnap = null;
function toast(msg, snap = null) {
  const t = $('#toast');
  undoSnap = snap;
  t.innerHTML = `<span>${esc(msg)}</span>${snap ? '<button data-act="undo">Rückgängig</button>' : ''}`;
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), snap ? 7000 : 2600);
}
// Änderung ausführen, speichern und Rückgängig anbieten
async function change(msg, fn) {
  const snap = structuredClone(state);
  fn();
  if (await save()) toast(msg, snap);
}
function ask(text, yes) {
  const d = $('#dlg');
  $('#dlg-text').textContent = text; $('#dlg-yes').textContent = yes;
  d.returnValue = 'no';
  d.showModal();
  return new Promise(ok => d.addEventListener('close', () => ok(d.returnValue === 'yes'), { once: true }));
}

/* ---------- Auswertung ---------- */
// Geschätztes Maximalgewicht (Epley)
const e1rm = s => s.r === 1 ? s.w : s.w * (1 + s.r / 30);
const better = (a, b) => e1rm(a) - e1rm(b) || a.r - b.r;
const topSet = sets => sets.reduce((m, s) => better(s, m) > 0 ? s : m);

// Alle Leistungen einer Übung vor einem Zeitpunkt, älteste zuerst. Position = Platz im Training.
function history(exId, before = Infinity) {
  return state.sessions
    .filter(s => s.start < before)
    .sort((a, b) => a.start - b.start)
    .flatMap(s => {
      const i = s.entries.findIndex(e => e.exId === exId);
      return i < 0 ? [] : [{ sid: s.id, t: s.start, pos: i + 1, sets: s.entries[i].sets, top: topSet(s.entries[i].sets) }];
    });
}
const similar = (hist, pos) => hist.filter(h => Math.abs(h.pos - pos) <= 1).at(-1);

// Kennzahl: Maximalgewicht; bei reinen Körpergewichtsübungen Wiederholungen
function metric(hist, ex) {
  if (ex?.hold) return hist.some(h => h.top.w > 0)
    ? { label: 'Schwerstes Gewicht', unit: 'kg', rows: hist.filter(h => h.top.w > 0).map(h => ({ ...h, y: h.top.w })) }
    : { label: 'Längste Zeit', unit: 's', rows: hist.map(h => ({ ...h, y: h.top.r })) };
  return hist.some(h => h.top.w > 0)
    ? { label: 'Geschätztes Maximalgewicht', unit: 'kg', rows: hist.filter(h => h.top.w > 0).map(h => ({ ...h, y: e1rm(h.top) })) }
    : { label: 'Meiste Wiederholungen', unit: 'Wdh.', rows: hist.map(h => ({ ...h, y: h.top.r })) };
}
// Vergleich des besten Satzes mit einem früheren an ähnlicher Position
function delta(exId, pos, sets, before) {
  const hist = history(exId, before), top = topSet(sets), ref = similar(hist, pos);
  if (hist.length && hist.every(h => better(top, h.top) > 0)) return '<span class="best">Bestwert</span>';
  if (!ref) return '<span class="muted">neu</span>';
  const dw = Math.round((top.w - ref.top.w) * 100) / 100, dr = top.r - ref.top.r;
  const sign = n => (n > 0 ? '+' : '−') + fmt(Math.abs(n));
  const text = dw ? sign(dw) + ' kg' : dr ? sign(dr) + ' ' + unitR(exById(exId)) : 'gleich';
  return `<span class="${better(top, ref.top) > 0 ? 'up' : ''}">${text}</span>`;
}

/* ---------- Training ansehen und bearbeiten ---------- */
// Ohne sid geht es um das laufende Training, mit sid um ein früheres.
const ctx = sid => sid ? state.sessions.find(s => s.id === sid) : state.active;
const setLink = (exId, sid) => `#satz/${enc(exId)}${sid ? '/' + enc(sid) : ''}`;
const standalone = () => navigator.standalone || matchMedia('(display-mode: standalone)').matches;
const isIos = () => /iPhone|iPad/.test(navigator.userAgent);
let sorting = false;

function entryRows(s, sid, readonly) {
  return `<li class="r hd"><span>Übung</span><span>Bester Satz</span><span>Vergleich</span></li>` + s.entries.map((e, i) =>
    `<li><a class="r" href="${readonly ? '#verlauf/' + enc(e.exId) : setLink(e.exId, sid)}"><span><i class="b${bucket(i + 1)}"></i>${i + 1}. ${esc(exName(e.exId))}</span><span class="num">${shortSet(topSet(e.sets), exById(e.exId))}</span>${delta(e.exId, i + 1, e.sets, s.start)}</a></li>`).join('');
}
const sortRows = (s, sid) => s.entries.map((e, i) => `<li class="r sort"><span>${i + 1}. ${esc(exName(e.exId))}</span>
  <button data-act="move" data-i="${i}" data-d="-1" data-sid="${esc(sid)}" aria-label="${esc(exName(e.exId))} nach vorn"${i ? '' : ' disabled'}>↑</button>
  <button data-act="move" data-i="${i}" data-d="1" data-sid="${esc(sid)}" aria-label="${esc(exName(e.exId))} nach hinten"${i < s.entries.length - 1 ? '' : ' disabled'}>↓</button></li>`).join('');

function workTable(s, sid) {
  const pos = s.entries.length + 1, done = new Set(s.entries.map(e => e.exId));
  const w = workoutById(s.wid), all = (w?.home ? homeExercises() : exercises()).filter(e => !done.has(e.id));
  const planned = w ? w.ex.filter(x => !done.has(x.id) && exById(x.id)) : [], isPlanned = new Set(planned.map(x => x.id));
  const open = w ? all.filter(e => !isPlanned.has(e.id)) : all;
  const row = (e, n) => {
    const hist = history(e.id, s.start), h = similar(hist, pos) || hist.at(-1);
    return `<li><a href="${setLink(e.id, sid)}"><span>${esc(e.name)}<small>${n ? plural(n, 'Satz', 'Sätze') + ' geplant' : esc(e.muscle)}</small></span>${
      h ? `<span class="right"><span class="num">${shortSet(h.top, e)}</span><small>als ${h.pos}. Übung</small></span>` : ''}</a></li>`;
  };
  const free = open.length ? `<ul class="list">${open.map(e => row(e)).join('')}</ul>` : '';
  return `<ol class="tab">${sorting ? sortRows(s, sid) : entryRows(s, sid) + (all.length ? `<li class="r now"><span>${pos}. Übung unten wählen</span></li>` : '')}</ol>
    ${s.entries.length > 1 ? `<button class="link" data-act="sort">${sorting ? 'Reihenfolge fertig' : 'Reihenfolge ändern'}</button>` : ''}
    ${sorting ? '' : !w ? (free && `<h2>Übung wählen</h2>${free}`) : `<h2>${planned.length ? 'Noch geplant' : 'Alles Geplante ist erledigt'}</h2>
      ${planned.length ? `<ul class="list">${planned.map(x => row(exById(x.id), x.n)).join('')}</ul>` : ''}
      ${free && `<details><summary>Andere Übung machen</summary>${free}</details>`}`}
    ${!sorting && (state.plan?.workouts || w) ? `<label class="fieldlabel" for="wsel">Welches Training ist das?</label><select class="field" id="wsel" data-sid="${esc(sid)}"><option value="">Ohne Plan</option>${[...(state.plan?.workouts || []), ...HOME_WORKOUTS].map(o => `<option value="${esc(o.id)}"${o === w ? ' selected' : ''}>${esc(o.name)}</option>`).join('')}</select>` : ''}`;
}

function viewTraining() {
  const a = state.active;
  if (!a) {
    const last = [...state.sessions].sort((x, y) => y.start - x.start).slice(0, 5);
    const next = nextWorkout(), others = (state.plan?.workouts || []).filter(w => w !== next);
    return `<h1>Training</h1>
      ${isIos() && !standalone() && !window.DEMO ? '<div class="box">Installiere die App, bevor du Trainings einträgst: Tippe in Safari auf Teilen und dann auf „Zum Home-Bildschirm“. Die installierte App hat einen eigenen Speicher.</div>' : ''}
      <p class="muted">${last.length ? `Letztes Training: ${day(last[0].start)}` : 'Starte dein erstes Training und wähle die Übungen in der Reihenfolge, in der du sie machst.'}</p>
      ${next ? `<div class="box"><strong>${others.length ? 'Als Nächstes: ' : ''}${esc(next.name)}</strong><p class="muted small">${exNames(next)}</p></div>
      <button class="btn" data-act="start" data-w="${esc(next.id)}">${esc(next.name)} starten</button>
      <h2>Oder etwas anderes</h2><ul class="list">${others.map(w => `<li><button class="pickrow" data-act="start" data-w="${esc(w.id)}"><span>${esc(w.name)} starten<small>${exNames(w)}</small></span></button></li>`).join('')}
        <li><a href="#uebungen/zuhause"><span>Zuhause trainieren<small>Körpergewicht oder Kettlebell</small></span></a></li>
        <li><button class="pickrow" data-act="start"><span>Ohne Plan starten<small>Übungen frei wählen</small></span></button></li></ul><p></p>
      <a class="btn quiet" href="#plan">Plan ändern</a>`
        : `<button class="btn" data-act="start">Training starten</button><a class="btn quiet" href="#uebungen/zuhause">Zuhause trainieren</a><a class="btn quiet" href="#plan">Trainingsplan erstellen</a>`}
      <button class="btn quiet" data-act="backfill">Training nachtragen</button>
      ${last.length ? `<h2>Letzte Trainings</h2>${sessionList(last)}` : ''}`;
  }
  return `<h1>${workoutById(a.wid) ? esc(workoutById(a.wid).name) : 'Training'} läuft</h1>
    <div class="split muted"><span>${day(a.start)}</span><span id="rest" class="best"></span></div>
    ${workTable(a, '')}<h2></h2>
    ${a.entries.length ? '<button class="btn" data-act="finish">Training beenden</button>' : ''}
    <button class="btn quiet" data-act="discard">Training verwerfen</button>`;
}

const localInput = t => new Date(t - new Date(t).getTimezoneOffset() * 60000).toISOString().slice(0, 16);
function viewEdit(sid) {
  const s = ctx(sid);
  if (!sid || !s) return go('fortschritt');
  return `<h1>Training bearbeiten</h1><p class="muted small">Änderungen werden sofort gespeichert.</p>
    <label class="fieldlabel" for="when">Datum und Uhrzeit</label>
    <input class="field" type="datetime-local" id="when" data-sid="${esc(sid)}" value="${localInput(s.start)}" max="${localInput(Date.now())}">
    ${workTable(s, sid)}<h2></h2><a class="btn" href="#einheit/${enc(sid)}">Fertig</a>`;
}

/* ---------- Satz eintragen ---------- */
let draft = null;    // { w, r }
let editIdx = null;  // Satz, der gerade korrigiert wird
let figOpen = null;  // null = automatisch: offen bis zum ersten Satz

function viewSet(id, sid) {
  const ex = exById(id), s = ctx(sid);
  if (!ex || !s) return go(sid ? 'fortschritt' : 'training');
  const idx = s.entries.findIndex(e => e.exId === id);
  const pos = idx < 0 ? s.entries.length + 1 : idx + 1;
  const sets = idx < 0 ? [] : s.entries[idx].sets;
  const hist = history(id, s.start), last = hist.at(-1), sim = similar(hist, pos), ref = sim || last;
  if (editIdx !== null && !sets[editIdx]) { editIdx = null; draft = null; }
  if (!draft) {
    const src = editIdx !== null ? sets[editIdx] : sets.at(-1) || ref?.sets[0];
    draft = { w: src ? src.w : ex.extra ? 0 : ex.home ? 12 : 20, r: src ? src.r : ex.hold ? 30 : 10 };
  }
  const editing = editIdx !== null;
  const rows = Math.max(sets.length + (editing ? 0 : 1), ref ? ref.sets.length : 0);
  let table = `<li class="r hd"><span>Satz</span><span>${ref ? `${shortDay(ref.t)} als ${ref.pos}.` : 'Früher'}</span><span>${sid ? shortDay(s.start) : 'Heute'}</span></li>`;
  for (let i = 0; i < rows; i++) {
    const mine = sets[i], old = ref?.sets[i];
    const cells = `<span>${i + 1}</span><span class="${mine || !old ? 'muted' : ''}">${old ? shortSet(old, ex) : '–'}</span>`;
    table += mine
      ? `<li><button class="r${i === editIdx ? ' edit' : ''}" data-act="pick" data-i="${i}" aria-label="Satz ${i + 1}, ${setText(mine, ex)}, korrigieren">${cells}<span class="num val${old && better(mine, old) > 0 && i !== editIdx ? ' up' : ''}">${shortSet(mine, ex)}</span></button></li>`
      : `<li class="r${!editing && i === sets.length ? ' now' : ''}">${cells}<span>${!editing && i === sets.length ? 'jetzt' : ''}</span></li>`;
  }
  const data = `data-id="${esc(id)}" data-sid="${esc(sid)}"`;
  const canFig = Figure.has(id), showFig = canFig && (figOpen ?? (!sets.length && !sid));
  const taken = new Set(s.entries.map(e => e.exId)), goal = workoutById(s.wid)?.ex.find(x => x.id === id)?.n;
  return `<div class="bar"><a class="back" href="${sid ? '#bearbeiten/' + enc(sid) : '#training'}">‹ ${sid ? 'Training bearbeiten' : 'Zum Training'}</a></div>
    <h1>${esc(ex.name)}</h1>
    <div class="split muted"><span>${pos}. Übung im Training${goal ? `, ${plural(goal, 'Satz', 'Sätze')} geplant` : ''}</span><span id="rest" class="best"></span></div>
    ${showFig ? Figure.html(id, esc(ex.name)) : ''}
    ${canFig ? `<button class="link" data-act="fig" data-open="${showFig ? '' : 1}">${showFig ? 'Bewegung ausblenden' : 'Bewegung zeigen'}</button>` : ''}
    ${state.notes[id] ? `<p><strong>Notiz:</strong> ${esc(state.notes[id])}</p>` : ''}
    <ol class="tab sets">${table}</ol>
    <p class="muted small" style="margin:10px 0 0">${!last ? `Noch keine Vergleichswerte. ${ex.home === 'kg' ? 'Beginne ohne Zusatzgewicht.' : 'Beginne mit einem Gewicht, das du sauber bewegen kannst.'}`
      : !sim ? 'An dieser Position hast du die Übung noch nicht gemacht. Verglichen wird mit dem letzten Mal.'
      : sim !== last ? `Verglichen wird an ähnlicher Position. Letztes Mal als ${last.pos}. Übung: ${setText(last.top, ex)}.` : 'Letztes Mal, an ähnlicher Position.'}${sets.length ? ' Tippe auf einen Satz, um ihn zu korrigieren.' : ''}</p>
    <div class="entry"><div class="pads">${stepper('w', ex.extra ? 'Zusatz in kg' : 'Gewicht in kg', draft.w)}${stepper('r', ex.hold ? (ex.side ? 'Sekunden je Seite' : 'Sekunden') : ex.side ? 'Wdh. je Seite' : 'Wiederholungen', draft.r)}</div>
      ${editing ? `<div class="row"><button class="btn quiet" data-act="delset" ${data}>Löschen</button><button class="btn quiet" data-act="cancel">Abbrechen</button><button class="btn" data-act="putset" ${data}>Ändern</button></div>`
        : `<button class="btn" data-act="putset" ${data}>Satz ${sets.length + 1} speichern</button>`}</div>
    ${sets.length ? `<a class="btn quiet" href="${sid ? '#bearbeiten/' + enc(sid) : '#training'}">Nächste Übung</a>
      <label class="fieldlabel" for="swap">Falsche Übung gewählt?</label>
      <select class="field" id="swap" ${data}><option value="">Sätze einer anderen Übung zuordnen</option>${[...new Set([...(ex.home ? homeExercises() : []), ...exercises()])].filter(e => !taken.has(e.id)).map(e => `<option value="${esc(e.id)}">${esc(e.name)}</option>`).join('')}</select>` : ''}
    ${ex.custom ? '' : guide(ex)}`;
}
const stepper = (k, label, val) => `<div class="pad"><label for="in-${k}">${label}</label><div>
  <button data-act="step" data-k="${k}" data-d="-1" aria-label="${label} verringern">−</button>
  <input id="in-${k}" data-k="${k}" inputmode="${k === 'w' ? 'decimal' : 'numeric'}" autocomplete="off" value="${fmtInput(val)}">
  <button data-act="step" data-k="${k}" data-d="1" aria-label="${label} erhöhen">+</button></div></div>`;

const items = (a, tag = 'ul') => `<${tag} class="guide">${a.map(x => `<li>${esc(x)}</li>`).join('')}</${tag}>`;
const guide = ex => `<h2>Startposition</h2>${items(ex.start)}<h2>Bewegung</h2>${items(ex.move, 'ol')}
  <h2>Endposition</h2>${Figure.has(ex.id) ? Figure.still(ex.id, esc(ex.name)) : ''}${items(ex.end)}<h2>Rückweg</h2>${items(ex.back)}
  <h2>Hier solltest du es spüren</h2><p>${esc(ex.feel)}</p><h2>Diese Fehler vermeiden</h2>${items(ex.avoid)}<h2>Atmung</h2><p>${esc(ex.breath)}</p>
  <p class="muted small">Brich ab, wenn du stechenden Schmerz spürst. Bei Beschwerden frag eine Trainerin, einen Trainer oder eine Arztpraxis.</p>`;

/* ---------- Übungen ---------- */
const placeTabs = home => `<div class="seg" role="group" aria-label="Ort"><button data-act="place" data-k="" aria-pressed="${!home}">Meine Übungen</button><button data-act="place" data-k="zuhause" aria-pressed="${home}">Zuhause</button></div>`;
function viewHome(kind) {
  const k = Object.hasOwn(HOME_KINDS, kind) ? kind : 'alle', ws = state.plan?.workouts, min = w => Math.round(totalSets(w) * 2.5 / 5) * 5;
  return `<h1>Übungen</h1>${placeTabs(true)}<p class="muted">Mit dem eigenen Körpergewicht oder einer Kettlebell</p>
    <h2>Fertige Trainings</h2>${state.active ? '<div class="box">Gerade läuft schon ein Training. Beende es, bevor du ein neues startest. <a href="#training">Zum Training</a></div>' : ''}
    ${HOME_WORKOUTS.map(w => `<div class="box hw"><strong>${esc(w.name.replace('Zuhause: ', ''))}</strong><p class="muted small">${esc(w.text)}. ${plural(totalSets(w), 'Satz', 'Sätze')}, etwa ${min(w)} Minuten.</p><p class="small">${exNames(w)}</p>
      <div class="row">${ws && ws.length < MAX_WORKOUTS ? `<button class="btn quiet" data-act="hometake" data-w="${w.id}">In meinen Plan</button>` : ''}${state.active ? '' : `<button class="btn" data-act="start" data-w="${w.id}">Starten</button>`}</div></div>`).join('')}
    <h2>Einzelne Übungen</h2>
    <div class="fill"><div class="seg" role="group" aria-label="Ausrüstung">${Object.entries(HOME_KINDS).map(([x, n]) => `<button data-act="place" data-k="zuhause/${x}" aria-pressed="${x === k}">${n}</button>`).join('')}</div>
    <ul class="list">${homeExercises().filter(e => k === 'alle' || e.home === k).map(e => `<li><a href="#uebung/${enc(e.id)}/zuhause"><span>${esc(e.name)}<small>${esc(e.muscle)}</small></span></a></li>`).join('')}</ul>
    <p class="muted small" style="margin-top:10px">Zum Einstieg passen oft 8 bis 12 kg oder 12 bis 16 kg, je nach Kraft und Erfahrung. Nimm das Gewicht, mit dem alle Wiederholungen sauber bleiben.</p></div>`;
}
function viewExercises(place, kind) {
  if (place === 'zuhause') return viewHome(kind);
  return `<h1>Übungen</h1>${placeTabs(false)}<p class="muted">Bewegung, Hinweise und Notizen</p>
    <a class="btn quiet" href="#plan">${state.plan?.workouts ? 'Mein Plan' : 'Trainingsplan erstellen'}</a><p></p>
    <ul class="list">${exercises().map(e => `<li><a href="#uebung/${enc(e.id)}"><span>${esc(e.name)}<small>${esc(e.muscle)}</small></span></a></li>`).join('')}</ul>
    <h2>Eigene Übung</h2>
    <form data-form="custom">
      <label class="fieldlabel" for="c-name">Name</label><input class="field" id="c-name" required maxlength="40" autocomplete="off">
      <label class="fieldlabel" for="c-muscle">Muskelgruppe</label><input class="field" id="c-muscle" maxlength="60" autocomplete="off">
      <p></p><button class="btn quiet">Übung hinzufügen</button>
    </form>`;
}
function viewExercise(id, from) {
  const ex = exById(id), body = from === 'koerper', home = from === 'zuhause';
  if (!ex) return go('uebungen');
  const used = [...state.sessions, ...(state.active ? [state.active] : [])].some(s => s.entries.some(e => e.exId === id));
  return `<div class="bar"><a class="back" href="${body ? '#koerper' : home ? '#uebungen/zuhause' : '#uebungen'}">‹ ${body ? 'Körper' : home ? 'Zuhause' : 'Alle Übungen'}</a></div><h1>${esc(ex.name)}</h1><p class="muted">${esc(ex.muscle)}</p>
    ${Figure.has(id) ? Figure.html(id, esc(ex.name)) + '<p class="muted small" style="margin-top:8px">Kräftig gefärbte Muskeln arbeiten hauptsächlich, blasse helfen mit. Wische über die Figur, um sie zu drehen. Im Standbild unten zeigt die gelbe Linie den Weg der Bewegung.</p>' : ''}
    ${ex.optional && !state.extra.includes(id) ? `<button class="btn${ex.home ? ' quiet' : ''}" data-act="addex" data-id="${esc(id)}" style="margin-top:12px">In meine Übungen aufnehmen</button>` : ''}
    ${ex.custom ? '' : guide(ex)}
    ${ex.custom ? `<fieldset class="hits"><legend>Welche Muskeln trainiert die Übung hauptsächlich?</legend>${Object.entries(MUSCLES).map(([m, [n]]) => `<label><input type="checkbox" data-hit="${m}" data-id="${esc(id)}"${ex.hits?.[m] ? ' checked' : ''}>${n}</label>`).join('')}</fieldset>` : ''}
    <label class="fieldlabel" for="note">Deine Notiz</label>
    <textarea class="field" id="note" data-id="${esc(id)}" maxlength="500" placeholder="Zum Beispiel: Sitzhöhe 4">${esc(state.notes[id] || '')}</textarea>
    <label class="fieldlabel" for="stepsel">Gewichtsschritt</label>
    <select class="field" id="stepsel" data-id="${esc(id)}">${[1, 1.25, 2, 2.5, 4, 5, 10].map(s => `<option value="${s}"${s === stepOf(ex) ? ' selected' : ''}>${fmt(s)} kg</option>`).join('')}</select>
    <p></p><a class="btn quiet" href="#verlauf/${enc(id)}">Fortschritt ansehen</a>
    ${(ex.custom || (ex.optional && state.extra.includes(id))) && !used ? `<button class="btn quiet" data-act="delex" data-id="${esc(id)}">${ex.custom ? 'Übung löschen' : 'Aus meiner Liste entfernen'}</button>` : ''}`;
}

/* ---------- Diagramme ---------- */
const W = 340, H = 204, L = 44, R = 14, T = 18, B = 28;
let reads = []; // Texte zum angetippten Punkt oder Balken
const val = (y, unit) => `${unit === 'kg' ? fmt(Math.round(y * 2) / 2) : fmt(Math.round(y))} ${unit}`;

function axis(min, max, whole) {
  const raw = Math.max((max - min) / 3, whole ? 1 : 1.5);
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map(k => k * mag).find(k => k >= raw - 1e-9 && (!whole || Number.isInteger(k)));
  const lo = Math.max(0, Math.floor(min / step) * step), hi = Math.max(Math.ceil(max / step) * step, lo + step);
  const y = v => T + (hi - v) / (hi - lo) * (H - T - B);
  let grid = '';
  for (let v = lo; v <= hi + 1e-9; v += step) grid += `<line class="grid" x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 7}" y="${y(v) + 4}" text-anchor="end">${fmt(v)}</text>`;
  return { y, grid };
}
const mark = (i, sel, label, inner) => `<g class="mark" role="button" tabindex="0" data-act="mark" data-i="${i}" aria-pressed="${i === sel}" aria-label="${esc(label)}">${inner}</g>`;
const ends = n => n < 3 ? [...Array(n).keys()] : [0, Math.floor((n - 1) / 2), n - 1];
const xText = (x, s) => `<text x="${x}" y="${H - 6}" text-anchor="middle">${s}</text>`;
const frame = (label, svg, sel) => `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="group" aria-label="${label}">${svg}</svg><div class="readout small" id="readout" aria-live="polite">${reads[sel] || ''}</div></div>`;
const posLegend = extra => `<div class="legend">${[1, 2, 3].map(b => `<span><i class="b${b}"></i>${BUCKETS[b]}</span>`).join('')}${extra || ''}</div>`;
const plain = s => s.replace(/<[^>]+>/g, ' ');

function chartTrend(m, ex) {
  const rows = m.rows.slice(-10), n = rows.length, sel = n - 1;
  const { y, grid } = axis(Math.min(...rows.map(r => r.y)), Math.max(...rows.map(r => r.y)), m.unit !== 'kg');
  const x = i => n === 1 ? (L + W - R) / 2 : L + 14 + i * (W - L - R - 16) / (n - 1);
  reads = rows.map(h => `<strong>${val(h.y, m.unit)}</strong> am ${day(h.t)}<br><span class="muted">Bester Satz ${setText(h.top, ex)}, als ${h.pos}. Übung</span>`);
  return `<h2>${m.label}</h2>` + frame(`${m.label}, letzte ${n} Trainings`, grid + ends(n).map(i => xText(x(i), shortDay(rows[i].t))).join('')
    + `<polyline class="trend" points="${rows.map((r, i) => `${x(i)},${y(r.y)}`).join(' ')}"/>`
    + rows.map((r, i) => mark(i, sel, plain(reads[i]), `<circle cx="${x(i)}" cy="${y(r.y)}" r="15" fill="transparent"/><circle class="c b${bucket(r.pos)}" cx="${x(i)}" cy="${y(r.y)}" r="11"/><text class="t${bucket(r.pos)}" x="${x(i)}" y="${y(r.y) + 4.5}">${r.pos}</text>`)).join(''), sel)
    + posLegend() + `<p class="muted small" style="margin-top:8px">Die Zahl im Punkt ist die Position im Training.${m.unit === 'kg' && !ex?.hold ? ' Das Maximalgewicht ist aus Gewicht und Wiederholungen geschätzt. Über 12 Wiederholungen wird es ungenau.' : ''}</p>`;
}

function chartPosition(m, ex) {
  const rows = m.rows.slice(-20), sel = rows.length - 1, maxPos = Math.max(3, ...rows.map(r => r.pos));
  const { y, grid } = axis(Math.min(...rows.map(r => r.y)), Math.max(...rows.map(r => r.y)), m.unit !== 'kg');
  const band = (W - L) / maxPos, cx = p => L + (p - .5) * band;
  reads = rows.map(h => `<strong>${val(h.y, m.unit)}</strong> als ${h.pos}. Übung<br><span class="muted">${day(h.t)}, bester Satz ${setText(h.top, ex)}</span>`);
  let svg = grid, table = '';
  for (let p = 1; p <= maxPos; p++) {
    svg += xText(cx(p), p + '.');
    const g = rows.map((r, i) => ({ r, i })).filter(o => o.r.pos === p);
    if (!g.length) continue;
    const mean = g.reduce((s, o) => s + o.r.y, 0) / g.length, gap = Math.min(11, (band - 14) / g.length);
    if (g.length > 1) svg += `<line class="mean" x1="${cx(p) - band * .36}" x2="${cx(p) + band * .36}" y1="${y(mean)}" y2="${y(mean)}"/>`;
    svg += g.map((o, k) => { const x = cx(p) + (k - (g.length - 1) / 2) * gap; return mark(o.i, sel, plain(reads[o.i]), `<circle cx="${x}" cy="${y(o.r.y)}" r="12" fill="transparent"/><circle class="c b${bucket(p)}" cx="${x}" cy="${y(o.r.y)}" r="6.5"/>`); }).join('');
    table += `<li><div class="item"><span>Als ${p}. Übung<small>${plural(g.length, 'Training', 'Trainings')}</small></span><span class="right num">${g.length > 1 ? 'Ø ' : ''}${val(mean, m.unit)}</span></div></li>`;
  }
  return `<h2>${m.label} nach Position</h2>` + frame(`${m.label} nach Position im Training`, svg, sel)
    + posLegend('<span><i class="line"></i>Durchschnitt</span>')
    + `<p class="muted small" style="margin-top:8px">Letzte ${plural(rows.length, 'Training', 'Trainings')}. Innerhalb einer Position stehen neuere weiter rechts. Auch dein allgemeiner Fortschritt steckt in diesen Zahlen.</p><ul class="list">${table}</ul>`;
}

function bars(title, data, whole, cls = 'ba') {
  const sel = data.length - 1, { y, grid } = axis(0, Math.max(...data.map(d => d.y), 1), whole);
  const band = (W - L) / data.length, w = Math.min(24, band - 4), y0 = y(0);
  reads = data.map(d => d.read);
  return `<h2>${title}</h2>` + frame(title, grid + ends(data.length).map(i => xText(L + (i + .5) * band, data[i].x)).join('')
    + data.map((d, i) => { const x = L + (i + .5) * band - w / 2, t = y(d.y), r = Math.min(4, y0 - t);
      return mark(i, sel, plain(d.read), `<rect x="${L + i * band}" y="${T}" width="${band}" height="${y0 - T}" fill="transparent"/>${d.y ? `<path class="c ${cls}" d="M${x} ${y0}V${t + r}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}V${y0}Z"/>` : ''}`); }).join(''), sel);
}
function chartVolume(hist, ex) {
  const hold = !!ex?.hold, weighted = !hold && hist.some(h => h.top.w > 0), rows = weighted ? hist.filter(h => h.top.w > 0) : hist;
  const title = weighted ? 'Bewegtes Gewicht pro Training in kg' : hold ? 'Sekunden pro Training' : 'Wiederholungen pro Training';
  return bars(title, rows.slice(-10).map(h => {
    const y = h.sets.reduce((s, x) => s + (weighted ? x.w : 1) * x.r, 0);
    return { y, x: shortDay(h.t), read: `<strong>${fmt(y)} ${weighted ? 'kg' : unitR(ex)}</strong> am ${day(h.t)}<br><span class="muted">${plural(h.sets.length, 'Satz', 'Sätze')}, als ${h.pos}. Übung</span>` };
  }), true) + `<p class="muted small" style="margin-top:8px">${weighted ? 'Gewicht mal Wiederholungen, über alle Sätze addiert.' : 'Alle Sätze addiert.'}</p>`;
}
function chartWeeks() {
  const monday = new Date(); monday.setHours(0, 0, 0, 0); monday.setDate(monday.getDate() - (monday.getDay() + 6) % 7);
  const data = [];
  for (let k = 7; k >= 0; k--) {
    const a = new Date(monday); a.setDate(a.getDate() - 7 * k);
    const b = new Date(a); b.setDate(b.getDate() + 7);
    const s = state.sessions.filter(x => x.start >= +a && x.start < +b);
    const sets = s.reduce((n, x) => n + x.entries.reduce((m, e) => m + e.sets.length, 0), 0);
    data.push({ y: s.length, x: shortDay(+a), read: `<strong>${plural(s.length, 'Training', 'Trainings')}</strong> in der Woche ab ${shortDay(+a)}<br><span class="muted">${plural(sets, 'Satz', 'Sätze')} insgesamt</span>` });
  }
  return bars('Trainings pro Woche', data, true);
}

/* ---------- Fortschritt ---------- */
function sessionList(list) {
  return `<ul class="list">${list.map(s => `<li><a href="#einheit/${enc(s.id)}"><span>${day(s.start)}<small>${s.wname ? esc(s.wname) + ': ' : ''}${s.entries.map(e => esc(exName(e.exId))).join(', ') || 'Noch keine Übungen'}</small></span></a></li>`).join('')}</ul>`;
}
function viewProgress() {
  const all = [...state.sessions].sort((a, b) => b.start - a.start);
  const rows = allExercises().map(e => ({ e, h: history(e.id) })).filter(x => x.h.length);
  if (!rows.length) return '<h1>Fortschritt</h1><p class="muted">Nach deinem ersten beendeten Training siehst du hier Bestwerte und Verläufe.</p>';
  return `<h1>Fortschritt</h1>${chartWeeks()}
    <h2>Bestwerte</h2><ul class="list">${rows.map(({ e, h }) => {
      const b = h.reduce((m, x) => better(x.top, m.top) > 0 ? x : m);
      return `<li><a href="#verlauf/${enc(e.id)}"><span>${esc(e.name)}<small>${h.length}-mal trainiert</small></span><span class="right"><span class="num">${shortSet(b.top, e)}</span><small>als ${b.pos}. Übung</small></span></a></li>`;
    }).join('')}</ul><p></p><a class="btn quiet" href="#plan">Muskelpartien bewerten</a><h2>Alle Trainings</h2>${sessionList(all)}`;
}
const CHARTS = { trend: 'Verlauf', pos: 'Position', vol: 'Volumen' };
function viewHistory(id) {
  const ex = exById(id);
  if (!ex) return go('fortschritt');
  const hist = history(id), head = `<div class="bar"><a class="back" href="#fortschritt">‹ Fortschritt</a></div><h1>${esc(ex.name)}</h1>`;
  if (!hist.length) return head + '<p class="muted">Für diese Übung gibt es noch kein beendetes Training.</p>';
  const type = CHARTS[state.chart] ? state.chart : 'trend';
  return `${head}<div class="seg" role="group" aria-label="Auswertung">${Object.entries(CHARTS).map(([k, n]) => `<button data-act="chart" data-k="${k}" aria-pressed="${k === type}">${n}</button>`).join('')}</div>
    ${type === 'trend' ? chartTrend(metric(hist, ex), ex) : type === 'pos' ? chartPosition(metric(hist, ex), ex) : chartVolume(hist, ex)}
    <h2>Alle Einträge</h2>
    <ul class="list">${[...hist].reverse().map(h => `<li><a href="#einheit/${enc(h.sid)}"><span>${day(h.t)}<small>als ${h.pos}. Übung</small></span><span class="right num">${h.sets.map(s => shortSet(s, ex)).join('<br>')}</span></a></li>`).join('')}</ul>
    <p></p><a class="btn quiet" href="#uebung/${enc(id)}">Bewegung ansehen</a>`;
}
function viewSession(sid) {
  const s = ctx(sid);
  if (!sid || !s) return go('fortschritt');
  const min = Math.round((s.end - s.start) / 60000);
  return `<div class="bar"><a class="back" href="#fortschritt">‹ Fortschritt</a></div><h1>${day(s.start)}</h1>
    <p class="muted">${s.wname ? esc(s.wname) + ', ' : ''}${plural(s.entries.length, 'Übung', 'Übungen')}${min > 0 ? ` in ${plural(min, 'Minute', 'Minuten')}` : ''}</p>
    <ol class="tab">${entryRows(s, sid, true)}</ol>
    <p class="muted small" style="margin-top:8px">Verglichen wird mit dem vorherigen Training an ähnlicher Position.</p>
    <a class="btn quiet" href="#bearbeiten/${enc(sid)}">Training bearbeiten</a>
    <button class="btn quiet" data-act="delsession" data-sid="${esc(sid)}">Training löschen</button>`;
}

/* ---------- Mehr ---------- */
const THEMES = {
  gruen: ['Neongrün', 'Grün führt, Gelb zeigt Bestwerte', '#050907', '#39FF6A', '#F4FF3A'],
  gelb: ['Neongelb', 'Gelb auf reinem Schwarz, Grün zeigt Bestwerte', '#000000', '#F4FF3A', '#39FF6A'],
  sanft: ['Gedämpft', 'Weiches Grün und Gelb auf Anthrazit', '#14181A', '#B4F28A', '#F3E27A']
};
function viewMore() {
  return `<h1>Mehr</h1><h2>Farben</h2>
    <div class="themes">${Object.entries(THEMES).map(([k, [n, d, ...c]]) => `<button data-act="theme" data-k="${k}" aria-pressed="${k === state.theme}"><span class="sw">${c.map(x => `<i style="background:${x}"></i>`).join('')}</span><span>${n}<small>${d}</small></span></button>`).join('')}</div>
    <h2>Datensicherung</h2>
    <p class="muted small">Deine Daten liegen nur auf diesem Gerät. Wenn du die App löschst, sind sie weg. Sichere sie regelmäßig in „Dateien“.</p>
    <button class="btn quiet" data-act="export">Daten sichern</button>
    <button class="btn quiet" data-act="import">Sicherung laden</button>
    <p class="muted small" style="margin-top:20px">Version ${APP_VERSION}<br>${BODY_CREDIT}</p>`;
}
function applyTheme() {
  const k = THEMES[state.theme] ? state.theme : 'gruen';
  document.documentElement.dataset.theme = k;
  $('meta[name=theme-color]').content = THEMES[k][2];
}

/* ---------- Navigation ---------- */
const ROUTES = {
  training: [viewTraining, 'training'], satz: [viewSet, 'training'],
  uebungen: [viewExercises, 'uebungen'], uebung: [viewExercise, 'uebungen'], plan: [viewPlan, 'uebungen'], planung: [viewWorkout, 'uebungen'],
  fortschritt: [viewProgress, 'fortschritt'], verlauf: [viewHistory, 'fortschritt'], einheit: [viewSession, 'fortschritt'],
  bearbeiten: [viewEdit, 'fortschritt'], koerper: [Body.html, 'koerper'], mehr: [viewMore, 'mehr']
};
const parts = () => location.hash.slice(1).split('/').map(x => { try { return decodeURIComponent(x); } catch { return ''; } });
function go(route) {
  if (location.hash === '#' + route) render(); else location.hash = route;
  return null;
}
function render(keepScroll) {
  const [name, id = '', sid = ''] = parts();
  const [view, tab] = ROUTES[name] || ROUTES.training;
  applyTheme();
  const html = view(id, sid);
  if (html === null) return;
  // Tastatur sauber schließen, bevor das Eingabefeld verschwindet
  if (document.activeElement?.matches('input, textarea, select')) document.activeElement.blur();
  const top = $('#main').scrollTop;
  $('#main').innerHTML = html;
  $('#main').scrollTop = keepScroll === true ? top : 0;
  const active = name === 'satz' && sid ? 'fortschritt' : name === 'uebung' && sid === 'koerper' ? 'koerper' : tab;
  document.querySelectorAll('#tabs a').forEach(a => a.hash === '#' + active ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  Figure.mount($('#main'));
  Body.mount($('#main'));
  tick();
  if (keepScroll !== true && keepScroll !== 'start') $('#main').focus({ preventScroll: true });
}
let stay = false; // true: beim nächsten Seitenwechsel die Scrollposition behalten
addEventListener('hashchange', () => {
  draft = editIdx = figOpen = null; sorting = wsort = false;
  // Leere nachgetragene Trainings nicht aufheben
  const keep = state.sessions.filter(s => s.entries.length || parts().includes(s.id));
  if (keep.length !== state.sessions.length) { state.sessions = keep; save(); }
  render(stay); stay = false;
});

// Pausenzeit seit dem letzten Satz
function tick() {
  const el = $('#rest');
  if (!el || !state.active || parts()[2]) return;
  const t = Math.max(0, ...state.active.entries.flatMap(e => e.sets.map(s => s.t || 0)));
  const sec = Math.floor((Date.now() - t) / 1000);
  el.textContent = t && sec < 1800 ? `Pause ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}` : '';
}
setInterval(tick, 1000);

/* ---------- Eingaben ---------- */
function readInput(el) {
  const k = el.dataset.k, n = Number(el.value.trim().replace(',', '.'));
  const ok = el.value.trim() !== '' && Number.isFinite(n) && (k === 'w' ? n >= 0 && n <= 1000 : Number.isInteger(n) && n >= 1 && n <= 200);
  if (ok) draft[k] = Math.round(n * 100) / 100;
  return ok;
}
// Fragt nach, wenn ein Wert nach Tippfehler aussieht
function suspicious(set, known, ex) {
  if (set.r > 50 && !ex?.hold) return `${set.r} Wiederholungen in einem Satz.`;
  const ws = known.map(s => s.w).filter(w => w > 0);
  if (!ws.length) return '';
  const hi = Math.max(...ws), lo = Math.min(...ws);
  if (set.w > hi * 1.5 && set.w - hi > 10) return `${fmt(set.w)} kg ist viel mehr als bisher (höchstens ${fmt(hi)} kg).`;
  if (set.w < lo * .5 && lo - set.w > 10) return `${fmt(set.w)} kg ist viel weniger als bisher (mindestens ${fmt(lo)} kg).`;
  return '';
}

const actions = {
  ...planActions,
  ...Body.actions,
  async addex(el) {
    const id = el.dataset.id;
    await change(`${exName(id)} aufgenommen`, () => { state.extra.push(id); });
    render(true);
  },
  place(el) {
    if (el.getAttribute('aria-pressed') === 'true') return;
    stay = el.dataset.k.includes('/'); // Filter in der Liste: Seite nicht nach oben springen lassen
    go('uebungen' + (el.dataset.k ? '/' + el.dataset.k : ''));
  },
  async hometake(el) {
    const h = workoutById(el.dataset.w), w = { id: uid(), name: h.name, ex: structuredClone(h.ex) };
    await change(`${w.name} ist jetzt in deinem Plan`, () => { state.plan.workouts.push(w); for (const x of w.ex) if (!state.extra.includes(x.id)) state.extra.push(x.id); });
    go('planung/' + enc(w.id));
  },
  async undo() {
    if (!undoSnap) return;
    state = undoSnap; editIdx = null;
    if (await save()) toast('Rückgängig gemacht');
    render(true);
  },
  async start(el) { if (state.active) return go('training'); const w = workoutById(el?.dataset.w); state.active = { id: uid(), start: Date.now(), entries: [], ...(w ? { wid: w.id, wname: w.name } : {}) }; await save(); go('training'); },
  async backfill() {
    const s = { id: uid(), start: Date.now(), end: Date.now(), entries: [] };
    state.sessions.push(s); await save(); go('bearbeiten/' + enc(s.id));
  },
  async discard() {
    if (state.active.entries.length && !await ask('Dieses Training mit allen Sätzen verwerfen?', 'Verwerfen')) return;
    await change('Training verworfen', () => { state.active = null; }); render();
  },
  async finish() {
    const a = state.active;
    await change('Training gespeichert', () => {
      const lastSet = Math.max(...a.entries.flatMap(e => e.sets.map(s => s.t || 0)));
      state.sessions.push({ id: a.id, start: a.start, end: a.end || Math.max(lastSet, a.start), entries: a.entries, ...(a.wid ? { wid: a.wid, wname: a.wname } : {}) });
      state.active = null;
    });
    go('einheit/' + enc(a.id));
  },
  sort() { sorting = !sorting; render(true); },
  async move(el) {
    const i = +el.dataset.i, j = i + +el.dataset.d, e = ctx(el.dataset.sid).entries;
    await change(`${exName(e[i].exId)} ist jetzt ${j + 1}. Übung`, () => { [e[i], e[j]] = [e[j], e[i]]; });
    render(true);
  },
  step(el) {
    const k = el.dataset.k, input = $('#in-' + k);
    if (!readInput(input)) input.value = fmtInput(draft[k]);
    const ex = exById(parts()[1]), d = +el.dataset.d * (k === 'w' ? stepOf(ex) : ex.hold ? 5 : 1);
    draft[k] = Math.min(k === 'w' ? 1000 : 200, Math.max(k === 'w' ? 0 : 1, Math.round((draft[k] + d) * 100) / 100));
    input.value = fmtInput(draft[k]);
  },
  pick(el) { const i = +el.dataset.i; editIdx = editIdx === i ? null : i; draft = null; render(true); },
  cancel() { editIdx = null; draft = null; render(true); },
  fig(el) { figOpen = !!el.dataset.open; render(true); if (figOpen) $('#main').scrollTop = 0; },
  figplay(el) { el.closest('.fig').toggle(); },
  async putset(el) {
    if (!readInput($('#in-w'))) return toast('Gib ein Gewicht zwischen 0 und 1000 kg ein.');
    if (!readInput($('#in-r'))) return toast(`Gib ganze ${exById(el.dataset.id).hold ? 'Sekunden' : 'Wiederholungen'} zwischen 1 und 200 ein.`);
    const { id, sid } = el.dataset, s = ctx(sid), idx = editIdx, ex = exById(id);
    const hist = history(id, s.start);
    let entry = s.entries.find(e => e.exId === id);
    const others = entry ? entry.sets.filter((_, i) => i !== idx) : [];
    const doubt = suspicious(draft, [...hist.slice(-5).flatMap(h => h.sets), ...others], ex);
    if (doubt && !await ask(`${doubt} Trotzdem speichern?`, 'Speichern')) return;
    const set = { w: draft.w, r: draft.r };
    const best = hist.length && [...hist.map(h => h.top), ...others].every(p => better(set, p) > 0);
    const nr = (idx ?? (entry ? entry.sets.length : 0)) + 1;
    await change(best ? `Neuer Bestwert: ${setText(set, ex)}` : idx === null ? `Satz ${nr}: ${setText(set, ex)}` : `Satz ${nr} geändert: ${setText(set, ex)}`, () => {
      if (idx !== null) { Object.assign(entry.sets[idx], set); return; }
      if (!entry) s.entries.push(entry = { exId: id, sets: [] });
      entry.sets.push(sid ? set : { ...set, t: Date.now() });
    });
    if (idx !== null) { editIdx = null; draft = null; }
    render(true);
  },
  async delset(el) {
    const { id, sid } = el.dataset, s = ctx(sid), entry = s.entries.find(e => e.exId === id), i = editIdx;
    await change(`Satz ${i + 1} gelöscht`, () => {
      entry.sets.splice(i, 1);
      if (!entry.sets.length) s.entries = s.entries.filter(e => e !== entry);
    });
    editIdx = null; draft = null; render(true);
  },
  async delex(el) {
    const id = el.dataset.id;
    await change('Übung entfernt', () => { state.custom = state.custom.filter(e => e.id !== id); state.extra = state.extra.filter(x => x !== id); state.plan?.workouts?.forEach(w => { w.ex = w.ex.filter(x => x.id !== id); }); delete state.notes[id]; delete state.steps[id]; });
    go('uebungen');
  },
  async delsession(el) {
    if (!await ask('Dieses Training löschen?', 'Löschen')) return;
    await change('Training gelöscht', () => { state.sessions = state.sessions.filter(x => x.id !== el.dataset.sid); });
    go('fortschritt');
  },
  mark(el) {
    document.querySelectorAll('.mark').forEach(d => d.setAttribute('aria-pressed', d === el));
    $('#readout').innerHTML = reads[+el.dataset.i];
  },
  async chart(el) { state.chart = el.dataset.k; undoSnap = null; await save(); render(true); },
  async theme(el) { state.theme = el.dataset.k; undoSnap = null; await save(); render(true); },
  async export() {
    const name = `training-${new Date().toLocaleDateString('sv-SE')}.json`;
    const file = new File([JSON.stringify(state, null, 1)], name, { type: 'application/json' });
    if (isIos() && navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file] }); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  },
  import() { $('#import-file').click(); }
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (el) actions[el.dataset.act](el);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Tab') document.documentElement.dataset.kbd = '';
  const el = e.target.closest?.('.mark');
  if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); actions.mark(el); }
});
// iOS verschiebt die Seite für die Tastatur und setzt sie nicht immer zurück
document.addEventListener('focusout', () => setTimeout(() => { if (!document.activeElement?.matches('input, textarea, select')) scrollTo(0, 0); }, 50));
document.addEventListener('focusin', e => { if (e.target.matches('.pad input')) e.target.select(); });
document.addEventListener('input', e => { if (e.target.matches('.pad input')) readInput(e.target); });
document.addEventListener('change', async e => {
  const el = e.target, { id, sid } = el.dataset;
  if (el.id === 'note') await change('Notiz gespeichert', () => { state.notes[id] = el.value.trim(); });
  if (el.id === 'stepsel') await change('Gewichtsschritt gespeichert', () => { state.steps[id] = +el.value; });
  if (el.dataset.hit) await change('Muskeln gespeichert', () => { const h = (exById(id).hits ??= {}); if (el.checked) h[el.dataset.hit] = 1; else delete h[el.dataset.hit]; });
  if (el.id === 'swap' && el.value) {
    const to = el.value;
    await change(`Sätze gehören jetzt zu ${exName(to)}`, () => { ctx(sid).entries.find(x => x.exId === id).exId = to; });
    go(setLink(to, sid).slice(1));
  }
  if (el.id === 'wsel') {
    const w = workoutById(el.value), s = ctx(sid);
    await change(w ? `Gehört jetzt zu ${w.name}` : 'Ohne Plan', () => { if (w) { s.wid = w.id; s.wname = w.name; } else { delete s.wid; delete s.wname; } });
    render(true);
  }
  if (el.id === 'wname') {
    const w = workoutById(el.dataset.w), name = el.value.trim();
    if (w && name) await change('Name gespeichert', () => { w.name = name; });
    render(true);
  }
  if (el.id === 'when') {
    const t = new Date(el.value).getTime(), s = ctx(sid);
    if (!Number.isFinite(t) || t > Date.now()) { toast('Wähle ein Datum, das nicht in der Zukunft liegt.'); el.value = localInput(s.start); return; }
    await change('Datum geändert', () => { s.end += t - s.start; s.start = t; });
    render(true);
  }
  if (el.id === 'import-file' && el.files[0]) { const f = el.files[0]; await importFile(f); el.value = ''; }
});
document.addEventListener('submit', async e => {
  if (e.target.dataset.form !== 'custom') return;
  e.preventDefault();
  const name = $('#c-name').value.trim(), muscle = $('#c-muscle').value.trim();
  if (!name) return toast('Gib einen Namen ein.');
  if (allExercises().some(x => x.name.toLowerCase() === name.toLowerCase())) return toast('Diese Übung gibt es schon.');
  const id = 'c' + uid();
  await change('Übung hinzugefügt. Wähle jetzt ihre Muskeln.', () => { state.custom.push({ id, name, muscle, custom: true, hits: {} }); });
  go('uebung/' + enc(id));
});

/* ---------- Sicherung laden ---------- */
// Übernimmt nur bekannte Felder mit gültigen Werten, wirft bei allem anderen.
function cleanBackup(d) {
  const need = ok => { if (!ok) throw new Error('Format'); };
  const str = (x, max) => { need(typeof x === 'string' && x.length <= max); return x; };
  const time = x => { need(Number.isFinite(x) && x > 0 && x < 8e15); return x; };
  const isObj = x => x && typeof x === 'object' && !Array.isArray(x);
  need(isObj(d) && d.v === 1 && Array.isArray(d.sessions) && Array.isArray(d.custom));
  const session = s => {
    need(isObj(s) && Array.isArray(s.entries));
    return {
      id: str(s.id, 60), start: time(s.start), ...(s.end ? { end: time(s.end) } : {}), ...(s.wid ? { wid: str(s.wid, 60), wname: str(s.wname || '', 30) } : {}),
      entries: s.entries.map(e => {
        need(isObj(e) && Array.isArray(e.sets) && e.sets.length);
        return { exId: str(e.exId, 60), sets: e.sets.map(x => {
          need(isObj(x) && Number.isFinite(x.w) && x.w >= 0 && x.w <= 1000 && Number.isInteger(x.r) && x.r >= 1 && x.r <= 200);
          return { w: x.w, r: x.r, ...(x.t ? { t: time(x.t) } : {}) };
        }) };
      })
    };
  };
  const map = (o, f) => Object.fromEntries(Object.entries(isObj(o) ? o : {}).map(([k, v]) => [str(k, 60), f(v)]));
  const sessions = d.sessions.map(session).filter(s => s.entries.length);
  sessions.forEach(s => { s.end ??= s.start; });
  return {
    v: 1, sessions, active: d.active ? session(d.active) : null,
    theme: THEMES[d.theme] ? d.theme : 'gruen', chart: CHARTS[d.chart] ? d.chart : 'trend',
    custom: d.custom.map(c => { need(isObj(c)); return { id: str(c.id, 60), name: str(c.name, 40), muscle: str(c.muscle || '', 60), custom: true, hits: Object.fromEntries(Object.keys(isObj(c.hits) ? c.hits : {}).filter(m => Object.hasOwn(MUSCLES, m)).map(m => [m, 1])) }; }),
    extra: OPTIONAL_EXERCISES.map(e => e.id).filter(id => Array.isArray(d.extra) && d.extra.includes(id)),
    plan: isObj(d.plan) && Object.hasOwn(AIMS, d.plan.aim) && [1, 2, 3, 4, 5, 6].includes(d.plan.days)
      ? { aim: d.plan.aim, days: d.plan.days, ...(Array.isArray(d.plan.workouts) && d.plan.workouts.length
        ? { workouts: d.plan.workouts.slice(0, MAX_WORKOUTS).map(w => { need(isObj(w) && Array.isArray(w.ex)); return { id: str(w.id, 60), name: str(w.name, 30), ex: w.ex.map(x => { need(isObj(x) && Number.isInteger(x.n) && x.n >= 1 && x.n <= 10); return { id: str(x.id, 60), n: x.n }; }) }; }) }
        : { sets: map(d.plan.sets, v => { need(Number.isInteger(v) && v >= 0 && v <= 10); return v; }) }) } : null,
    notes: map(d.notes, v => str(v, 500)),
    steps: map(d.steps, v => { need(Number.isFinite(v) && v > 0 && v <= 50); return v; })
  };
}
async function importFile(file) {
  let next;
  try { next = cleanBackup(JSON.parse(await file.text())); }
  catch { return toast('Das ist keine gültige Sicherung dieser App.'); }
  if (!await ask(`Sicherung mit ${plural(next.sessions.length, 'Training', 'Trainings')} laden? Alle jetzigen Daten auf diesem Gerät werden ersetzt.`, 'Ersetzen')) return;
  await change('Sicherung geladen', () => { state = next; state.plan = upgradePlan(state.plan); });
  render();
}

/* ---------- Start ---------- */
(async () => {
  if (window.DEMO) { state = { ...emptyState(), ...window.DEMO }; state.plan = upgradePlan(state.plan); render(); return; }
  try {
    db = await openDb();
    state = { ...emptyState(), ...await loadState() };
    state.plan = upgradePlan(state.plan);
  } catch {
    $('#main').innerHTML = '<h1>Speicher nicht verfügbar</h1><p>Die App kann hier keine Daten speichern. Öffne sie außerhalb des privaten Modus.</p>';
    return;
  }
  render('start');
  navigator.storage?.persist?.().catch(() => {});
  if (!('serviceWorker' in navigator)) return;
  // Neue Version: sofort neu laden, solange noch nichts angetippt wurde, sonst beim nächsten Öffnen
  let touched = false, had = !!navigator.serviceWorker.controller;
  addEventListener('pointerdown', () => { touched = true; }, { capture: true });
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!had) { had = true; return; }
    if (touched) toast('Neue Version geladen. Sie startet beim nächsten Öffnen.'); else location.reload();
  });
  navigator.serviceWorker.register('sw.js').then(reg => {
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { touched = false; reg.update().catch(() => {}); } });
  }).catch(() => {});
})();
