'use strict';
/* Zeigt die 3D-Bewegung einer Übung: laufende Figur zum Drehen und Standbild der Endposition.
   Gezeichnet wird auf einer einzigen WebGL-Leinwand in fig3d.js, hier wird das Bild nur übernommen. */
const Figure = (() => {
  let ready = null;
  const has = id => id in MOVES;
  // Lädt das Körpermodell einmal. In der Testversion steckt es in der Datei.
  const load = () => ready ||= (async () => {
    const b = window.RIG_BIN ? Uint8Array.from(atob(window.RIG_BIN), c => c.charCodeAt(0)).buffer : await fetch('rig.bin').then(r => { if (!r.ok) throw new Error('rig.bin fehlt'); return r.arrayBuffer(); });
    return b;
  })().catch(e => { ready = null; throw e; });
  const html = (id, name) => `<figure class="fig" data-fig="${id}"><canvas role="img" aria-label="Animation: Ausführung ${name}"></canvas><p class="wait muted">Figur wird geladen …</p>
    <figcaption><span class="say"></span><button type="button" class="link" data-act="figplay">Anhalten</button></figcaption></figure>`;
  // Standbild der Endposition mit eingezeichnetem Bewegungsweg
  const still = (id, name) => `<figure class="fig still" data-still="${id}"><canvas role="img" aria-label="Endposition ${name}"></canvas></figure>`;

  function paint(cv, id, t, turn, back) {
    const k = Math.min(devicePixelRatio || 1, 2.5), w = Math.round(cv.clientWidth * k), h = Math.round(cv.clientHeight * k); if (!w || !h) return null;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const r = Fig3D.draw(id, t, w, h, turn, back); cv.getContext('2d').drawImage(r.cv, 0, 0); return r;
  }
  function paintStill(cv, id) {
    const r = paint(cv, id, 1, 0, false), ex = MOVES[id]; if (!r || ex.track === '') return;
    const key = ex.track?.length > 1 ? ex.track : (ex.track || 'G') + (ex.one || (ex.cam[0] > 0 ? 'L' : 'R')), x = cv.getContext('2d'), k = cv.width / cv.clientWidth, p = Array.from({ length: 25 }, (_, i) => r.px(Fig3D.solve(ex.pose(i / 24, false))[key]));
    const a = p[24], b = p[20], l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, u = [(a[0] - b[0]) / l, (a[1] - b[1]) / l], q = (f, s) => [a[0] + (u[0] * f - u[1] * s) * k, a[1] + (u[1] * f + u[0] * s) * k];
    const path = () => { x.beginPath(); p.forEach((c, i) => i ? x.lineTo(...c) : x.moveTo(...c)); x.stroke(); };
    x.lineJoin = x.lineCap = 'round'; x.strokeStyle = 'rgba(5,9,7,.75)'; x.lineWidth = 6 * k; path(); x.strokeStyle = x.fillStyle = '#f4ff3a'; x.lineWidth = 2.6 * k; path();
    x.beginPath(); x.moveTo(...q(9, 0)); x.lineTo(...q(-5, 6.5)); x.lineTo(...q(-5, -6.5)); x.fill();
  }

  async function mount(root) {
    const el = root.querySelector('.fig[data-fig]'), st = root.querySelector('.fig[data-still]'); if (!el && !st) return;
    const btn = el?.querySelector('button'); let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches, go = () => {};
    if (el) { el.toggle = () => { playing = !playing; btn.textContent = playing ? 'Anhalten' : 'Abspielen'; go(); }; if (!playing) btn.textContent = 'Abspielen'; }
    let buf;
    try { buf = await load(); if (!root.contains(el || st)) return; Fig3D.start(buf); }
    catch (e) { console.warn(e); const w = el?.querySelector('.wait'); if (w) w.textContent = 'Die Figur kann auf diesem Gerät gerade nicht gezeigt werden. Die Beschreibung unten gilt trotzdem.'; if (btn) btn.hidden = true; st?.remove(); return; }
    if (el) {
      const id = el.dataset.fig, cv = el.querySelector('canvas'), say = el.querySelector('.say'); let raf = 0, ms = 0, last = 0, turn = 0, from = null, seen = true;
      const show = () => { if (Fig3D.lost()) Fig3D.start(buf); const [t, text, back] = Fig3D.phase(id, ms); paint(cv, id, t, turn, back); if (say.textContent !== text) say.textContent = text; };
      const loop = now => { if (!el.isConnected) return seer.disconnect(); if (!playing || !seen) return; ms += Math.min(60, now - last); last = now; show(); raf = requestAnimationFrame(loop); };
      go = () => { cancelAnimationFrame(raf); if (!el.isConnected) return seer.disconnect(); if (playing && seen) { last = performance.now(); raf = requestAnimationFrame(loop); } };
      const seer = new IntersectionObserver(es => { const now = es.at(-1).isIntersecting; if (now !== seen) { seen = now; go(); } }); seer.observe(el);
      cv.onpointerdown = e => { from = e.clientX; cv.setPointerCapture(e.pointerId); }; cv.onpointerup = cv.onpointercancel = () => { from = null; };
      cv.onpointermove = e => { if (from === null) return; turn -= (e.clientX - from) * .009; from = e.clientX; if (!playing) show(); };
      show(); el.querySelector('.wait').remove(); go();
    }
    if (st) paintStill(st.querySelector('canvas'), st.dataset.still);
  }
  return { has, html, still, mount, load, ids: Object.keys(MOVES) };
})();
