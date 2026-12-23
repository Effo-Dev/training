'use strict';
/* Animierte Bewegungsausführung. Jede Übung beschreibt die Körperhaltung für t = 0 (Start) bis t = 1 (Endposition).
   Gliedmaßen behalten ihre Länge, Ellbogen und Knie werden daraus berechnet. Die Körperform entsteht aus Profilen:
   für Punkte entlang des Knochens steht dort die Dicke nach vorn und nach hinten. */
const Figure = (() => {
  const LEN = { torso: 58, thigh: 46, shin: 44, upper: 30, fore: 30 };
  const v = (x, y) => ({ x, y });
  const add = (a, b, k = 1) => v(a.x + b.x * k, a.y + b.y * k);
  const mix = (a, b, t) => v(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
  const num = (a, b, t) => a + (b - a) * t;
  const dir = deg => v(Math.cos(deg * Math.PI / 180), Math.sin(deg * Math.PI / 180));
  const norm = p => { const d = Math.hypot(p.x, p.y) || 1; return v(p.x / d, p.y / d); };
  const unit = (a, b) => norm(v(b.x - a.x, b.y - a.y));
  function joint(a, b, l1, l2, side) {
    const u = unit(a, b), d = Math.min(Math.hypot(b.x - a.x, b.y - a.y), l1 + l2 - .3);
    const m = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - m * m));
    return v(a.x + u.x * m - u.y * h * side, a.y + u.y * m + u.x * h * side);
  }
  const elbow = (s, h, side = 1) => joint(s, h, LEN.upper, LEN.fore, side);
  const knee = (h, a, side = -1) => joint(h, a, LEN.thigh, LEN.shin, side);

  /* ---------- Zeichnen ---------- */
  const f1 = n => n.toFixed(1);
  const xy = p => `${f1(p.x)} ${f1(p.y)}`;
  const line = (pts, w, cls) => `<path class="${cls}" stroke-width="${w}" d="M${pts.map(xy).join('L')}"/>`;
  const fill = (d, cls) => `<path class="${cls}" d="${d}"/>`;
  const dot = (p, r, cls) => `<circle class="${cls}" cx="${f1(p.x)}" cy="${f1(p.y)}" r="${r}"/>`;
  // Weiche geschlossene Kurve durch alle Punkte
  function smooth(p) {
    const n = p.length;
    let d = 'M' + xy(p[0]);
    for (let i = 0; i < n; i++) {
      const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], e = p[(i + 2) % n];
      d += `C${xy(v(b.x + (c.x - a.x) / 6, b.y + (c.y - a.y) / 6))} ${xy(v(c.x - (e.x - b.x) / 6, c.y - (e.y - b.y) / 6))} ${xy(c)}`;
    }
    return d + 'Z';
  }

  /* ---------- Körperprofile: [Stelle am Knochen, vorn, hinten] ---------- */
  const PROF = {
    torso: [[-.15, 5, 7], [-.04, 9, 12], [.08, 10, 12.5], [.22, 9.8, 9.5], [.4, 9.5, 8.2], [.6, 11, 10], [.78, 13, 12], [.92, 11.5, 12], [1.04, 7, 9.5], [1.13, 3, 6]],
    thigh: [[-.08, 8, 9], [.1, 10.5, 10.5], [.35, 10.8, 9.6], [.6, 9.2, 8], [.85, 7.4, 6.6], [1.05, 6, 5.6]],
    shin: [[-.05, 6, 5.6], [.1, 6, 7], [.28, 5.6, 8.6], [.48, 5, 7.4], [.72, 4, 4.8], [1, 3.8, 4.4]],
    upper: [[-.24, 3, 3], [-.12, 6.6, 6.6], [.08, 7.8, 7.6], [.3, 6.8, 6.8], [.55, 6.3, 6.2], [.8, 5, 5.2], [1.06, 4.2, 4.4]],
    fore: [[-.08, 4.2, 4.2], [.12, 5.4, 5], [.32, 5.3, 4.8], [.62, 4, 3.8], [.95, 3, 3]]
  };
  function at(prof, s) {
    if (s <= prof[0][0]) return prof[0];
    for (let i = 1; i < prof.length; i++) if (s <= prof[i][0]) {
      const a = prof[i - 1], b = prof[i], k = (s - a[0]) / (b[0] - a[0]);
      return [s, num(a[1], b[1], k), num(a[2], b[2], k)];
    }
    return prof.at(-1);
  }
  // Knochen mit Richtung „vorn“. sign dreht vorn und hinten.
  function bone(a, b, sign = 1) {
    const u = unit(a, b), n = v(u.y * sign, -u.x * sign);
    return (s, off) => add(mix(a, b, s), n, off);
  }
  // Rumpf als Bogen über mid, damit sich die Wirbelsäule krümmen kann
  function spine(hip, mid, sh, flip) {
    const pos = s => { const c = Math.max(0, Math.min(1, s)), q = mix(mix(hip, mid, c), mix(mid, sh, c), c); return add(q, tan(c), (s - c) * LEN.torso); };
    const tan = c => norm(v((mid.x - hip.x) * (1 - c) + (sh.x - mid.x) * c, (mid.y - hip.y) * (1 - c) + (sh.y - mid.y) * c));
    return (s, off) => { const u = tan(Math.max(0, Math.min(1, s))); return add(pos(s), v(-u.y * flip, u.x * flip), off); };
  }
  function shape(b, prof, grow = 0, s0 = -9, s1 = 9) {
    const ss = [...new Set([Math.max(s0, prof[0][0]), ...prof.map(p => p[0]).filter(s => s > s0 && s < s1), Math.min(s1, prof.at(-1)[0])])];
    return smooth([...ss.map(s => b(s, at(prof, s)[1] + grow)), ...ss.reverse().map(s => b(s, -at(prof, s)[2] - grow))]);
  }
  // Streifen zwischen Körperrand und einer inneren Linie. side 1 = vorn, -1 = hinten
  function belly(b, prof, s0, s1, side, inner, swell = 0) {
    const N = 7, out = [], ins = [];
    for (let i = 0; i <= N; i++) {
      const s = num(s0, s1, i / N), w = Math.sin(Math.PI * i / N) ** .55, edge = at(prof, s)[side > 0 ? 1 : 2] + swell;
      out.push(b(s, side * num((inner + edge) / 2, edge, w)));
      if (i && i < N) ins.push(b(s, side * num((inner + edge) / 2, inner, w)));
    }
    return smooth([...out, ...ins.reverse()]);
  }
  // Muskel mit Faserlinien, spannt sich mit t an
  function muscle(b, prof, s0, s1, side, inner, t, main = true) {
    const sw = main ? .5 + 1.1 * t : .3;
    let s = fill(belly(b, prof, s0, s1, side, inner, sw), 'f-mus');
    for (const k of [.3, .62]) {
      const pts = [];
      for (let i = 0; i <= 5; i++) { const q = num(s0 + (s1 - s0) * .12, s1 - (s1 - s0) * .12, i / 5); pts.push(b(q, side * num(inner, at(prof, q)[side > 0 ? 1 : 2] + sw, k + .14 * Math.sin(Math.PI * i / 5)))); }
      s += line(pts, .7, 'f-fib');
    }
    return `<g opacity="${(main ? .62 + .38 * t : .3 + .12 * t).toFixed(2)}">${s}</g>`;
  }
  const seg = (b, prof, cls) => fill(shape(b, prof), `f-edge ${cls}`);
  const shade = (b, prof, side = -1) => fill(belly(b, prof, prof[1][0], prof.at(-2)[0], side, 2.2), 'f-shade') + fill(belly(b, prof, prof[1][0], prof.at(-2)[0], -side, 4.2, -.8), 'f-light');

  function head(c, up, flip, cls = '') {
    const fr = v(-up.y * flip, up.x * flip), q = (f, u) => add(add(c, fr, f), up, u);
    const face = [[-8.6, -5], [-11.2, 2], [-9.4, 9], [-2, 13], [5.5, 11.4], [9.2, 6.5], [9.3, 2.6], [12.4, -1.6], [9.8, -3.2], [10.4, -5.6], [9, -7.2], [8.8, -10.8], [5.2, -12.2], [-1, -8.6], [-4, -8.8]];
    const hair = [[-9.4, -4.4], [-12, 2], [-10.2, 9.8], [-2.2, 14], [6.2, 12.2], [8.8, 8.2], [2.4, 7.6], [-1, 4.6], [-2.4, .6], [-5, -.8], [-6.6, -5]];
    return fill(smooth(face.map(a => q(...a))), 'f-edge f-skin ' + cls) + fill(smooth(hair.map(a => q(...a))), 'f-hair')
      + dot(q(-2.4, -1.6), 2.1, 'f-ear') + dot(q(7, 2), .9, 'f-eye') + line([q(8.4, -6.2), q(6.4, -6)], .8, 'f-lip') + line([q(5.4, 4.4), q(8.4, 4.6)], .9, 'f-lip');
  }
  function shoe(ankle, d, kn, cls) {
    let g = v(-d.y, d.x); if (g.x * (ankle.x - kn.x) + g.y * (ankle.y - kn.y) < 0) g = v(-g.x, -g.y);
    const q = (a, b) => add(add(ankle, d, a), g, b);
    return fill(smooth([[-5, -5], [-7, 1], [-6.6, 7], [4, 7.4], [17, 7.4], [18.6, 5], [15, 1.6], [8, -1.6], [4.6, -5.4]].map(a => q(...a))), 'f-edge ' + cls)
      + line([q(-6, 7.6), q(5, 7.9), q(17.6, 7.6)], 2, 'f-sole') + (cls === 'f-shoe' ? line([q(6, -.6), q(4, 1.8)], .8, 'f-lip') + line([q(9, .6), q(7, 3)], .8, 'f-lip') : '');
  }
  function fist(wrist, el, flip, cls) {
    const u = unit(el, wrist), n = v(u.y * flip, -u.x * flip), q = (a, b) => add(add(wrist, u, a), n, b);
    return fill(smooth([[-3, 2.8], [1, 4.4], [5.4, 4.2], [7, .8], [6, -3.4], [1.6, -4.2], [-3, -2.8]].map(a => q(...a))), 'f-edge ' + cls)
      + (cls === 'f-skin' ? line([q(1.4, 1.6), q(5.4, 1.4)], .7, 'f-lip') + line([q(1.6, -.8), q(5.8, -.9)], .7, 'f-lip') + line([q(0, 3.4), q(4.4, 3.2)], 1.8, 'f-thumb') : '');
  }

  // Ganze Figur von der Seite. mus = Hauptmuskeln, help = helfende Muskeln
  function body(p, mus, help, t) {
    const flip = p.flip || 1, mid = p.mid || mix(p.hip, p.sh, .5), T = spine(p.hip, mid, p.sh, flip);
    const u = unit(mid, p.sh), up = p.headUp || (u.y < -.8 ? norm(v(u.x * .45, u.y)) : u);
    const c = p.head || add(add(p.sh, u, 13), up, 14);
    const foot = p.foot || v(flip, 0), far = p.far || v(5, -2.5), fa = p.farArm || far;
    const leg = (o, cls, sh) => {
      const st = p.farAnkle && cls === 'f-far', h = add(p.hip, st ? v(2, -1) : o), a = st ? p.farAnkle : add(p.ankle, o), k = st ? knee(h, a) : add(p.knee, o), A = bone(h, k, flip), B = bone(k, a, flip);
      return seg(B, PROF.shin, cls) + (cls === 'f-skin' ? shade(B, PROF.shin) : '') + shoe(a, foot, k, sh) + seg(A, PROF.thigh, cls) + (cls === 'f-skin' ? shade(A, PROF.thigh) : '') + dot(k, 5.3, cls) + (cls === 'f-skin' ? line([B(-.05, 3.4), B(.05, 4.6)], .8, 'f-lip') : '')
        + fill(shape(A, PROF.thigh, .9, -9, .52), cls === 'f-skin' ? 'f-edge f-short' : 'f-edge f-shortfar');
    };
    const armB = o => [bone(add(p.sh, o), add(p.elbow, o), flip), bone(add(p.elbow, o), add(p.hand, o), flip)];
    const A = bone(p.hip, p.knee, flip), S = bone(p.knee, p.ankle, flip), [U, F] = armB(v(0, 0)), [Uf, Ff] = armB(fa);
    const M = {
      quad: m => muscle(A, PROF.thigh, .08, .93, 1, .5, t, m), ham: m => muscle(A, PROF.thigh, .12, .98, -1, .8, t, m), calf: m => muscle(S, PROF.shin, .02, .6, -1, .4, t, m),
      glute: m => muscle(T, PROF.torso, -.14, .24, -1, 1.5, t, m),
      chest: m => muscle(T, PROF.torso, .58, .97, 1, 1.5, t, m), abs: m => muscle(T, PROF.torso, .03, .57, 1, 3.6, t, m) + [.17, .3, .43].map(s => line([T(s, 4.4), T(s, 10)], .9, 'f-fib')).join(''),
      lat: m => muscle(T, PROF.torso, .26, .86, -1, -2, t, m), upperback: m => muscle(T, PROF.torso, .56, 1.04, -1, 1, t, m), lowback: m => muscle(T, PROF.torso, .06, .5, -1, 3, t, m),
      biceps: m => muscle(U, PROF.upper, .18, .95, 1, .3, t, m), triceps: m => muscle(U, PROF.upper, .12, .97, -1, -.4, t, m),
      forearm: m => muscle(F, PROF.fore, -.02, .6, 1, .2, t, m), delt: m => muscle(U, PROF.upper, -.2, .42, 1, -5.2, t, m), reardelt: m => muscle(U, PROF.upper, -.2, .4, -1, -1, t, m)
    };
    const on = names => names.filter(n => help.includes(n)).map(n => M[n](false)).join('') + names.filter(n => mus.includes(n)).map(n => M[n](true)).join('');
    const neck = bone(add(p.sh, u, 4), c, flip), NP = [[-.1, 7, 8], [.3, 5.4, 6.2], [.7, 5, 6]];
    return (p.noFar ? '' : seg(Ff, PROF.fore, 'f-far') + seg(Uf, PROF.upper, 'f-far') + fist(add(p.hand, fa), add(p.elbow, fa), flip, 'f-far')) + leg(far, 'f-far', 'f-shoefar')
      + seg(neck, NP, 'f-skin') + head(c, up, flip)
      + seg(T, PROF.torso, 'f-skin') + shade(T, PROF.torso) + dot(add(p.sh, u, 6), 4.6, 'f-skin') + line([T(.74, 5), T(.7, 11)], .8, 'f-lip')
      + fill(shape(T, PROF.torso, .8, -9, .16), 'f-edge f-short') + leg(v(0, 0), 'f-skin', 'f-shoe')
      + on(['glute', 'quad', 'ham', 'calf', 'chest', 'abs', 'lat', 'upperback', 'lowback'])
      + (p.held || '') + seg(F, PROF.fore, 'f-skin') + shade(F, PROF.fore) + seg(U, PROF.upper, 'f-skin') + shade(U, PROF.upper) + dot(p.elbow, 3.9, 'f-skin')
      + on(['delt', 'reardelt', 'biceps', 'triceps', 'forearm']) + (p.over || '') + fist(p.hand, p.elbow, flip, 'f-skin');
  }

  /* ---------- Geräte ---------- */
  const bar = (...p) => line(p, 6, 'f-steel0') + line(p, 4.4, 'f-steel1') + line(p.map(q => add(q, v(-.9, -.9))), 1.1, 'f-steel2');
  const rod = (...p) => line(p, 3.2, 'f-steel0') + line(p, 2.2, 'f-chrome');
  const pad = (a, b, w = 11) => line([a, b], w + 2, 'f-pad0') + line([a, b], w, 'f-pad1') + line([add(a, v(-1, -w * .24)), add(b, v(-1, -w * .24))], w * .22, 'f-pad2');
  const cable = (...p) => line(p, 2.2, 'f-steel0') + line(p, 1.2, 'f-cable');
  const wheel = (p, r = 7) => dot(p, r, 'f-wheel0') + dot(p, r - 2.4, 'f-wheel1') + dot(p, 1.6, 'f-chromefill');
  const foot = (a, b) => bar(v(a, 210), v(b, 210));
  const grip = p => dot(p, 5.2, 'f-grip0') + dot(p, 3.6, 'f-grip');
  const rope = (a, b) => line([a, b], 5.4, 'f-rope0') + line([a, b], 3.6, 'f-rope1') + line([a, b], 3.6, 'f-rope2') + dot(b, 3, 'f-chromefill');
  const roll = p => dot(p, 8, 'f-pad0') + dot(p, 7, 'f-pad1') + dot(add(p, v(-1.6, -1.8)), 2.6, 'f-pad2f') + dot(p, 1.8, 'f-chromefill');
  const floor = x => `<path class="f-floor" d="M10 212H310"/><ellipse class="f-shadow" cx="${f1(x)}" cy="213.5" rx="62" ry="4.5"/>`;
  const LIFT = 26;
  // Gewichtsturm: Rahmen, Führungsstangen, Platten, Steckbolzen. Liefert den Punkt, an dem das Seil oben läuft.
  function stack(x, t, top = 26) {
    const y = t * LIFT, c = x + 18;
    let s = bar(v(x, 211), v(x, top), v(x + 36, top), v(x + 36, 211)) + rod(v(x + 9, 208), v(x + 9, top + 3)) + rod(v(x + 27, 208), v(x + 27, top + 3));
    s += cable(v(c, 128 - y), v(c, top + 6)) + rod(v(c, 126 - y), v(c, 136 - y));
    for (let i = 0; i < 9; i++) {
      const yy = 201 - i * 8 - (i > 3 ? y : 0);
      s += `<rect class="f-plate" x="${x + 5}" y="${f1(yy)}" width="26" height="7" rx="1.2"/><path class="f-platehi" d="M${x + 6} ${f1(yy + 1.2)}h24"/><circle class="f-hole" cx="${c}" cy="${f1(yy + 3.6)}" r="1.1"/>`;
    }
    return s + `<path class="f-pin" stroke-width="2.6" d="M${c} ${f1(172.6 - y)}h17"/>` + dot(v(x + 36, 172.6 - y), 2.8, 'f-pinfill') + wheel(v(c, top + 7), 6);
  }
  // Turm mit freier Rolle für Seilzüge
  const tower = (x, t, pul, side) => stack(x, t) + bar(v(side < 0 ? x : x + 36, pul.y), v(pul.x - side * -2, pul.y));

  const seated = (hip, sh) => { const k = add(hip, v(LEN.thigh, 1)), a = add(k, v(3, LEN.shin - 5.6)); return { hip, sh, knee: k, ankle: v(a.x, 203.6) }; };
  const standing = (hip, sh, dx = 1) => { const a = v(hip.x + dx, 203.6); return { hip, sh, knee: knee(hip, a, -1), ankle: a }; };
  const seat = h => pad(add(h, v(-9, 19)), add(h, v(33, 19)), 10) + bar(add(h, v(12, 26)), v(h.x + 12, 210)) + foot(h.x - 14, h.x + 40);
  const backrest = p => pad(add(p.hip, v(-20, 2)), add(p.sh, v(-20, -8)), 11);
  const chair = p => bar(add(p.hip, v(-29, -20)), v(p.hip.x - 29, 210)) + seat(p.hip) + backrest(p);

  const EX = {
    beinpresse: { say: ['Wegdrücken, ausatmen', 'Langsam ablassen, einatmen'], mus: ['quad', 'glute'], help: ['ham'], track: 'ankle', draw(t) {
      const hip = v(104, 166), back = dir(-120), sh = add(hip, back, LEN.torso), ankle = add(hip, dir(-14), num(55, 88, t));
      const p = { hip, sh, ankle, knee: knee(hip, ankle), foot: dir(-82), hand: add(hip, v(18, 15)), far: v(4, -4), farArm: v(5, -2) };
      p.elbow = elbow(sh, p.hand, 1);
      const pl = add(ankle, v(10.5, 1)), a = add(pl, dir(-82), 30), b = add(pl, dir(-82), -24), n = v(-16, 9.2), car = v(pl.x + 9, 190);
      return { p, x: 130, back: stack(264, t) + rod(v(150, 197), v(258, 197)) + cable(v(car.x, 203), v(146, 203)) + cable(v(146, 209), v(282, 209)) + wheel(v(146, 206), 4.5)
          + bar(v(94, 180), v(82, 210)) + bar(v(94, 188), v(146, 197)) + foot(66, 150) + pad(add(hip, v(-6, 19)), add(hip, v(24, 21)), 10) + pad(add(add(hip, n), back, 4), add(add(hip, n), back, 84), 11)
          + line([a, b], 7, 'f-pad0') + line([a, b], 5, 'f-plateface') + bar(add(pl, v(4, 0)), v(pl.x + 9, 178), car) + wheel(add(car, v(-5, 4)), 3.6) + wheel(add(car, v(6, 4)), 3.6),
        front: '', held: bar(add(p.hand, v(-7, 1)), add(p.hand, v(8, 0))) };
    } },
    beinbeuger: { say: ['Fersen heranziehen, ausatmen', 'Langsam zurück, einatmen'], mus: ['ham'], help: ['calf'], track: 'ankle', draw(t) {
      const hip = v(170, 128), sh = v(113, 122), k = v(216, 132), d = dir(num(3, -108, t)), ankle = add(k, d, LEN.shin), bk = v(d.y, -d.x), rl = add(add(k, d, 35), bk, 14.5);
      const p = { flip: -1, hip, sh, knee: k, ankle, foot: norm(add(v(-bk.x, -bk.y), d, .3)), hand: v(100, 172), headUp: norm(v(-1, -.12)), far: v(3, -4), farArm: v(6, -2) };
      p.elbow = elbow(sh, p.hand, 1);
      return { p, x: 160, back: stack(16, t) + foot(84, 236) + bar(v(120, 150), v(120, 210)) + bar(v(206, 150), v(206, 210)) + bar(v(120, 178), v(100, 178)) + cable(v(216, 141), v(60, 205), v(34, 205)) + pad(v(98, 143), v(150, 146), 11) + pad(v(156, 146), v(203, 149), 11) + wheel(k, 9),
        front: bar(k, add(k, d, 24), rl) + roll(rl) + wheel(k, 5), held: bar(v(100, 164), v(100, 180)) };
    } },
    beinstrecker: { say: ['Beine strecken, ausatmen', 'Langsam senken, einatmen'], mus: ['quad'], help: [], track: 'ankle', draw(t) {
      const hip = v(134, 146), sh = v(124, 89), k = v(180, 147), d = dir(num(97, 4, t)), fr = v(d.y, -d.x), ankle = add(k, d, LEN.shin), rl = add(add(k, d, 34), fr, 12.5);
      const p = { hip, sh, knee: k, ankle, foot: norm(add(fr, d, .3)), hand: v(146, 163), far: v(4, -3), farArm: v(5, -2) }; p.elbow = elbow(sh, p.hand);
      return { p, x: 150, back: stack(18, t) + cable(v(180, 156), v(120, 204), v(36, 204)) + chair(p) + bar(v(146, 172), v(180, 172), v(180, 147)) + wheel(k, 9),
        front: bar(k, add(add(k, d, 16), fr, -3), add(k, d, 26), rl) + roll(rl) + wheel(k, 5), held: bar(v(146, 172), v(146, 157)) };
    } },
    brustpresse: { say: ['Nach vorn drücken, ausatmen', 'Langsam zurück, einatmen'], mus: ['chest'], help: ['triceps', 'delt'], draw(t) {
      const p = seated(v(136, 160), v(131, 102)); p.hand = mix(v(153, 114), v(188, 112), t); p.elbow = elbow(p.sh, p.hand); p.farArm = v(5, -3);
      const top = v(172, 22), kn = add(p.hand, v(9, -26));
      return { p, x: 150, back: stack(18, t) + chair(p) + bar(v(54, 26), v(172, 18)) + bar(v(107, 140), v(107, 22)) + bar(add(top, v(5, -2)), add(kn, v(5, -3)), add(p.hand, v(5, -3))) + wheel(top, 7),
        front: '', held: bar(top, kn, add(p.hand, v(0, -10))) + rod(add(p.hand, v(0, -11)), add(p.hand, v(0, 11))) + line([add(p.hand, v(0, -8)), add(p.hand, v(0, 9))], 5, 'f-gripbar') };
    } },
    latzug: { say: ['Zur Brust ziehen, ausatmen', 'Langsam hochlassen, einatmen'], mus: ['lat'], help: ['biceps', 'upperback'], draw(t) {
      const p = seated(v(138, 164), v(num(130, 127, t), num(106, 109, t))); p.hand = mix(v(151, 51), v(154, 99), t); p.elbow = elbow(p.sh, p.hand); p.farArm = v(8, -4);
      const mid = add(p.hand, v(5, -3));
      return { p, x: 150, back: stack(264, t, 16) + bar(v(282, 14), v(146, 14)) + cable(v(282, 23), v(276, 17), v(162, 17), add(mid, v(0, -7))) + wheel(v(156, 21), 6) + seat(p.hip) + bar(v(198, 210), v(198, 144), v(178, 142)) + foot(150, 268) + line([add(p.hand, v(16, -10)), mid], 4.4, 'f-steel1'),
        front: roll(v(174, 141)), held: line([add(p.hand, v(-9, 5)), mid], 5, 'f-steel0') + line([add(p.hand, v(-9, 5)), mid], 3.6, 'f-gripbar') + rod(mid, add(mid, v(0, -7))) };
    } },
    rudern: { say: ['Zum Bauch ziehen, ausatmen', 'Langsam nach vorn, einatmen'], mus: ['upperback', 'lat'], help: ['biceps', 'reardelt'], draw(t) {
      const hip = v(98, 166), sh = v(num(103, 95, t), num(109, 108, t)), ankle = v(180, 168);
      const p = { hip, sh, ankle, knee: knee(hip, ankle), foot: dir(-72), hand: mix(v(159, 122), v(122, 137), t), far: v(4, -4), farArm: v(4, -3) }; p.elbow = elbow(sh, p.hand);
      const y = v(p.hand.x + 20, num(122, 134, t)), pul = v(252, 124);
      return { p, x: 140, back: stack(264, t) + bar(v(264, 124), v(256, 124)) + pad(v(80, 183), v(140, 183), 10) + bar(v(92, 193), v(92, 210)) + bar(v(134, 193), v(200, 200), v(262, 206)) + foot(78, 112) + line([v(199, 144), v(191, 184)], 7, 'f-pad0') + line([v(199, 144), v(191, 184)], 5, 'f-plateface') + bar(v(197, 172), v(212, 200)) + cable(y, v(252, 118), v(258, 118)) + wheel(pul, 6.5) + rod(y, add(p.hand, v(6, -9))),
        front: '', held: rod(y, add(p.hand, v(0, 6))) + rod(y, add(p.hand, v(0, -6))) + line([add(p.hand, v(0, -9)), add(p.hand, v(0, 9))], 5, 'f-gripbar') + dot(y, 2.6, 'f-chromefill') };
    } },
    schulterdruecken: { say: ['Nach oben drücken, ausatmen', 'Langsam senken, einatmen'], mus: ['delt'], help: ['triceps'], draw(t) {
      const p = seated(v(140, 164), v(137, 106)); p.hand = mix(v(158, 100), v(148, 49), t); p.elbow = elbow(p.sh, p.hand); p.farArm = v(6, -3);
      const h = p.hand;
      return { p, x: 150, back: stack(18, t, 12) + chair(p) + bar(v(54, 12), v(206, 12), v(206, 210)) + foot(180, 226) + rod(v(196, 16), v(196, 150)) + bar(v(196, h.y - 3), add(h, v(8, -3))) + `<rect class="f-pad0f" x="190" y="${f1(h.y - 12)}" width="12" height="18" rx="3"/>`,
        front: '', held: bar(v(196, h.y), add(h, v(4, 0))) + line([add(h, v(-7, 1)), add(h, v(8, 0))], 5, 'f-gripbar') };
    } },
    bizepscurls: { say: ['Unterarm beugen, ausatmen', 'Langsam senken, einatmen'], mus: ['biceps'], help: ['forearm'], draw(t) {
      const p = standing(v(140, 114.5), v(139, 56.5)); p.elbow = v(num(140, 143, t), 86.3); p.hand = add(p.elbow, dir(num(74, -58, t)), LEN.fore); p.farArm = v(6, -3);
      const pul = v(238, 197);
      return { p, x: 146, back: tower(262, t, pul, 0) + foot(226, 306) + wheel(pul, 7) + cable(pul, add(p.hand, v(4, -2))) + line([p.hand, add(p.hand, v(12, -6))], 4, 'f-steel1'),
        front: '', held: line([add(p.hand, v(-7, 4)), add(p.hand, v(8, -4))], 5, 'f-gripbar') };
    } },
    hammercurls: { say: ['Unterarm beugen, ausatmen', 'Langsam senken, einatmen'], mus: ['biceps', 'forearm'], help: [], draw(t) {
      const p = standing(v(140, 114.5), v(139, 56.5)); p.elbow = v(num(140, 142, t), 86.3); p.hand = add(p.elbow, dir(num(74, -52, t)), LEN.fore); p.farArm = v(6, -3);
      const pul = v(238, 197), knot = add(p.hand, unit(p.hand, pul), 26);
      return { p, x: 146, back: tower(262, t, pul, 0) + foot(226, 306) + wheel(pul, 7) + cable(pul, knot) + rope(add(p.hand, v(6, -3)), knot), front: '', held: rope(p.hand, knot) + dot(p.hand, 4.6, 'f-rope0f') };
    } },
    trizepsdruecken: { say: ['Nach unten drücken, ausatmen', 'Langsam zurück, einatmen'], mus: ['triceps'], help: [], draw(t) {
      const p = standing(v(134, 114.8), v(146, 58), 2); p.elbow = v(145, 88); p.hand = add(p.elbow, dir(num(-20, 82, t)), LEN.fore); p.farArm = v(6, -3);
      const pul = v(194, 24), knot = add(p.hand, unit(p.hand, pul), 26);
      return { p, x: 146, back: stack(262, t, 12) + bar(v(264, 12), v(190, 12)) + cable(v(276, 16), v(198, 18)) + bar(v(194, 12), v(194, 22)) + wheel(pul, 7) + foot(240, 306) + cable(add(pul, v(-5, 3)), knot) + rope(add(p.hand, v(6, -3)), knot), front: '', held: rope(p.hand, knot) };
    } },
    ueberkopftrizeps: { say: ['Arme strecken, ausatmen', 'Langsam beugen, einatmen'], mus: ['triceps'], help: [], draw(t) {
      const hip = v(136, 117), p = { ...standing(hip, add(hip, dir(-58), LEN.torso), 8) }; p.head = add(p.sh, dir(-28), 25); p.headUp = dir(-52);
      p.elbow = add(p.sh, dir(-72), LEN.upper); p.hand = add(p.elbow, dir(num(-196, -62, t)), LEN.fore); p.farArm = v(5, 3); p.farAnkle = v(114, 203);
      const pul = v(70, 36), knot = add(p.hand, unit(p.hand, pul), 26);
      return { p, x: 140, back: stack(16, t, 12) + bar(v(52, 36), v(66, 36)) + wheel(pul, 7) + foot(12, 84) + cable(add(pul, v(3, -5)), knot) + rope(add(p.hand, v(5, 3)), knot), front: '', held: rope(p.hand, knot) };
    } },
    rueckenstrecker: { say: ['Anheben bis zur Geraden, ausatmen', 'Langsam senken, einatmen'], mus: ['lowback'], help: ['glute', 'ham'], track: 'sh', draw(t) {
      const hip = v(156, 122), ankle = v(92, 185), u = dir(num(50, -44, t)), fr = v(-u.y, u.x), sh = add(hip, u, LEN.torso);
      const p = { hip, sh, ankle, knee: mix(hip, ankle, .51), foot: dir(48), headUp: u, far: v(4, 1), farArm: v(3, 1), elbow: add(add(sh, u, -21), fr, 20), hand: add(add(sh, u, -7), fr, 14) };
      return { p, x: 140, back: bar(v(142, 160), v(118, 210)) + bar(v(72, 210), v(196, 210)) + bar(v(84, 206), v(150, 152)) + pad(v(142, 158), v(164, 136), 13) + line([v(88, 208), v(112, 184)], 7, 'f-pad0') + line([v(88, 208), v(112, 184)], 5, 'f-plateface') + bar(v(170, 142), v(188, 146)),
        front: roll(v(82, 176)), held: '' };
    } },
    bauchpresse: { say: ['Oberkörper einrollen, ausatmen', 'Langsam zurück, einatmen'], mus: ['abs'], help: [], track: 'sh', draw(t) {
      const p = seated(v(134, 164), v(0, 0)), lo = dir(num(-95, -84, t)), up = dir(num(-90, -28, t));
      p.mid = add(p.hip, lo, 32); p.sh = add(p.mid, up, 28); p.headUp = dir(num(-88, -34, t)); const fr = v(-up.y, up.x);
      p.elbow = add(add(p.sh, fr, 21), up, -17); p.hand = add(add(p.sh, fr, 25), up, 11); p.farArm = v(4, -2);
      const piv = v(112, 118), cp = add(add(p.sh, fr, 18), up, -5), arm = add(p.hand, up, 9);
      return { p, x: 150, back: stack(18, t) + seat(p.hip) + bar(v(107, 210), v(107, 116)) + pad(v(114, 168), v(113, 130), 11) + bar(piv, add(add(p.sh, up, 30), fr, -22), add(add(p.sh, up, 34), fr, 12), arm) + wheel(piv, 8) + bar(v(192, 210), v(192, 196)),
        front: roll(v(188, 188)), held: pad(add(cp, up, -8), add(cp, up, 8), 9) + bar(arm, add(p.hand, up, -7)) + line([add(p.hand, up, 6), add(p.hand, up, -6)], 5, 'f-gripbar') };
    } },
    wadenheben: { say: ['Hochdrücken, ausatmen', 'Langsam senken, einatmen'], mus: ['calf'], help: [], track: 'ankle', draw(t) {
      const d = dir(num(-17, 40, t)), g = v(-d.y, d.x), ball = v(158, 199), ankle = add(add(ball, d, -13), g, -8.4), hip = add(ankle, v(-2, -89.2));
      const p = { hip, sh: add(hip, v(1, -58)), ankle, knee: knee(hip, ankle), foot: d }; p.hand = add(p.sh, v(22, 7)); p.elbow = elbow(p.sh, p.hand); p.farArm = v(5, -2);
      const y = p.sh.y, piv = v(66, 62);
      return { p, x: 150, back: stack(18, t, 12) + bar(v(66, 210), v(66, 58)) + bar(v(54, 30), v(66, 58)) + foot(58, 200) + bar(piv, v(116, y - 10), add(p.sh, v(26, -10))) + `<rect class="f-step" x="150" y="199" width="46" height="13" rx="2"/><path class="f-platehi" d="M152 200.5h42"/>` + wheel(piv, 7),
        front: '', held: bar(add(p.sh, v(24, -10)), add(p.hand, v(0, 6))), over: pad(add(p.sh, v(-10, -12)), add(p.sh, v(9, -12)), 8) };
    } },
    butterfly: { say: ['Zusammenführen, ausatmen', 'Langsam öffnen, einatmen'], note: 'Ansicht von oben', custom: t => zoom(160, 70, 160, 8, above(t, { from: 6, to: 92, bend: 26, chest: true })) },
    reversebutterfly: { say: ['Nach außen öffnen, ausatmen', 'Langsam zurück, einatmen'], note: 'Ansicht von oben', custom: t => zoom(160, 60, 160, 28, above(t, { from: 88, to: 3, bend: 12, chest: false })) },
    pallofpress: { say: ['Nach vorn schieben, ausatmen', 'Langsam zurückholen, einatmen'], note: 'Ansicht von oben', custom: t => {
      const c = v(130, 156), hy = num(130, 83, t), pul = v(262, 128), hand = m => v(c.x + 3.5 * m, hy - (m > 0 ? 0 : 1));
      const arms = [-1, 1].map(m => { const s = v(c.x + 27 * m, c.y - 5), h = hand(m); return { m, s, e: joint(s, h, 36, 36, m), h }; });
      return zoom(95, 70, 24, 40, topTower(262, 128, t) + cable(pul, v(c.x + 8, hy)) + wheel(pul, 7) + topFeet(c) + topBody(c, 'side', t) + rod(v(c.x - 7, hy - 1), v(c.x + 9, hy - 1)) + arms.map(a => topArm(a, '', t)).join('') + topHead(c)
        + line([v(c.x, c.y - 30), v(c.x, 70)], 1.2, 'f-guide'))
        + `<g transform="translate(66 104) scale(.8)">${chestFront(160, S2.map(m => fill(smooth([[11, 82], [18.4, 80], [16.4, 94], [16.2, 106], [11, 108], [9, 96]].map(([x, y]) => v(160 + x * m, y))), 'f-mus')).join(''), t)}</g>`;
    } },
    seitheben: { say: ['Seitlich anheben, ausatmen', 'Langsam senken, einatmen'], note: 'Ansicht von vorn', custom: front }
  };

  const S2 = [-1, 1];
  const zoom = (x, y, tx, ty, s) => `<g transform="translate(${tx} ${ty}) scale(1.3) translate(${-x} ${-y})">${s}</g>`;
  /* ---------- Ansicht von oben ---------- */
  const SYM = { u: PROF.upper.map(([s, a]) => [s, a * 1.12, a * 1.12]), f: PROF.fore.map(([s, a]) => [s, a * 1.1, a * 1.1]) };
  function topArm({ m, s, e, h }, mus, t) {
    const U = bone(s, e, m), F = bone(e, h, m);
    return seg(F, SYM.f, 'f-skin') + shade(F, SYM.f, -1) + seg(U, SYM.u, 'f-skin') + shade(U, SYM.u, -1) + dot(e, 4.2, 'f-skin')
      + (mus === 'rear' ? muscle(U, SYM.u, -.2, .4, -1, -2, t) : mus === 'front' ? muscle(U, SYM.u, -.2, .36, 1, 0, t, false) : '') + fist(h, e, m, 'f-skin');
  }
  const ring = (c, pts) => smooth(pts.map(([x, y]) => add(c, v(x, y))));
  function topBody(c, mus, t) {
    const both = pts => fill(ring(c, pts), 'f-mus') + fill(ring(c, pts.map(([x, y]) => [-x, y])), 'f-mus');
    const M = { front: [[3, -13], [15, -14.4], [26, -11], [27, -4], [14, -4], [3, -6]], back: [[2, 4], [14, 3], [26, 3], [24, 10.5], [12, 13.4], [2, 13]], side: [[18, -13], [28, -8], [31, 1], [27, 8], [20, 6], [18, -4]] }[mus];
    return fill(ring(c, [[-35, 0], [-27, -10.5], [-12, -14], [0, -12.6], [12, -14], [27, -10.5], [35, 0], [27, 10], [12, 13.4], [0, 12.4], [-12, 13.4], [-27, 10]]), 'f-edge f-skin')
      + fill(ring(c, [[-30, 5], [-12, 8], [12, 8], [30, 5], [25, 10.5], [12, 13], [0, 12], [-12, 13], [-25, 10.5]]), 'f-shade') + `<g opacity="${(.62 + .38 * t).toFixed(2)}">${both(M)}</g>`;
  }
  const topHead = c => { const h = add(c, v(0, -4)); return dot(add(h, v(-11.5, 1)), 2.4, 'f-edge f-ear') + dot(add(h, v(11.5, 1)), 2.4, 'f-edge f-ear') + fill(ring(h, [[-10, -4], [-5, -12], [-1.6, -13.6], [0, -16.4], [1.6, -13.6], [5, -12], [10, -4], [11, 4], [6, 12], [0, 13.6], [-6, 12], [-11, 4]]), 'f-edge f-skin')
    + fill(ring(h, [[-10.6, -3], [-5, -8.6], [0, -9.8], [5, -8.6], [10.6, -3], [11.6, 4], [6.4, 12.6], [0, 14.4], [-6.4, 12.6], [-11.6, 4]]), 'f-hair') + line([add(h, v(-3, -7)), add(h, v(-1, 2)), add(h, v(1, 9))], .9, 'f-hairline'); };
  const topFeet = c => [-1, 1].map(m => fill(ring(add(c, v(17 * m, -14)), [[-5, 6], [-5.6, -4], [-3, -13], [3, -13], [5.6, -4], [5, 6]]), 'f-edge f-shoe')).join('');
  function topTower(x, y, t) {
    let s = `<rect class="f-pad0f" x="${x + 6}" y="${y - 24}" width="36" height="48" rx="5"/>`;
    for (let i = 0; i < 4; i++) s += `<rect class="f-plate" x="${x + 13}" y="${y - 17 + i * 8.8}" width="22" height="7" rx="1.2"/>`;
    return s + bar(v(x, y), v(x + 10, y));
  }
  function above(t, o) {
    const c = v(160, 150), a = num(o.from, o.to, t);
    const arms = [-1, 1].map(m => {
      const s = add(c, v(27 * m, -4)), d = g => v(Math.cos(g * Math.PI / 180) * m, -Math.sin(g * Math.PI / 180)), e = add(s, d(a), 38);
      return { m, s, e, h: add(e, d(a + o.bend), 36) };
    });
    const thigh = m => { const B = bone(add(c, v(11 * m, -2)), add(c, v(17 * m, -48)), m), P = PROF.thigh.map(([s, q]) => [s, q, q]); return seg(B, P, 'f-far') + fill(shape(B, P, .8, -9, .7), 'f-edge f-shortfar'); };
    const lever = q => bar(add(c, v(38 * q.m, o.chest ? 22 : -34)), ...(o.chest ? [add(q.e, v(9 * q.m, 7))] : []), q.h);
    const handle = q => { const d = unit(q.e, q.h), n = v(-d.y, d.x); return line([add(q.h, n, -9), add(q.h, n, 9)], 5.6, 'f-gripbar'); };
    const base = o.chest ? bar(add(c, v(-38, 24)), add(c, v(38, 24))) + bar(add(c, v(0, 24)), add(c, v(0, 44))) : bar(add(c, v(-38, -36)), add(c, v(38, -36))) + bar(add(c, v(0, -22)), add(c, v(0, -62)));
    const block = o.chest ? 190 : 72;
    let plates = `<rect class="f-pad0f" x="134" y="${block - 2}" width="52" height="22" rx="4"/>`;
    for (let i = 0; i < 5; i++) plates += `<rect class="f-plate" x="${138.5 + i * 8.8}" y="${block + 2}" width="7" height="14" rx="1.2"/>`;
    return thigh(-1) + thigh(1) + plates + base + arms.map(lever).join('') + arms.map(q => wheel(add(c, v(38 * q.m, o.chest ? 23 : -35)), 6)).join('')
      + (o.chest ? pad(add(c, v(-18, 19)), add(c, v(18, 19)), 10) : pad(add(c, v(-13, -21)), add(c, v(13, -21)), 9)) + topBody(c, o.chest ? 'front' : 'back', t)
      + arms.map(q => handle(q) + topArm(q, o.chest ? 'front' : 'rear', t)).join('') + topHead(c);
  }

  /* ---------- Ansicht von vorn ---------- */
  function chestFront(c, mus = '', t = 0) {
    const both = pts => smooth([...pts.map(([x, y]) => v(c + x, y)), ...[...pts].reverse().map(([x, y]) => v(c - x, y))]);
    return fill(both([[5.6, 34], [5.4, 44], [9, 52]]), 'f-edge f-skin') + fill(both([[6, 45], [13, 51], [21, 55], [22, 66], [20, 78], [16.5, 94], [16, 106], [18.5, 118], [12, 126]]), 'f-edge f-skin') + dot(v(c, 47), 5, 'f-skin')
      + S2.map(m => fill(smooth([[2, 64], [12, 61], [18.5, 66], [16, 75], [8, 78], [2, 75]].map(([x, y]) => v(c + x * m, y))), 'f-light') + line([v(c + 3 * m, 78), v(c + 11 * m, 78), v(c + 17 * m, 73)], .9, 'f-lip') + line([v(c + 3 * m, 52), v(c + 17 * m, 55)], .9, 'f-lip')).join('')
      + line([v(c, 66), v(c, 108)], .9, 'f-lip') + [86, 94, 102].map(y => line([v(c - 7, y), v(c + 7, y)], .8, 'f-lip')).join('') + (mus ? `<g opacity="${(.62 + .38 * t).toFixed(2)}">${mus}</g>` : '')
      + fill(both([[16.4, 106], [19.4, 117], [18, 126], [6, 129]]), 'f-short') + line([v(c - 16, 107.5), v(c + 16, 107.5)], 1.6, 'f-sole');
  }
  function front(t) {
    const c = 160, S = S2, both = pts => smooth([...pts.map(([x, y]) => v(c + x, y)), ...[...pts].reverse().map(([x, y]) => v(c - x, y))]);
    const sym = pr => pr.map(([s, a, b]) => [s, (a + b) / 2, (a + b) / 2]);
    const leg = m => {
      const h = v(c + 9 * m, 116), k = v(c + 11.5 * m, 160), a = v(c + 12.5 * m, 201), A = bone(h, k, m), B = bone(k, a, m);
      return seg(B, sym(PROF.shin), 'f-skin') + shade(B, sym(PROF.shin)) + fill(smooth([[-5, -4], [-6, 4], [-5.4, 10], [7, 10], [8, 5], [5, -4]].map(([x, y]) => v(a.x + x * m, a.y + y))), 'f-edge f-shoe') + line([v(a.x - 5 * m, 211), v(a.x + 7 * m, 211)], 2, 'f-sole')
        + seg(A, sym(PROF.thigh), 'f-skin') + shade(A, sym(PROF.thigh)) + fill(shape(A, sym(PROF.thigh), 1, -9, .56), 'f-edge f-short') + dot(k, 5.2, 'f-skin') + line([v(k.x - 3, k.y + 1), v(k.x + 3, k.y + 1)], .8, 'f-lip');
    };
    const arm = m => {
      const ab = num(8, 88, t), d = g => v(Math.sin(g * Math.PI / 180) * m, Math.cos(g * Math.PI / 180)), s = v(c + 21 * m, num(62, 60, t)), e = add(s, d(ab), 30), h = add(e, d(ab + num(4, -6, t)), 30);
      const U = bone(s, e, m), F = bone(e, h, m), w = add(h, unit(e, h), 3);
      return seg(F, PROF.fore, 'f-skin') + shade(F, PROF.fore) + seg(U, PROF.upper, 'f-skin') + shade(U, PROF.upper) + dot(e, 3.9, 'f-skin') + muscle(U, PROF.upper, -.22, .5, 1, -4.5, t)
        + dot(w, 10.5, 'f-wheel0') + dot(w, 8.4, 'f-plate') + dot(w, 5, 'f-wheel0') + fist(h, e, m, 'f-skin') + line([add(w, v(-6, -6)), add(w, v(-2, -8))], 1.2, 'f-platehi');
    };
    return floor(c) + S.map(leg).join('') + chestFront(c)
      + S.map(m => dot(v(c + 10.4 * m, 28), 2.3, 'f-edge f-ear')).join('') + fill(both([[4, 14.6], [9, 19], [10, 27], [8.6, 35], [4.4, 40.6]]), 'f-edge f-skin')
      + fill(both([[4, 12.6], [9.6, 16], [11, 25], [9.4, 24], [7.6, 19.6], [2, 18.4]]), 'f-hair')
      + S.map(m => dot(v(c + 4 * m, 27), 1, 'f-eye') + line([v(c + 2.2 * m, 24), v(c + 6 * m, 23.6)], .9, 'f-lip')).join('') + line([v(c, 27), v(c - 1, 31), v(c + 1, 31.4)], .8, 'f-lip') + line([v(c - 2.6, 35), v(c + 2.6, 35)], .9, 'f-lip')
      + S.map(arm).join('');
  }

  // Weg, den Hand, Fuß oder Schulter zurücklegt
  function trail(e) {
    if (!e.draw) return '';
    const pts = Array.from({ length: 13 }, (_, i) => e.draw(i / 12).p[e.track || 'hand']), a = pts.at(-1), u = unit(pts.at(-3), a), n = v(-u.y, u.x);
    return line(pts, 1.6, 'f-trail') + fill(`M${xy(add(a, u, 6))}L${xy(add(add(a, u, -2), n, 4))}L${xy(add(add(a, u, -2), n, -4))}Z`, 'f-trailtip');
  }
  function frame(id, t, still) {
    const e = EX[id];
    if (e.custom) return e.custom(t);
    const { p, x, back, front: fr, held, over } = e.draw(t);
    return floor(x) + back + body({ ...p, held, over }, e.mus, e.help, t) + fr + (still ? trail(e) : '');
  }

  // Ablauf: zügig anspannen, kurz halten, langsam zurück
  const T = [1300, 700, 2600, 500], TOTAL = T.reduce((a, b) => a + b);
  const ease = x => x < .5 ? 4 * x * x * x * .6 + .4 * 2 * x * x : 1 - (.6 * 4 * (1 - x) ** 3 + .4 * 2 * (1 - x) ** 2);
  function phase(ms, say) {
    let x = ms % TOTAL;
    if (x < T[0]) return [ease(x / T[0]), say[0]];
    if ((x -= T[0]) < T[1]) return [1, 'Endposition halten'];
    if ((x -= T[1]) < T[2]) return [1 - ease(x / T[2]), say[1]];
    return [0, 'Startposition'];
  }

  let raf = 0;
  const has = id => id in EX;
  const VIEW = '0 -6 320 224';
  const html = (id, name) => `<figure class="fig" data-fig="${id}"><svg viewBox="${VIEW}" role="img" aria-label="Animation: Ausführung ${name}"><g></g></svg>
    <figcaption><span class="say"></span><button type="button" class="link" data-act="figplay">Anhalten</button></figcaption>${EX[id].note ? `<span class="fignote">${EX[id].note}</span>` : ''}</figure>`;
  // Standbild der Endposition mit eingezeichnetem Bewegungsweg
  const still = (id, name) => `<figure class="fig still"><svg viewBox="${VIEW}" role="img" aria-label="Endposition ${name}"><g>${frame(id, 1, true)}</g></svg></figure>`;
  function mount(root) {
    cancelAnimationFrame(raf);
    const el = root.querySelector('.fig[data-fig]');
    if (!el) return;
    const id = el.dataset.fig, g = el.querySelector('g'), say = el.querySelector('.say'), btn = el.querySelector('button');
    let ms = 0, last = 0, shown = -1, playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    const show = () => { const [t, text] = phase(ms, EX[id].say); if (t !== shown) { g.innerHTML = frame(id, t); shown = t; } if (say.textContent !== text) say.textContent = text; };
    const loop = now => { if (!el.isConnected) return; ms += Math.min(100, now - last); last = now; show(); raf = requestAnimationFrame(loop); };
    const start = () => { last = performance.now(); raf = requestAnimationFrame(loop); btn.textContent = 'Anhalten'; };
    el.toggle = () => { playing = !playing; if (playing) start(); else { cancelAnimationFrame(raf); btn.textContent = 'Abspielen'; } };
    show();
    if (playing) start(); else btn.textContent = 'Abspielen';
  }
  return { has, html, still, mount, frame, ids: Object.keys(EX) };
})();
