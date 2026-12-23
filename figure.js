'use strict';
/* Animierte Bewegungsausführung. Jede Übung beschreibt die Körperhaltung für t = 0 (Start) bis t = 1 (Ende).
   Gliedmaßen behalten ihre Länge, Ellbogen und Knie werden daraus berechnet. */
const Figure = (() => {
  const LEN = { torso: 58, thigh: 46, shin: 44, upper: 30, fore: 30 };
  const v = (x, y) => ({ x, y });
  const add = (a, b, k = 1) => v(a.x + b.x * k, a.y + b.y * k);
  const mix = (a, b, t) => v(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
  const num = (a, b, t) => a + (b - a) * t;
  const dir = deg => v(Math.cos(deg * Math.PI / 180), Math.sin(deg * Math.PI / 180));
  const unit = (a, b) => { const d = Math.hypot(b.x - a.x, b.y - a.y) || 1; return v((b.x - a.x) / d, (b.y - a.y) / d); };
  // Gelenk zwischen a und b bei festen Längen
  function joint(a, b, l1, l2, side) {
    const u = unit(a, b), d = Math.min(Math.hypot(b.x - a.x, b.y - a.y), l1 + l2 - .3);
    const m = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - m * m));
    return v(a.x + u.x * m - u.y * h * side, a.y + u.y * m + u.x * h * side);
  }
  const elbow = (s, h, side = 1) => joint(s, h, LEN.upper, LEN.fore, side);
  const knee = (h, a, side = -1) => joint(h, a, LEN.thigh, LEN.shin, side);

  const f1 = n => n.toFixed(1);
  const path = (pts, w, cls) => `<path class="${cls}" stroke-width="${w}" d="M${pts.map(p => `${f1(p.x)} ${f1(p.y)}`).join('L')}"/>`;
  const dot = (p, r, cls) => `<circle class="${cls}" cx="${f1(p.x)}" cy="${f1(p.y)}" r="${r}"/>`;
  const pad = (a, b, w = 9) => path([a, b], w, 'f-pad');
  const bar = (...p) => path(p, 4, 'f-bar');
  const cable = (...p) => path(p, 1.6, 'f-cable');
  const floor = '<path class="f-floor" stroke-width="2" d="M14 212H306"/>';
  const rope = (a, b) => path([a, b], 4.5, 'f-cable');
  const grip = p => dot(p, 6, 'f-grip');

  // Gewichtsblock, hebt sich mit der Bewegung
  function stack(x, t) {
    let s = path([v(x, 212), v(x, 88)], 2, 'f-bar') + path([v(x + 30, 212), v(x + 30, 88)], 2, 'f-bar') + path([v(x, 88), v(x + 30, 88)], 3, 'f-bar');
    for (let i = 0; i < 8; i++) s += `<rect class="f-plate" x="${x + 3}" y="${f1(201 - i * 10 - (i > 3 ? t * 26 : 0))}" width="24" height="8" rx="1.5"/>`;
    return s + `<rect class="f-pin" x="${x + 21}" y="${f1(163 - t * 26)}" width="14" height="4" rx="2"/>`;
  }

  // Muskel als Streifen auf einer Körperseite
  function muscle(a, b, from, to, off, w, sign) {
    const u = unit(a, b), n = v(u.y * sign, -u.x * sign);
    return path([add(mix(a, b, from), n, off), add(mix(a, b, to), n, off)], w, 'f-muscle');
  }
  function body(p, muscles, t) {
    const flip = p.flip || 1, mid = p.mid || mix(p.hip, p.sh, .5);
    const u = unit(mid, p.sh), head = p.head || add(p.sh, u, 25);
    const torso = `M${f1(p.hip.x)} ${f1(p.hip.y)}Q${f1(mid.x)} ${f1(mid.y)} ${f1(p.sh.x)} ${f1(p.sh.y)}`;
    const limb = (pts, w) => path(pts, w + 5, 'f-edge') + path(pts, w, 'f-body');
    const M = {
      quad: () => muscle(p.hip, p.knee, .2, .85, 3.5, 7, flip),
      ham: () => muscle(p.hip, p.knee, .2, .85, -3.5, 7, flip),
      glute: () => dot(add(p.hip, v(-unit(p.hip, p.sh).y * -flip, unit(p.hip, p.sh).x * -flip), 6), 6.5, 'f-muscle f-fill'),
      abs: () => muscle(p.hip, mid, .15, 1, -6, 7, flip) + muscle(mid, p.sh, 0, .35, -6, 7, flip),
      lat: () => muscle(p.hip, p.sh, .3, .9, 6, 8, flip),
      upperback: () => muscle(p.hip, p.sh, .55, .98, 6, 8, flip),
      lowback: () => muscle(p.hip, p.sh, .02, .5, 6, 8, flip),
      biceps: () => muscle(p.sh, p.elbow, .25, .85, 2.5, 5.5, flip),
      triceps: () => muscle(p.sh, p.elbow, .2, .85, -2.5, 5.5, flip),
      delt: () => dot(p.sh, 7, 'f-muscle f-fill')
    };
    M.chest = () => muscle(p.hip, p.sh, .6, .92, -6, 8, flip);
    const on = names => `<g style="opacity:${(.5 + .5 * t).toFixed(2)}">${names.filter(n => muscles.includes(n)).map(n => M[n]()).join('')}</g>`;
    return limb([p.hip, p.knee, p.ankle], 14) + limb([p.ankle, p.toe], 8)
      + on(['quad', 'ham'])
      + path([p.sh, head], 9, 'f-body')
      + `<path class="f-edge" stroke-width="27" d="${torso}"/><path class="f-body" stroke-width="22" d="${torso}"/>` + dot(head, 11.5, 'f-body f-fill')
      + on(['glute', 'chest', 'abs', 'lat', 'upperback', 'lowback'])
      + limb([p.sh, p.elbow, p.hand], 10) + on(['biceps', 'triceps', 'delt']);
  }

  // Sitzende Grundhaltung
  const seated = (hip, sh) => { const k = add(hip, v(LEN.thigh, 1)); const a = add(k, v(1, LEN.shin - 3)); return { hip, sh, knee: k, ankle: a, toe: add(a, v(13, 2)) }; };
  const standing = (hip, sh) => { const a = v(hip.x + 1, 203); const k = knee(hip, a, -1); return { hip, sh, knee: k, ankle: a, toe: add(a, v(14, 2)) }; };
  const chair = p => pad(add(p.hip, v(-8, 17)), add(p.hip, v(32, 17))) + pad(add(p.hip, v(-19, 4)), add(p.sh, v(-19, -4))) + bar(add(p.hip, v(10, 21)), v(p.hip.x + 10, 212));

  const EX = {
    beinpresse: { say: ['Wegdrücken, ausatmen', 'Langsam ablassen, einatmen'], muscles: ['quad', 'glute'], draw(t) {
      const hip = v(112, 168), sh = add(hip, dir(-122), LEN.torso), ankle = add(hip, dir(-16), num(58, 87, t));
      const p = { hip, sh, ankle, knee: knee(hip, ankle), toe: add(ankle, v(6, -14)), hand: add(hip, v(12, 12)) };
      p.elbow = elbow(sh, p.hand, 1);
      const px = ankle.x + 13, back = dir(-122), n = v(-20 * .85, 20 * .53);
      return [stack(262, t) + pad(add(hip, n), add(add(hip, n), back, 66)) + pad(add(hip, v(-10, 19)), add(hip, v(22, 19))) + bar(v(hip.x, 190), v(hip.x, 212)) + bar(v(px, 150), v(262, 150)),
        p, path([v(px, 106), v(px, 172)], 7, 'f-pad')];
    } },
    beinbeuger: { say: ['Fersen heranziehen, ausatmen', 'Langsam zurück, einatmen'], muscles: ['ham'], draw(t) {
      const hip = v(168, 128), sh = v(110, 126), k = v(214, 131), a = num(4, -112, t), d = dir(a), ankle = add(k, d, LEN.shin);
      const back = v(d.y, -d.x), roll = add(add(k, d, 38), back, 13);
      const p = { flip: -1, hip, sh, knee: k, ankle, toe: add(add(ankle, d, 5), back, -13), hand: v(98, 172) };
      p.elbow = elbow(sh, p.hand, 1);
      return [stack(22, t) + pad(v(94, 147), v(204, 149)) + bar(v(120, 151), v(120, 212)) + bar(v(190, 151), v(190, 212)) + bar(v(98, 151), v(98, 178)),
        p, bar(k, add(roll, back, 1)) + dot(roll, 7, 'f-pad f-fill') + dot(k, 4.5, 'f-pin')];
    } },
    brustpresse: { say: ['Nach vorn drücken, ausatmen', 'Langsam zurück, einatmen'], muscles: ['chest', 'triceps'], draw(t) {
      const p = seated(v(132, 162), v(128, 104)); p.hand = mix(v(149, 118), v(186, 114), t); p.elbow = elbow(p.sh, p.hand);
      const top = v(150, 34);
      return [stack(30, t) + chair(p) + bar(v(60, 88), v(60, 34), top), p, bar(top, add(p.hand, v(4, -14)), add(p.hand, v(0, 10))) + grip(p.hand)];
    } },
    latzug: { say: ['Zur Brust ziehen, ausatmen', 'Langsam hochlassen, einatmen'], muscles: ['lat', 'biceps'], draw(t) {
      const p = seated(v(140, 166), v(131, 109)); p.hand = mix(v(151, 54), v(157, 101), t); p.elbow = elbow(p.sh, p.hand);
      const c = pad(add(p.hip, v(-8, 17)), add(p.hip, v(32, 17))) + bar(v(150, 187), v(150, 212));
      return [stack(262, t) + c + cable(v(277, 170 - 26 * t - 48), v(277, 22), v(152, 22), p.hand) + bar(v(140, 18), v(292, 18), v(292, 212)), p,
        pad(v(172, 152), v(186, 152), 11) + grip(p.hand)];
    } },
    rudern: { say: ['Zum Bauch ziehen, ausatmen', 'Langsam nach vorn, einatmen'], muscles: ['upperback', 'biceps'], draw(t) {
      const hip = v(104, 168), sh = v(103, 110), ankle = v(186, 172);
      const p = { hip, sh, ankle, knee: knee(hip, ankle), toe: v(191, 158), hand: mix(v(161, 122), v(127, 134), t) }; p.elbow = elbow(sh, p.hand);
      return [stack(262, t) + pad(v(84, 187), v(142, 187)) + bar(v(112, 191), v(112, 212)) + pad(v(200, 150), v(200, 186), 7) + bar(v(200, 186), v(200, 212)) + cable(p.hand, v(248, 134), v(277, 134)), p, grip(p.hand)];
    } },
    schulterdruecken: { say: ['Nach oben drücken, ausatmen', 'Langsam senken, einatmen'], muscles: ['delt', 'triceps'], draw(t) {
      const p = seated(v(142, 166), v(140, 108)); p.hand = mix(v(159, 106), v(149, 51), t); p.elbow = elbow(p.sh, p.hand);
      return [stack(30, t) + chair(p) + bar(v(60, 88), v(60, 24), v(178, 24), v(178, 212)), p, bar(p.hand, v(178, p.hand.y)) + dot(v(178, p.hand.y), 5, 'f-pad f-fill') + grip(p.hand)];
    } },
    bizepscurls: { say: ['Unterarm beugen, ausatmen', 'Langsam senken, einatmen'], muscles: ['biceps'], draw(t) {
      const p = standing(v(146, 114.5), v(145, 56.5)); p.elbow = v(148, 86.5); p.hand = add(p.elbow, dir(num(74, -56, t)), LEN.fore);
      return [stack(262, t) + bar(v(262, 204), v(240, 204)), p, cable(v(240, 200), p.hand) + dot(v(240, 201), 5, 'f-pad f-fill') + grip(p.hand)];
    } },
    hammercurls: { say: ['Unterarm beugen, ausatmen', 'Langsam senken, einatmen'], muscles: ['biceps'], draw(t) {
      const p = standing(v(146, 114.5), v(145, 56.5)); p.elbow = v(148, 86.5); p.hand = add(p.elbow, dir(num(74, -50, t)), LEN.fore);
      const pul = v(240, 200), knot = add(p.hand, unit(p.hand, pul), 24);
      return [stack(262, t) + bar(v(262, 204), v(240, 204)), p, cable(pul, knot) + rope(p.hand, knot) + dot(pul, 5, 'f-pad f-fill') + grip(p.hand)];
    } },
    trizepsdruecken: { say: ['Nach unten drücken, ausatmen', 'Langsam zurück, einatmen'], muscles: ['triceps'], draw(t) {
      const p = standing(v(138, 114.5), v(151, 58.5)); p.elbow = v(152, 88.5); p.hand = add(p.elbow, dir(num(-18, 84, t)), LEN.fore);
      const pul = v(190, 22), knot = add(p.hand, unit(p.hand, pul), 24);
      return [stack(262, t) + bar(v(178, 18), v(292, 18), v(292, 212)) + cable(v(277, 122 - 26 * t), v(277, 22), pul, knot), p, rope(p.hand, knot) + grip(p.hand)];
    } },
    ueberkopftrizeps: { say: ['Arme strecken, ausatmen', 'Langsam beugen, einatmen'], muscles: ['triceps'], draw(t) {
      const p = standing(v(130, 116), add(v(130, 116), dir(-52), LEN.torso)); p.head = add(p.sh, dir(-18), 26); p.elbow = add(p.sh, dir(-66), LEN.upper); p.hand = add(p.elbow, dir(num(-188, -60, t)), LEN.fore);
      const pul = v(66, 34), knot = add(p.hand, unit(p.hand, pul), 24);
      return [stack(22, t) + bar(v(52, 88), v(52, 34), v(64, 34)), p, cable(pul, knot) + rope(p.hand, knot) + dot(pul, 5, 'f-pad f-fill') + grip(p.hand)];
    } },
    rueckenstrecker: { say: ['Anheben bis zur Geraden, ausatmen', 'Langsam senken, einatmen'], muscles: ['lowback', 'glute'], draw(t) {
      const hip = v(160, 122), ankle = v(96, 185), u = dir(num(48, -44, t)), fr = v(-u.y, u.x), sh = add(hip, u, LEN.torso);
      const p = { hip, sh, ankle, knee: mix(hip, ankle, .51), toe: v(107, 196), elbow: add(add(sh, u, -22), fr, 17), hand: add(add(sh, u, -4), fr, 15) };
      return [pad(v(146, 157), v(166, 137), 13) + bar(v(152, 154), v(130, 212)) + bar(v(84, 212), v(118, 200), v(152, 154)) + pad(v(96, 206), v(118, 188), 6) + dot(v(86, 172), 7, 'f-pad f-fill'), p, ''];
    } },
    bauchpresse: { say: ['Oberkörper einrollen, ausatmen', 'Langsam zurück, einatmen'], muscles: ['abs'], draw(t) {
      const p = seated(v(134, 166), v(0, 0)); const lo = dir(num(-93, -80, t)), up = dir(num(-90, -30, t));
      p.mid = add(p.hip, lo, 30); p.sh = add(p.mid, up, 29); const fr = v(-up.y, up.x);
      p.elbow = add(add(p.sh, fr, 24), up, -14); p.hand = add(add(p.sh, fr, 24), up, 13);
      const c = pad(add(p.hip, v(-8, 17)), add(p.hip, v(32, 17))) + pad(v(114, 172), v(113, 134)) + bar(v(144, 187), v(144, 212));
      const piv = v(118, 128), chestPad = add(add(p.sh, fr, 17), up, -4);
      return [stack(30, t) + c + bar(v(60, 128), piv), p, pad(add(chestPad, up, -7), add(chestPad, up, 7), 9) + grip(p.hand)];
    } },
    butterfly: { say: ['Zusammenführen, ausatmen', 'Langsam öffnen, einatmen'], note: 'Ansicht von oben', custom(t) {
      const a = num(8, 96, t), arm = m => {
        const s = v(160 + 27 * m, 142), d = g => v(Math.cos(g * Math.PI / 180) * m, -Math.sin(g * Math.PI / 180));
        const e = add(s, d(a), 38), h = add(e, d(a + 26), 36);
        return { s, e, h };
      };
      const limb = q => path([q.s, q.e, q.h], 17, 'f-edge') + path([q.s, q.e, q.h], 12, 'f-body') + bar(add(q.h, v(0, 8)), add(q.h, v(0, -8))) + grip(q.h);
      const L = arm(-1), R = arm(1);
      return pad(v(136, 172), v(184, 172), 11) + bar(v(160, 178), v(160, 204))
        + path([v(136, 148), v(184, 148)], 30, 'f-body')
        + `<g style="opacity:${(.5 + .5 * t).toFixed(2)}">${path([v(132, 137), v(154, 135)], 9, 'f-muscle')}${path([v(166, 135), v(188, 137)], 9, 'f-muscle')}</g>`
        + limb(L) + limb(R) + dot(v(160, 147), 17, 'f-edge f-edgefill') + dot(v(160, 147), 14.5, 'f-body f-fill') + path([v(160, 134), v(160, 129)], 5, 'f-body');
    } }
  };

  function frame(id, t) {
    const e = EX[id];
    if (e.custom) return e.custom(t);
    const [behind, p, front] = e.draw(t);
    return floor + behind + body(p, e.muscles, t) + front;
  }

  // Ablauf: zügig anspannen, kurz halten, langsam zurück
  const T = [1300, 500, 2600, 400], TOTAL = T.reduce((a, b) => a + b);
  const ease = x => (1 - Math.cos(Math.PI * x)) / 2;
  function phase(ms, say) {
    let x = ms % TOTAL;
    if (x < T[0]) return [ease(x / T[0]), say[0]];
    if ((x -= T[0]) < T[1]) return [1, 'Kurz halten'];
    if ((x -= T[1]) < T[2]) return [1 - ease(x / T[2]), say[1]];
    return [0, 'Startposition'];
  }

  let raf = 0;
  const has = id => id in EX;
  const html = (id, name) => `<figure class="fig" data-fig="${id}"><svg viewBox="0 8 320 210" role="img" aria-label="Animation: Ausführung ${name}"><g></g></svg>
    <figcaption><span class="say"></span><button type="button" class="link" data-act="figplay">Anhalten</button></figcaption>${EX[id].note ? `<span class="fignote">${EX[id].note}</span>` : ''}</figure>`;
  // Standbild der Endposition
  const still = (id, name) => `<figure class="fig still"><svg viewBox="0 8 320 210" role="img" aria-label="Endposition ${name}"><g>${frame(id, 1)}</g></svg></figure>`;
  function mount(root) {
    cancelAnimationFrame(raf);
    const el = root.querySelector('.fig[data-fig]');
    if (!el) return;
    const id = el.dataset.fig, g = el.querySelector('g'), say = el.querySelector('.say'), btn = el.querySelector('button');
    let ms = 0, last = 0, playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    const show = () => { const [t, text] = phase(ms, EX[id].say); g.innerHTML = frame(id, t); if (say.textContent !== text) say.textContent = text; };
    const loop = now => { if (!el.isConnected) return; ms += Math.min(100, now - last); last = now; show(); raf = requestAnimationFrame(loop); };
    const start = () => { last = performance.now(); raf = requestAnimationFrame(loop); btn.textContent = 'Anhalten'; };
    el.toggle = () => { playing = !playing; if (playing) start(); else { cancelAnimationFrame(raf); btn.textContent = 'Abspielen'; } };
    show();
    if (playing) start(); else btn.textContent = 'Abspielen';
  }
  return { has, html, still, mount, frame, ids: Object.keys(EX) };
})();
