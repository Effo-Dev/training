'use strict';
/* ---------- Planbewertung ----------
   Gezählt werden Sätze pro Muskel und Woche: voll, wenn er hauptsächlich arbeitet, halb, wenn er mithilft. */

// core: wesentliche Partie. Die übrigen gelten als Ergänzung und brauchen nur den halben Zielwert.
const MUSCLES = {
  brust: ['Brust', true], lat: ['Breiter Rücken', true], ruecken: ['Mittlerer Rücken', true], unterruecken: ['Unterer Rücken', true],
  schulterv: ['Vordere Schulter', true], bizeps: ['Bizeps', true], trizeps: ['Trizeps', true], bauch: ['Gerader Bauch', true],
  quad: ['Oberschenkel vorn', true], ham: ['Oberschenkel hinten', true], gesaess: ['Gesäß', true],
  schulters: ['Seitliche Schulter', false], schulterh: ['Hintere Schulter', false], seitbauch: ['Seitlicher Bauch', false], waden: ['Waden', false]
};
// target: Sätze pro wesentlichem Muskel und Woche. Die rund 10 Sätze für Muskelaufbau, die 2–3 schweren Sätze für Kraft und
// zwei Tage pro Woche folgen ACSM (2026) und WHO (2020). Die übrigen Zielwerte sind daraus abgeleitete Richtwerte.
const AIMS = {
  aufbau: { name: 'Muskelaufbau', text: 'Mehr Muskelmasse', target: 10, reps: [6, 15], min: 2.5,
    tips: ['6 bis 15 Wiederholungen pro Satz. Am Ende wären noch etwa 1 bis 3 saubere möglich.', '1,5 bis 2 Minuten Pause zwischen den Sätzen.', 'Schaffst du in allen Sätzen 15 Wiederholungen, erhöhe das Gewicht um einen Schritt.', 'Wichtige Muskeln nach vorn in die Reihenfolge nehmen, dort bist du am stärksten.'] },
  arme: { name: 'Pralle Arme', text: 'Muskelaufbau mit Schwerpunkt Bizeps und Trizeps', target: 10, focus: { bizeps: 14, trizeps: 14 }, reps: [6, 15], min: 2.5,
    tips: ['8 bis 15 Wiederholungen bei den Armübungen am Kabelturm. Am Ende wären noch etwa 0 bis 2 saubere möglich.', 'Der Trizeps macht mehr als die Hälfte des Oberarms aus. Trainiere ihn mindestens so viel wie den Bizeps.', 'Arme nach Rücken und Brust trainieren. Willst du die Arme besonders voranbringen, mach sie in einem der Trainings zuerst.', 'Bizeps und Trizeps im Wechsel, zum Beispiel Kabelcurls und dann Trizepsdrücken, spart Zeit.', 'Schaffst du in allen Sätzen 15 Wiederholungen, erhöhe das Gewicht um einen Schritt.', 'Ohne genug Essen, Eiweiß und Schlaf wachsen auch die Arme kaum.'] },
  kraft: { name: 'Mehr Kraft', text: 'Höhere Gewichte bewegen', target: 5, reps: [3, 8], min: 3.5,
    tips: ['3 bis 8 Wiederholungen mit schwerem Gewicht, etwa 80 Prozent deines Maximalgewichts oder etwas darunter.', '2 bis 4 Minuten Pause zwischen den Sätzen.', 'Beinpresse, Brustpresse, Rudern und Latzug zuerst machen, kleine Muskeln danach.', 'Übe die Technik einige Wochen mit leichterem Gewicht, bevor du schwer trainierst. Bauch und unteren Rücken weiter mit 8 bis 15 Wiederholungen.'] },
  gesund: { name: 'Gesund und fit', text: 'Alltag, Haltung, Ausgleich', target: 4, reps: [8, 15], min: 2,
    tips: ['8 bis 15 Wiederholungen pro Satz, ohne dich völlig zu verausgaben.', '1 bis 2 Minuten Pause zwischen den Sätzen.', 'Dazu pro Woche mindestens 150 Minuten zügige Ausdauer, zum Beispiel schnelles Gehen oder Radfahren.'] },
  abnehmen: { name: 'Abnehmen', text: 'Fett verlieren, Muskeln erhalten', target: 6, reps: [6, 15], min: 2,
    tips: ['Krafttraining schützt beim Abnehmen vor allem deine Muskeln. Ob du abnimmst, entscheiden hauptsächlich Ernährung und Bewegung im Alltag.', '6 bis 15 Wiederholungen. Halte deine Gewichte möglichst, auch wenn du abnimmst.', 'Dazu pro Woche mindestens 150 Minuten zügige Ausdauer.'] }
};
const ENOUGH = .9; // ab 90 Prozent des Richtwerts gilt ein Muskel als gut abgedeckt
const MAX_SETS = 3; // so viele Sätze pro Übung schlägt die App höchstens vor
let planMode = 'plan';

