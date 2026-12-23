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
const MAX_SETS = 5; // so viele Sätze pro Übung schlägt die App höchstens vor
let planMode = 'plan';

const allExercises = () => [...STANDARD_EXERCISES, ...OPTIONAL_EXERCISES, ...state.custom];
const setsOf = (plan, id) => plan.sets[id] ?? 3;
const goalFor = (aim, m) => AIMS[aim].focus?.[m] ?? AIMS[aim].target / (MUSCLES[m][1] ? 1 : 2);
const zero = () => Object.fromEntries(Object.keys(MUSCLES).map(m => [m, 0]));
const names = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' und ' + a.at(-1);

// Sätze pro Muskel und Woche laut Plan
function planLoad(plan, sets, days) {
  const load = zero();
  for (const e of allExercises()) for (const [m, k] of Object.entries(e.hits || {})) load[m] += (sets[e.id] || 0) * k * days;
  return load;
}
const planSets = plan => Object.fromEntries(exercises().map(e => [e.id, setsOf(plan, e.id)]));

// Tatsächliche Sätze der letzten 28 Tage, auf eine Woche gerechnet
function realLoad() {
  const now = Date.now(), first = Math.min(...state.sessions.map(s => s.start));
  const list = state.sessions.filter(s => s.start > now - 28 * 86400000);
  const weeks = Math.min(4, Math.max(1, (now - first) / (7 * 86400000)));
  const load = zero(), reps = [];
  for (const s of list) for (const en of s.entries) {
    reps.push(...en.sets.map(x => x.r));
    for (const [m, k] of Object.entries(exById(en.exId)?.hits || {})) load[m] += en.sets.length * k / weeks;
  }
  return { load, reps, days: list.length / weeks, count: list.length };
}

// Ergänzt schrittweise den Satz, der die größten Lücken schließt
function suggest(plan) {
  const days = Math.max(2, plan.days), before = planSets(plan), sets = { ...before };
  for (let i = 0; i < 60; i++) {
    const load = planLoad(plan, sets, days);
    let best = null, top = 1e-6;
    for (const e of allExercises()) {
      if ((sets[e.id] || 0) >= MAX_SETS) continue;
      const gain = Object.entries(e.hits || {}).reduce((s, [m, k]) => s + Math.min(k * days, Math.max(0, goalFor(plan.aim, m) - load[m])), 0) * (sets[e.id] ? 1 : .9);
      if (gain > top) { top = gain; best = e.id; }
    }
    if (!best) break;
    sets[best] = Math.max(2, (sets[best] || 0) + 1);
  }
  const more = allExercises().filter(e => (sets[e.id] || 0) > (before[e.id] || 0)).map(e => ({ e, from: before[e.id] || 0, to: sets[e.id] }));
  return { days, more, sets };
}

const level = (x, goal) => x < .05 ? 'none' : x < goal - .05 ? 'low' : x > 20.05 ? 'high' : 'ok';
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
  if (!plan?.aim || step === 'ziel') return `<a class="back" href="${plan?.days ? '#plan' : '#uebungen'}">‹ Zurück</a><h1>Was ist dein wichtigstes Ziel?</h1>
    <p class="muted">Danach richtet sich, wie viele Sätze jeder Muskel braucht.</p>
    <ul class="list">${Object.entries(AIMS).map(([k, a]) => `<li><button class="pickrow" data-act="planaim" data-k="${k}" aria-pressed="${k === plan?.aim}"><span>${a.name}<small>${a.text}</small></span></button></li>`).join('')}</ul>`;
  if (!plan.days || step === 'tage') return `<a class="back" href="#plan/ziel">‹ Ziel</a><h1>Wie oft trainierst du pro Woche?</h1>
    <p class="muted">Wähle, was du wirklich schaffst. Gerechnet wird damit, dass du deinen Plan jedes Mal komplett machst.</p>
    <ul class="list">${[1, 2, 3, 4].map(n => `<li><button class="pickrow" data-act="plandays" data-k="${n}" aria-pressed="${n === plan.days}"><span>${n}-mal</span></button></li>`).join('')}</ul>`;
  const aim = AIMS[plan.aim], real = planMode === 'real';
  return `<a class="back" href="#uebungen">‹ Übungen</a><h1>Planbewertung</h1>
    <p class="muted">Ziel: ${aim.name}, ${plan.days}-mal pro Woche</p>
    <div class="row"><a class="btn quiet" href="#plan/ziel">Ziel ändern</a><a class="btn quiet" href="#plan/tage">Tage ändern</a></div>
    <div class="seg" role="group" aria-label="Grundlage"><button data-act="planmode" data-k="plan" aria-pressed="${!real}">Mein Plan</button><button data-act="planmode" data-k="real" aria-pressed="${real}">Letzte 4 Wochen</button></div>
    ${real ? realPart(plan, aim) : planPart(plan, aim)}
    <h2>So trainierst du für dein Ziel</h2>${items(aim.tips)}
    <p class="muted small">So wird gezählt: Ein Satz zählt voll für Muskeln, die hauptsächlich arbeiten, und halb für Muskeln, die mithelfen. Die Zielwerte sind Richtwerte für gesunde Erwachsene und ersetzen keine Beratung durch Trainer oder Arztpraxis.</p>`;
}
const muscleBlocks = (aim, load) => `<h2>Wesentliche Muskelpartien</h2><p class="muted small">Sätze pro Woche</p>${muscleRows(aim, load, true)}<h2>Ergänzend</h2>${muscleRows(aim, load, false)}`;
function unknownNote(list) {
  const u = list.filter(e => e.custom && !Object.keys(e.hits || {}).length);
  return u.length ? `<div class="box">Noch nicht mitgezählt: ${names(u.map(e => esc(e.name)))}. Öffne die Übung und wähle ihre Muskeln aus.</div>` : '';
}

