'use strict';
/* 3D-Athlet: bewegt das Körpermodell aus rig.bin und zeichnet Geräte dazu. Die Übungen stehen in moves.js.
   Maße in mm: x < 0 ist die rechte Körperseite, y < 0 vorn, z oben. Die linke Hälfte ist die gespiegelte rechte,
   kann aber eine eigene Arm- und Beinhaltung haben (armL, legL, ebenfalls gespiegelt angegeben). */
const Fig3D = (() => {
  const RAD = Math.PI / 180;
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), mulS = (a, k) => a.map(x => x * k), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a), norm = a => mulS(a, 1 / (len(a) || 1));
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mix = (a, b, t) => typeof a === 'number' ? a + (b - a) * t : a.map((x, i) => x + (b[i] - x) * t);
  // Drehung als drei Zeilen, dazu Verschiebung: p -> R p + t. rotM rechnet im Bogenmaß.
  const rotM = (ax, a) => { const [x, y, z] = norm(ax), c = Math.cos(a), s = Math.sin(a), C = 1 - c; return [[c + x * x * C, x * y * C - z * s, x * z * C + y * s], [y * x * C + z * s, c + y * y * C, y * z * C - x * s], [z * x * C - y * s, z * y * C + x * s, c + z * z * C]]; };
  const mv = (R, p) => R.map(r => dot(r, p)), tr = A => [0, 1, 2].map(i => [A[0][i], A[1][i], A[2][i]]), mm = (A, B) => A.map(r => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j])), I = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const place = (R, from, to) => ({ R, t: sub(to, mv(R, from)) }), ap = (M, p) => add(mv(M.R, p), M.t), comp = (A, B) => ({ R: mm(A.R, B.R), t: ap(A, B.t) }), about = (ax, a, p) => place(rotM(ax, a), p, p);
  const frame = (u, n) => { const X = norm(u), Z = norm(sub(n, mulS(X, dot(X, n)))); return [X, cross(Z, X), Z]; };
  const align = (u0, n0, u1, n1) => { const A = frame(u0, n0), B = frame(u1, n1); return [0, 1, 2].map(i => [0, 1, 2].map(j => A.reduce((s, a, k) => s + B[k][i] * a[j], 0))); };
  const flipP = p => [-p[0], p[1], p[2]], conj = M => ({ R: M.R.map((r, i) => r.map((x, j) => (i === 0) === (j === 0) ? x : -x)), t: flipP(M.t) });
  const Rx = d => rotM([1, 0, 0], d * RAD), Ry = d => rotM([0, 1, 0], d * RAD), Rz = d => rotM([0, 0, 1], d * RAD);
  // Halbe Drehung zwischen zwei Knochen
  function quat(m) { const t = m[0][0] + m[1][1] + m[2][2]; let q; if (t > 0) { const s = Math.sqrt(t + 1) * 2; q = [s / 4, (m[2][1] - m[1][2]) / s, (m[0][2] - m[2][0]) / s, (m[1][0] - m[0][1]) / s]; } else { const i = m[0][0] > m[1][1] && m[0][0] > m[2][2] ? 0 : m[1][1] > m[2][2] ? 1 : 2, j = (i + 1) % 3, k = (i + 2) % 3, s = Math.sqrt(1 + m[i][i] - m[j][j] - m[k][k]) * 2; q = [(m[k][j] - m[j][k]) / s, 0, 0, 0]; q[i + 1] = s / 4; q[j + 1] = (m[j][i] + m[i][j]) / s; q[k + 1] = (m[k][i] + m[i][k]) / s; } return q[0] < 0 ? q.map(x => -x) : q; }
  function halfway(A, B, joint, at) { const q = quat(mm(B.R, tr(A.R))), a = [q[1], q[2], q[3]], l = len(a); return place(l < 1e-6 ? A.R : mm(rotM(a, Math.atan2(l, q[0])), A.R), joint, at); }

  let rig, buf, gl, cv, PB, PE, parts, gears = {};
  const X = [-1, 0, 0], HIP = [0, -84, 820], GRIP = [62, 33]; // Griffmitte: 62 mm vom Handgelenk zu den Fingern, 33 mm zur Handfläche
  const CURL = { grip: [[22, 30, 34], [50, 66, 46]], flat: [[0, 4, 4], [2, 4, 4]], free: [[8, 14, 14], [14, 22, 16]] };
  // Gelenk zwischen a und b; pole sagt, wohin es zeigt
  function bend(a, b, l1, l2, pole) { const d0 = sub(b, a), d = Math.max(Math.abs(l1 - l2) + 1, Math.min(len(d0), l1 + l2 - .5)), u = norm(d0), m = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - m * m)), q = norm(sub(pole, mulS(u, dot(pole, u)))); return { p: add(add(a, u, m), q, h), q, u }; }
  const ang = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(norm(a), norm(b))))) / RAD;

  /* ---------- Haltung -> Knochen ---------- */
  function solve(p) {
    const { J, FING } = rig, T = {}, r = k => (p[k] || 0) * RAD, o = {};
    T.pelvis = place(mm(Rz(p.yaw || 0), mm(Ry(p.side || 0), Rx(p.lean || 0))), HIP, p.hip);
    T.spine = comp(T.pelvis, comp(about([0, 1, 0], r('bend') * .5, J.L), comp(about([1, 0, 0], r('spine'), J.L), about([0, 0, 1], r('twist') * .4, J.L)))); T.chest = comp(T.spine, comp(about([0, 1, 0], r('bend') * .5, J.M), comp(about([1, 0, 0], r('chest'), J.M), about([0, 0, 1], r('twist') * .6, J.M))));
    T.neck = comp(T.chest, about([1, 0, 0], r('neck'), J.N)); T.head = comp(T.neck, about([1, 0, 0], r('head'), J.C));
    for (const s of ['R', 'L']) {
      const B = {}; for (const k in T) B[k] = s === 'R' ? T[k] : conj(T[k]);
      const a = s === 'R' ? p.arm : p.armL || p.arm, g = s === 'R' ? p.leg : p.legL || p.leg, rel = a.rel && B[a.rel], P = q => q && rel ? ap(rel, q) : q, D = q => q && rel ? mv(rel.R, q) : q, info = o['i' + s] = {};
      // Arm. Das Schulterblatt hebt sich mit, sobald der Arm weit nach oben zeigt.
      const S0 = ap(B.chest, J.S), aim = a.up ? D(a.up) : sub(P(a.G || a.W), S0), lift = Math.max(0, ang(aim, mv(B.chest.R, [0, 0, -1])) - 45) / 135, st = [-18, -128, 1340];
      B.clav = comp(B.chest, comp(about([0, 0, 1], (a.pro || 0) * RAD, st), about([0, 1, 0], ((a.shrug || 0) + 24 * lift) * RAD, st)));
      const S = ap(B.clav, J.S), l1 = len(sub(J.E, J.S)), l2 = len(sub(J.W, J.E)); let E, W, f, q, u, n, ax, G;
      const pole = D(a.pole || [-.5, .6, -.6]);
      const hand = () => { if (a.u) { u = norm(D(a.u)); n = norm(D(a.n)); if (a.along) u = a.along === 1 ? f : norm(sub(f, mulS(n, dot(f, n)))); n = norm(sub(n, mulS(u, dot(n, u)))); ax = cross(u, n); return; } ax = a.ax ? norm(D(a.ax)) : norm(cross(f, D(a.palm))); ax = norm(sub(ax, mulS(f, dot(f, ax)))); /* Hand immer gerade in Verlängerung des Unterarms */ u = norm(sub(f, mulS(ax, dot(ax, f)))); n = cross(ax, u); const e = (a.ext || 0) * RAD; u = add(mulS(u, Math.cos(e)), n, -Math.sin(e)); n = cross(ax, u); };
      if (a.up) { E = add(S, norm(D(a.up)), l1); f = norm(D(a.fore)); W = add(E, f, l2); hand(); const d = norm(sub(W, S)), m = sub(sub(E, S), mulS(d, dot(sub(E, S), d))); q = len(m) > 12 ? norm(m) : norm(sub(pole, mulS(d, dot(pole, d)))); }
      else { G = P(a.G); W = P(a.W) || add(G, norm(sub(G, S)), -54); for (let i = 0; i < (G ? 14 : 1); i++) { const b = bend(S, W, l1, l2, pole); E = b.p; q = b.q; f = norm(sub(W, E)); hand(); if (G) W = add(add(G, u, -GRIP[0]), n, -GRIP[1]); } info.reach = Math.abs(len(sub(W, E)) - l2); W = add(E, f, l2); }
      o['G' + s] = add(add(W, u, GRIP[0]), n, GRIP[1]);
      const axis = norm(sub(W, S)), hinge = norm(cross(q, axis)), u1 = norm(sub(E, S)); B.upper = place(align(sub(J.E, J.S), X, u1, hinge), J.S, S);
      const Rf = align(sub(J.W, J.E), X, f, hinge), M0 = [0, 1, 2].map(i => (FING[2][0][i]) - J.W[i]), RH = align(M0, sub(FING[1][0], FING[4][0]), u, ax);
      const pr = v => norm(sub(v, mulS(f, dot(v, f)))), t0 = pr(mv(Rf, X)), t1 = pr(mv(RH, X)); let tw = Math.atan2(dot(cross(t0, t1), f), dot(t0, t1)); if (tw > 60 * RAD) tw -= 2 * Math.PI;
      for (const [k, c] of [['foreA', .12], ['foreB', .5], ['foreC', .88]]) B[k] = place(mm(rotM(f, tw * c), Rf), J.E, E);
      B.hand = place(RH, J.W, W); info.twist = tw / RAD; info.dev = 90 - ang(f, ax); const nn = cross(ax, f); info.ext = -Math.atan2(dot(u, nn), dot(u, f)) / RAD; info.elbow = 180 - ang(u1, f);
      const C = a.curl || CURL[a.u ? 'flat' : a.G || a.held ? 'grip' : 'free'];
      FING.forEach((F, i) => { let M = B.hand; [0, 1, 2].forEach(k => { const d = norm(sub(F[k + 1], F[k])), pn = i ? [0, -1, 0] : [.78, -.62, .1]; M = comp(M, about(cross(d, pn), C[i ? 1 : 0][k] * RAD, F[k])); B[`f${i}${k}`] = M; }); });
      // Bein
      const H = ap(B.pelvis, J.H), th = sub(J.K, J.H), sh = sub(J.A, J.K), gp = g.pole || [-.12, -1, .2]; let K, A, R, side;
      if (g.th) { K = add(H, norm(g.th), len(th)); A = add(K, norm(g.sh), len(sh)); side = g.side || X; R = mm(align(sh, X, g.sh, side), mm(Rz(-(g.turn || 0)), mm(Rx(g.pitch || 0), Ry(g.roll || 0)))); }
      else { R = g.R || mm(Rz(-(g.toe || 0)), Rx(g.pitch || 0)); A = g.A || add(g.ball, mv(R, sub(J.A, [-100, -178, -14]))); const b = bend(H, A, len(th), len(sh), gp); K = b.p; side = cross(b.u, b.q); info.legreach = Math.max(0, len(sub(A, K)) - len(sh)); const A1 = add(K, norm(sub(A, K)), len(sh)); info.legreach = len(sub(A1, A)); A = A1; }
      B.thigh = place(align(th, X, sub(K, H), side), J.H, H); B.shin = place(align(sh, X, sub(A, K), side), J.K, K); B.foot = place(R, J.A, A); o['flex' + s] = (g.flex || 0) * RAD; B.toes = g.flex ? comp(B.foot, about([1, 0, 0], -g.flex * RAD, [-98, -165, 0])) : B.foot; info.knee = 180 - ang(sub(K, H), sub(A, K));
      const pit = [-159, -55, 1138], e = Math.max(0, Math.min(1, ang(u1, mv(B.chest.R, [0, 0, -1])) / 80)); B.pit = halfway(B.chest, B.upper, pit, ap(B.chest, add(pit, [6, 0, 92 * e * (2 - e)])));
      B.shH = halfway(B.clav, B.upper, J.S, S); B.elH = halfway(B.upper, B.foreA, J.E, E); B.wrH = halfway(B.foreC, B.hand, J.W, W); B.hipH = halfway(B.pelvis, B.thigh, J.H, H); B.knH = halfway(B.thigh, B.shin, J.K, K);
      const w = s === 'R' ? v => v : flipP; o[s] = B; o['G' + s] = w(o['G' + s]); o['S' + s] = w(S); o['E' + s] = w(E); o['W' + s] = w(W); o['A' + s] = w(A); o['K' + s] = w(K); o['H' + s] = w(H); o['u' + s] = w(u); o['n' + s] = w(n); o['a' + s] = w(ax); o['f' + s] = w(f); o['Z' + s] = w(ap(B.foot, [-98, -215, 20]));
    }
    o.T = T; o.chest = T.chest; o.head = T.head; return o;
  }

  /* ---------- Shader ---------- */
  const LIGHT = `
  uniform vec3 uEye, uL; uniform highp sampler2DShadow uSh; uniform mat4 uLV; uniform vec3 uBg;
  float shadow(vec3 w, vec3 n) { vec4 q = uLV * vec4(w + n * 9., 1.); vec3 s = q.xyz * .5 + .5; if (s.x < 0. || s.x > 1. || s.y < 0. || s.y > 1.) return 1.; float r = 0.; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) r += texture(uSh, vec3(s.xy + vec2(i, j) * 1.15 / 2048., s.z - .0016)); return r / 9.; }
  vec3 lit(vec3 c, vec3 N, vec3 w, float ao, float sp, float gl, float sss) {
    vec3 V = normalize(uEye - w), H = normalize(uL + V); float nl = dot(N, uL), s = shadow(w, N), k = max(nl, 0.) * s;
    vec3 wrap = vec3(max(0., (nl + sss) / (1. + sss)), max(0., (nl + sss * .35) / (1. + sss * .35)), max(0., (nl + sss * .2) / (1. + sss * .2))) * mix(s, 1., .12 * step(.01, sss));
    vec3 sky = mix(vec3(.13, .15, .15), vec3(.42, .47, .48), .5 + .5 * N.y), fill = vec3(.30, .36, .40) * max(0., dot(N, normalize(vec3(-uL.x, .15, uL.z * .6)))), rim = vec3(.75, .95, .88) * pow(1. - max(dot(N, V), 0.), 3.5) * .30 * (.4 + .6 * N.y * .5 + .3);
    vec3 col = c * (wrap * vec3(1.42, 1.34, 1.24) + (sky + fill) * ao) + sp * (pow(max(dot(N, H), 0.), gl) * s + .12 * rim) + rim * ao * (.35 + c);
    return col; }
  vec3 tone(vec3 c) { c = c * (2.51 * c * .62 + .03) / (c * .62 * (2.43 * c * .62 + .59) / .62 + .14); return pow(clamp(c, 0., 1.), vec3(.4545)); }
  float h2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }`;
  const BVS = N => `#version 300 es
  layout(location=0) in vec3 aPos; layout(location=1) in float aAo; layout(location=2) in vec3 aNor; layout(location=3) in uvec4 aBone; layout(location=4) in vec4 aW; layout(location=5) in uvec2 aMus; layout(location=6) in vec2 aMw;
  uniform vec4 uB[${N * 3}]; uniform float uAct[64]; uniform mat4 uVP; uniform float uMir, uSkin;
  out vec3 vM, vN, vW; out float vAo, vAct;
  void main() { vec3 m = aPos * 2200. - 400.; vM = m; vec4 x = vec4(0), y = vec4(0), z = vec4(0);
    for (int i = 0; i < 4; i++) { int b = int(aBone[i]) * 3; x += uB[b] * aW[i]; y += uB[b + 1] * aW[i]; z += uB[b + 2] * aW[i]; }
    vAct = uSkin > .5 ? uAct[aMus.x] * aMw.x + uAct[aMus.y] * aMw.y : 0.;
    vec4 q = vec4(m + aNor * vAct * 3.5, 1.); vec3 w = vec3(dot(x, q), dot(y, q), dot(z, q)), n = normalize(vec3(dot(x.xyz, aNor), dot(y.xyz, aNor), dot(z.xyz, aNor)));
    vW = vec3(w.x * uMir, w.z, -w.y); vN = vec3(n.x * uMir, n.z, -n.y); vAo = aAo; gl_Position = uVP * vec4(vW, 1.); }`;
  const BFS = `#version 300 es
  precision highp float; in vec3 vM, vN, vW; in float vAo, vAct; out vec4 o; uniform vec3 uCol; uniform float uKind, uDepth; ${LIGHT}
  void main() {
    if (uKind > 1.5 && uKind < 2.5 && vM.z < 72.) discard;
    if (uDepth > .5) { o = vec4(1); return; }
    vec3 N = normalize(vN), V = normalize(uEye - vW); if (dot(N, V) < 0.) N = -N; vec3 c = uCol; float sp = .20, gl = 24., sss = 0., ao = mix(.35, 1., vAo);
    if (uKind > 1.5 && uKind < 2.5) { sss = .32; sp = .11; float n = ns(vM.xz * .05) * .6 + ns(vM.xy * .11) * .4; c *= .93 + n * .12; c = mix(c, c * vec3(1.12, .86, .80), smoothstep(.35, .7, ns(vM.xz * .018 + 3.)) * .35);
      float lip = smoothstep(9., 2., length((vM.xz - vec2(-10., 1471.)) * vec2(.55, 1.6))) * step(vM.y, -165.); c = mix(c, vec3(.50, .20, .17), lip * .6);
      if (vM.x > -186. && vM.z > 635. && vM.z < 915.) { c = vM.z > 893. ? vec3(.030, .036, .036) : vec3(.050, .062, .066); c *= .9 + .2 * ns(vM.xz * .4); sp = .03; sss = 0.; ao = max(ao, .8); }
      else if (vM.z < 122.) { c = vec3(.40, .42, .41) * (.9 + .15 * step(.5, fract(vM.z * .25))); sp = .04; sss = 0.; }
      float g = smoothstep(.12, .75, vAct); float fb = ns(vec2(vM.x * .05 + vM.z * .03, vM.z * .22 - vM.x * .10)) - .5; bool cl = vM.x > -186. && vM.z > 635. && vM.z < 915.; c = mix(c, vec3(.022, .40, .055) * (1. + fb * .45), g * (cl ? .42 : .84)); if (cl) g *= .35; sp += .10 * g; }
    else if (uKind > 3.5) { float r = length(vM.xz - vec2(-28.5, 1526.9)); c = mix(c, r < 2.6 ? vec3(.01) : vec3(.10, .055, .03), step(r, 5.8)); sp = .7; gl = 90.; }
    else if (uKind > 2.5) { sp = .10; gl = 14.; c *= .8 + .5 * ns(vM.xz * .5); }
    vec3 col = lit(c, N, vW, ao, sp, gl, sss); if (uKind > 1.5 && uKind < 2.5) col += vec3(.01, .16, .03) * smoothstep(.12, .75, vAct) * (vM.x > -186. && vM.z > 635. && vM.z < 915. ? .3 : 1.);
    o = vec4(tone(col), 1.); }`;
  const EVS = `#version 300 es
  layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; uniform mat4 uVP; uniform vec4 uM[3]; uniform float uFlex; out vec3 vN, vW, vP;
  void main() { vec3 a = aPos, nn = aNor; if (uFlex > 0.) { float f = uFlex * smoothstep(-130., -195., a.y), c = cos(f), s = sin(f); a.yz = vec2(-162., -8.) + vec2(c * (a.y + 162.) + s * (a.z + 8.), -s * (a.y + 162.) + c * (a.z + 8.)); nn.yz = vec2(c * nn.y + s * nn.z, -s * nn.y + c * nn.z); } vec4 q = vec4(a, 1.); vP = aPos; vec3 w = vec3(dot(uM[0], q), dot(uM[1], q), dot(uM[2], q)), n = vec3(dot(uM[0].xyz, nn), dot(uM[1].xyz, nn), dot(uM[2].xyz, nn)); vW = vec3(w.x, w.z, -w.y); vN = vec3(n.x, n.z, -n.y); gl_Position = uVP * vec4(vW, 1.); }`;
  const EFS = `#version 300 es
  precision highp float; in vec3 vN, vW, vP; out vec4 o; uniform vec3 uCol; uniform vec2 uMat; uniform float uDepth, uFloor; ${LIGHT}
  void main() { if (uDepth > .5) { o = vec4(1); return; } vec3 N = normalize(vN);
    if (uFloor > .5) { float r = length(vW.xz - vec2(0., -80.)) / 1500., s = shadow(vW, N); vec3 c = uCol * (.55 + .75 * s); c += uCol * .5 * smoothstep(.8, 0., r); o = vec4(mix(tone(c), uBg, smoothstep(.45, 1., r)), 1.); return; }
    vec3 c = uCol; if (uMat.x < .12) c *= .92 + .16 * h2(floor(vP.xz * .7) + floor(vP.yy * .7)); o = vec4(tone(lit(c, N, vW, .85, uMat.x, uMat.y, 0.)), 1.); }`;

  /* ---------- Netze ---------- */
  function mesh() { return { p: [], n: [], f: [] }; }
  function boxTo(m, c, h, r, R = I) { // gerundeter Quader
    const K = 10, v0 = [];
    for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) { const base = m.p.length / 3; for (let i = 0; i <= K; i++) for (let j = 0; j <= K; j++) { const q = [0, 0, 0], ease = k => { const e = k / K * 2 - 1; return Math.sign(e) * Math.abs(e) ** .5; }; q[ax] = s; q[(ax + 1) % 3] = ease(i) * s; q[(ax + 2) % 3] = ease(j);
      const inner = q.map((x, k) => Math.max(-(h[k] - r), Math.min(h[k] - r, x * h[k]))), d = q.map((x, k) => x * h[k] - inner[k]), n = norm(d), p = add(inner, n, r); m.p.push(...add(c, mv(R, p))); m.n.push(...mv(R, n)); }
      for (let i = 0; i < K; i++) for (let j = 0; j < K; j++) { const a = base + i * (K + 1) + j; m.f.push(a, a + K + 1, a + 1, a + 1, a + K + 1, a + K + 2); } }
    return m;
  }
  function tubeTo(m, pts, r, soft = 60, seg = 18) { // Rohr mit weichen Bögen und runden Enden
    const path = []; pts.forEach((p, i) => { if (!i || i === pts.length - 1) return path.push(p); const a = pts[i - 1], b = pts[i + 1], q = Math.min(soft, len(sub(a, p)) / 2, len(sub(b, p)) / 2), s = add(p, norm(sub(a, p)), q), e = add(p, norm(sub(b, p)), q); for (let k = 0; k <= 7; k++) { const t = k / 7; path.push(mix(mix(s, p, t), mix(p, e, t), t)); } });
    const rings = path.map((p, i) => ({ p, d: norm(sub(path[Math.min(i + 1, path.length - 1)], path[Math.max(i - 1, 0)])), r, e: 0 })), cap = (q, s) => [.25, .5, .75, .97].map(a => ({ p: add(q.p, q.d, s * r * (seg >= 28 ? .06 : .55) * Math.sin(a * Math.PI / 2)), d: q.d, r: r * Math.cos(a * Math.PI / 2), e: s * a * (seg >= 28 ? 5 : 1) }));
    const all = [...cap(rings[0], -1).reverse(), ...rings, ...cap(rings.at(-1), 1)]; let N = norm(cross(all[0].d, Math.abs(all[0].d[2]) < .9 ? [0, 0, 1] : [1, 0, 0])); const base = m.p.length / 3;
    for (const q of all) { N = norm(sub(N, mulS(q.d, dot(q.d, N)))); const Bn = cross(q.d, N); for (let k = 0; k <= seg; k++) { const a = k / seg * 2 * Math.PI, e = add(mulS(N, Math.cos(a)), Bn, Math.sin(a)); m.p.push(...add(q.p, e, q.r)); m.n.push(...norm(add(e, q.d, q.e * 1.6))); } }
    for (let i = 0; i < all.length - 1; i++) for (let k = 0; k < seg; k++) { const a = base + i * (seg + 1) + k; m.f.push(a, a + 1, a + seg + 1, a + 1, a + seg + 2, a + seg + 1); }
    return m;
  }
  const MAT = { iron: [[.045, .05, .053], .30, 26], wood: [[.27, .155, .08], .12, 14], mat: [[.035, .085, .07], .05, 8], rope: [[.10, .085, .06], .06, 8], handle: [[.018, .019, .020], .08, 10], shoe: [[.11, .13, .14], .12, 16], sole: [[.62, .64, .63], .12, 16], frame: [[.055, .062, .066], .32, 40], steel: [[.42, .45, .46], .75, 60], pad: [[.030, .033, .036], .10, 12], plate: [[.095, .102, .106], .22, 24], rubber: [[.018, .019, .020], .08, 10], accent: [[.05, .62, .16], .25, 30], cable: [[.02, .02, .02], .3, 30] };

  // Turnschuh um den Fuß, bewegt sich mit dem Sprunggelenk; links gespiegelt
  function shoes() {
    const up = mesh(), so = mesh(), K = 28, seg = 30, at = s => [mix(-75, -108, s ** 1.2), mix(-8, -240, s)];
    const lerp = (T, s) => { let i = 0; while (i < T.length - 2 && s > T[i + 1][0]) i++; const u = Math.max(0, Math.min(1, (s - T[i][0]) / (T[i + 1][0] - T[i][0]))); return mix(T[i][1], T[i + 1][1], u * u * (3 - 2 * u)); };
    const HW = [[0, 8], [.05, 27], [.18, 35], [.45, 38], [.7, 49], [.86, 44], [.96, 27], [1, 6]], HT = [[0, 72], [.06, 104], [.3, 104], [.5, 72], [.75, 46], [.93, 32], [1, 16]];
    const loft = (m, wide, lo, hi, pw) => { const base = m.p.length / 3; for (let i = 0; i <= K; i++) { const s = .5 - .5 * Math.cos(i / K * Math.PI), [x, y] = at(s), w = lerp(HW, s) + wide, b = lo, h = hi(s); for (let k = 0; k <= seg; k++) { const a = k / seg * 2 * Math.PI, c = Math.cos(a), q = Math.sin(a); m.p.push(x + w * Math.sign(c) * Math.abs(c) ** pw, y - (s - .5) * wide * 2, (b + h) / 2 + (h - b) / 2 * Math.sign(q) * Math.abs(q) ** pw); } }
      for (let i = 0; i < K; i++) for (let k = 0; k < seg; k++) { const a = base + i * (seg + 1) + k; m.f.push(a, a + 1, a + seg + 1, a + 1, a + seg + 2, a + seg + 1); }
      for (const e of [0, K]) { const c = m.p.length / 3, o = base + e * (seg + 1), [x, y] = at(e / K); m.p.push(x, y, (lo + hi(e / K)) / 2); for (let k = 0; k < seg; k++) m.f.push(...(e ? [c, o + k, o + k + 1] : [c, o + k + 1, o + k])); } };
    loft(up, 0, -4, s => lerp(HT, s), .8); loft(so, 4, -14, s => 9 + 7 * Math.max(0, .5 - s), .42);
    for (const m of [up, so]) { m.n = new Array(m.p.length).fill(0); const V = i => m.p.slice(3 * i, 3 * i + 3); for (let t = 0; t < m.f.length; t += 3) { const [a, b, c] = m.f.slice(t, t + 3), n = cross(sub(V(b), V(a)), sub(V(c), V(a))); for (const q of [a, b, c]) for (let k = 0; k < 3; k++) m.n[3 * q + k] += n[k]; } const cs = V(Math.floor(K / 2) * (seg + 1)), mid = at(.5); const out = Math.sign(m.n[3 * Math.floor(K / 2) * (seg + 1)] * (cs[0] - mid[0])) || 1; for (let i = 0; i < m.n.length; i += 3) { const n = norm(m.n.slice(i, i + 3)); for (let k = 0; k < 3; k++) m.n[i + k] = n[k] * out; } for (let i = 0; i < m.p.length / 3; i += 1) if (i < (K + 1) * (seg + 1) && i % (seg + 1) === 0) for (let k = 0; k < 3; k++) { const j = i + seg; m.n[3 * i + k] = m.n[3 * j + k] = (m.n[3 * i + k] + m.n[3 * j + k]) / 2; } }
    return { up, so };
  }
  function sphereTo(m, c, r, n = 26) { const b = m.p.length / 3; for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const a = i / n * Math.PI, e = j / n * 2 * Math.PI, q = [Math.sin(a) * Math.cos(e), Math.sin(a) * Math.sin(e), Math.cos(a)]; m.p.push(...add(c, q, r)); m.n.push(...q); } for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = b + i * (n + 1) + j; m.f.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); } return m; }

  /* ---------- Baukasten für Geräte ---------- */
  const still = { R: I, t: [0, 0, 0] };
  function kit() {
    const groups = [], K = { groups };
    // Gruppe von Teilen, die sich gemeinsam bewegen: at(P, t) liefert ihre Lage. mir zeichnet sie zusätzlich gespiegelt.
    K.grp = (at = () => still, mir) => { const g = { at, mir, m: {} }, M = k => g.m[k] ||= mesh(); groups.push(g); g.tube = (k, pts, r, soft = 60, seg) => (tubeTo(M(k), pts, r, soft, seg), g); g.box = (k, c, h, r = 8, R) => (boxTo(M(k), c, h, Math.min(r, ...h.map(x => x * .98)), R), g); g.ball = (k, c, r) => (sphereTo(M(k), c, r), g); return g; };
    K.fix = K.grp(); K.pair = K.grp(undefined, true);
    // Gewichtsturm mit bewegten Platten, Vorderseite nach -y, gedreht um yaw
    K.stack = (x, y, yaw = 0, top = 1650, lift = 170) => { const P = place(Rz(yaw), [0, 0, 0], [x, y, 0]), a = K.grp(() => P), b = K.grp((_, t) => ({ R: P.R, t: add(P.t, [0, 0, lift * t]) }));
      for (const s of [-1, 1]) { a.tube('frame', [[210 * s, 0, 30], [210 * s, 0, top], [0, 0, top]], 28, 90).tube('steel', [[95 * s, 0, 60], [95 * s, 0, top - 30]], 9).tube('frame', [[210 * s, -170, 28], [210 * s, 170, 28]], 26); } a.tube('frame', [[-210, 0, 28], [210, 0, 28]], 26).tube('frame', [[-24, 0, top - 75], [24, 0, top - 75]], 52, 0, 28);
      for (let i = 0; i < 7; i++) a.box('plate', [0, 0, 85 + i * 48], [165, 62, 22], 7); for (let i = 0; i < 4; i++) b.box('plate', [0, 0, 425 + i * 48], [165, 62, 22], 7); b.tube('steel', [[0, 0, 590], [0, 0, 760]], 13).tube('accent', [[0, -60, 425], [0, -96, 425]], 11);
      return t => [['cable', ap(P, [0, 0, 750 + lift * t]), ap(P, [0, 0, top - 75]), 4]]; };
    // Kettlebell: Griff entlang x, Kugel nach -z
    K.bell = at => K.grp(at).tube('iron', [[-46, 0, -78], [-74, 0, -40], [-60, 0, 0], [60, 0, 0], [74, 0, -40], [46, 0, -78]], 15, 34).ball('iron', [0, 0, -138], 90).tube('accent', [[0, -86, -138], [0, -89.5, -138]], 34, 0, 30);
    K.dumb = at => K.grp(at, true).tube('steel', [[-80, 0, 0], [80, 0, 0]], 13).tube('rubber', [[-112, 0, 0], [-78, 0, 0]], 52, 0, 30).tube('rubber', [[78, 0, 0], [112, 0, 0]], 52, 0, 30).tube('accent', [[-120, 0, 0], [-118, 0, 0]], 22, 0, 28).tube('accent', [[118, 0, 0], [120, 0, 0]], 22, 0, 28);
    K.mat = (y0, y1) => K.fix.box('mat', [0, (y0 + y1) / 2, 6], [340, (y1 - y0) / 2, 6], 5);
    K.chair = (x, y, yaw = 0, back = true) => { const P = place(Rz(yaw), [0, 0, 0], [x, y, 0]), g = K.grp(() => P); g.box('wood', [0, 0, 440], [215, 205, 16], 12); for (const a of [-1, 1]) for (const b of [-1, 1]) g.tube('wood', [[185 * a, 175 * b, 6], [180 * a, 170 * b, back && b > 0 ? 900 : 430]], 17); if (back) for (const z of [620, 740, 860]) g.box('wood', [0, 172, z], [180, 9, 32], 8); return g; };
    // Sitz und Lehne: hip = Hüftgelenke, lean = Neigung in Grad
    K.seat = (hip, back = null, from = 330) => { const [, y, z] = hip; K.fix.box('pad', [0, y - 45, z - 124], [190, 215, 36], 28).tube('frame', [[0, y - 60, 30], [0, y - 60, z - 150]], 32); if (back !== null) { const R = Rx(back), c = add(hip, mv(R, [0, 168, from])); K.fix.box('pad', c, [155, 36, 330], 28, R).tube('frame', [[0, y + 130, 30], add(c, mv(R, [0, 60, 250]))], 30).tube('frame', [add(c, mv(R, [0, 30, -120])), add(c, mv(R, [0, 72, -120]))], 24); } K.fix.tube('frame', [[0, y - 250, 30], [0, y + 330, 30]], 30).tube('frame', [[-240, y + 330, 28], [240, y + 330, 28]], 26); };
    return K;
  }
  // Lage für etwas, das an der Griffstelle hängt: x-Achse entlang ax, -z nach down
  const hang = (at, ax, down) => place(align([1, 0, 0], [0, 0, -1], ax, down), [0, 0, 0], at);

  /* ---------- Darstellung ---------- */
  function start(b) {
    if (gl && !gl.isContextLost()) return; buf = b; cv = document.createElement('canvas'); gl = cv.getContext('webgl2', { antialias: true, alpha: false }); if (!gl) throw new Error('kein WebGL2'); gears = {};
    const hlen = new DataView(buf).getUint32(0, true), base = 4 + hlen; rig = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hlen)));
    const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
    PB = prog(BVS(rig.bones.length), BFS); PE = prog(EVS, EFS); parts = [];
    for (const [k, p] of Object.entries(rig.parts)) {
      const raw = new Uint16Array(buf, base + p.v, p.n * 10), idx = new Uint16Array(buf, base + p.f, p.t), P = i => [0, 1, 2].map(c => raw[10 * i + c] / 65535 * 2200 - 400), nor = new Float32Array(p.n * 3);
      for (let t = 0; t < p.t; t += 3) { const a = P(idx[t]), n = cross(sub(P(idx[t + 1]), a), sub(P(idx[t + 2]), a)); for (let q = 0; q < 3; q++) for (let c = 0; c < 3; c++) nor[3 * idx[t + q] + c] += n[c]; }
      const q = new Int8Array(p.n * 4); for (let i = 0; i < p.n; i++) { if ((k === 'haut' || k === 'haar') && P(i)[0] > -1.5) nor[3 * i] = 0; const n = norm([nor[3 * i], nor[3 * i + 1], nor[3 * i + 2]]); for (let c = 0; c < 3; c++) q[4 * i + c] = Math.round(n[c] * 127); }
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao); bufr(gl.ARRAY_BUFFER, new Uint8Array(buf, base + p.v, p.n * 20)); attr(0, 3, gl.UNSIGNED_SHORT, true, 20, 0); attr(1, 1, gl.UNSIGNED_BYTE, true, 20, 6); attr(3, 4, gl.UNSIGNED_BYTE, false, 20, 8, true); attr(4, 4, gl.UNSIGNED_BYTE, true, 20, 12); attr(5, 2, gl.UNSIGNED_BYTE, false, 20, 16, true); attr(6, 2, gl.UNSIGNED_BYTE, true, 20, 18);
      bufr(gl.ARRAY_BUFFER, q); attr(2, 3, gl.BYTE, true, 4, 0); bufr(gl.ELEMENT_ARRAY_BUFFER, idx);
      parts.push({ k, vao, t: p.t, kind: k === 'haut' || k === 'ohr' ? 2 : k === 'auge' ? 4 : 3, col: { haut: [.52, .29, .195], ohr: [.52, .27, .18], haar: [.040, .024, .016], braue: [.035, .02, .014], auge: [.62, .62, .60] }[k] });
    }
    const m = tubeMesh(), s = sphereTo(mesh(), [0, 0, 0], 1), fl = { p: [-1900, -1900, 0, 1900, -1900, 0, 1900, 1900, 0, -1900, 1900, 0], n: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], f: [0, 1, 2, 0, 2, 3] };
    unit = { rod: solid(m), ball: solid(s), floor: solid(fl), shoe: null }; const sh = shoes(); unit.shoe = [[solid(sh.up), MAT.shoe], [solid(sh.so), MAT.sole]];
    tex = gl.createTexture(); fb = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 2048, 2048); for (const [a, c] of [[gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, c);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0); gl.drawBuffers([gl.NONE]); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  let unit, tex, fb;
  const attr = (loc, n, type, nrm, st, off, int) => { gl.enableVertexAttribArray(loc); if (int) gl.vertexAttribIPointer(loc, n, type, st, off); else gl.vertexAttribPointer(loc, n, type, nrm, st, off); }, bufr = (t, d) => { gl.bindBuffer(t, gl.createBuffer()); gl.bufferData(t, d, gl.STATIC_DRAW); };
  const solid = m => { const vao = gl.createVertexArray(); gl.bindVertexArray(vao); bufr(gl.ARRAY_BUFFER, new Float32Array(m.p)); attr(0, 3, gl.FLOAT, false, 0, 0); bufr(gl.ARRAY_BUFFER, new Float32Array(m.n)); attr(1, 3, gl.FLOAT, false, 0, 0); bufr(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(m.f)); gl.bindVertexArray(null); return { vao, n: m.f.length }; };
  function tubeMesh(seg = 18) { const m = mesh(); for (const z of [0, 1]) for (let k = 0; k <= seg; k++) { const a = k / seg * 2 * Math.PI; m.p.push(Math.cos(a), Math.sin(a), z); m.n.push(Math.cos(a), Math.sin(a), 0); } for (let k = 0; k < seg; k++) m.f.push(k, k + 1, k + seg + 1, k + 1, k + seg + 2, k + seg + 1); return m; }
  const gearOf = id => gears[id] ||= (() => { const K = kit(), links = MOVES[id].gear?.(K) || []; return { groups: K.groups.filter(g => Object.keys(g.m).length).map(g => ({ at: g.at, mir: g.mir, list: Object.entries(g.m).map(([k, m]) => ({ ...solid(m), mat: MAT[k] })) })), links: Array.isArray(links) ? links : [links] }; })();

  const m4 = (a, b) => { const r = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) r[4 * j + i] += a[4 * k + i] * b[4 * j + k]; return r; };
  const look = (eye, at, up) => { const z = norm(sub(eye, at)), x = norm(cross(up, z)), y = cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]); };
  const BG = [.0075, .0125, .0105].map(x => x ** .4545), act = new Float32Array(64), toGL = p => [p[0], p[2], -p[1]];

  // Zeichnet Übung id im Zustand t. turn dreht die Kamera zusätzlich. Liefert Leinwand und Abbildung Punkt -> Bild.
  function draw(id, t, w, h, turn = 0, back = false, view) {
    const ex = MOVES[id], gear = gearOf(id); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const P = solve(ex.pose(t, back)), pack = B => { const a = new Float32Array(rig.bones.length * 12); rig.bones.forEach((b, i) => { const M = B[b]; for (let r = 0; r < 3; r++) { a.set(M.R[r], 12 * i + 4 * r); a[12 * i + 4 * r + 3] = M.t[r]; } }); return a; }, bones = [pack(P.R), pack(P.L)];
    const load = .72 + .28 * Math.sin(Math.PI * Math.min(1, t * .8 + .1)); rig.mus.forEach((k, i) => { act[i] = (ex.act[k] || 0) * load; });
    const [vy, vp, vd, vt] = view || ex.cam, yaw = vy * RAD + turn, pit = vp * RAD, at = toGL(vt), L = norm([Math.sin(yaw - .75) * .8, 1.05, Math.cos(yaw - .75) * .8]), mid = [at[0], 700, at[2]], lv = m4(new Float32Array([1 / 1350, 0, 0, 0, 0, 1 / 1350, 0, 0, 0, 0, -2 / 5200, 0, 0, 0, -1, 1]), look(add(mid, L, 2600), mid, [0, 1, .01]));
    const eye = add(at, [Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit)], vd), f = 1 / Math.tan(13 * RAD), n = 300, fa = 11000, vpm = m4(new Float32Array([f / (w / h), 0, 0, 0, 0, f, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0]), look(eye, at, [0, 1, 0]));
    const links = gear.links.flatMap(l => l(P, t)); gl.enable(gl.DEPTH_TEST); gl.activeTexture(gl.TEXTURE0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.bindTexture(gl.TEXTURE_2D, null); gl.viewport(0, 0, 2048, 2048); gl.clear(gl.DEPTH_BUFFER_BIT); scene(lv, true);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, tex); gl.viewport(0, 0, w, h); gl.clearColor(...BG, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); scene(vpm, false);
    function common(u, VP, depth) { gl.uniform3fv(u.uEye, eye); gl.uniform3fv(u.uL, L); gl.uniformMatrix4fv(u.uLV, false, lv); gl.uniform3fv(u.uBg, BG); gl.uniform1i(u.uSh, 0); gl.uniform1f(u.uDepth, depth ? 1 : 0); gl.uniformMatrix4fv(u.uVP, false, VP); }
    function scene(VP, depth) {
      gl.useProgram(PB.p); common(PB.u, VP, depth);
      [1, -1].forEach((s, i) => { gl.uniform4fv(PB.u.uB, bones[i]); gl.uniform1fv(PB.u.uAct, ex.one === (i ? 'R' : 'L') ? act.map(() => 0) : i && ex.arm ? act.map((x, k) => /^(ua|biz|brach|tri|sch)/.test(rig.mus[k] || '') ? 0 : x) : act); gl.uniform1f(PB.u.uMir, s); for (const p of parts) { gl.bindVertexArray(p.vao); gl.uniform1f(PB.u.uKind, p.kind); gl.uniform1f(PB.u.uSkin, p.k === 'haut' ? 1 : 0); gl.uniform3fv(PB.u.uCol, p.col); gl.drawElements(gl.TRIANGLES, p.t, gl.UNSIGNED_SHORT, 0); } });
      const u = PE.u; gl.useProgram(PE.p); common(u, VP, depth); gl.uniform1f(u.uFloor, 0);
      const item = (q, mat, R, tt, mir) => { gl.uniform4fv(u.uM, R.flatMap((r, i) => mir && !i ? [-r[0], -r[1], -r[2], -tt[0]] : [...r, tt[i]])); gl.bindVertexArray(q.vao); gl.uniform3fv(u.uCol, mat[0]); gl.uniform2f(u.uMat, mat[1], mat[2]); gl.drawElements(gl.TRIANGLES, q.n, gl.UNSIGNED_INT, 0); };
      for (const g of gear.groups) { const M = g.at(P, t); for (const q of g.list) { item(q, q.mat, M.R, M.t); if (g.mir) item(q, q.mat, M.R, M.t, true); } }
      for (const [k, a, b, r] of links) { const d = sub(b, a), l = len(d), F = frame(Math.abs(d[2]) < .9 * l ? [0, 0, 1] : [1, 0, 0], d), z = norm(d), x = norm(cross(F[1], z)), y = cross(z, x); item(unit.rod, MAT[k], [0, 1, 2].map(i => [x[i] * r, y[i] * r, z[i] * l]), a); if (r > 6) for (const e of [a, b]) item(unit.ball, MAT[k], I.map(q => mulS(q, r)), e); }
      for (const [q, mat] of unit.shoe) { gl.uniform1f(u.uFlex, P.flexR); item(q, mat, P.R.foot.R, P.R.foot.t); gl.uniform1f(u.uFlex, P.flexL); item(q, mat, P.L.foot.R, P.L.foot.t, true); } gl.uniform1f(u.uFlex, 0);
      if (!depth) { gl.uniform1f(u.uFloor, 1); item(unit.floor, [[.017, .025, .022], 0, 1], I, [0, 0, 0]); }
    }
    return { cv, P, px: p => { const q = toGL(p), c = [0, 1, 3].map(i => vpm[i] * q[0] + vpm[4 + i] * q[1] + vpm[8 + i] * q[2] + vpm[12 + i]); return [(c[0] / c[2] * .5 + .5) * w, (.5 - c[1] / c[2] * .5) * h]; } };
  }

  /* ---------- Ablauf: weich an und aus, ohne Ruck an den Umkehrpunkten ---------- */
  const soft = x => { const q = x * x * x * (x * (x * 6 - 15) + 10); return q * .8 + .2 * x * x * (3 - 2 * x); }, TIME = [1500, 600, 2500, 450];
  function phase(id, ms) { // [t, Text, Rückweg]
    const { say, rev, time } = MOVES[id], T = time || (rev ? [TIME[2], TIME[1] * .7, TIME[0], TIME[3]] : TIME); let x = ms % T.reduce((a, b) => a + b);
    if (x < T[3]) return [0, T[3] > 200 ? 'Startposition' : say[0], false]; x -= T[3];
    if (x < T[0]) return [soft(x / T[0]), rev ? say[1] : say[0], false]; x -= T[0];
    if (x < T[1]) return [1, rev ? 'Endposition' : T[1] > 200 ? 'Endposition halten' : say[0], false]; x -= T[1];
    return [1 - soft(x / T[2]), rev ? say[0] : say[1], true];
  }
  const lost = () => !gl || gl.isContextLost();
  return { start, draw, phase, solve, lost, k: { add, sub, mulS, norm, mix, cross, len, mv, mm, ap, comp, place, about, align, hang, conj, Rx, Ry, Rz, RAD, I }, get rig() { return rig; }, load(b) { buf = b; rig = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, new DataView(b).getUint32(0, true)))); } };
})();