const allExercises = () => [...STANDARD_EXERCISES, ...OPTIONAL_EXERCISES, ...state.custom];
const goalFor = (aim, m) => AIMS[aim].focus?.[m] ?? AIMS[aim].target / (MUSCLES[m][1] ? 1 : 2);
const zero = () => Object.fromEntries(Object.keys(MUSCLES).map(m => [m, 0]));
const names = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' und ' + a.at(-1);

/* Ein Plan besteht aus einem oder mehreren Trainings, die sich abwechseln:
   plan = { aim, days, workouts: [{ id, name, ex: [{ id, n }] }] }, n = Sätze, Reihenfolge = geplante Reihenfolge */
const MAX_WORKOUTS = 6;
const workoutById = id => state.plan?.workouts?.find(w => w.id === id) || HOME_WORKOUTS.find(w => w.id === id);
const freeName = () => { const used = new Set((state.plan.workouts || []).map(w => w.name)); return 'Training ' + ([...'ABCDEFGH'].find(c => !used.has('Training ' + c)) || 'neu'); };
const totalSets = w => w.ex.reduce((s, x) => s + x.n, 0);
const minutesOf = (aim, n) => Math.round(n * AIMS[aim].min / 5) * 5;
const exNames = w => w.ex.map(x => esc(exName(x.id))).join(', ') || 'Noch keine Übungen';

// Pläne bis Version 8 kannten nur eine Satzzahl pro Übung und machten jedes Mal alles
function upgradePlan(p) {
  if (!p || p.workouts || !p.days) return p;
  const { sets = {}, ...rest } = p;
  return { ...rest, workouts: [{ id: uid(), name: 'Training A', ex: exercises().map(e => ({ id: e.id, n: sets[e.id] ?? 3 })).filter(x => x.n > 0) }] };
}
// Das Training nach dem zuletzt gemachten
function nextWorkout() {
  const ws = state.plan?.workouts || [];
  const last = [...state.sessions].sort((a, b) => b.start - a.start).find(s => ws.some(w => w.id === s.wid));
  return ws[last ? (ws.findIndex(w => w.id === last.wid) + 1) % ws.length : 0];
}

/* ---------- Aufteilen ---------- */
const REGION = { brust: 'push', schulterv: 'push', schulters: 'push', trizeps: 'push', lat: 'pull', ruecken: 'pull', schulterh: 'pull', bizeps: 'pull', quad: 'legs', ham: 'legs', gesaess: 'legs', waden: 'legs', bauch: 'core', unterruecken: 'core', seitbauch: 'core' };
const regionOf = e => REGION[Object.entries(e?.hits || {}).sort((a, b) => b[1] - a[1])[0]?.[0]];
const SPLITS = {
  gleich: ['Ein Training', 'Jedes Mal alle Übungen', ['Training A']],
  wechsel: ['Ganzkörper A und B', 'Jedes Mal der ganze Körper, die Übungen wechseln sich ab', ['Training A', 'Training B']],
  ou: ['Oberkörper und Unterkörper', 'Bauch und unterer Rücken gehören zum Unterkörper', ['Oberkörper', 'Unterkörper']],
  ppl: ['Drücken, Ziehen, Beine', 'Brust, Schulter und Trizeps, dann Rücken und Bizeps, dann Beine und Rumpf', ['Drücken', 'Ziehen', 'Beine']]
};
function splitPlan(kind) {
  const sets = {};
  for (const w of state.plan.workouts || []) for (const x of w.ex) sets[x.id] = Math.max(sets[x.id] || 0, x.n);
  const list = exercises().filter(e => state.plan.workouts ? sets[e.id] : true), counts = {};
  const ws = SPLITS[kind][2].map(name => ({ id: uid(), name, ex: [] }));
  for (const e of list) {
    const r = regionOf(e), item = () => ({ id: e.id, n: sets[e.id] || 3 });
    let to;
    if (kind === 'gleich' || !r) to = ws; // Eigene Übungen ohne Muskelangabe kommen in jedes Training
    else if (kind === 'wechsel') {
      const c = counts[r] ??= [0, 0], i = c[0] !== c[1] ? +(c[1] < c[0]) : +(ws[1].ex.length < ws[0].ex.length);
      c[i]++; to = [ws[i]];
    } else if (kind === 'ou') to = [ws[r === 'push' || r === 'pull' ? 0 : 1]];
    else to = [ws[r === 'push' ? 0 : r === 'pull' ? 1 : 2]];
    to.forEach(w => w.ex.push(item()));
  }
  return ws;
}

