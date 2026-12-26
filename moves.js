'use strict';
/* Bewegungsabläufe für den 3D-Athleten. pose(t) beschreibt die Haltung von t = 0 (Start) bis t = 1 (Endposition).
   hip = Mitte der Hüftgelenke, lean = Rumpfneigung nach vorn in Grad, spine/chest = Einrollen, twist = Drehung.
   Arm: G = Griffmitte oder W = Handgelenk oder up/fore = Richtung von Ober- und Unterarm; ax = Richtung kleiner Finger -> Daumen
   oder palm = Blickrichtung der Handfläche; ext = Streckung im Handgelenk; pole = wohin der Ellbogen zeigt.
   Bein: A = Sprunggelenk oder ball = Fußballen oder th/sh = Richtung von Ober- und Unterschenkel; pole = wohin das Knie zeigt.
   Alle Angaben gelten für die rechte Seite (x < 0) und werden gespiegelt, armL/legL überschreiben die linke. */
const MOVES = (() => {
  const { add, sub, mulS, norm, mix, cross, mv, ap, place, comp, align, hang, Rx, Ry, Rz, I } = Fig3D.k, D = Math.PI / 180;
  const cos = d => Math.cos(d * D), sin = d => Math.sin(d * D), sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const shoulder = (hip, lean) => add(hip, mv(Rx(lean), [0, 12, 505])), hipFrom = (sh, lean) => sub(sh, mv(Rx(lean), [0, 12, 505]));
  const down = (deg, x = 0) => norm([x, -sin(deg), -cos(deg)]); // hängende Richtung, um deg nach vorn oben geschwenkt
  const foot = (y, p, x = -100) => ({ ball: [x, y, 14], pitch: p, flex: p }), ankle = (y, p, x = -100) => add([x, y, 14], mv(Rx(p), [26, 110, 69])); // Stand auf dem Fußballen
  const pt = (x, p) => [x, p[1], p[2]], midG = P => mulS(add(P.GR, P.GL), .5);
  const M = {
    chest: { brust_o: 1, brust_m: 1, brust_u: .9 }, delt: { sch_v: 1, sch_s: 1 }, front: { sch_v: 1 }, rear: { sch_h: 1 }, tri: { tri_l: 1, tri_s: 1, tri_m: 1 }, bi: { biz_l: 1, biz_k: 1, brach: 1 }, fore: { ua_r: 1, ua_b: .6 },
    lat: { lat: 1, teres: 1 }, upback: { trap_m: 1, trap_u: .8, rhomb: 1, infra: .5, sch_h: .5 }, lowback: { erector: 1 }, glute: { glut_g: 1, glut_m: .5 }, quad: { rf: 1, vl: 1, vm: 1, vi: 1 }, ham: { bf: 1, semi: 1 }, calf: { wade_i: 1, wade_a: 1, soleus: .8 }, abs: { bauch: 1 }, obl: { obl_e: 1 }
  };
  const act = (main, help = '') => { const r = {}; for (const [l, k] of [[help, .5], [main, 1]]) for (const m of l.split(' ').filter(Boolean)) for (const [n, w] of Object.entries(M[m])) r[n] = Math.max(r[n] || 0, w * k); return r; };
  const STAND = { A: [-112, 16, 70], toe: 6, pole: [-.15, -1, 0] }, SIT = y => ({ A: [-150, y, 70], toe: 8, pole: [-.15, -1, .5] });
  const LOOSE = { up: [-.13, .02, -1], fore: [-.05, -.18, -1], palm: [1, .2, 0] }; // locker hängender Arm
  // Seil: Enden stecken in den Fäusten, von dort läuft es zum Knoten und weiter zur Rolle. side 1 = Daumenseite
  const rope = (pul, side, l = 250) => P => { const m = midG(P), k = add(m, norm(sub(pul, m)), l), out = []; for (const s of ['R', 'L']) { const G = P['G' + s], a = P['a' + s], e = add(G, a, 48 * side), q = add(G, a, -56 * side); out.push(['rope', q, e, 13], ['rope', e, k, 13], ['handle', add(q, a, -6 * side), add(q, a, 6 * side), 22]); } return [...out, ['steel', k, add(k, norm(sub(pul, k)), 40), 9], ['cable', k, pul, 4]]; };
  // Kabelturm vor (y < 0) oder hinter der Person, Rolle auf Höhe z
  const tower = (K, y, z, face) => { const d = Math.sign(y), c = K.stack(0, y + d * 190, 0, 2060); K.fix.tube('frame', [[0, y + d * 160, z], [0, y + d * 30, z]], 24).tube('accent', [[-13, y, z], [13, y, z]], 46, 0, 30).tube('frame', [[-20, y + d * 30, z], [20, y + d * 30, z]], 24).tube('frame', [[0, y + d * 185, 40], [0, y + d * 185, 2040]], 26); return (P, t) => c(t); };
  const bar = (mat, r, over, dy = 0) => P => [[mat, add(P.GR, [-over, dy, 0]), add(P.GL, [over, dy, 0]), r]];
  const kbAt = (P, ax, dn) => hang(midG(P), ax, dn);

  const press = t => { const a = mix(-15.2, 17.6, t); return [-325, -300 - sin(a) * 650, 190 + cos(a) * 650]; };
  const squat = (t, lean, back) => ({ hip: [0, mix(0, back, sm(0, 1, t) * .4 + t * .6), mix(835, 412, t)], lean: mix(2, lean, t), neck: mix(0, -lean * .45, t), leg: { A: [-150, 16, 70], toe: 14, pole: [-.42, -1, 0] } });

  return {
    /* ---------- Geräte ---------- */
    beinpresse: { say: ['Wegdrücken, ausatmen', 'Langsam ablassen, einatmen'], act: act('quad glute', 'ham'), track: 'A', cam: [68, 10, 4300, [0, -20, 620]], pose(t) {
      const hip = [0, 260, 330], d = [0, -cos(35), sin(35)];
      return { hip, lean: -50, neck: 10, leg: { A: add(add([-125, 0, 0], hip), d, mix(545, 757, t)), R: mm3(Rz(-6), Rx(-125)), pole: [-.22, .3, 1] }, arm: { G: [-262, 262, 352], palm: [1, 0, 0], pole: [-.7, .5, .2] } };
    }, gear(K) {
      const d = [0, -cos(35), sin(35)], q = [0, sin(35), cos(35)], R = Rx(-125), RB = Rx(-50), h = [0, 260, 330];
      K.fix.box('pad', add(h, mv(RB, [0, 172, 370])), [170, 36, 400], 28, RB).box('pad', add(h, [0, 0, -128]), [175, 130, 34], 26, Rx(-12));
      K.pair.tube('frame', [[-300, 760, 30], [-300, -900, 30]], 30).tube('steel', [[-215, 230, 170], add([-215, 230, 170], d, 1350)], 20).tube('frame', [[-215, -880, 30], [-215, -875, 930]], 26).tube('frame', [[-215, 230, 170], [-215, 230, 30]], 24).tube('frame', [[-300, 150, 30], [-262, 250, 255]], 18).tube('handle', [[-262, 292, 317], [-262, 232, 387]], 16).tube('frame', [[-262, 250, 255], [-262, 292, 317]], 15).tube('frame', [[-120, 650, 30], [-120, 640, 520]], 26);
      K.fix.tube('frame', [[-300, -880, 30], [300, -880, 30]], 28).tube('frame', [[-300, 650, 30], [300, 650, 30]], 28).tube('frame', [[-215, -875, 930], [215, -875, 930]], 26);
      const sled = P => ({ R: I, t: pt(0, P.AR) }), g = K.grp(sled), pl = add(mulS(d, 86), q, 55); g.box('plate', pl, [290, 210, 14], 10, R).tube('frame', [add(add(pl, d, 40), [-230, 0, 0]), add(add(pl, d, 40), [230, 0, 0])], 26);
      const gp = K.grp(sled, true), c = add(add(pl, d, 60), q, -120); gp.tube('frame', [add(add(pl, d, 36), [-215, 0, 0]), add(c, [-215, 0, 0])], 24).tube('steel', [add(c, [-215, 0, 0]), add(c, [-420, 0, 0])], 22); for (const [x, m] of [[300, 'rubber'], [338, 'rubber'], [376, 'plate']]) gp.tube(m, [add(c, [-x, 0, 0]), add(c, [-x - 12, 0, 0])], 185, 0, 36);
    } },
    beinbeuger: { say: ['Fersen heranziehen, ausatmen', 'Langsam zurück, einatmen'], act: act('ham', 'calf'), track: 'A', cam: [68, 14, 4100, [0, 0, 600]], pose(t) {
      const a = mix(8, 112, t); return { hip: [0, 0, 690], lean: 90, neck: -12, leg: { th: [-.03, 1, -.03], sh: [0, cos(a), sin(a)], pitch: 8 }, arm: { G: [-235, -800, 420], palm: [1, 0, 0], pole: [-1, .3, 0] } };
    }, gear(K) {
      K.fix.box('pad', [0, -330, 535], [190, 380, 36], 28).box('pad', [0, 215, 545], [190, 165, 36], 28).tube('frame', [[0, -560, 30], [0, -560, 500]], 32).tube('frame', [[0, 250, 30], [0, 250, 510]], 32).tube('frame', [[0, -900, 30], [0, 420, 30]], 32).tube('frame', [[-280, 420, 28], [280, 420, 28]], 26).tube('frame', [[-260, -560, 455], [260, -560, 455]], 20);
      K.pair.tube('frame', [[-260, -560, 455], [-235, -770, 340]], 15).tube('frame', [[-290, 200, 510], [-290, 408, 678]], 24).tube('frame', [[-290, 200, 510], [0, 220, 505]], 24).tube('accent', [[-318, 408, 678], [-262, 408, 678]], 42, 0, 30);
      const arm = (P, x, l, o) => { const s = norm(sub(P.AR, P.KR)), b = [0, -s[2], s[1]]; return add(add([x, P.KR[1], P.KR[2]], s, l), b, o); }, c = K.stack(0, -1080, 0, 1500);
      return [(P, t) => c(t), P => { const l = arm(P, -285, 0, 0), e = arm(P, -285, 300, 78), u = add(P.GR, P.aR, 58), w = add(P.GR, P.aR, -58); return [['handle', u, w, 15], ['handle', flip(u), flip(w), 15], ['frame', w, [-235, -770, 340], 13], ['frame', flip(w), [235, -770, 340], 13], ['frame', l, e, 20], ['frame', flip(l), flip(e), 20], ['pad', add(e, [30, 0, 0]), flip(add(e, [30, 0, 0])), 44]]; }];
    } },
    beinstrecker: { say: ['Beine strecken, ausatmen', 'Langsam senken, einatmen'], act: act('quad'), track: 'A', cam: [62, 10, 4300, [0, 0, 760]], pose(t) {
      return { hip: [0, 60, 560], lean: -12, neck: 8, leg: { th: [-.04, -1, -.02], sh: down(mix(-4, 82, t)), pitch: mix(0, -8, t) }, arm: { G: [-255, 45, 545], palm: [1, 0, 0], pole: [-.5, 1, 0] } };
    }, gear(K) {
      K.seat([0, 60, 560], -12); K.fix.box('pad', [0, -165, 436], [190, 110, 34], 26);
      K.pair.tube('frame', [[-255, 200, 440], [-255, 160, 545], [-255, 100, 545]], 17).tube('handle', [[-255, 110, 545], [-255, -20, 545]], 15).tube('frame', [[-255, 200, 440], [0, 200, 440]], 20).tube('frame', [[-285, -345, 552], [-285, -150, 440], [0, -120, 420]], 24).tube('accent', [[-312, -348, 552], [-258, -348, 552]], 42, 0, 30);
      const arm = (P, x, l, o) => { const s = norm(sub(P.AR, P.KR)), f = [0, s[2], -s[1]]; return add(add([x, P.KR[1], P.KR[2]], s, l), f, o); }, c = K.stack(0, 760, 0, 1650);
      return [(P, t) => c(t), P => { const l = arm(P, -285, 0, 0), e = arm(P, -285, 300, 84); return [['frame', l, e, 20], ['frame', flip(l), flip(e), 20], ['pad', add(e, [30, 0, 0]), flip(add(e, [30, 0, 0])), 44]]; }];
    } },
    brustpresse: { say: ['Nach vorn drücken, ausatmen', 'Langsam zurück, einatmen'], act: act('chest', 'tri front'), cam: [48, 9, 4000, [0, 40, 740]], pose(t) {
      return { hip: [0, -39, 428], lean: -9, neck: 6, leg: SIT(-400), arm: { G: press(t), ax: [1, 0, 0], pole: [-.8, .15, -.5], pro: mix(-6, 0, t) } };
    }, gear(K) {
      K.seat([0, -39, 428], -9); K.pair.tube('frame', [[0, -260, 30], [-410, -260, 30], [-410, -300, 190]], 27, 90).tube('accent', [[-440, -300, 190], [-380, -300, 190]], 38, 0, 28);
      const L = K.grp((P, t) => { const G = press(t); return { R: Rx(Math.atan2(-300 - G[1], G[2] - 190) / D), t: [0, -300, 190] }; }, true); L.tube('frame', [[-410, 0, 0], [-416, 0, 420], [-410, 0, 650], [-385, 0, 650]], 23, 90).tube('handle', [[-385, 0, 650], [-262, 0, 650]], 15).tube('accent', [[-392, 0, 650], [-382, 0, 650]], 24);
      const c = K.stack(0, 660, 0, 1600); return (P, t) => c(t);
    } },
    latzug: { say: ['Zur Brust ziehen, ausatmen', 'Langsam hochlassen, einatmen'], act: act('lat', 'bi upback'), cam: [128, 8, 5000, [0, -150, 1010]], pose(t) {
      return { hip: [0, -30, 500], lean: mix(-12, -16, t), neck: mix(-6, 6, t), leg: { A: [-160, -340, 70], toe: 8, pole: [-.2, -1, .4] }, arm: { G: [mix(-370, -365, t), mix(-10, -40, t), mix(1585.6, 965, t)], ax: [1, 0, 0], pole: [-.5, .12, -1], shrug: mix(6, -9, t) } };
    }, gear(K) {
      K.fix.box('pad', [0, -40, 376], [180, 170, 36], 28).tube('frame', [[0, -40, 30], [0, -40, 345]], 32).tube('frame', [[0, 180, 30], [0, -640, 30]], 32).tube('frame', [[-260, 180, 28], [260, 180, 28]], 26).tube('frame', [[0, -430, 30], [0, -430, 640]], 28).tube('frame', [[0, -430, 640], [0, -300, 640]], 20).tube('pad', [[-250, -285, 628], [250, -285, 628]], 52).tube('frame', [[0, -640, 2030], [0, -40, 2030]], 28).tube('accent', [[-13, -30, 1970], [13, -30, 1970]], 50, 0, 30).tube('frame', [[0, -640, 30], [0, -640, 2030]], 28);
      const c = K.stack(0, -760, 0, 2060); return [(P, t) => c(t), P => { const m = midG(P); return [['steel', add(P.GR, [-110, 0, 0]), add(P.GL, [110, 0, 0]), 14], ['handle', add(P.GR, [-55, 0, 0]), add(P.GR, [60, 0, 0]), 16.5], ['handle', add(P.GL, [55, 0, 0]), add(P.GL, [-60, 0, 0]), 16.5], ['steel', m, add(m, [0, 0, 50]), 9], ['cable', add(m, [0, 0, 50]), [0, -30, 1930], 4]]; }];
    } },
    rudern: { say: ['Zum Bauch ziehen, ausatmen', 'Langsam nach vorn, einatmen'], act: act('upback lat', 'bi rear'), cam: [118, 11, 4700, [0, -330, 640]], pose(t) {
      return { hip: [0, 0, 430], lean: mix(5, -3, t), neck: 2, leg: { A: [-125, -690, 300], pitch: -72, pole: [-.15, 0, 1] }, arm: { G: [mix(-62, -78, t), mix(-600.6, -205, t), mix(760, 665, t)], palm: [1, 0, 0], pole: [-.32, 1, -.45], pro: mix(12, -14, t) } };
    }, gear(K) {
      K.fix.box('pad', [0, -60, 306], [180, 260, 36], 28).tube('frame', [[0, 80, 30], [0, 80, 280]], 32).tube('frame', [[0, -260, 280], [0, -420, 120], [0, -900, 90]], 30).tube('frame', [[0, 180, 30], [0, -1000, 30]], 30).tube('frame', [[-260, 180, 28], [260, 180, 28]], 26).tube('frame', [[0, -1000, 30], [0, -1000, 660]], 28).tube('accent', [[-13, -965, 640], [13, -965, 640]], 46, 0, 30).tube('frame', [[-250, -790, 270], [250, -790, 270]], 22);
      K.pair.box('plate', [-150, -775, 345], [90, 14, 160], 10, Rx(-14)).tube('frame', [[-150, -790, 270], [-60, -900, 90]], 20);
      const c = K.stack(0, -1150, 0, 1650), pul = [0, -965, 640]; return [(P, t) => c(t), P => { const m = midG(P), k = add(m, norm(sub(pul, m)), 150), o = [['cable', k, pul, 4]]; for (const G of [P.GR, P.GL]) { const u = add(G, P.aR, 58), l = add(G, P.aR, -58); o.push(['handle', u, l, 15], ['steel', u, k, 7], ['steel', l, k, 7]); } return o; }];
    } },
    schulterdruecken: { say: ['Nach oben drücken, ausatmen', 'Langsam senken, einatmen'], act: act('delt', 'tri'), cam: [38, 8, 4700, [0, 40, 920]], pose(t) {
      const a = mix(-20, 46, t); return { hip: [0, -39, 428], lean: -6, neck: 4, leg: SIT(-400), arm: { G: [-330, 365 - cos(a) * 440, 1225 + sin(a) * 440], ax: [1, 0, 0], pole: [-.4, -.5, -1] } };
    }, gear(K) {
      K.seat([0, -39, 428], -6); K.pair.tube('frame', [[-385, 365, 30], [-385, 365, 1225]], 27).tube('accent', [[-415, 365, 1225], [-355, 365, 1225]], 40, 0, 28); K.fix.tube('frame', [[-385, 365, 30], [385, 365, 30]], 27).tube('frame', [[-385, 365, 1130], [385, 365, 1130]], 24);
      const c = K.stack(0, 640, 0, 1650); return [(P, t) => c(t), P => [P.GR, P.GL].flatMap((G, i) => { const s = i ? 1 : -1, x = 385 * s; return [['frame', [x, 365, 1225], [x, G[1], G[2]], 22], ['frame', [x, G[1], G[2]], [G[0] + 62 * s, G[1], G[2]], 18], ['handle', [G[0] + 62 * s, G[1], G[2]], [G[0] - 62 * s, G[1], G[2]], 15]]; })];
    } },
    bizepscurls: { say: ['Unterarm beugen, ausatmen', 'Langsam senken, einatmen'], act: act('bi', 'fore'), cam: [58, 7, 4700, [0, -230, 910]], pose(t) {
      return { hip: [0, 0, 833], lean: 1, leg: STAND, arm: { up: [-.09, mix(0, -.06, t), -1], fore: down(mix(16, 142, t), mix(-.02, .04, t)), ax: [-1, 0, 0], held: true } };
    }, gear(K) { return [tower(K, -620, 170), bar('steel', 13, 90), P => { const m = midG(P), p = [0, -620, 170], k = add(m, norm(sub(p, m)), 60); return [['steel', m, k, 8], ['cable', k, p, 4]]; }]; } },
    hammercurls: { say: ['Unterarm beugen, ausatmen', 'Langsam senken, einatmen'], act: act('bi fore'), cam: [58, 7, 4700, [0, -230, 910]], pose(t) {
      return { hip: [0, 0, 833], lean: 1, leg: STAND, arm: { up: [-.08, mix(0, -.06, t), -1], fore: down(mix(24, 138, t), mix(.22, .1, t)), palm: [1, 0, 0], held: true } };
    }, gear(K) { return [tower(K, -640, 170), rope([0, -640, 170], -1, 230)]; } },
    trizepsdruecken: { say: ['Nach unten drücken, ausatmen', 'Langsam zurück, einatmen'], act: act('tri'), cam: [62, 7, 5000, [0, -190, 1030]], pose(t) {
      return { hip: [0, 40, 818], lean: 14, neck: -4, leg: { A: [-112, 30, 70], toe: 6, pole: [-.15, -1, 0] }, arm: { up: [-.08, -.02, -1], fore: down(mix(102, 9, t), mix(.3, .02, t)), palm: [1, 0, 0], held: true } };
    }, gear(K) { return [tower(K, -430, 1930), rope([0, -430, 1930], 1, 260)]; } },
    ueberkopftrizeps: { say: ['Arme strecken, ausatmen', 'Langsam beugen, einatmen'], act: act('tri'), cam: [64, 7, 5000, [0, 60, 1000]], pose(t) {
      const up = norm([.02, -.76, .65]), a = mix(-122, -5, t); return { hip: [0, 0, 790], lean: 32, neck: -10, leg: { A: [-95, -215, 70], toe: 4, pole: [-.1, -1, 0] }, legL: { ...foot(265, 32, -95), pole: [-.1, -1, 0] }, arm: { up, fore: add(mv(Rx(a), up), [mix(.22, .04, t), 0, 0]), palm: [1, 0, 0], held: true } };
    }, gear(K) { return [tower(K, 760, 1800), rope([0, 760, 1800], 1, 230)]; } },
    rueckenstrecker: { say: ['Anheben bis zur Geraden, ausatmen', 'Langsam senken, einatmen'], act: act('lowback', 'glute ham'), track: 'S', cam: [75, 9, 4500, [0, 60, 740]], pose(t) {
      const l = [-.03, sin(45), -cos(45)], w = (x, y) => ({ rel: 'chest', W: [x, y, 1235], palm: [.1, 1, 0], pole: [-.45, -.55, -1] }); return { hip: [0, 0, 760], lean: mix(122, 45, t), neck: 0, leg: { th: l, sh: norm([0, sin(48), -cos(48)]), pitch: 0 }, arm: w(48, -212), armL: w(48, -252) };
    }, gear(K) {
      const R = Rx(45); K.pair.box('pad', add([-85, 0, 760], mv(R, [0, -128, -75])), [70, 34, 120], 24, R); K.fix.tube('frame', [add([0, 0, 760], mv(R, [-150, -165, -75])), add([0, 0, 760], mv(R, [150, -165, -75]))], 22).tube('frame', [[0, -190, 590], [0, 330, 60]], 32).tube('frame', [[0, -190, 590], [0, -190, 30]], 30).tube('frame', [[0, -420, 30], [0, 760, 30]], 32).tube('frame', [[-280, -420, 28], [280, -420, 28]], 26).tube('frame', [[-280, 760, 28], [280, 760, 28]], 26);
      return P => { const s = norm(sub(P.AR, P.KR)), b = [0, -s[2], s[1]], r = add(add(pt(0, P.AR), s, -62), b, 88), q = add(add(pt(0, P.AR), s, 92), b, -40); return [['pad', add(r, [-190, 0, 0]), add(r, [190, 0, 0]), 42], ['plate', add(q, [-200, 0, 0]), add(q, [200, 0, 0]), 16], ['frame', add(r, [-215, 0, 0]), add(q, [-215, 0, 0]), 16], ['frame', add(r, [215, 0, 0]), add(q, [215, 0, 0]), 16], ['frame', add(q, [-215, 0, 0]), add(q, [215, 0, 0]), 14], ['frame', q, [q[0], q[1] - 20, 40], 24]]; };
    } },
    bauchpresse: { say: ['Oberkörper einrollen, ausatmen', 'Langsam zurück, einatmen'], act: act('abs', 'obl'), track: 'S', cam: [66, 8, 4000, [0, 20, 740]], pose(t) {
      return { hip: [0, -39, 428], lean: -5, spine: mix(0, 24, t), chest: mix(0, 30, t), neck: mix(4, 14, t), leg: { A: [-130, -430, 70], toe: 4, pole: [-.1, -1, .5] }, arm: { rel: 'chest', G: [-205, -225, 1345], palm: [1, 0, 0], pole: [-.4, -.1, -1] } };
    }, gear(K) {
      K.seat([0, -39, 428], -5, 215); K.pair.tube('frame', [[0, -300, 30], [-240, -300, 30], [-240, -520, 150], [-60, -520, 150]], 20, 50); K.fix.tube('pad', [[-210, -500, 150], [210, -500, 150]], 38);
      K.grp(P => P.chest, true).box('pad', [-105, -238, 1262], [62, 30, 95], 24).tube('frame', [[-105, -275, 1262], [-262, -275, 1262], [-262, -240, 1450], [-262, 90, 1450]], 18, 60).tube('frame', [[-262, -240, 1345], [-205, -225, 1430]], 12).tube('handle', [[-205, -225, 1420], [-205, -225, 1275]], 15);
      const c = K.stack(0, 640, 0, 1600); return [(P, t) => c(t), P => [-262, 262].flatMap(x => { const e = ap(P.chest, [x, 90, 1450]), b = [x, 175, 640]; return [['frame', e, b, 20], ['accent', add(b, [-20, 0, 0]), add(b, [20, 0, 0]), 38], ['frame', b, [x, 175, 40], 22]]; }), () => [['frame', [-262, 175, 40], [262, 175, 40], 22]]];
    } },
    wadenheben: { say: ['Hochdrücken, ausatmen', 'Langsam senken, einatmen'], act: act('calf'), track: 'A', cam: [122, 8, 5000, [0, 0, 960]], pose(t) {
      const p = mix(-14, 36, t), b = [-100, -60, 176], R = Rx(p), A = add(b, mv(R, [26, 110, 69])); return { hip: [0, A[1] - 14, A[2] + 762], lean: 1, leg: { ball: b, pitch: p, flex: Math.max(0, p) * .85, pole: [-.1, -1, 0] }, arm: { rel: 'chest', G: [-215, -268, 1400], palm: [1, 0, 0], pole: [-.5, .1, -1] } };
    }, gear(K) {
      K.fix.box('plate', [0, -160, 81], [260, 130, 79], 10).tube('frame', [[0, -160, 30], [0, -760, 30]], 32); const S = 1480;
      K.grp(P => ({ R: I, t: [0, 0, P.SR[2] - 1340] }), true).box('pad', [-125, -30, 1428], [62, 110, 30], 24).tube('frame', [[-125, -120, 1500], [-125, -420, 1500], [-60, -520, 1500]], 22, 60).tube('handle', [[-215, -262, 1470], [-215, -262, 1330]], 15).tube('frame', [[-125, -262, 1500], [-215, -262, 1500], [-215, -262, 1470]], 14, 30);
      const c = K.stack(0, -760, 0, 1980, 100); return [(P, t) => c(t), P => [['frame', [-60, -520, P.SR[2] + 160], [-60, -760, 1830], 20], ['frame', [60, -520, P.SR[2] + 160], [60, -760, 1830], 20]]];
    } },
    butterfly: { say: ['Zusammenführen, ausatmen', 'Langsam öffnen, einatmen'], act: act('chest', 'front'), cam: [28, 16, 4100, [0, 40, 780]], pose(t) { return { hip: [0, -39, 428], lean: -9, neck: 6, leg: SIT(-400), arm: fly(mix(6, 61, t), 26, -.12) }; },
      gear(K) { K.seat([0, -39, 428], -9); return flyGear(K, 640); } },
    reversebutterfly: { say: ['Nach außen öffnen, ausatmen', 'Langsam zurück, einatmen'], act: act('rear upback'), cam: [146, 16, 4300, [0, -150, 780]], pose(t) { return { hip: [0, -39, 428], lean: 4, neck: 2, leg: { A: [-240, -330, 70], toe: 20, pole: [-.6, -1, .5] }, arm: fly(mix(79, 2, t), 13, -.06) }; },
      gear(K) { K.fix.box('pad', [0, -39, 304], [180, 170, 36], 28).tube('frame', [[0, -39, 30], [0, -39, 275]], 32).tube('frame', [[0, 180, 30], [0, -640, 30]], 32).tube('frame', [[-260, 180, 28], [260, 180, 28]], 26).box('pad', [0, -196, 775], [120, 34, 190], 26, Rx(4)).tube('frame', [[0, -230, 760], [0, -330, 760], [0, -330, 30]], 26, 60); return flyGear(K, -640); } },
    pallofpress: { say: ['Nach vorn schieben, ausatmen', 'Langsam zurückholen, einatmen'], act: act('obl abs'), cam: [-28, 9, 4900, [170, -120, 890]], pose(t) {
      return { hip: [0, 0, 815], lean: 3, leg: { A: [-190, 10, 70], toe: 8, pole: [-.3, -1, 0] }, arm: { G: [-38, mix(-215, -585, t), mix(1215, 1225, t)], ax: [1, 0, 0], pole: [-.75, .3, -1] } };
    }, gear(K) {
      const c = K.stack(1010, 0, 90, 2060), p = [800, -60, 1220]; K.fix.tube('frame', [[960, 0, 40], [960, 0, 2040]], 26).tube('frame', [[960, 0, 1220], [830, -50, 1220]], 24).tube('accent', [[800, -73, 1220], [800, -47, 1220]], 46, 0, 30);
      return [(P, t) => c(.25 + .1 * t), P => { const m = midG(P); return [['handle', add(m, [-82, 0, 0]), add(m, [82, 0, 0]), 15], ['steel', add(m, [82, 0, 0]), add(m, [130, 0, 0]), 9], ['cable', add(m, [130, 0, 0]), p, 4]]; }];
    } },
    seitheben: { say: ['Seitlich anheben, ausatmen', 'Langsam senken, einatmen'], act: act('delt'), cam: [22, 7, 4500, [0, 0, 890]], pose(t) {
      const a = mix(9, 84, t), dir = q => norm([-sin(q), -sin(q) * .24 - .05, -cos(q)]); return { hip: [0, 0, 835], lean: 3, leg: STAND, arm: { up: dir(a), fore: add(dir(a - mix(-2, 5, t)), [0, -.24, 0]), ax: [0, -1, 0], held: true } };
    }, gear(K) { K.dumb(P => hang(P.GR, P.aR, P.nR)); } },

    /* ---------- Zuhause ---------- */
    kniebeuge: { say: ['Aufstehen, ausatmen', 'Hüfte nach hinten unten, einatmen'], rev: true, act: act('quad glute'), track: 'H', cam: [58, 7, 4500, [0, 30, 870]], pose(t) {
      const a = mix(4, 88, t); return { ...squat(t, 38, 285), arm: { up: down(a, -.12), fore: down(a + 5, .02), palm: mix([1, .1, 0], [.35, 0, -1], t) } };
    } },
    kbgoblet: { say: ['Aufstehen, ausatmen', 'Hüfte nach hinten unten, einatmen'], rev: true, act: act('quad glute', 'abs'), track: 'H', cam: [52, 7, 4500, [0, 20, 870]], pose(t) {
      return { ...squat(t, 24, 245), arm: { rel: 'chest', G: [-70, -262, 1215], ax: [.12, 0, 1], pole: [-.42, .05, -1] } };
    }, gear(K) { K.bell(P => comp(P.chest, place(I, [0, 0, -40], [0, -262, 1215]))); } },
    ausfallschritt: { say: ['Aufstehen, ausatmen', 'Zurücksteigen und senken, einatmen'], rev: true, one: 'L', act: act('quad glute', 'ham'), track: 'H', cam: [62, 7, 4700, [0, 110, 860]], pose(t) {
      const s = sm(0, .7, t), d = sm(.05, 1, t); return { hip: [0, mix(-206, 170, d), mix(835, 458, d)], lean: mix(2, 8, d), leg: { ball: [-95, mix(-390, 655, s), 14 + 70 * Math.sin(Math.PI * s) + 6 * s], pitch: mix(0, 58, s), flex: 58 * s, pole: [-.08, -1, -.35] }, legL: { A: [-95, -200, 70], toe: 4, pole: [-.1, -1, 0] }, arm: LOOSE };
    } },
    bulgarisch: { say: ['Hochdrücken, ausatmen', 'Gerade senken, einatmen'], rev: true, one: 'L', act: act('quad glute'), track: 'H', cam: [62, 7, 4700, [0, 160, 860]], pose(t) {
      return { hip: [0, mix(-40, 130, t), mix(805, 462, t)], lean: mix(8, 18, t), neck: -6, leg: { A: [-100, 545, 520], pitch: 158, pole: [-.05, -.35, -1] }, legL: { A: [-100, -215, 70], toe: 4, pole: [-.1, -1, 0] }, arm: LOOSE };
    }, gear(K) { K.chair(0, 690, 0); } },
    beckenheben: { say: ['Becken heben, ausatmen', 'Langsam senken, einatmen'], act: act('glute', 'ham'), track: 'H', cam: [66, 13, 3900, [0, 60, 300]], pose(t) {
      const l = mix(-90, -108.5, t); return { hip: hipFrom([0, 505, 148], l), lean: l, neck: mix(4, 20, t), leg: { A: [-125, -352, 82], pole: [-.1, -.2, 1] }, arm: { W: [-255, 60, 48], along: 2, u: [0, -1, 0], n: [0, 0, -1], pole: [-1, .1, -.5] } };
    }, gear(K) { K.mat(-560, 860); } },
    liegestuetz: { say: ['Hochdrücken, ausatmen', 'Wie ein Brett senken, einatmen'], rev: true, act: act('chest', 'tri front'), track: 'S', cam: [58, 12, 4300, [0, 100, 330]], pose(t) {
      const A = ankle(790, 62), b = mix(19, 4.4, t), S = [0, A[1] - 1269 * cos(b), A[2] + 1269 * sin(b)], l = 90 - b; return { hip: hipFrom(S, l), lean: l, neck: -8, leg: { ...foot(790, 62), pole: [0, -.2, -1] }, arm: { W: [-268, -430, 46], u: [.08, -1, 0], n: [0, 0, -1], pole: [-.8, .85, .5] } };
    } },
    plank: { say: ['Hüfte anheben, Körper gerade', 'Langsam ablegen'], act: act('abs', 'quad glute'), track: 'H', cam: [62, 11, 4200, [0, 80, 270]], pose(t) {
      const l = mix(70, 81.8, t), S = [0, -470, 328]; return { hip: hipFrom(S, l), lean: l, neck: mix(-14, -6, t), leg: { ...foot(790.6, mix(76, 60, t)), pole: [0, .1, -1] }, arm: { up: [0, .0, -1], fore: [.12, -1, 0], palm: [.55, 0, -1] } };
    }, gear(K) { K.mat(-900, 900); } },
    pike: { say: ['Zurückdrücken, ausatmen', 'Kopf schräg nach vorn senken, einatmen'], rev: true, act: act('delt', 'tri'), track: 'S', cam: [62, 9, 4300, [0, -110, 450]], pose(t) {
      return { hip: [0, mix(20, -120, t), mix(815, 745, t)], lean: mix(120.3, 142, t), neck: mix(6, -10, t), leg: { ...foot(300, mix(30, 38, t)), pole: [-.1, -1, -.2] }, arm: { W: [-225, -565, 46], u: [.05, -1, 0], n: [0, 0, -1], pole: [-.75, 1, .3] } };
    } },
    tischrudern: { say: ['Brust zur Kante ziehen, ausatmen', 'Langsam senken, einatmen'], act: act('upback lat', 'bi rear'), track: 'S', cam: [112, 9, 4700, [0, -100, 430]], pose(t) {
      const b = mix(4.4, 23.5, t), S = [0, -760 + 1269 * cos(b), 90 + 1269 * sin(b)], l = b - 90; return { hip: hipFrom(S, l), lean: l, neck: 10, leg: { A: [-95, -760, 90], R: Rx(b - 78), pole: [-.05, 0, 1] }, arm: { G: [-225, 335, 748], ax: [1, 0, 0], curl: [[30, 20, 10], [70, 22, 12]], pole: [-.3, mix(.3, -.75, t), -.8], pro: mix(6, -12, t) } };
    }, gear(K) { K.fix.box('wood', [0, -55, 748], [640, 400, 15], 12); for (const y of [270, -380]) K.pair.tube('wood', [[-560, y, 8], [-560, y, 735]], 28); } },
    stuhldips: { say: ['Hochdrücken, ausatmen', 'Langsam senken, einatmen'], rev: true, act: act('tri', 'front'), track: 'S', cam: [66, 9, 4100, [0, -150, 560]], pose(t) {
      return { hip: [0, mix(-75, -85, t), mix(492, 335, t)], lean: mix(2, 4, t), neck: -2, leg: { A: [-110, -590, 80], pitch: -10, pole: [-.1, 0, 1] }, arm: { W: [-222, 72, 494], u: [.05, -1, .1], n: [0, -.12, -1], curl: [[10, 10, 5], [38, 34, 22]], pole: [-.12, 1, .15], shrug: -4 } };
    }, gear(K) { K.chair(0, 215, 0); } },
    crunch: { say: ['Oberkörper einrollen, ausatmen', 'Langsam abrollen, einatmen'], act: act('abs', 'obl'), track: 'S', cam: [66, 14, 3900, [0, 70, 300]], pose(t) {
      return { hip: [0, 0, 148], lean: -90, spine: mix(0, 13, t), chest: mix(0, 30, t), neck: mix(4, 16, t), leg: { A: [-125, -400, 70], pole: [-.12, -.2, 1] }, arm: { rel: 'head', along: 1, W: [-205, -70, 1490], u: [.62, -.12, .78], n: [.78, 0, -.62], pole: [-1, .1, .1], curl: [[4, 8, 8], [10, 14, 10]] } };
    }, gear(K) { K.mat(-600, 900); } },
    superman: { say: ['Arme und Beine anheben, ausatmen', 'Langsam ablegen, einatmen'], act: act('lowback', 'glute ham'), track: 'G', cam: [66, 13, 5000, [0, -130, 220]], pose(t) {
      const a = mix(-1, 9, t), h = mix(-3, 5, t); return { hip: [0, 0, 138], lean: 90, spine: mix(0, -9, t), chest: mix(0, -13, t), neck: mix(-4, 2, t), leg: { th: [-.08, 1, sin(a)], sh: [-.03, 1, sin(a + 3)], pitch: 62 }, arm: { up: [-.2, -1, sin(h + mix(0, 14, t))], fore: [.02, -1, sin(h + mix(0, 16, t))], palm: [.25, 0, -1], pole: [-1, 0, .3] } };
    }, gear(K) { K.mat(-1000, 1000); } },
    kbkreuzheben: { say: ['Hüfte strecken, ausatmen', 'Hüfte nach hinten, einatmen'], act: act('glute ham', 'lowback'), cam: [58, 7, 4500, [0, 40, 870]], pose(t) {
      const hip = [0, mix(285, 0, t), mix(623, 835, sm(0, 1, t) * .3 + t * .7)], lean = mix(74, 1, t), S = shoulder(hip, lean); return { hip, lean, neck: mix(-24, 0, t), leg: { A: [-175, 16, 70], toe: 12, pole: [-.35, -1, 0] }, arm: { G: [-38, mix(-62, -120, t), Math.max(228, S[2] - mix(560, 557.6, t))], ax: [1, 0, 0], pole: [-1, .2, 0] } };
    }, gear(K) { K.bell(P => hang(midG(P), [1, 0, 0], [0, 0, -1])); } },
    kbschwung: { say: ['Hüfte kräftig strecken, ausatmen', 'Zurückschwingen lassen, einatmen'], time: [1050, 160, 1250, 120], act: act('glute ham', 'lowback'), cam: [62, 7, 5000, [0, -130, 850]], pose(t) {
      const h = sm(0, .8, t), hip = [0, mix(215, 0, h), mix(705, 822, h)], lean = mix(66, 0, h), S = shoulder(hip, lean), a = mix(-46, 84, t), d = down(a); return { hip, lean, neck: mix(-22, 0, h), leg: { A: [-205, 16, 70], toe: 12, pole: [-.45, -1, 0] }, arm: { G: add([-38, S[1], S[2]], d, 566.2), ax: [1, 0, 0], pole: [-1, 0, -.1] } };
    }, gear(K) { K.bell(P => hang(midG(P), [1, 0, 0], norm(add(P.fR, P.fL)))); } },
    kbrudern: { say: ['Ellbogen zur Hüfte ziehen, ausatmen', 'Langsam senken, einatmen'], one: 'R', act: act('lat upback', 'bi rear'), cam: [-62, 9, 4500, [0, -120, 720]], pose(t) {
      return { hip: [0, 0, 745], lean: 62, neck: -14, leg: { ball: [-125, 260, 14], pitch: 14, flex: 12, pole: [-.1, -1, 0] }, legL: { A: [-125, -150, 70], toe: 4, pole: [-.1, -1, 0] }, arm: { G: [mix(-190, -232, t), mix(-440, -150, t), mix(400.3, 700, t)], palm: [1, 0, 0], pole: [-.22, .5, 1], pro: mix(6, -14, t) }, armL: { W: [-190, -470, 494], u: [.05, -1, 0], n: [0, 0, -1], pole: [-1, .3, 0] } };
    }, gear(K) { K.chair(215, -590, 180, false); K.bell(P => hang(P.GR, P.aR, [0, 0, -1])); } },
    kbbankdruecken: { say: ['Nach oben drücken, ausatmen', 'Langsam senken, einatmen'], one: 'R', act: act('chest', 'tri front'), cam: [-52, 15, 4100, [0, 60, 330]], pose(t) {
      const lo = [-365, 330, 425], hi = [-185, 495, 725.6]; return { hip: [0, 0, 148], lean: -90, neck: 4, leg: { A: [-125, -400, 70], pole: [-.12, -.2, 1] }, arm: { G: mix(lo, hi, t), ax: [1, 0, 0], pole: [-.7, -.7, -.6] }, armL: { W: [-380, 60, 48], along: 2, u: [-.2, -1, 0], n: [0, 0, -1], pole: [-1, .1, -.5] } };
    }, gear(K) { K.mat(-600, 900); K.bell(P => hang(P.GR, P.aR, norm(add(mulS(P.nR, -.95), P.uR, -.42)))); } },
    kbdruecken: { say: ['Nach oben drücken, ausatmen', 'Langsam senken, einatmen'], one: 'R', act: act('delt', 'tri'), cam: [-32, 6, 5300, [0, 0, 1080]], pose(t) {
      return { hip: [0, 0, 835], lean: 0, leg: STAND, arm: { G: [mix(-150, -200, t), mix(-150, 0, t) - 40 * Math.sin(Math.PI * t), mix(1330, 1989.1, t)], palm: mix([1, .25, 0], [.25, -1, 0], sm(.1, .9, t)), pole: [-.5, -.35, -1] }, armL: LOOSE };
    }, gear(K) { K.bell(P => hang(P.GR, P.aR, norm(add(mulS(P.nR, -.95), P.uR, -.42)))); } },
    kbcurl: { say: ['Unterarme beugen, ausatmen', 'Langsam senken, einatmen'], act: act('bi', 'fore'), cam: [50, 7, 4500, [0, -40, 880]], pose(t) {
      const S = shoulder([0, 0, 835], 0), a = mix(20, 128, t), E = add([-190, S[1], S[2]], [0, mix(-40, -22, t), -272]); return { hip: [0, 0, 835], lean: 0, leg: STAND, arm: { G: add([-38, E[1], E[2]], down(a), 285), ax: [-1, 0, 0], pole: [-.55, .8, -.3] } };
    }, gear(K) { K.bell(P => hang(midG(P), [1, 0, 0], [0, -.05, -1])); } },
    kbtragen: { say: ['Aufrecht gehen, ruhig atmen', 'Aufrecht gehen, ruhig atmen'], time: [850, 1, 850, 1], arm: true, act: act('obl abs', 'fore upback'), track: '', cam: [-40, 7, 4600, [0, 0, 880]], pose(t, back) {
      const step = (q, sw) => { const y = mix(210, -215, q), l = sw ? Math.sin(Math.PI * q) : 0, p = 24 * sm(.45, 0, q) - 10 * sm(.65, 1, q); return { A: [-95, y + 16, 70 + 85 * l + (p > 0 ? 112 : -40) * sin(p)], pitch: p, flex: sw ? 24 * sm(.15, 0, q) : 24 * sm(.45, 0, q), pole: [-.08, -1, .1] }; };
      return { hip: [0, 0, 806 + 14 * Math.sin(Math.PI * t)], lean: 1, leg: step(t, !back), legL: step(1 - t, back), arm: { up: [-.2, .02, -1], fore: [-.08, -.06, -1], palm: [1, 0, 0], held: true }, armL: { up: [-.13, mix(-.3, .3, 1 - t), -1], fore: [-.03, mix(-.6, 0, 1 - t), -1], palm: [1, .1, 0] } };
    }, gear(K) { K.bell(P => hang(P.GR, P.aR, [0, 0, -1])); } },
    kbdrehen: { say: ['Zur Seite drehen, ausatmen', 'Zur anderen Seite, ausatmen'], time: [1700, 350, 1700, 350], act: act('obl abs'), cam: [28, 15, 3700, [0, -120, 400]], pose(t) {
      return { hip: [0, 60, 142], lean: -24, spine: 6, twist: mix(-60, 60, t), neck: 4, leg: { A: [-125, -470, 70], pole: [-.12, -.2, 1] }, arm: { rel: 'chest', G: [-70, -300, 1085], ax: [.12, 0, 1], pole: [-.8, .4, -.6] } };
    }, gear(K) { K.mat(-650, 420); K.bell(P => comp(P.chest, place(I, [0, 0, -40], [0, -300, 1085]))); } }
  };
  function mm3(A, B) { return Fig3D.k.mm(A, B); }
  function flip(p) { return [-p[0], p[1], p[2]]; }
  // Arme in Schulterhöhe um eine senkrechte Achse: a = Winkel nach vorn, b = gleichbleibende Beugung im Ellbogen
  function fly(a, b, z) { const d = (q, h) => norm([-cos(q), -sin(q), h]); return { up: d(a, z), fore: d(a + b, z * .3), ax: [0, 0, 1], held: true, pro: a > 45 ? (a - 45) * .3 : -4 }; }
  function flyGear(K, y) {
    const piv = P => [P.SR[0] - 25, P.SR[1], 1500]; K.pair.tube('accent', [[-200, 55, 1475], [-200, 55, 1530]], 42, 0, 30); K.fix.tube('frame', [[-200, 55, 1560], [200, 55, 1560]], 26).tube('frame', [[0, 55, 1560], [0, y, 1560]], 30);
    const c = K.stack(0, y + Math.sign(y) * 60, 0, 1640); return [(P, t) => c(t), P => [['R', -1], ['L', 1]].flatMap(([s, m]) => { const G = P['G' + s], E = P['E' + s], p = [200 * m, 55, 1500], d = norm(sub([E[0], E[1], 0], [P['S' + s][0], P['S' + s][1], 0])), o = [-d[1] * m, d[0] * m, 0], hi = add([E[0], E[1], 1500], o, 88), lo = [hi[0], hi[1], G[2] - 70], g = [G[0], G[1], G[2] - 70]; return [['frame', p, hi, 20], ['frame', hi, lo, 20], ['frame', lo, g, 15], ['handle', g, [G[0], G[1], G[2] + 66], 15]]; })];
  }
})();
if (typeof module !== 'undefined') module.exports = MOVES;