function planPart(plan, aim) {
  const sets = planSets(plan), load = planLoad(plan, sets, plan.days), s = suggest(plan);
  const total = Object.values(sets).reduce((a, b) => a + b, 0), minutes = n => Math.round(n * aim.min / 5) * 5;
  const after = minutes(Object.values(s.sets).reduce((a, b) => a + b, 0));
  const list = [...(s.days > plan.days ? [['Zweimal pro Woche trainieren', 'statt einmal']] : []),
    ...s.more.map(({ e, from, to }) => from ? [esc(e.name), `${to} statt ${plural(from, 'Satz', 'Sätze')} pro Training`] : [`${esc(e.name)} aufnehmen`, `${to} Sätze pro Training, ${esc(e.muscle)}`])];
  return verdict(plan.aim, load, plan.days) + unknownNote(exercises().filter(e => sets[e.id]))
    + (list.length ? `<h2>Vorschläge</h2><ul class="list">${list.map(([a, b]) => `<li><div class="item"><span>${a}<small>${b}</small></span></div></li>`).join('')}</ul>
      <p class="muted small" style="margin-top:8px">Ein Training dauert dann etwa ${after} Minuten.${after > 75 ? (s.days < 4 ? ' Ist dir das zu lang, trainiere öfter und mache dafür weniger Sätze pro Training.' : ' Ist dir das zu lang, nimm nur die wichtigsten Vorschläge auf.') : ''}</p>
      <button class="btn" data-act="planapply">Vorschläge übernehmen</button>` : '')
    + muscleBlocks(plan.aim, load)
    + `<h2>Dein Plan</h2><p class="muted small">Sätze pro Training. Mit 0 nimmst du eine Übung aus dem Plan. Zurzeit ${plural(total, 'Satz', 'Sätze')}, etwa ${minutes(total)} Minuten.</p>
      <ul class="list">${exercises().map(e => `<li><div class="item${sets[e.id] ? '' : ' off'}"><span>${esc(e.name)}</span><span class="count">
        <button data-act="plansets" data-id="${esc(e.id)}" data-d="-1" aria-label="${esc(e.name)}: ein Satz weniger"${sets[e.id] ? '' : ' disabled'}>−</button><b>${sets[e.id]}</b>
        <button data-act="plansets" data-id="${esc(e.id)}" data-d="1" aria-label="${esc(e.name)}: ein Satz mehr"${sets[e.id] < 10 ? '' : ' disabled'}>+</button></span></div></li>`).join('')}</ul>`;
}

function realPart(plan, aim) {
  const r = state.sessions.length ? realLoad() : { count: 0 };
  if (!r.count) return '<div class="box">In den letzten vier Wochen gibt es kein beendetes Training.</div>';
  const [lo, hi] = aim.reps, inside = r.reps.filter(x => x >= lo && x <= hi).length / r.reps.length;
  const below = r.reps.filter(x => x < lo).length > r.reps.filter(x => x > hi).length;
  const used = new Set(state.sessions.flatMap(s => s.entries.map(e => e.exId)));
  return verdict(plan.aim, r.load, r.days, true) + unknownNote(state.custom.filter(e => used.has(e.id)))
    + `<div class="box"><strong>${Math.round(inside * 100)} % deiner Sätze passen zum Ziel</strong><p>Empfohlen sind ${lo} bis ${hi} Wiederholungen. ${inside >= .7 ? 'Das passt gut.' : below ? 'Du machst oft weniger. Nimm etwas leichtere Gewichte.' : 'Du machst oft mehr. Nimm etwas schwerere Gewichte, solange die Bewegung sauber bleibt.'}</p></div>`
    + muscleBlocks(plan.aim, r.load) + `<p class="muted small" style="margin-top:8px">Durchschnitt aus ${plural(r.count, 'Training', 'Trainings')}. Ein laufendes Training zählt erst, wenn du es beendest.</p>`;
}

const quietSave = async () => { undoSnap = null; await save(); };
const planActions = {
  async planaim(el) { state.plan = { sets: {}, ...state.plan, aim: el.dataset.k }; await quietSave(); go(state.plan.days ? 'plan' : 'plan/tage'); },
  async plandays(el) { state.plan.days = +el.dataset.k; await quietSave(); go('plan'); },
  planmode(el) { planMode = el.dataset.k; render(true); },
  async plansets(el) {
    const { id, d } = el.dataset;
    state.plan.sets[id] = Math.min(10, Math.max(0, setsOf(state.plan, id) + +d));
    await quietSave(); render(true);
    document.querySelector(`[data-act=plansets][data-id="${CSS.escape(id)}"][data-d="${d}"]`)?.focus({ preventScroll: true });
  },
  async planapply() {
    await change('Vorschläge übernommen', () => {
      const s = suggest(state.plan);
      state.plan.days = s.days;
      for (const { e, to } of s.more) {
        state.plan.sets[e.id] = to;
        if (e.optional && !state.extra.includes(e.id)) state.extra.push(e.id);
      }
    });
    render();
  }
};