// Sätze pro Muskel und Woche laut Plan. Bei mehreren Trainings im Wechsel kommt jedes entsprechend seltener dran.
function planLoad(workouts, days) {
  const load = zero();
  for (const w of workouts) for (const x of w.ex) for (const [m, k] of Object.entries(exById(x.id)?.hits || {})) load[m] += x.n * k * days / workouts.length;
  return load;
}

// Tatsächliche Sätze der letzten 28 Tage, auf eine Woche gerechnet
function realLoad() {
  const now = Date.now(), first = Math.min(...state.sessions.map(s => s.start));
  const list = state.sessions.filter(s => s.start > now - 28 * 86400000);
  const weeks = Math.min(4, Math.max(1, (now - first) / (7 * 86400000)));
  const load = zero(), reps = [];
  for (const s of list) for (const en of s.entries) {
    if (!exById(en.exId)?.hold) reps.push(...en.sets.map(x => x.r)); // Sekunden sind keine Wiederholungen
    for (const [m, k] of Object.entries(exById(en.exId)?.hits || {})) load[m] += en.sets.length * k / weeks;
  }
  return { load, reps, days: list.length / weeks, count: list.length };
}

// Ergänzt schrittweise den Satz, der die größten Lücken schließt, möglichst in einem passenden und kurzen Training
function suggest(plan) {
  const days = Math.max(2, plan.days), ws = structuredClone(plan.workouts), per = days / ws.length;
  for (let i = 0; i < 120; i++) {
    const load = planLoad(ws, days);
    let best = null, top = 1e-6;
    for (const w of ws) for (const e of allExercises()) {
      if (e.spec && !state.extra.includes(e.id)) continue; // Zielübungen nur, wenn du sie aufgenommen hast
      const x = w.ex.find(y => y.id === e.id);
      if (x?.n >= MAX_SETS) continue;
      const need = Object.entries(e.hits || {}).reduce((s, [m, k]) => s + Math.min(k * per, Math.max(0, goalFor(plan.aim, m) * ENOUGH - load[m])), 0);
      const fits = !w.ex.length || w.ex.some(y => regionOf(exById(y.id)) === regionOf(e));
      const gain = need * (x ? 1 : .9) * (fits ? 1 : .6) * (1 - totalSets(w) * .002);
      if (gain > top) { top = gain; best = { w, e, x }; }
    }
    if (!best) break;
    if (best.x) best.x.n++; else best.w.ex.push({ id: best.e.id, n: 2 });
  }
  const more = ws.flatMap((w, i) => w.ex.map(x => ({ w, e: exById(x.id), from: plan.workouts[i].ex.find(y => y.id === x.id)?.n || 0, to: x.n })).filter(x => x.to > x.from));
  return { days, more, workouts: ws };
}

const level = (x, goal) => x < .05 ? 'none' : x < goal * ENOUGH - .01 ? 'low' : x > 20.05 ? 'high' : 'ok';
const LEVEL = { none: 'fehlt', low: 'zu wenig', ok: 'gut', high: 'sehr viel' };
function muscleRows(aim, load, core) {
  return `<ul class="list mus">${Object.entries(MUSCLES).filter(([, x]) => x[1] === core).map(([m, [n]]) => {
    const goal = goalFor(aim, m), l = level(load[m], goal), shown = Math.round(load[m] * 2) / 2;
    return `<li><div class="item"><span>${n}<small>${fmt(shown)} von ${fmt(goal)} Sätzen</small></span><span class="right lv-${l}">${LEVEL[l]}</span></div>
      <div class="meter" aria-hidden="true"><i class="lv-${l}" style="width:${Math.min(100, load[m] / goal * 100).toFixed(0)}%"></i></div></li>`;
  }).join('')}</ul>`;
}

