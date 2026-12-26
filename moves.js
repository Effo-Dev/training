'use strict';
/* Bewegungsabläufe für den 3D-Athleten. pose(t) beschreibt die Haltung von t = 0 (Start) bis t = 1 (Endposition).
   hip = Mitte der Hüftgelenke, lean = Rumpfneigung nach vorn in Grad, spine/chest = Einrollen, twist = Drehung.
   Arm: G = Griffmitte oder W = Handgelenk oder up/fore = Richtung von Ober- und Unterarm; ax = Richtung kleiner Finger -> Daumen
   oder palm = Blickrichtung der Handfläche; ext = Streckung im Handgelenk (nur bei Handgelenkübungen); pole = wohin der Ellbogen zeigt.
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
    lat: { lat: 1, teres: 1 }, upback: { trap_m: 1, trap_u: .8, rhomb: 1, infra: .5, sch_h: .5 }, lowback: { erector: 1 }, glute: { glut_g: 1, glut_m: .5 }, quad: { rf: 1, vl: 1, vm: 1, vi: 1 }, ham: { bf: 1, semi: 1 }, calf: { wade_i: 1, wade_a: 1, soleus: .8 }, abs: { bauch: 1 }, obl: { obl_e: 1 },
    chestup: { brust_o: 1, brust_m: .5 }, chestlow: { brust_u: 1, brust_m: .8 }, serr: { saege: 1.1 }, side: { sch_s: 1, sch_v: .4 }, infra: { infra: 1 }, brachr: { ua_s: 1, brach: 1 }, foreext: { ua_s: 1 }, traptop: { trap_o: 1, trap_m: .4 }, traplow: { trap_u: 1, trap_m: .7, rhomb: .6 },
    hipflex: { rf: 1, tfl: .8, sart: .8 }, quadmid: { vl: .7, vm: .7 }, glutemed: { glut_m: 1, tfl: .9, glut_g: .5 }, add: { add: 1, grac: 1 }, gastro: { wade_i: 1, wade_a: 1 }, soleus: { soleus: 1, wade_i: .35, wade_a: .35 }, tib: { tib: 1 }, fib: { fib: 1 }, scm: { scm: 1 }, nacken: { nacken: 1, trap_o: .6 }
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

  const dir = (a, b, t) => norm(mix(a, b, t)), NECK = [700, 2800, 900, 700], LAP = { W: [-150, -130, 640], along: 2, u: [.15, -1, 0], n: [0, -.1, -1], pole: [-.8, .7, -.2] };
  const SPLIT = { leg: { ...foot(235, 24, -105), pole: [-.1, -1, 0] }, legL: { A: [-105, -160, 70], toe: 5, pole: [-.1, -1, 0] } }; // Schrittstellung, links vorn
  const AKI = (y, z, x = 0) => ({ W: [-205 - x, y - 4, z + 172], along: 2, u: [.35, -.9, -.3], n: [.93, .3, -.1], pole: [-1, .55, -.1] }); // Hand auf der Hüfte
  // Kabelturm mit Rolle bei (x, y, z), steht von der Person weg
  const tw = (K, x, y, z) => { const s = Math.abs(x) > Math.abs(y), dx = s ? Math.sign(x) : 0, dy = s ? 0 : Math.sign(y), e = (k, h) => [x + dx * k, y + dy * k, h], c = K.stack(x + dx * 190, y + dy * 190, s ? -90 * dx : 0, 2060); K.fix.tube('frame', [e(160, z), e(30, z)], 24).tube('accent', [[x - dy * 13, y - dx * 13, z], [x + dy * 13, y + dx * 13, z]], 46, 0, 30).tube('frame', [e(185, 40), e(185, 2040)], 26); return (P, t) => c(t); };
  const dgrip = (s, p, l = 125) => P => { const G = P['G' + s], a = P['a' + s], k = add(G, norm(sub(p, G)), l), u = add(G, a, 58), w = add(G, a, -58); return [['handle', u, w, 15], ['steel', u, k, 6], ['steel', w, k, 6], ['cable', k, p, 4]]; };
  // Seil mit fester Länge l je Seite
  const rope2 = (pul, side, l) => P => { const m = midG(P), h = Fig3D.k.len(sub(P.GR, P.GL)) / 2, k = add(m, norm(sub(pul, m)), Math.sqrt(Math.max(900, l * l - h * h))), out = []; for (const s of ['R', 'L']) { const G = P['G' + s], a = P['a' + s], e = add(G, a, 48 * side), q = add(G, a, -56 * side); out.push(['rope', q, e, 13], ['rope', e, k, 13], ['handle', add(q, a, -6 * side), add(q, a, 6 * side), 22]); } return [...out, ['steel', k, add(k, norm(sub(pul, k)), 40), 9], ['cable', k, pul, 4]]; };
  // Fußschlaufe am rechten Sprunggelenk und Kabel dazu, Haltestange
  const ank = P => { const d = norm(sub(P.AR, P.KR)); return { d, c: add(P.AR, d, -78) }; }, cuff = K => K.grp(P => { const { d, c } = ank(P); return place(align([0, 0, -1], [0, 1, 0], d, [0, 1, .01]), [0, 0, 0], c); }).tube('rubber', [[0, 0, -22], [0, 0, 22]], 50, 0, 30).tube('accent', [[0, 0, -5], [0, 0, 5]], 51, 0, 30);
  const cable = p => P => { const { c } = ank(P); return [['steel', add(c, norm(sub(p, c)), 46), add(c, norm(sub(p, c)), 84), 9], ['cable', add(c, norm(sub(p, c)), 84), p, 4]]; }, post = (K, x, y, h = 1350) => K.fix.tube('frame', [[x, y, 20], [x, y, h]], 17).tube('plate', [[x, y, 4], [x, y, 22]], 150, 0, 36);
  const stride = (q, sw) => { const y = mix(210, -215, q), l = sw ? Math.sin(Math.PI * q) : 0, p = 24 * sm(.45, 0, q) - 10 * sm(.65, 1, q); return { A: [-95, y + 16, 70 + 85 * l + (p > 0 ? 112 : -40) * sin(p)], pitch: p, flex: sw ? 24 * sm(.15, 0, q) : 24 * sm(.45, 0, q), pole: [-.08, -1, .1] }; };
  // Sitzend, Unterarme auf den Oberschenkeln
  const wrist = (ax, ext) => ({ hip: [0, 90, 520], lean: 40, spine: 14, chest: 14, neck: -14, leg: { A: [-150, -300, 70], toe: 4, pole: [-.1, -1, .5] }, arm: { W: [-140, -385, 588], ax, ext, held: true, pole: [-.25, 1, -.5], pro: 8 } });
  const bench = K => K.fix.box('pad', [0, 110, 386], [330, 160, 36], 28).tube('frame', [[-240, 110, 30], [-240, 110, 360]], 26).tube('frame', [[240, 110, 30], [240, 110, 360]], 26).tube('frame', [[-240, -40, 28], [-240, 260, 28]], 26).tube('frame', [[240, -40, 28], [240, 260, 28]], 26);
  // Ab- und Adduktionsmaschine: q = Winkel der Oberschenkel nach außen
  const hipmachine = q => ({ hip: [0, 60, 540], lean: -10, neck: 6, leg: { th: [-sin(q), -cos(q), 0], sh: [-sin(q) * .12, -cos(q) * .12, -1], side: [-cos(q), sin(q), 0] }, arm: { G: [-262, 62, 525], palm: [1, 0, 0], pole: [-.5, 1, 0] } });
  const hipgear = (K, o) => {
    K.seat([0, 60, 540], -10); K.pair.tube('frame', [[-262, 215, 420], [-262, 175, 525], [-262, 110, 525]], 17).tube('handle', [[-262, 125, 525], [-262, -5, 525]], 15).tube('frame', [[-262, 215, 420], [0, 215, 420]], 20).tube('accent', [[-86, 60, 372], [-86, 60, 392]], 40, 0, 30); const c = K.stack(0, 760, 0, 1650);
    const lay = P => { const u = norm(sub(P.KR, P.HR)); return { R: [[-u[1], -u[0], 0], [u[0], -u[1], 0], [0, 0, 1]], t: P.HR }; }; // x nach links, y nach hinten entlang des Oberschenkels
    K.grp(lay, true).box('pad', [-88 * o, -345, 12], [26, 105, 72], 22).tube('frame', [[-122 * o, -345, 12], [-134 * o, -345, -60], [-134 * o, -345, -148], [0, -300, -158], [0, 20, -158]], 18, 40).box('plate', [0, -440, -432], [62, 130, 10], 8).tube('frame', [[0, -300, -158], [0, -330, -300], [0, -330, -440]], 18, 60);
    return (P, t) => c(t);
  };
  const hack = L => add(add([0, -230, 210], [0, sin(35), cos(35)], L), [0, -cos(35), sin(35)], -135);
  // Am Boden sitzend, rechtes Bein gestreckt
  const floorsit = f => ({ hip: [0, 330, 118], lean: -32, spine: 4, chest: 8, neck: 16, leg: { th: [-.03, -1, -.03], sh: [-.02, -1, -.03], ...f }, legL: { A: [-150, -90, 82], pole: [-.12, -.2, 1] }, arm: { W: [-225, 640, 50], u: [-.25, 1, 0], n: [0, 0, -1], pole: [-.4, 1, 0] } });
  const toe = (p, mat, r) => [P => { const F = (x, z) => ap(P.R.foot, [x, -176, z]), a = F(-146, 56), b = F(-50, 62), c = F(-46, -24), d = F(-148, -24), k = add(F(-98, 40), norm(sub(p, F(-98, 40))), 110), q = mix(b, c, .4); return [['rubber', a, b, 9], ['rubber', b, c, 9], ['rubber', c, d, 9], ['rubber', d, a, 9], ...(r > 4 ? [[mat, q, p, r]] : [['steel', mix(a, d, .4), k, 6], ['steel', q, k, 6], [mat, k, p, r]])]; }];
  const onchair = () => ({ hip: [0, -20, 566], lean: 0, leg: { A: [-135, -400, 70], toe: 6, pole: [-.12, -1, .5] } });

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
      return { hip: [0, 0, 430], lean: mix(5, -3, t), neck: 2, leg: { A: [-125, -690, 300], pitch: -72, pole: [-.15, 0, 1] }, arm: { G: [mix(-62, -82, t), mix(-600.6, -128, t), mix(760, 662, t)], palm: [1, 0, 0], pole: [-.32, 1, -.45], pro: mix(12, -16, t) } };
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
    butterfly: { say: ['Zusammenführen, ausatmen', 'Langsam öffnen, einatmen'], act: act('chest', 'front'), cam: [28, 16, 4100, [0, 40, 780]], pose(t) { return { hip: [0, -39, 428], lean: -9, neck: 6, leg: SIT(-400), arm: fly(mix(6, 88, t), 26, -.12) }; },
      gear(K) { K.seat([0, -39, 428], -9); return flyGear(K, 640); } },
    reversebutterfly: { say: ['Nach außen öffnen, ausatmen', 'Langsam zurück, einatmen'], act: act('rear upback'), cam: [146, 16, 4300, [0, -150, 780]], pose(t) { return { hip: [0, -39, 428], lean: 4, neck: 2, leg: { A: [-240, -330, 70], toe: 20, pole: [-.6, -1, .5] }, arm: fly(mix(88, 1, t), 14, -.06) }; },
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
    }, gear(K) { K.mat(-650, 420); K.bell(P => comp(P.chest, place(I, [0, 0, -40], [0, -300, 1085]))); } },
﻿
    /* ---------- Zielübungen für einzelne Muskeln ---------- */
    schraegbank: { say: ['Nach oben drücken, ausatmen', 'Langsam senken, einatmen'], act: act('chestup', 'front tri'), cam: [52, 11, 4300, [0, 150, 650]], pose(t) {
      return { hip: [0, 60, 470], lean: -60, neck: 6, leg: SIT(-330), arm: { G: [mix(-372, -165, t), mix(462, 490, t), mix(858, 1311, t)], ax: [1, 0, 0], pole: [-.7, -.35, -.8], pro: mix(-6, 0, t) } };
    }, gear(K) {
      const R = Rx(-60), c = add([0, 60, 470], mv(R, [0, 168, 360])); K.fix.box('pad', c, [140, 34, 370], 28, R).box('pad', [0, 0, 340], [150, 150, 34], 28, Rx(-8)).tube('frame', [[0, -80, 30], [0, 20, 310]], 30).tube('frame', [[0, 20, 300], [0, 330, 420], add(c, mv(R, [0, 40, 180]))], 26).tube('frame', [[0, 620, 30], add(c, mv(R, [0, 40, 180]))], 26).tube('frame', [[0, -120, 30], [0, 760, 30]], 30).tube('frame', [[-230, 760, 28], [230, 760, 28]], 26).tube('frame', [[-180, -120, 28], [180, -120, 28]], 26);
      K.dumb(P => hang(P.GR, P.aR, P.nR));
    } },
    kabelflyunten: { say: ['Nach vorn oben führen, ausatmen', 'Langsam zurück, einatmen'], act: act('chestup', 'front'), cam: [24, 9, 5400, [0, 0, 960]], pose(t) {
      return { hip: [0, -30, 826], lean: 5, leg: { A: [-112, 0, 70], toe: 6, pole: [-.15, -1, 0] }, legL: { ...foot(170, 18, -105), pole: [-.1, -1, 0] }, arm: { up: dir([-.62, .06, -.8], [.02, -1, -.22], t), fore: dir([-.52, -.3, -.8], [.42, -1, .16], t), palm: dir([.25, -1, .1], [.7, 0, .8], t), held: true, pro: mix(-4, 10, t) } };
    }, gear(K) { return [tw(K, -830, 190, 170), tw(K, 830, 190, 170), dgrip('R', [-830, 190, 170]), dgrip('L', [830, 190, 170])]; } },
    kabelflyoben: { say: ['Nach vorn unten führen, ausatmen', 'Langsam öffnen, einatmen'], act: act('chestlow', 'chest'), cam: [24, 9, 5600, [0, 0, 1030]], pose(t) {
      return { hip: [0, 20, 818], lean: 16, neck: -8, leg: { A: [-112, -90, 70], toe: 6, pole: [-.15, -1, 0] }, legL: { ...foot(230, 22, -105), pole: [-.1, -1, 0] }, arm: { up: dir([-1, -.12, -.04], [-.02, -.74, -.68], t), fore: dir([-.9, -.5, .06], [.38, -.74, -.54], t), palm: dir([.35, -.9, -.4], [.9, .1, -.1], t), held: true, pro: mix(-4, 8, t) } };
    }, gear(K) { return [tw(K, -830, 190, 1750), tw(K, 830, 190, 1750), dgrip('R', [-830, 190, 1750]), dgrip('L', [830, 190, 1750])]; } },
    dips: { say: ['Hochdrücken, ausatmen', 'Langsam senken, einatmen'], rev: true, act: act('chestlow tri', 'front'), track: 'S', cam: [56, 7, 5200, [0, 40, 1060]], pose(t) {
      const l = mix(16, 32, t), S = [0, mix(-30, -190, t), mix(1690, 1462, t)]; return { hip: hipFrom(S, l), lean: l, neck: -10, leg: { th: down(mix(4, 12, t)), sh: down(-62), pitch: 30 }, arm: { G: [-285, 0, 1150], ax: [0, -1, 0], pole: [-.3, 1, .1] } };
    }, gear(K) { K.pair.tube('handle', [[-285, -90, 1150], [-285, 90, 1150]], 18).tube('frame', [[-285, -150, 1150], [-285, 420, 1150], [-285, 420, 30]], 16.5, 90).tube('frame', [[-285, 420, 30], [-285, -420, 30]], 26); K.fix.tube('frame', [[-285, 420, 700], [285, 420, 700]], 24).tube('frame', [[-285, 420, 30], [285, 420, 30]], 26); } },
    kabelpunch: { say: ['Schulterblatt vorschieben, ausatmen', 'Langsam zurückgleiten, einatmen'], one: 'R', act: act('serr', 'front'), cam: [-62, 6, 4800, [-80, 0, 1000]], pose(t) {
      return { hip: [0, 20, 802], lean: 4, ...SPLIT, arm: { up: [-.03, -1, -.06], fore: [.02, -1, -.02], ax: [0, 0, 1], held: true, pro: mix(-16, 22, t) }, armL: AKI(20, 802) };
    }, gear(K) { const p = [-640, 690, 1240]; return [tw(K, ...p), dgrip('R', p, 90)]; } },
    liegestuetzplus: { say: ['Hochdrücken, dann Boden wegschieben', 'Wie ein Brett senken, einatmen'], time: [1900, 700, 2300, 350], act: act('serr chest', 'tri'), track: 'S', cam: [58, 12, 4300, [0, 100, 330]], pose(t) {
      const A = ankle(790, 62), q = sm(.72, 1, t), b = mix(4.4, 18.4, sm(0, .8, t)) + 1.6 * q, S = [0, A[1] - 1269 * cos(b), A[2] + 1269 * sin(b)], l = 90 - b; return { hip: hipFrom(S, l), lean: l, chest: 9 * q, neck: -8, leg: { ...foot(790, 62), pole: [0, -.2, -1] }, arm: { W: [-250, -430, 46], u: [.08, -1, 0], n: [0, 0, -1], pole: [-.8, .85, .5], pro: mix(-8, 20, q) } };
    } },
    frontheben: { say: ['Nach vorn anheben, ausatmen', 'Langsam senken, einatmen'], one: 'R', act: act('front', 'chestup'), cam: [-56, 8, 5000, [-60, 0, 940]], pose(t) {
      const a = mix(4, 92, t); return { hip: [0, 0, 826], lean: 3, leg: STAND, arm: { up: down(a, -.1), fore: down(a + 9, mix(-.06, .05, t)), ax: [1, 0, 0], held: true }, armL: AKI(0, 826) };
    }, gear(K) { const p = [-330, 560, 170]; return [tw(K, ...p), dgrip('R', p)]; } },
    kabelseitheben: { say: ['Seitlich anheben, ausatmen', 'Langsam senken, einatmen'], one: 'R', act: act('side'), cam: [14, 8, 5300, [130, 0, 930]], pose(t) {
      const a = mix(3, 84, t), d = q => norm([-sin(q), -sin(q) * .24 - .1, -cos(q)]); return { hip: [0, 0, 835], lean: 2, leg: STAND, arm: { up: d(a), fore: norm(add(d(a - 5), [mix(.3, 0, t), mix(-.38, -.2, t), 0])), ax: [0, -1, .1], held: true }, armL: AKI(0, 835) };
    }, gear(K) { const p = [690, -190, 740]; return [tw(K, ...p), dgrip('R', p)]; } },
    facepull: { say: ['Zum Gesicht ziehen, ausatmen', 'Langsam nach vorn, einatmen'], act: act('rear infra', 'upback'), cam: [40, 9, 5100, [0, -260, 1080]], pose(t) {
      return { hip: [0, 20, 812], lean: mix(0, -4, t), leg: { A: [-112, -80, 70], toe: 6, pole: [-.15, -1, 0] }, legL: { ...foot(190, 20, -105), pole: [-.1, -1, 0] }, arm: { up: dir([.02, -1, .12], [-1, .02, -.08], sm(0, .95, t)), fore: dir([.26, -1, .22], [.32, mix(-1.1, -.36, t), .68], t), ax: dir([.2, 0, 1], [0, 1, .1], sm(.2, 1, t)), held: true, pro: mix(10, -14, t) } };
    }, gear(K) { const p = [0, -900, 1700]; return [tw(K, ...p), rope2(p, -1, 330)]; } },
    aussenrotation: { say: ['Nach außen drehen, ausatmen', 'Langsam zurück, einatmen'], one: 'R', act: act('infra', 'rear'), cam: [16, 14, 4900, [140, 0, 960]], pose(t) {
      const q = mix(-48, 42, t); return { hip: [0, 0, 833], lean: 1, leg: STAND, arm: { up: [-.12, .02, -1], fore: [-sin(q), -cos(q), 0], ax: [0, 0, 1], held: true, pro: -4 }, armL: AKI(0, 833) };
    }, gear(K) { const p = [690, -240, 1070]; K.grp(P => ({ R: I, t: P.ER })).box('mat', [62, 0, 55], [18, 46, 62], 14); return [tw(K, ...p), dgrip('R', p)]; } },
    innenrotation: { say: ['Nach innen drehen, ausatmen', 'Langsam zurück, einatmen'], one: 'R', act: act('front', 'chest'), cam: [16, 14, 4900, [-140, 0, 960]], pose(t) {
      const q = mix(44, -46, t); return { hip: [0, 0, 833], lean: 1, leg: STAND, arm: { up: [-.12, .02, -1], fore: [-sin(q), -cos(q), 0], ax: [0, 0, 1], held: true, pro: -4 }, armL: AKI(0, 833) };
    }, gear(K) { const p = [-790, -260, 1070]; return [tw(K, ...p), dgrip('R', p)]; } },
    geradarm: { say: ['Im Bogen nach unten, ausatmen', 'Langsam nach oben, einatmen'], act: act('lat', 'tri rear'), cam: [64, 7, 5200, [0, -220, 1030]], pose(t) {
      const a = mix(114, 6, t); return { hip: [0, 70, 812], lean: 22, neck: -10, leg: { A: [-112, 30, 70], toe: 6, pole: [-.15, -1, 0] }, arm: { up: down(a, -.03), fore: down(a + 9, .04), ax: [1, 0, 0], held: true } };
    }, gear(K) { const p = [0, -800, 1930]; return [tw(K, ...p), bar('steel', 13, 90), P => { const m = midG(P), k = add(m, norm(sub(p, m)), 60); return [['steel', m, k, 8], ['cable', k, p, 4]]; }]; } },
    shrugs: { say: ['Schultern hochziehen, ausatmen', 'Langsam ganz senken, einatmen'], act: act('traptop', 'fore'), cam: [26, 7, 4300, [0, 0, 940]], pose(t) {
      return { hip: [0, 0, 835], lean: 2, leg: STAND, arm: { up: [-.17, -.02, -1], fore: [-.13, -.06, -1], ax: [0, -1, 0], held: true, shrug: mix(-5, 21, t) } };
    }, gear(K) { K.dumb(P => hang(P.GR, P.aR, P.nR)); } },
    farmers: { say: ['Aufrecht gehen, ruhig atmen', 'Aufrecht gehen, ruhig atmen'], time: [850, 1, 850, 1], act: act('fore traptop', 'obl abs'), track: '', cam: [-40, 7, 4600, [0, 0, 880]], pose(t, back) {
      const arm = { up: [-.17, .02, -1], fore: [-.09, -.06, -1], palm: [1, 0, 0], held: true }; return { hip: [0, 0, 806 + 14 * Math.sin(Math.PI * t)], lean: 1, leg: stride(t, !back), legL: stride(1 - t, back), arm };
    }, gear(K) { K.bell(P => hang(P.GR, P.aR, [0, 0, -1])); K.bell(P => hang(P.GL, P.aL, [0, 0, -1])); } },
    yheben: { say: ['Zum Y nach oben führen, ausatmen', 'Langsam senken, einatmen'], act: act('traplow', 'rear side'), cam: [140, 9, 5600, [0, -240, 1080]], pose(t) {
      const a = mix(34, 152, t), x = mix(.02, -.62, t); return { hip: [0, 20, 826], lean: -4, leg: STAND, arm: { up: down(a, x), fore: down(a + 7, x * .9), ax: down(a + 97, 0), held: true, pro: mix(6, -12, t) } };
    }, gear(K) { const p = 230, y = -760, z = 170, c = K.stack(0, y - 190, 0, 2060); K.fix.tube('frame', [[-p, y - 40, z], [p, y - 40, z]], 24).tube('frame', [[0, y - 180, z], [0, y - 40, z]], 24).tube('frame', [[0, y - 185, 40], [0, y - 185, 2040]], 26); K.pair.tube('accent', [[-p - 13, y, z], [-p + 13, y, z]], 46, 0, 30); return [(P, t) => c(t), dgrip('R', [p, y, z]), dgrip('L', [-p, y, z])]; } },
    rdl: { say: ['Hüfte strecken, ausatmen', 'Hüfte nach hinten schieben, einatmen'], rev: true, act: act('ham glute', 'lowback'), cam: [64, 7, 4500, [0, 20, 870]], pose(t) {
      const l = mix(2, 74, t); return { hip: [0, mix(0, 205, t), mix(828, 770, t)], lean: l, neck: mix(0, -20, t), leg: { A: [-105, 16, 70], toe: 5, pole: [-.1, -1, 0] }, arm: { up: down(mix(14, -13, t), .05), fore: down(mix(19, -10, t), .06), ax: [1, 0, 0], held: true } };
    }, gear(K) { K.dumb(P => hang(P.GR, P.aR, P.nR)); } },
    seitbeuge: { say: ['Vom Turm wegbeugen, ausatmen', 'Langsam zurück, einatmen'], one: 'L', act: act('obl', 'lowback'), track: 'SR', cam: [10, 8, 5000, [-130, 0, 930]], pose(t) {
      return { hip: [0, 0, 833], bend: mix(-14, 27, t), leg: STAND, arm: { up: [mix(-.3, -.12, t), -.03, -1], fore: [mix(-.34, -.18, t), -.08, -1], palm: [1, 0, 0], held: true }, armL: AKI(0, 833) };
    }, gear(K) { const p = [-650, -20, 170]; return [tw(K, ...p), dgrip('R', p)]; } },
    seitstuetz: { say: ['Hüfte anheben, Körper gerade', 'Langsam ablegen'], time: [1300, 1800, 1700, 500], one: 'L', act: act('obl', 'abs glute'), track: 'H', cam: [14, 10, 4300, [-60, 0, 300]], pose(t) {
      const b = mix(5.5, 17.2, t), r = mix(55, 72.8, t), F = [-800, 0, 128], hip = add(F, [765 * cos(b), 0, 765 * sin(b)]); return { hip, side: r, neck: 0, leg: { th: [-cos(b), 0, -sin(b + 3)], sh: [-cos(b), 0, -sin(b + 3)], side: [-cos(r), 0, sin(r)] }, legL: { th: [cos(b), 0, -sin(b - 3)], sh: [cos(b), 0, -sin(b - 3)], side: [-cos(r), 0, -sin(r)] },
        arm: { up: [-.93, .02, mix(-.5, -.24, t)], fore: [-.95, -.16, mix(-.42, -.3, t)], palm: [0, .1, -1] }, armL: { W: [-(mix(-15, 5, t) + 392), -232, 46], along: 2, u: [0, -1, 0], n: [0, 0, -1], pole: [0, .6, -1] } };
    }, gear(K) { K.fix.box('mat', [-60, -40, 6], [960, 330, 6], 5); } },
    beinheben: { say: ['Knie heben, Becken einrollen, ausatmen', 'Langsam senken, einatmen'], act: act('abs', 'hipflex'), track: 'K', cam: [52, 6, 5200, [0, 0, 1000]], pose(t) {
      const l = mix(-2, -30, sm(.45, 1, t)), L = [0, 0, 1140]; return { hip: sub(L, mv(Rx(l), [0, 34, 140])), lean: l, spine: -l * .55, chest: -l * .4 + 1, neck: 4, leg: { th: down(mix(4, 116, t), -.03), sh: down(mix(-3, 26, t)), pitch: 26 }, arm: { up: [-.2, -.06, -1], fore: [.05, -1, .02], ax: [0, 0, 1], held: true } };
    }, gear(K) {
      K.fix.box('pad', [0, 172, 1330], [160, 36, 290], 28).tube('frame', [[0, 225, 30], [0, 225, 1600]], 32).tube('frame', [[-330, 225, 1130], [330, 225, 1130]], 26).tube('frame', [[0, -420, 30], [0, 420, 30]], 30).tube('frame', [[-330, -420, 28], [330, -420, 28]], 26).tube('frame', [[-330, 420, 28], [330, 420, 28]], 26); K.pair.box('pad', [-232, -120, 1158], [55, 190, 30], 24).tube('frame', [[-330, 225, 1130], [-232, 100, 1112], [-232, -345, 1112], [-215, -345, 1190]], 20, 50).tube('handle', [[-215, -345, 1175], [-215, -345, 1320]], 16);
    } },
    kabelrotation: { say: ['Vom Turm wegdrehen, ausatmen', 'Langsam zurück, einatmen'], act: act('obl abs'), track: 'GL', cam: [-24, 13, 5200, [160, -120, 940]], pose(t) {
      return { hip: [0, 0, 812], yaw: mix(12, -12, t), lean: 3, twist: mix(46, -46, t), leg: { A: [-195, 10, 70], toe: 10, pole: [-.3, -1, 0] }, arm: { rel: 'chest', G: [-38, -606, 1235], ax: [1, 0, 0], pole: [-.75, .3, -1] } };
    }, gear(K) { const p = [860, -160, 1260]; return [tw(K, ...p), P => { const m = midG(P), a = P.aR, e = add(m, a, 82), k = add(e, norm(sub(p, e)), 70); return [['handle', add(m, a, -82), e, 15], ['steel', e, k, 9], ['cable', k, p, 4]]; }]; } },
    kabelcurlshinten: { say: ['Unterarm beugen, ausatmen', 'Langsam strecken, einatmen'], one: 'R', act: act('bi', 'fore'), cam: [-62, 7, 4900, [-60, 60, 930]], pose(t) {
      return { hip: [0, 0, 802], lean: 5, ...SPLIT, arm: { up: down(-27, -.12), fore: down(mix(-16, 112, t), mix(-.06, .02, t)), ax: [-1, 0, 0], held: true, pro: -5 }, armL: AKI(0, 802) };
    }, gear(K) { const p = [-480, 700, 170]; return [tw(K, ...p), dgrip('R', p)]; } },
    scottcurls: { say: ['Unterarme beugen, ausatmen', 'Langsam senken, einatmen'], act: act('bi', 'fore'), cam: [62, 9, 4300, [0, -140, 760]], pose(t) {
      return { hip: [0, 90, 540], lean: 16, neck: -4, leg: { A: [-190, -230, 70], toe: 10, pole: [-.35, -1, .5] }, arm: { up: down(48, .06), fore: down(mix(60, 166, t), mix(-.1, .02, t)), ax: [-1, 0, 0], held: true, pro: 8 } };
    }, gear(K) {
      const S = shoulder([0, 90, 540], 16), u = down(48), q = [0, -u[2], u[1]], R = Rx(48), c = add(add(S, u, 215), [0, cos(48), -sin(48)], 98); K.fix.box('pad', c, [300, 38, 190], 28, Rx(-42 + 0)).tube('frame', [add(c, [0, 30, -40]), [0, c[1] + 40, 30]], 30).box('pad', [0, 45, 416], [180, 170, 36], 28).tube('frame', [[0, 45, 30], [0, 45, 390]], 32).tube('frame', [[0, 220, 30], [0, -420, 30]], 30).tube('frame', [[-260, 220, 28], [260, 220, 28]], 26).tube('frame', [[-260, -420, 28], [260, -420, 28]], 26);
      return P => { const a = add(P.GR, [-70, 0, 0]), b = add(P.GL, [70, 0, 0]); return [['steel', a, b, 13]]; };
    } },
    reversecurls: { say: ['Unterarm beugen, ausatmen', 'Langsam senken, einatmen'], act: act('brachr fore', 'bi'), cam: [58, 7, 4700, [0, -230, 910]], pose(t) {
      return { hip: [0, 0, 833], lean: 1, leg: STAND, arm: { up: [-.09, mix(0, -.06, t), -1], fore: down(mix(16, 132, t), mix(-.02, .04, t)), ax: [1, 0, 0], held: true } };
    }, gear(K) { return [tower(K, -620, 170), bar('steel', 13, 90), P => { const m = midG(P), p = [0, -620, 170], k = add(m, norm(sub(p, m)), 60); return [['steel', m, k, 8], ['cable', k, p, 4]]; }]; } },
    trizepsstange: { say: ['Nach unten drücken, ausatmen', 'Langsam zurück, einatmen'], act: act('tri'), cam: [62, 7, 5000, [0, -190, 1030]], pose(t) {
      return { hip: [0, 40, 818], lean: 14, neck: -4, leg: { A: [-112, 30, 70], toe: 6, pole: [-.15, -1, 0] }, arm: { up: [-.06, -.04, -1], fore: down(mix(104, 11, t), mix(.08, .06, t)), ax: [1, 0, 0], held: true } };
    }, gear(K) { return [tower(K, -430, 1930), bar('steel', 13, 80), P => { const m = midG(P), p = [0, -430, 1930], k = add(m, norm(sub(p, m)), 60); return [['steel', m, k, 8], ['cable', k, p, 4]]; }]; } },
    handcurls: { say: ['Hände nach oben beugen, ausatmen', 'Langsam senken, einatmen'], act: act('fore'), cam: [50, 12, 3600, [0, -170, 600]], pose(t) { return wrist([-1, 0, 0], mix(38, -52, t)); }, gear(K) { bench(K); K.dumb(P => hang(P.GR, P.aR, P.nR)); } },
    handstrecker: { say: ['Handrücken hochziehen, ausatmen', 'Langsam senken, einatmen'], act: act('foreext'), cam: [50, 12, 3600, [0, -170, 600]], pose(t) { return wrist([1, 0, 0], mix(-48, 42, t)); }, gear(K) { bench(K); K.dumb(P => hang(P.GR, P.aR, P.nR)); } },
    hipthrust: { say: ['Hüfte hochdrücken, ausatmen', 'Langsam senken, einatmen'], act: act('glute', 'ham'), track: 'H', cam: [60, 11, 4300, [0, 0, 380]], pose(t) {
      const l = mix(-60, -91, t), S = [0, mix(400, 420, t), 485]; return { hip: hipFrom(S, l), lean: l, neck: mix(6, 24, t), leg: { A: [-135, -480, 70], toe: 8, pole: [-.12, -.25, 1] }, arm: { rel: 'pelvis', G: [-330, -232, 846], ax: [1, 0, 0], pole: [-1, .5, 0] } };
    }, gear(K) {
      K.fix.box('pad', [0, 520, 322], [420, 160, 40], 28).tube('frame', [[0, 520, 30], [0, 520, 290]], 34).tube('frame', [[-330, 520, 290], [330, 520, 290]], 24); K.pair.tube('frame', [[-330, 520, 290], [-330, 520, 30]], 24).tube('frame', [[-330, 380, 28], [-330, 660, 28]], 26);
      const g = K.grp(P => ({ R: I, t: ap(P.T.pelvis, [0, -232, 846]) })); g.tube('steel', [[-900, 0, 0], [900, 0, 0]], 13.5).tube('pad', [[-170, 0, 0], [170, 0, 0]], 46); K.grp(P => ({ R: I, t: ap(P.T.pelvis, [0, -232, 846]) }), true).tube('rubber', [[-690, 0, 0], [-650, 0, 0]], 205, 0, 36).tube('plate', [[-725, 0, 0], [-695, 0, 0]], 170, 0, 36).tube('steel', [[-650, 0, 0], [-635, 0, 0]], 30, 0, 28);
    } },
    kickback: { say: ['Bein nach hinten führen, ausatmen', 'Langsam nach vorn, einatmen'], one: 'R', act: act('glute', 'ham'), track: 'A', cam: [-66, 8, 5000, [-20, -80, 880]], pose(t) {
      return { hip: [12, 0, 818], lean: mix(18, 22, t), neck: -10, leg: { th: down(mix(20, -30, t), -.02), sh: down(mix(-24, -48, t)), pitch: mix(-16, 4, t) }, legL: { A: [-80, 16, 70], toe: 6, pole: [-.1, -1, 0] }, arm: { G: [-200, -440, 1150], ax: [1, 0, 0], pole: [-.6, .4, -1] } };
    }, gear(K) { const p = [-90, -620, 170]; K.fix.tube('handle', [[-300, -440, 1150], [300, -440, 1150]], 16).tube('frame', [[0, -440, 1150], [0, -780, 1150]], 20); K.pair.tube('frame', [[-240, -440, 1150], [-200, -790, 1150]], 16); cuff(K); return [tower(K, -620, 170), cable(p)]; } },
    abduktion: { say: ['Knie nach außen drücken, ausatmen', 'Langsam schließen, einatmen'], act: act('glutemed'), track: 'K', cam: [30, 17, 4100, [0, 40, 700]], pose(t) { return hipmachine(mix(5, 36, t)); }, gear(K) { return hipgear(K, 1); } },
    adduktion: { say: ['Knie zusammendrücken, ausatmen', 'Langsam öffnen, einatmen'], act: act('add'), track: 'K', cam: [30, 17, 4100, [0, 40, 700]], pose(t) { return hipmachine(mix(36, 9, t)); }, gear(K) { return hipgear(K, -1); } },
    kabelabduktion: { say: ['Bein zur Seite führen, ausatmen', 'Langsam zurück, einatmen'], one: 'R', act: act('glutemed'), track: 'A', cam: [16, 8, 5100, [130, 0, 900]], pose(t) {
      const q = mix(-2, 31, t); return { hip: [22, 0, 834], lean: 2, leg: { th: [-sin(q), -.09, -cos(q)], sh: [-sin(q), -.03, -cos(q)], side: [-cos(q), 0, sin(q)] }, legL: { A: [-62, 16, 70], toe: 4, pole: [-.1, -1, 0] }, arm: AKI(0, 834, -22), armL: { G: [-500, -190, 1130], ax: [0, 0, 1], pole: [-.4, .5, -1] } };
    }, gear(K) { const p = [650, -190, 170]; post(K, 500, -190); cuff(K); return [tw(K, ...p), cable(p)]; } },
    kabeladduktion: { say: ['Bein vor das Standbein ziehen, ausatmen', 'Langsam zurück, einatmen'], one: 'R', act: act('add'), track: 'A', cam: [16, 8, 5100, [-130, 0, 900]], pose(t) {
      const q = mix(27, -11, t), y = mix(-.1, -.27, t); return { hip: [26, 0, 834], lean: 2, leg: { th: [-sin(q), y, -cos(q)], sh: [-sin(q), y, -cos(q)], side: [-cos(q), 0, sin(q)] }, legL: { A: [-58, 16, 70], toe: 4, pole: [-.1, -1, 0] }, arm: { G: [-500, -190, 1130], ax: [0, 0, 1], pole: [-.4, .5, -1] }, armL: AKI(0, 834, 26) };
    }, gear(K) { const p = [-700, -100, 170]; post(K, -500, -190); cuff(K); return [tw(K, ...p), cable(p)]; } },
    hueftbeugekabel: { say: ['Knie nach vorn oben ziehen, ausatmen', 'Langsam zurück, einatmen'], one: 'R', act: act('hipflex', 'quadmid'), track: 'K', cam: [-60, 7, 5000, [0, 60, 900]], pose(t) {
      return { hip: [14, 0, 832], lean: 2, leg: { th: down(mix(-14, 100, t), -.03), sh: down(mix(-46, 2, t)), pitch: mix(0, 4, t) }, legL: { A: [-72, 16, 70], toe: 6, pole: [-.1, -1, 0] }, arm: LOOSE, armL: { G: [-400, -210, 1130], ax: [0, 0, 1], pole: [-.4, .5, -1] } };
    }, gear(K) { const p = [-90, 680, 170]; post(K, 400, -210); cuff(K); return [tower(K, 680, 170), cable(p)]; } },
    hackenschmidt: { say: ['Hochdrücken, ausatmen', 'Langsam senken, einatmen'], rev: true, act: act('quad', 'glute'), track: 'H', cam: [62, 9, 4900, [0, 200, 800]], pose(t) {
      const L = mix(738, 420, t); return { hip: hack(L), lean: -35, neck: 6, leg: { A: [-140, -230, 210], R: mm3(Rz(-8), Rx(-35)), pole: [-.3, -1, .4] }, arm: { rel: 'chest', G: [-262, -190, 1330], ax: [0, 0, 1], pole: [-.4, .5, -1] } };
    }, gear(K) {
      const d = [0, sin(35), cos(35)], e = [0, -cos(35), sin(35)], R = Rx(-35), at = P => ({ R, t: mulS(add(P.HR, P.HL), .5) }); K.fix.box('plate', add(add([0, -230, 210], d, -78), e, 30), [310, 200, 14], 10, R).tube('frame', [[0, -560, 30], [0, 1050, 30]], 30).tube('frame', [[-300, -300, 28], [300, -300, 28]], 28).tube('frame', [[-300, 1050, 28], [300, 1050, 28]], 28).tube('frame', [[0, -330, 30], add(add([0, -230, 210], d, -92), e, 60)], 28).tube('frame', [[-300, 1050, 1310], [300, 1050, 1310]], 26);
      const lo = add(hack(300), e, -250), hi = add(lo, d, 1180); K.pair.tube('steel', [[-300, lo[1], lo[2]], [-300, hi[1], hi[2]]], 20).tube('frame', [[-300, hi[1], hi[2]], [-300, 1050, 1310], [-300, 1050, 30]], 26, 40).tube('frame', [[-300, lo[1], lo[2]], [-300, -300, 30]], 26);
      K.grp(at).box('pad', [0, 170, 340], [165, 36, 350], 28).tube('frame', [[-300, 250, 120], [300, 250, 120]], 24).tube('frame', [[-300, 250, 520], [300, 250, 520]], 24); K.grp(at, true).box('pad', [-140, 10, 628], [62, 120, 30], 24).tube('frame', [[-262, -105, 640], [-262, -105, 480]], 16).tube('frame', [[-262, -105, 640], [-262, 200, 640], [-262, 250, 520]], 18, 40).tube('steel', [[-300, 250, 300], [-460, 250, 300]], 20).tube('frame', [[-300, 250, 120], [-300, 250, 520]], 24).tube('rubber', [[-345, 250, 300], [-385, 250, 300]], 190, 0, 36).tube('plate', [[-390, 250, 300], [-415, 250, 300]], 165, 0, 36);
    } },
    wadeneinbein: { say: ['Hochdrücken, ausatmen', 'Langsam senken, einatmen'], one: 'R', act: act('gastro', 'soleus'), track: 'A', cam: [-118, 9, 4900, [0, 0, 900]], pose(t) {
      const p = mix(-16, 38, t), b = [-86, -60, 176], A = add(b, mv(Rx(p), [26, 110, 69])); return { hip: [0, A[1] - 14, A[2] + 762], lean: 2, leg: { ball: b, pitch: p, flex: Math.max(0, p) * .85, pole: [-.1, -1, 0] }, legL: { th: down(8), sh: down(-72), pitch: 20 }, arm: LOOSE, armL: { G: [-330, -330, 1270], ax: [0, 0, 1], pole: [-.4, .5, -1] } };
    }, gear(K) { K.fix.box('plate', [0, -160, 81], [230, 130, 79], 10); post(K, 330, -330, 1700); } },
    wadensitz: { say: ['Fersen hochdrücken, ausatmen', 'Langsam senken, einatmen'], act: act('soleus', 'gastro'), track: 'A', cam: [62, 9, 4000, [0, -160, 600]], pose(t) {
      const p = mix(-15, 34, t); return { hip: [0, 60, 585], lean: 6, neck: 2, leg: { ball: [-120, -455, 136], pitch: p, flex: Math.max(0, p) * .85, pole: [-.08, -.3, 1] }, arm: { W: [-165, -105, 700], along: 2, u: [.1, -1, 0], n: [0, -.1, -1], pole: [-.8, .7, -.2] } };
    }, gear(K) {
      K.seat([0, 60, 585]); K.fix.box('plate', [0, -530, 61], [250, 105, 60], 10).tube('frame', [[0, -190, 30], [0, -900, 30]], 30).tube('frame', [[0, -850, 30], [0, -850, 420]], 30).tube('accent', [[-40, -850, 440], [40, -850, 440]], 36, 0, 30);
      const at = P => add(mulS(add(P.KR, P.KL), .5), [0, 62, 108]); K.grp(P => ({ R: I, t: at(P) })).tube('pad', [[-235, 0, 0], [235, 0, 0]], 46); K.grp(P => ({ R: I, t: mix(at(P), [0, -850, 440], .55) }), true).tube('steel', [[-300, 0, 0], [-420, 0, 0]], 18).tube('rubber', [[-318, 0, 0], [-355, 0, 0]], 150, 0, 36);
      return P => { const a = at(P), b = [0, -850, 440]; return [-300, 300].flatMap(x => [['frame', [x, a[1], a[2]], [x, b[1], b[2]], 18], ['frame', [x * .78, a[1], a[2]], [x, a[1], a[2]], 18], ['frame', [x, b[1], b[2]], b, 18]]); };
    } },
    wadenhocke: { say: ['Fersen anheben, ausatmen', 'Langsam senken, einatmen'], act: act('soleus', 'quad gastro'), track: 'A', cam: [116, 9, 4700, [0, -60, 880]], pose(t) {
      const p = mix(-10, 32, t), b = [-100, -60, 176], A = add(b, mv(Rx(p), [26, 110, 69])); return { hip: [0, A[1] + 62, A[2] + 682], lean: 16, neck: -6, leg: { ball: b, pitch: p, flex: Math.max(0, p) * .85, pole: [-.1, -1, 0] }, arm: { G: [-215, -430, 1210], ax: [1, 0, 0], pole: [-.6, .4, -1] } };
    }, gear(K) { K.fix.box('plate', [0, -160, 81], [260, 130, 79], 10).tube('handle', [[-330, -430, 1210], [330, -430, 1210]], 17); K.pair.tube('frame', [[-330, -430, 1210], [-330, -430, 30]], 24).tube('frame', [[-330, -600, 28], [-330, -260, 28]], 26); } },
    fussheben: { say: ['Fußspitze anziehen, ausatmen', 'Langsam strecken, einatmen'], one: 'R', act: act('tib'), track: 'Z', cam: [-58, 13, 3900, [0, -80, 380]], pose(t) { return floorsit({ pitch: mix(38, -14, t) }); }, gear(K) {
      const p = [-90, -960, 190], c = K.stack(-90, -1150, 0, 1250); K.mat(-620, 900); K.fix.tube('frame', [[-90, -1120, 190], [-90, -990, 190]], 24).tube('accent', [[-103, -960, 190], [-77, -960, 190]], 46, 0, 30); return [(P, t) => c(t), ...toe(p, 'cable', 4)];
    } },
    fussaussen: { say: ['Außenkante nach außen ziehen', 'Langsam zurück'], one: 'R', act: act('fib'), track: 'Z', cam: [-24, 17, 3900, [0, -120, 330]], pose(t) { return floorsit({ pitch: 12, roll: mix(-14, 24, t), turn: mix(-12, 20, t) }); }, gear(K) {
      const p = [520, -640, 230]; K.mat(-620, 900); K.fix.tube('frame', [[520, -640, 30], [520, -640, 620]], 26).box('plate', [520, -640, 14], [150, 150, 14], 10); return toe(p, 'accent', 6);
    } },
    fersengang: { say: ['Vorfüße anheben, ausatmen', 'Langsam senken, einatmen'], act: act('tib'), track: 'Z', cam: [60, 8, 4700, [0, -60, 880]], pose(t) {
      const p = mix(0, -27, t), A = add([-105, -225, 6], mv(Rx(p), [0, -46, 64])); return { hip: [0, -12, A[2] + 712], lean: -7, neck: 8, leg: { A, pitch: p, pole: [-.1, -1, 0] }, arm: { up: [-.2, .02, -1], fore: [-.1, .0, -1], palm: [1, .3, 0] } };
    }, gear(K) { K.fix.box('plate', [0, 185, 1010], [800, 24, 1010], 8); } },
    nackenvorn: { say: ['Sanft drücken, Kopf bleibt ruhig', 'Druck langsam lösen'], time: NECK, act: act('scm'), track: '', cam: [-34, 7, 3300, [0, -40, 960]], pose(t) {
      return { ...onchair(), neck: mix(-1, 2, t), arm: { rel: 'head', W: [-98, -210, 1535], along: 2, u: [.8, 0, .5], n: [0, 1, 0], pole: [-.75, -.35, -1] }, armL: LAP };
    }, gear(K) { K.chair(0, 20, 0); } },
    nackenseite: { say: ['Sanft drücken, Kopf bleibt ruhig', 'Druck langsam lösen'], time: NECK, one: 'R', act: act('scm', 'nacken'), track: '', cam: [-24, 7, 3300, [0, -40, 960]], pose(t) {
      return { ...onchair(), neck: 0, arm: { rel: 'head', W: [-112, -152, 1508], along: 2, u: [0, 1, .2], n: [1, .12, 0], pole: [-1, -1.1, -.4] }, armL: LAP };
    }, gear(K) { K.chair(0, 20, 0); } },
    nackenhinten: { say: ['Sanft drücken, Kopf bleibt ruhig', 'Druck langsam lösen'], time: NECK, act: act('nacken'), track: '', cam: [138, 9, 3300, [0, -40, 960]], pose(t) {
      return { ...onchair(), neck: mix(2, -1, t), arm: { rel: 'head', W: [-150, 34, 1545], along: 2, u: [1, 0, .15], n: [0, -1, 0], pole: [-1, -.05, .1], curl: [[8, 10, 8], [10, 12, 8]] } };
    }, gear(K) { K.chair(0, 20, 0); } }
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