function verdict(aim, load, days, real) {
  const by = (core, ...ls) => Object.entries(MUSCLES).filter(([m, x]) => x[1] === core && ls.includes(level(load[m], goalFor(aim, m)))).map(([, x]) => x[0]);
  const none = by(true, 'none'), low = by(true, 'low'), extra = by(false, 'none', 'low'), high = [...by(true, 'high'), ...by(false, 'high')];
  const head = none.length ? 'Wesentliche Muskelpartien fehlen' : low.length ? (low.length > 6 ? 'Alles Wesentliche ist dabei, aber insgesamt zu wenig' : 'Alles Wesentliche ist dabei, aber teils zu wenig') : 'Alle wesentlichen Muskelpartien sind gut abgedeckt';
  const out = [];
  if (none.length) out.push(`${real ? 'Nicht trainiert' : 'Nicht im Plan'}: ${names(none)}.`);
  if (low.length) out.push(`Zu wenig Sätze für dein Ziel: ${low.length === 11 ? 'alle wesentlichen Partien' : names(low)}.`);
  if (extra.length) out.push(`Als Ergänzung ausbaufähig: ${names(extra)}.`);
  if (high.length) out.push(`Mehr als 20 Sätze pro Woche: ${names(high)}. Das ist meist mehr als nötig, achte auf genug Erholung.`);
  if (days < 1.75) out.push(real ? `Du trainierst im Schnitt ${fmt(Math.round(days * 10) / 10)}-mal pro Woche. Empfohlen sind mindestens zwei Trainings.` : 'Ein Training pro Woche ist wenig. Empfohlen ist, jede große Muskelgruppe mindestens zweimal zu trainieren.');
  return `<div class="box verdict"><strong>${head}</strong>${out.map(x => `<p>${x}</p>`).join('')}</div>`;
}

function viewPlan(step) {
  const plan = state.plan;
  if (!plan?.aim || step === 'ziel') return `<div class="bar"><a class="back" href="${plan?.days ? '#plan' : '#uebungen'}">‹ Zurück</a></div><h1>Was ist dein wichtigstes Ziel?</h1>
    <p class="muted">Danach richtet sich, wie viele Sätze jeder Muskel braucht.</p>
    <ul class="list">${Object.entries(AIMS).map(([k, a]) => `<li><button class="pickrow" data-act="planaim" data-k="${k}" aria-pressed="${k === plan?.aim}"><span>${a.name}<small>${a.text}</small></span></button></li>`).join('')}</ul>`;
  if (!plan.days || step === 'tage') return `<div class="bar"><a class="back" href="#plan/ziel">‹ Ziel</a></div><h1>Wie oft trainierst du pro Woche insgesamt?</h1>
    <p class="muted">Wähle, was du wirklich schaffst. Nicht jede Übung muss jedes Mal dabei sein, das legst du danach fest.</p>
    <ul class="list">${[1, 2, 3, 4, 5, 6].map(n => `<li><button class="pickrow" data-act="plandays" data-k="${n}" aria-pressed="${n === plan.days}"><span>${n}-mal</span></button></li>`).join('')}</ul>`;
  if (!plan.workouts?.length || step === 'aufteilen') return `<div class="bar"><a class="back" href="${plan.workouts?.length ? '#plan' : '#plan/tage'}">‹ Zurück</a></div><h1>Wie willst du deine Übungen aufteilen?</h1>
    <p class="muted">Mehrere Trainings machst du im Wechsel. Du kannst danach alles einzeln ändern.${plan.workouts?.length ? ' Deine jetzige Aufteilung wird ersetzt, die Übungen bleiben im Plan.' : ''}</p>
    <ul class="list">${Object.entries(SPLITS).map(([k, [n, t]]) => `<li><button class="pickrow" data-act="plansplit" data-k="${k}"><span>${n}<small>${t}</small></span></button></li>`).join('')}</ul>`;
  const aim = AIMS[plan.aim], real = planMode === 'real';
  return `<div class="bar"><a class="back" href="#uebungen">‹ Übungen</a></div><h1>Mein Plan</h1>
    <p class="muted">Ziel: ${aim.name}, ${plan.days}-mal pro Woche</p>
    <div class="row"><a class="btn quiet" href="#plan/ziel">Ziel ändern</a><a class="btn quiet" href="#plan/tage">Tage ändern</a></div>
    <div class="seg" role="group" aria-label="Grundlage"><button data-act="planmode" data-k="plan" aria-pressed="${!real}">Plan</button><button data-act="planmode" data-k="real" aria-pressed="${real}">Letzte 4 Wochen</button></div>
    ${real ? realPart(plan, aim) : planPart(plan, aim)}
    <h2>So trainierst du für dein Ziel</h2>${items(aim.tips)}
    <p class="muted small">So wird gezählt: Ein Satz zählt voll für Muskeln, die hauptsächlich arbeiten, und halb für Muskeln, die mithelfen. Die Zielwerte sind Richtwerte für gesunde Erwachsene und ersetzen keine Beratung durch Trainer oder Arztpraxis.</p>`;
}
const muscleBlocks = (aim, load) => `<h2>Wesentliche Muskelpartien</h2><p class="muted small">Sätze pro Woche</p>${muscleRows(aim, load, true)}<h2>Ergänzend</h2>${muscleRows(aim, load, false)}`;
function unknownNote(list) {
  const u = list.filter(e => e.custom && !Object.keys(e.hits || {}).length);
  return u.length ? `<div class="box">Noch nicht mitgezählt: ${names(u.map(e => esc(e.name)))}. Öffne die Übung und wähle ihre Muskeln aus.</div>` : '';
}

// Erklärt die Abfolge, zum Beispiel "Woche 1: A, B, A. Woche 2: B, A, B."
function rhythm(ws, days) {
  const week = k => [...Array(days)].map((_, i) => esc(ws[(k * days + i) % ws.length].name)).join(', ');
  const same = days % ws.length === 0, per = days / ws.length;
  return `${same ? `Jede Woche: ${week(0)}.` : `Woche 1: ${week(0)}.<br>Woche 2: ${week(1)}.`}<br>Jedes Training kommt ${same ? '' : 'im Schnitt '}${fmt(Math.round(per * 10) / 10)}-mal pro Woche dran. So rechnet auch die Bewertung.`;
}

function planPart(plan, aim) {
  const ws = plan.workouts, load = planLoad(ws, plan.days), s = suggest(plan), many = ws.length > 1;
  const after = Math.max(...s.workouts.map(w => minutesOf(plan.aim, totalSets(w))));
  const list = [...(s.days > plan.days ? [['Zweimal pro Woche trainieren', 'statt einmal']] : []),
    ...s.more.map(({ w, e, from, to }) => [esc(e.name) + (from ? '' : ' aufnehmen'), (many ? esc(w.name) + ': ' : '') + (from ? `${to} statt ${plural(from, 'Satz', 'Sätze')}` : `${to} Sätze, ${esc(e.muscle)}`)])];
  const planned = new Set(ws.flatMap(w => w.ex.map(x => x.id)));
  return `<h2>${many ? 'Deine Trainings im Wechsel' : 'Dein Training'}</h2>
      <ul class="list">${ws.map(w => `<li><a href="#planung/${enc(w.id)}"><span>${esc(w.name)}<small>${exNames(w)}</small></span><span class="right"><span class="num">${plural(totalSets(w), 'Satz', 'Sätze')}</span><small>etwa ${minutesOf(plan.aim, totalSets(w))} min</small></span></a></li>`).join('')}</ul>
      ${many ? `<div class="box"><strong>${plan.days}-mal pro Woche insgesamt</strong><p>${rhythm(ws, plan.days)}</p></div>` : ''}<p class="muted small" style="margin-top:8px">Tippe auf ein Training, um Übungen, Sätze und Reihenfolge zu ändern.</p>
      <div class="row">${ws.length < MAX_WORKOUTS ? '<button class="btn quiet" data-act="wadd">Training hinzufügen</button>' : ''}<a class="btn quiet" href="#plan/aufteilen">Neu aufteilen</a></div>`
    + '<h2>Bewertung</h2>' + verdict(plan.aim, load, plan.days) + unknownNote(exercises().filter(e => planned.has(e.id)))
    + (list.length ? `<h2>Vorschläge</h2><ul class="list">${list.map(([a, b]) => `<li><div class="item"><span>${a}<small>${b}</small></span></div></li>`).join('')}</ul>
      <p class="muted small" style="margin-top:8px">${many ? 'Das längste Training' : 'Ein Training'} dauert dann etwa ${after} Minuten.${after > 75 ? ' Ist dir das zu lang, trainiere öfter oder ändere nur einzelne Übungen.' : ''}</p>
      <p class="muted small">Mehr als 3 Sätze pro Übung schlägt die App nicht vor, weil jeder weitere Satz weniger bringt. Du kannst sie selbst einstellen.</p>
      <button class="btn" data-act="planapply">Vorschläge übernehmen</button>` : '')
    + muscleBlocks(plan.aim, load);
}

let wsort = false;
function viewWorkout(id) {
  const w = workoutById(id);
  if (!w || w.home) return go('plan');
  const inside = new Set(w.ex.map(x => x.id)), rest = exercises().filter(e => !inside.has(e.id)), wid = esc(w.id), n = totalSets(w);
  const btn = (x, d, label, sign, off) => `<button data-act="wsets" data-w="${wid}" data-id="${esc(x.id)}" data-d="${d}" aria-label="${esc(exName(x.id))}: ${label}"${off ? ' disabled' : ''}>${sign}</button>`;
  return `<div class="bar"><a class="back" href="#plan">‹ Mein Plan</a></div><h1>${esc(w.name)}</h1>
    <p class="muted">${plural(w.ex.length, 'Übung', 'Übungen')}, ${plural(n, 'Satz', 'Sätze')}, etwa ${minutesOf(state.plan.aim, n)} Minuten</p>
    <h2>In diesem Training</h2>
    ${!w.ex.length ? '<div class="box">Noch keine Übung. Nimm unten eine auf.</div>' : wsort
      ? `<ol class="tab">${w.ex.map((x, i) => `<li class="r sort"><span>${i + 1}. ${esc(exName(x.id))}</span>
          <button data-act="wmove" data-w="${wid}" data-i="${i}" data-d="-1" aria-label="${esc(exName(x.id))} nach vorn"${i ? '' : ' disabled'}>↑</button>
          <button data-act="wmove" data-w="${wid}" data-i="${i}" data-d="1" aria-label="${esc(exName(x.id))} nach hinten"${i < w.ex.length - 1 ? '' : ' disabled'}>↓</button></li>`).join('')}</ol>`
      : `<ul class="list">${w.ex.map(x => `<li><div class="item"><span>${esc(exName(x.id))}<small>${plural(x.n, 'Satz', 'Sätze')}</small></span><span class="count">${btn(x, -1, x.n > 1 ? 'ein Satz weniger' : 'aus diesem Training nehmen', '−')}<b>${x.n}</b>${btn(x, 1, 'ein Satz mehr', '+', x.n >= 10)}</span></div></li>`).join('')}</ul>
        <p class="muted small" style="margin:8px 0 0">Mit − bis auf 0 nimmst du eine Übung aus diesem Training.</p>`}
    ${w.ex.length > 1 ? `<button class="link" data-act="wsort">${wsort ? 'Reihenfolge fertig' : 'Reihenfolge ändern'}</button>` : ''}
    ${rest.length && !wsort ? `<h2>Nicht in diesem Training</h2><ul class="list">${rest.map(e => {
      const other = state.plan.workouts.filter(o => o !== w && o.ex.some(x => x.id === e.id)).map(o => esc(o.name));
      return `<li><div class="item off"><span>${esc(e.name)}<small>${other.length ? 'In ' + names(other) : 'Nicht im Plan'}</small></span><span class="count"><button class="add" data-act="wsets" data-w="${wid}" data-id="${esc(e.id)}" data-d="1" aria-label="${esc(e.name)} aufnehmen">Aufnehmen</button></span></div></li>`;
    }).join('')}</ul>` : ''}
    <label class="fieldlabel" for="wname">Name des Trainings</label><input class="field" id="wname" data-w="${wid}" maxlength="30" autocomplete="off" value="${esc(w.name)}">
    <p></p>${state.plan.workouts.length < MAX_WORKOUTS ? `<button class="btn quiet" data-act="wcopy" data-w="${wid}">Training kopieren</button>` : ''}
    ${state.plan.workouts.length > 1 ? `<button class="btn quiet" data-act="wdel" data-w="${wid}">Training aus dem Plan löschen</button>` : ''}`;
}

function realPart(plan, aim) {
  const r = state.sessions.length ? realLoad() : { count: 0 };
  if (!r.count) return '<div class="box">In den letzten vier Wochen gibt es kein beendetes Training.</div>';
  const [lo, hi] = aim.reps, inside = r.reps.filter(x => x >= lo && x <= hi).length / (r.reps.length || 1);
  const below = r.reps.filter(x => x < lo).length > r.reps.filter(x => x > hi).length;
  const used = new Set(state.sessions.flatMap(s => s.entries.map(e => e.exId)));
  return verdict(plan.aim, r.load, r.days, true) + unknownNote(state.custom.filter(e => used.has(e.id)))
    + (r.reps.length ? `<div class="box"><strong>${Math.round(inside * 100)} % deiner Sätze passen zum Ziel</strong><p>Empfohlen sind ${lo} bis ${hi} Wiederholungen. ${inside >= .7 ? 'Das passt gut.' : below ? 'Du machst oft weniger. Nimm etwas leichtere Gewichte.' : 'Du machst oft mehr. Nimm etwas schwerere Gewichte, solange die Bewegung sauber bleibt.'}</p></div>` : '')
    + muscleBlocks(plan.aim, r.load) + `<p class="muted small" style="margin-top:8px">Durchschnitt aus ${plural(r.count, 'Training', 'Trainings')}. Ein laufendes Training zählt erst, wenn du es beendest.</p>`;
}

const quietSave = async () => { undoSnap = null; await save(); };
const planActions = {
  async planaim(el) { state.plan = { ...state.plan, aim: el.dataset.k }; await quietSave(); go(state.plan.days ? 'plan' : 'plan/tage'); },
  async plandays(el) { state.plan.days = +el.dataset.k; await quietSave(); go('plan'); },
  planmode(el) { planMode = el.dataset.k; render(true); },
  async plansplit(el) {
    await change('Plan aufgeteilt', () => { state.plan.workouts = splitPlan(el.dataset.k); });
    go('plan');
  },
  async wadd() {
    const w = { id: uid(), name: freeName(), ex: [] };
    await change(`${w.name} hinzugefügt`, () => { state.plan.workouts.push(w); });
    go('planung/' + enc(w.id));
  },
  async wcopy(el) {
    const w = { ...structuredClone(workoutById(el.dataset.w)), id: uid(), name: freeName() };
    await change(`Als ${w.name} kopiert`, () => { state.plan.workouts.push(w); });
    go('planung/' + enc(w.id));
  },
  async wdel(el) {
    const w = workoutById(el.dataset.w);
    await change(`${w.name} aus dem Plan gelöscht`, () => { state.plan.workouts = state.plan.workouts.filter(x => x !== w); });
    go('plan');
  },
  wsort() { wsort = !wsort; render(true); },
  async wmove(el) {
    const e = workoutById(el.dataset.w).ex, i = +el.dataset.i, j = i + +el.dataset.d;
    [e[i], e[j]] = [e[j], e[i]];
    await quietSave(); render(true);
  },
  async wsets(el) {
    const { id, d } = el.dataset, w = workoutById(el.dataset.w), x = w.ex.find(y => y.id === id);
    if (!x) await change(`${exName(id)} aufgenommen`, () => { w.ex.push({ id, n: 3 }); });
    else if (x.n + +d < 1) await change(`${exName(id)} aus ${w.name} genommen`, () => { w.ex = w.ex.filter(y => y !== x); });
    else { x.n = Math.min(10, x.n + +d); await quietSave(); }
    render(true);
    document.querySelector(`[data-act=wsets][data-id="${CSS.escape(id)}"][data-d="${d}"]`)?.focus({ preventScroll: true });
  },
  async planapply() {
    await change('Vorschläge übernommen', () => {
      const s = suggest(state.plan);
      state.plan.days = s.days;
      state.plan.workouts = s.workouts;
      for (const { e } of s.more) if (e.optional && !state.extra.includes(e.id)) state.extra.push(e.id);
    });
    render();
  }
};
