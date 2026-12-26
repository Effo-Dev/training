'use strict';
/* ---------- Körper: 3D-Muskelmodell zum Antippen ----------
   Form: BodyParts3D, © The Database Center for Life Science, CC BY 4.0, vereinfacht (body.bin, rechte Hälfte, wird gespiegelt).
   Maße in mm: x < 0 ist die rechte Körperseite, y < 0 vorn, z oben. */

// Teil: [Name, Fachname, Aufgabe, [zwei Übungen], Ansicht in Grad (0 vorn, 90 rechte Seite, 180 hinten), { o: Ansatzpunkt der Fasern, d: Faserrichtung, over: verdeckende Teile }]
const BODY_PARTS = {
  brust_o: ['Oberer Brustmuskel', 'Pectoralis major, Pars clavicularis', 'Hebt den Arm nach vorn oben und führt ihn zur Körpermitte.', ['schraegbank', 'kabelflyunten'], 15, { o: [-190, -85, 1255] }],
  brust_m: ['Mittlerer Brustmuskel', 'Pectoralis major, Pars sternocostalis', 'Führt den Arm vor den Körper. Der größte Teil der Brust.', ['butterfly', 'brustpresse'], 10, { o: [-190, -85, 1255] }],
  brust_u: ['Unterer Brustmuskel', 'Pectoralis major, Pars abdominalis', 'Zieht den Arm von oben nach vorn unten.', ['kabelflyoben', 'dips'], 20, { o: [-190, -85, 1265] }],
  brust_k: ['Kleiner Brustmuskel', 'Pectoralis minor', 'Zieht das Schulterblatt nach vorn unten.', ['dips', 'kabelflyoben'], 20, { o: [-95, -85, 1350], over: ['brust_o', 'brust_m', 'brust_u'] }],
  saege: ['Sägemuskel', 'Serratus anterior', 'Schiebt das Schulterblatt nach vorn und hält es am Brustkorb.', ['kabelpunch', 'liegestuetzplus'], 65, { o: [-40, 60, 1290] }],
  sch_v: ['Vordere Schulter', 'Deltoideus, Pars clavicularis', 'Hebt den Arm nach vorn.', ['frontheben', 'schulterdruecken'], 25, { o: [-218, -75, 1190] }],
  sch_s: ['Seitliche Schulter', 'Deltoideus, Pars acromialis', 'Hebt den Arm zur Seite und macht die Schulter breit.', ['kabelseitheben', 'seitheben'], 80, { o: [-222, -70, 1190] }],
  sch_h: ['Hintere Schulter', 'Deltoideus, Pars spinalis', 'Führt den Arm nach hinten.', ['reversebutterfly', 'facepull'], 150, { o: [-215, -65, 1185] }],
  supra: ['Obergrätenmuskel', 'Supraspinatus', 'Startet das Heben des Arms zur Seite und zentriert das Schultergelenk.', ['kabelseitheben', 'aussenrotation'], 160, { o: [-195, -75, 1345], up: 38, over: ['trap_o', 'trap_m', 'sch_h', 'sch_s'] }],
  infra: ['Untergrätenmuskel und kleiner Rundmuskel', 'Infraspinatus, Teres minor', 'Drehen den Arm nach außen und schützen die Schulter.', ['aussenrotation', 'facepull'], 170, { o: [-200, -75, 1335], over: ['sch_h', 'trap_u', 'trap_m'] }],
  subscap: ['Unterschulterblattmuskel', 'Subscapularis', 'Dreht den Arm nach innen. Liegt zwischen Schulterblatt und Rippen.', ['innenrotation', 'geradarm'], 30, { o: [-190, -85, 1325], over: ['brust_o', 'brust_m', 'brust_u', 'brust_k', 'saege', 'sch_v', 'corac', 'biz_k', 'biz_l', 'k_knochen', 'x_hals', 'teres', 'lat', 'scm'] }],
  trap_o: ['Oberer Trapezmuskel', 'Trapezius, Pars descendens', 'Zieht die Schultern nach oben.', ['shrugs', 'farmers'], 165, { o: [-160, -45, 1335] }],
  trap_m: ['Mittlerer Trapezmuskel', 'Trapezius, Pars transversa', 'Zieht die Schulterblätter zusammen.', ['reversebutterfly', 'rudern'], 180, { o: [-230, -45, 1350] }],
  trap_u: ['Unterer Trapezmuskel', 'Trapezius, Pars ascendens', 'Zieht das Schulterblatt nach unten und innen, wichtig für eine aufrechte Haltung.', ['yheben', 'facepull'], 180, { o: [-140, 5, 1360] }],
  rhomb: ['Rautenmuskeln', 'Rhomboideus major und minor', 'Ziehen das Schulterblatt zur Wirbelsäule.', ['rudern', 'reversebutterfly'], 180, { d: [-.75, 0, -.66], over: ['trap_o', 'trap_m', 'trap_u'] }],
  lat: ['Breiter Rückenmuskel', 'Latissimus dorsi', 'Zieht den Arm nach unten und hinten. Er gibt dem Rücken die V-Form.', ['latzug', 'geradarm'], 150, { o: [-175, -75, 1290] }],
  teres: ['Großer Rundmuskel', 'Teres major', 'Hilft dem breiten Rückenmuskel, den Arm heranzuziehen.', ['geradarm', 'latzug'], 165, {}],
  erector: ['Langer Rückenstrecker', 'Erector spinae', 'Richtet den Oberkörper auf und hält ihn gerade.', ['rueckenstrecker', 'rdl'], 180, { d: [0, 0, 1], over: ['trap_o', 'trap_m', 'trap_u', 'rhomb', 'lat'] }],
  multi: ['Vielgeteilter Muskel', 'Multifidus', 'Stabilisiert die einzelnen Wirbel, liegt direkt an der Wirbelsäule.', ['rueckenstrecker', 'pallofpress'], 180, { d: [.2, 0, 1], over: ['trap_o', 'trap_m', 'trap_u', 'rhomb', 'lat', 'erector', 'nacken'] }],
  ql: ['Quadratischer Lendenmuskel', 'Quadratus lumborum', 'Neigt den Rumpf zur Seite und stabilisiert die Lendenwirbelsäule.', ['seitbeuge', 'seitstuetz'], 165, { d: [0, 0, 1], over: ['lat', 'erector', 'multi', 'trap_u', 'glut_m', 'obl_e', 'obl_i', 'trans'] }],
  biz_l: ['Bizeps, langer Kopf', 'Biceps brachii, Caput longum', 'Beugt den Ellbogen. Er liegt außen und bildet die Spitze.', ['kabelcurlshinten', 'bizepscurls'], 45, {}],
  biz_k: ['Bizeps, kurzer Kopf', 'Biceps brachii, Caput breve', 'Beugt den Ellbogen und dreht die Handfläche nach oben. Er liegt innen.', ['scottcurls', 'bizepscurls'], 0, {}],
  brach: ['Armbeuger', 'Brachialis', 'Der stärkste Beuger im Ellbogen. Er liegt unter dem Bizeps und drückt ihn nach oben.', ['hammercurls', 'reversecurls'], 40, { over: ['biz_l', 'biz_k'] }],
  corac: ['Hakenarmmuskel', 'Coracobrachialis', 'Führt den Oberarm nach vorn und innen.', ['kabelflyunten', 'frontheben'], 0, { over: ['brust_o', 'brust_m', 'brust_u', 'sch_v', 'biz_k', 'biz_l'] }],
  tri_l: ['Trizeps, langer Kopf', 'Triceps brachii, Caput longum', 'Streckt den Ellbogen. Er liegt innen hinten und macht am meisten Masse aus.', ['ueberkopftrizeps', 'trizepsdruecken'], 175, {}],
  tri_s: ['Trizeps, seitlicher Kopf', 'Triceps brachii, Caput laterale', 'Streckt den Ellbogen. Er bildet außen die Hufeisenform.', ['trizepsstange', 'trizepsdruecken'], 130, {}],
  tri_m: ['Trizeps, mittlerer Kopf', 'Triceps brachii, Caput mediale', 'Streckt den Ellbogen bei jeder Bewegung. Er liegt unter den anderen Köpfen.', ['trizepsdruecken', 'trizepsstange'], 170, { over: ['tri_l', 'tri_s'] }],
  ua_r: ['Oberarmspeichenmuskel', 'Brachioradialis', 'Beugt den Ellbogen, vor allem mit dem Daumen nach oben.', ['hammercurls', 'reversecurls'], 40, {}],
  ua_b: ['Unterarmbeuger', 'Flexoren', 'Beugen Handgelenk und Finger, wichtig für den Griff.', ['handcurls', 'farmers'], -30, {}],
  ua_s: ['Unterarmstrecker', 'Extensoren', 'Strecken Handgelenk und Finger.', ['handstrecker', 'reversecurls'], 120, {}],
  bauch: ['Gerader Bauchmuskel', 'Rectus abdominis', 'Rollt den Oberkörper ein. Er ist ein durchgehender Muskel, oben und unten lassen sich nur betonen: oben mit der Bauchpresse, unten mit dem Knieheben.', ['bauchpresse', 'beinheben'], 0, { d: [0, 0, 1] }],
  obl_e: ['Äußerer schräger Bauchmuskel', 'Obliquus externus', 'Dreht den Rumpf zur Gegenseite und neigt ihn zur Seite.', ['kabelrotation', 'seitbeuge'], 55, { d: [.55, -.2, -.8] }],
  obl_i: ['Innerer schräger Bauchmuskel', 'Obliquus internus', 'Dreht den Rumpf zur selben Seite und stützt ihn.', ['seitstuetz', 'kabelrotation'], 55, { d: [.6, -.2, .75], over: ['obl_e'] }],
  trans: ['Quer verlaufender Bauchmuskel', 'Transversus abdominis', 'Hält den Bauch flach und stabilisiert wie ein Gürtel.', ['plank', 'pallofpress'], 45, { d: [.8, -.6, 0], over: ['obl_e', 'obl_i'] }],
  glut_g: ['Großer Gesäßmuskel', 'Gluteus maximus', 'Streckt die Hüfte. Der kräftigste Muskel des Körpers.', ['hipthrust', 'kickback'], 165, { d: [-.75, -.1, -.65] }],
  glut_m: ['Mittlerer Gesäßmuskel', 'Gluteus medius', 'Spreizt das Bein ab und hält das Becken beim Gehen gerade.', ['kabelabduktion', 'abduktion'], 125, { o: [-140, -65, 780], over: ['glut_g'] }],
  glut_k: ['Kleiner Gesäßmuskel', 'Gluteus minimus', 'Hilft dem mittleren Gesäßmuskel, liegt direkt darunter.', ['abduktion', 'kabelabduktion'], 115, { o: [-140, -75, 780], over: ['glut_g', 'glut_m', 'tfl', 't_itb'] }],
  tfl: ['Schenkelbindenspanner', 'Tensor fasciae latae', 'Spreizt und beugt die Hüfte, spannt das Band außen am Oberschenkel.', ['kabelabduktion', 'hueftbeugekabel'], 60, {}],
  psoas: ['Hüftbeuger', 'Iliopsoas', 'Zieht das Knie nach oben. Er liegt tief im Bauch und an der Hüfte.', ['hueftbeugekabel', 'beinheben'], 10, { over: ['bauch', 'obl_e', 'obl_i', 'trans', 'rf', 'sart', 'add', 't_alba', 'tfl'] }],
  rf: ['Gerader Schenkelmuskel', 'Rectus femoris', 'Streckt das Knie und beugt die Hüfte.', ['beinstrecker', 'hueftbeugekabel'], 10, {}],
  vl: ['Äußerer Schenkelmuskel', 'Vastus lateralis', 'Streckt das Knie. Er formt die Außenseite des Oberschenkels.', ['hackenschmidt', 'beinpresse'], 60, {}],
  vm: ['Innerer Schenkelmuskel', 'Vastus medialis', 'Streckt das Knie und führt die Kniescheibe. Er bildet den Tropfen über dem Knie.', ['beinstrecker', 'hackenschmidt'], -10, {}],
  vi: ['Mittlerer Schenkelmuskel', 'Vastus intermedius', 'Streckt das Knie. Er liegt unter dem geraden Schenkelmuskel.', ['beinstrecker', 'beinpresse'], 20, { over: ['rf', 'vl', 'sart'] }],
  sart: ['Schneidermuskel', 'Sartorius', 'Der längste Muskel des Körpers. Er beugt Hüfte und Knie und dreht das Bein nach außen.', ['hueftbeugekabel', 'abduktion'], -10, {}],
  add: ['Schenkelanzieher', 'Adductor longus, brevis, magnus und Pectineus', 'Ziehen das Bein nach innen.', ['adduktion', 'kabeladduktion'], -5, { over: ['sart'], o: [-75, -80, 480] }],
  grac: ['Schlanker Muskel', 'Gracilis', 'Zieht das Bein nach innen und beugt das Knie.', ['kabeladduktion', 'adduktion'], -20, {}],
  bf: ['Schenkelbeuger, außen', 'Biceps femoris', 'Beugt das Knie und streckt die Hüfte.', ['beinbeuger', 'rdl'], 165, {}],
  semi: ['Schenkelbeuger, innen', 'Semitendinosus, Semimembranosus', 'Beugen das Knie, strecken die Hüfte und drehen den Unterschenkel nach innen.', ['rdl', 'beinbeuger'], 185, {}],
  wade_i: ['Zwillingswadenmuskel, innen', 'Gastrocnemius, Caput mediale', 'Hebt die Ferse, am stärksten bei gestrecktem Knie.', ['wadenheben', 'wadeneinbein'], 185, {}],
  wade_a: ['Zwillingswadenmuskel, außen', 'Gastrocnemius, Caput laterale', 'Hebt die Ferse, am stärksten bei gestrecktem Knie.', ['wadeneinbein', 'wadenheben'], 165, {}],
  soleus: ['Schollenmuskel', 'Soleus', 'Hebt die Ferse, vor allem bei gebeugtem Knie. Er liegt unter dem Zwillingsmuskel und macht die Wade breit.', ['wadensitz', 'wadenhocke'], 170, { over: ['wade_i', 'wade_a'] }],
  tib: ['Schienbeinmuskel und Zehenstrecker', 'Tibialis anterior, Extensoren', 'Ziehen den Fuß nach oben.', ['fussheben', 'fersengang'], 25, {}],
  fib: ['Wadenbeinmuskeln', 'Fibularis longus und brevis', 'Kippen den Fuß nach außen und schützen das Sprunggelenk.', ['fussaussen', 'wadeneinbein'], 85, {}],
  scm: ['Kopfwender', 'Sternocleidomastoideus', 'Dreht und beugt den Kopf.', ['nackenvorn', 'nackenseite'], 35, {}],
  nacken: ['Nackenstrecker', 'Splenius, Semispinalis', 'Strecken und drehen den Kopf.', ['nackenhinten', 'shrugs'], 160, { d: [0, 0, 1], over: ['trap_o', 'trap_m', 'rhomb', 'trap_u'] }],
  levator: ['Schulterblattheber', 'Levator scapulae', 'Zieht das Schulterblatt nach oben. Bei langem Sitzen oft verspannt.', ['shrugs', 'nackenseite'], 140, { over: ['trap_o', 'trap_m', 'scm', 'nacken'] }]
};
const BODY_GROUPS = {
  brust: ['Brust', 'Großer und kleiner Brustmuskel', ['brust_o', 'brust_m', 'brust_u', 'brust_k']],
  schulter: ['Schulter', 'Der Deltamuskel hat drei Teile, die in verschiedene Richtungen ziehen', ['sch_v', 'sch_s', 'sch_h']],
  rotatoren: ['Rotatorenmanschette', 'Kleine Muskeln, die das Schultergelenk führen und schützen', ['infra', 'supra', 'subscap']],
  bizeps: ['Vorderer Oberarm', 'Bizeps und die Armbeuger darunter', ['biz_l', 'biz_k', 'brach', 'corac']],
  trizeps: ['Trizeps', 'Drei Köpfe an der Rückseite des Oberarms', ['tri_l', 'tri_s', 'tri_m']],
  unterarm: ['Unterarm', 'Beuger innen, Strecker außen', ['ua_r', 'ua_b', 'ua_s']],
  trapez: ['Trapezmuskel und Rautenmuskeln', 'Oberer Rücken zwischen Nacken und Schulterblättern', ['trap_o', 'trap_m', 'trap_u', 'rhomb']],
  lat: ['Breiter Rücken', 'Zugmuskeln seitlich am Rücken', ['lat', 'teres']],
  unterruecken: ['Unterer Rücken', 'Strecker entlang der Wirbelsäule', ['erector', 'multi', 'ql']],
  bauch: ['Bauch', 'Gerader, schräge und quer verlaufender Bauchmuskel', ['bauch', 'obl_e', 'obl_i', 'trans']],
  saege: ['Sägemuskel', '', ['saege']],
  gesaess: ['Gesäß und Hüfte', 'Drei Gesäßmuskeln und der Schenkelbindenspanner', ['glut_g', 'glut_m', 'glut_k', 'tfl']],
  hueftbeuger: ['Hüftbeuger', '', ['psoas']],
  quad: ['Vorderer Oberschenkel', 'Vier Köpfe strecken das Knie, dazu der Schneidermuskel', ['rf', 'vl', 'vm', 'vi', 'sart']],
  adduktoren: ['Innerer Oberschenkel', 'Muskeln, die das Bein nach innen ziehen', ['add', 'grac']],
  ham: ['Hinterer Oberschenkel', 'Beuger des Knies und Strecker der Hüfte', ['bf', 'semi']],
  wade: ['Wade', 'Zwillingsmuskel mit zwei Köpfen, darunter der Schollenmuskel', ['wade_i', 'wade_a', 'soleus']],
  schienbein: ['Vorderer und äußerer Unterschenkel', 'Heben und stabilisieren den Fuß', ['tib', 'fib']],
  hals: ['Hals und Nacken', 'Halten, drehen und neigen den Kopf', ['scm', 'nacken', 'levator']]
};
const BODY_EXTRA = { // Stellen ohne eigene Trainingsmuskeln in der App
  kopf: ['Kopf', 'Am Kopf liegen vor allem Gesichts- und Kaumuskeln, die du nicht im Studio trainierst. Den Halt für den Kopf geben Hals und Nacken.', 'hals'],
  hand: ['Hand', 'Die Kraft zum Greifen kommt vor allem aus den Muskeln im Unterarm.', 'unterarm'],
  fuss: ['Fuß', 'Den Fuß bewegen vor allem Muskeln im Unterschenkel, ihre Sehnen laufen bis zu den Zehen.', 'wade']
};
const BODY_CREDIT = 'Körpermodell: BodyParts3D, © The Database Center for Life Science, <a href="https://creativecommons.org/licenses/by/4.0/deed.de" target="_blank" rel="noopener">CC BY 4.0</a>, vereinfacht und für die Übungen bewegt';
const HUES = [[.22, 1, .42], [.96, 1, .23], [.24, .78, 1], [1, .6, .2], [1, .45, .72]];
const groupOf = p => Object.keys(BODY_GROUPS).find(g => BODY_GROUPS[g][2].includes(p));

const Body = (() => {
  const RAD = Math.PI / 180, HOME = { yaw: 25 * RAD, pitch: 4 * RAD, d: 3750, x: 0, y: 0, z: 0 };
  let gl, cv, prog, U, parts, state = 'aus', sel = { g: null, p: null, hit: null, extra: null, side: -1 }, skin = true;
  let cam = { ...HOME }, anim = null, spin = { x: 0, y: 0 }, queued = false, pickFb = null;

  const VS = `#version 300 es
  layout(location=0) in vec3 aPos; layout(location=1) in float aAo; layout(location=2) in vec3 aNor;
  uniform mat4 uVP; uniform float uMir; uniform vec3 uP, uAx, uB1, uB2; uniform vec3 uT;
  out vec3 vM, vN, vW; out float vAo, vT; out vec2 vF;
  void main() { vec3 m = aPos * 2200. - 400.; vM = m;
    vec3 d = m - uP; float t = dot(d, uAx); vF = vec2(dot(d, uB1), dot(d, uB2)) / max(abs(t), 1.) * uT.z; vT = (t - uT.x) / uT.y;
    vec3 p = vec3(m.x * uMir, m.z - 828., -(m.y + 85.)), n = vec3(aNor.x * uMir, aNor.z, -aNor.y);
    vW = p; vN = n; vAo = aAo; gl_Position = uVP * vec4(p, 1.); }`;
  const FS = `#version 300 es
  precision highp float; in vec3 vM, vN, vW; in float vAo, vT; in vec2 vF; out vec4 o;
  uniform vec3 uCol, uHi, uEye; uniform float uKind, uMix, uDim, uAlpha, uCut, uFan; uniform vec4 uId;
  float h(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
  void main() {
    if (uCut > .5 && uKind > 1.5 && uKind < 2.5) { bool head = vM.z > 1436. + (vM.y + 180.) * .35, hand = vM.z < 826. && vM.x < -186., foot = vM.z < 62.; if (!(head || hand || foot)) discard; }
    if (uId.a > 0.) { vec4 id = uId; if (uKind > 1.5) id.r = (vM.z > 1300. ? 250. : vM.z > 400. ? 251. : 252.) / 255.; o = id; return; }
    vec3 V = normalize(uEye - vW), N = normalize(vN); float in_ = dot(N, V); if (in_ < 0.) N = -N;
    vec3 c = uCol; float sp = .22, cloth = 0.;
    if (uKind < .5) { // Muskel mit Fasern und hellen Sehnenansätzen
      float w = max(fwidth(vF.x), fwidth(vF.y)), a1 = clamp(1.4 - w * .9, 0., 1.), a2 = clamp(1.4 - w * .32, 0., 1.);
      float fib = (ns(vF * vec2(1.05, 1.05) + vT * .7) - .5) * a1, bun = (ns(vF * .3 + 7. + vT * .5) - .5) * a2;
      c *= 1. + fib * .42 + bun * .5;
      float end = uFan > .5 ? smoothstep(.16, .02, vT) : max(smoothstep(.13, .0, vT), smoothstep(.88, 1., vT));
      c = mix(c, vec3(.86, .79, .70) * (1. + fib * .25), clamp(end + fib * end, 0., 1.) * .8);
      N = normalize(N + (fib * .5 + bun * .35) * cross(N, vec3(.3, .9, .2)));
    } else if (uKind > 1.5 && uKind < 2.5) { // Haut mit Sporthose
      float n = ns(vM.xz * .06) + ns(vM.xy * .05); c *= .96 + n * .04; sp = .13;
      float face = smoothstep(9., 2., length((vM.xz - vec2(-10., 1471.)) * vec2(.55, 1.6))) * step(vM.y, -165.); c = mix(c, vec3(.72, .38, .33), face * .55);
      if (vM.x > -186. && vM.z > 635. && vM.z < 915.) { c = vM.z > 893. ? vec3(.07, .10, .09) : vec3(.022, .034, .030); if (vM.z < 640.) c = uHi * .5; sp = .02; cloth = 1.; }
    } else if (uKind > 3.5) { float r = length(vM.xz - vec2(-28.5, 1526.9)); c = mix(c, r < 2.6 ? vec3(.01) : vec3(.13, .075, .04), step(r, 5.8)); sp = .6; }
    if (uMix > 0.) c = mix(c, uHi * (dot(c, vec3(.45)) + .32), uMix);
    c = mix(c, vec3(dot(c, vec3(.3, .55, .15))) * .62, uDim);
    if (uKind > 1.5 && uKind < 2.5 && uCut < .5 && in_ < -.12 && vM.x > -186. && vM.z > 640. && vM.z < 1100.) { c = vec3(.022, .034, .030); sp = 0.; cloth = 1.; }
    float open = mix(vAo, .85, cloth), ao = mix(.18, 1., pow(open, 1.15)); vec3 L, L2;
    // Licht wandert mit der Kamera, damit jede Seite gut beleuchtet ist
    vec3 F = V, Rg = normalize(cross(vec3(0, 1, .001), F)), Up = cross(F, Rg); L = normalize(Rg * -.5 + Up * .75 + F * .75); L2 = normalize(Rg * .95 + Up * .05 + F * -.25);
    float k = max(dot(N, L), 0.), k2 = max(dot(N, L2), 0.), sky = .5 + .5 * N.y, rim = pow(1. - max(dot(N, V), 0.), 3.);
    vec3 col = c * (k * 1.05 * mix(.55, 1., open) + ao * mix(.16, .34, sky)) + c * k2 * vec3(.35, .45, .5) * ao;
    col += sp * pow(max(dot(N, normalize(L + V)), 0.), 26.) * vAo + rim * .10 * ao * vec3(.7, .9, .85);
    col = col / (1. + .18 * col); o = vec4(pow(col, vec3(.4545)) * uAlpha, uAlpha);
  }`;

  const mul = (a, b) => { const r = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) r[4 * j + i] += a[4 * k + i] * b[4 * j + k]; return r; };
  const FOV = 26 * RAD;
  function matrices() {
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cx = Math.cos(cam.pitch), sx = Math.sin(cam.pitch), f = 1 / Math.tan(FOV / 2), asp = cv.width / cv.height, n = Math.max(20, cam.d - 1400), fa = cam.d + 1600;
    // Kamera: erst um die Hochachse, dann um die Querachse drehen
    const R = [cy, sx * sy, -cx * sy, 0, 0, cx, sx, 0, sy, -sx * cy, cx * cy, 0], t = [cam.x, cam.y, cam.z];
    const T = [0, 1, 2].map(i => -(R[i] * t[0] + R[4 + i] * t[1] + R[8 + i] * t[2])); T[2] -= cam.d;
    const view = new Float32Array([...R, ...T, 1]), P = new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0]);
    const eye = [0, 1, 2].map(i => t[i] + cam.d * R[4 * i + 2]);
    return { vp: mul(P, view), eye, R };
  }

  /* ---------- Laden ---------- */
  function shader(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  const norm = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  function build(buf) {
    prog = gl.createProgram(); gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    U = {}; for (let i = 0; i < gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(prog, i).name; U[n] = gl.getUniformLocation(prog, n); }
    const len = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, len))), base = 4 + len;
    parts = {}; let num = 1;
    for (const [k, p] of Object.entries(head.parts)) {
      const raw = new Uint16Array(buf, base + p.v, p.n * 4), idx = new Uint16Array(buf, base + p.f, p.t), nor = new Float32Array(p.n * 3), m = i => raw[i] / 65535 * 2200 - 400;
      for (let t = 0; t < p.t; t += 3) {
        const [a, b, c] = [idx[t], idx[t + 1], idx[t + 2]], A = [m(4 * a), m(4 * a + 1), m(4 * a + 2)], u = [m(4 * b) - A[0], m(4 * b + 1) - A[1], m(4 * b + 2) - A[2]], w = [m(4 * c) - A[0], m(4 * c + 1) - A[1], m(4 * c + 2) - A[2]], n = cross(u, w);
        for (const i of [a, b, c]) for (let j = 0; j < 3; j++) nor[3 * i + j] += n[j];
      }
      const seam = ['haut', 'haar', 't_alba'].includes(k), q = new Int8Array(p.n * 4), mean = [0, 0, 0];
      for (let i = 0; i < p.n; i++) { if (seam && m(4 * i) > -1.5) nor[3 * i] = 0; const n = norm([nor[3 * i], nor[3 * i + 1], nor[3 * i + 2]]); for (let j = 0; j < 3; j++) { q[4 * i + j] = Math.round(n[j] * 127); mean[j] += m(4 * i + j) / p.n; } }
      // Faserrichtung: angegebener Ansatz oder Längsachse des Muskels
      const info = BODY_PARTS[k]?.[5] || {}; let P, ax;
      if (info.o) { P = info.o; ax = norm(mean.map((x, j) => x - P[j])); }
      else {
        ax = info.d ? norm(info.d) : null;
        if (!ax) { const C = [0, 0, 0, 0, 0, 0, 0, 0, 0]; for (let i = 0; i < p.n; i++) { const e = [0, 1, 2].map(j => m(4 * i + j) - mean[j]); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) C[3 * a + b] += e[a] * e[b]; } ax = [.1, .1, 1]; for (let s = 0; s < 30; s++) ax = norm([0, 1, 2].map(a => C[3 * a] * ax[0] + C[3 * a + 1] * ax[1] + C[3 * a + 2] * ax[2])); }
        P = mean.map((x, j) => x - ax[j] * 6000);
      }
      const b1 = norm(cross(ax, Math.abs(ax[1]) < .8 ? [0, 1, 0] : [1, 0, 0])), b2 = cross(ax, b1); let lo = 1e9, hi = -1e9;
      for (let i = 0; i < p.n; i++) { const t = [0, 1, 2].reduce((s, j) => s + (m(4 * i + j) - P[j]) * ax[j], 0); lo = Math.min(lo, t); hi = Math.max(hi, t); }
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      const vb = (data, loc, size, type, stride, off) => { gl.vertexAttribPointer(loc, size, type, true, stride, off); gl.enableVertexAttribArray(loc); };
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(buf, base + p.v, p.n * 8), gl.STATIC_DRAW); vb(0, 0, 3, gl.UNSIGNED_SHORT, 8, 0); vb(0, 1, 1, gl.UNSIGNED_BYTE, 8, 6);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, q, gl.STATIC_DRAW); vb(0, 2, 3, gl.BYTE, 4, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
      const s = (num * 37 % 11) / 11 - .5, muscle = !!BODY_PARTS[k];
      parts[k] = { k, vao, t: p.t, lo: p.lo, hi: p.hi, id: muscle ? num++ : 0, P, ax, b1, b2, T: [info.o ? 0 : lo, info.o ? hi : hi - lo, (lo + hi) / 2], fan: !!info.o,
        kind: muscle || k.startsWith('x_') ? 0 : k === 'haut' || k === 'ohr' ? 2 : k === 'auge' ? 4 : k === 'haar' || k === 'braue' ? 3 : 1,
        col: muscle || k.startsWith('x_') ? [.43 + s * .07, .068 + s * .02, .052 + s * .015] : { haut: [.60, .36, .255], ohr: [.60, .34, .25], haar: [.055, .035, .025], braue: [.05, .03, .02], auge: [.75, .75, .72], k_knochen: [.66, .58, .44] }[k] || [.62, .56, .47] };
    }
    gl.bindVertexArray(null);
  }
  async function load() {
    state = 'laden';
    try {
      cv = document.createElement('canvas'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Drehbarer Körper. Alle Muskeln stehen auch in der Liste darunter.');
      gl = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' });
      if (!gl) throw new Error('kein WebGL2');
      let buf;
      if (window.BODY_BIN) buf = Uint8Array.from(atob(window.BODY_BIN), c => c.charCodeAt(0)).buffer;
      else { const r = await fetch('body.bin'); if (!r.ok) throw new Error('Datei ' + r.status); buf = await r.arrayBuffer(); }
      build(buf); gestures(); state = 'bereit';
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); state = 'aus'; cv.remove(); parts = pickFb = null; setTimeout(() => { if (document.querySelector('#body3d')) mount(document); }, 300); });
    } catch (e) { console.error(e); state = 'fehler'; }
  }

  /* ---------- Zeichnen ---------- */
  function drawPart(p, o) {
    gl.bindVertexArray(p.vao);
    gl.uniform3fv(U.uCol, p.col); gl.uniform3fv(U.uP, p.P); gl.uniform3fv(U.uAx, p.ax); gl.uniform3fv(U.uB1, p.b1); gl.uniform3fv(U.uB2, p.b2); gl.uniform3fv(U.uT, p.T);
    gl.uniform1f(U.uKind, p.kind); gl.uniform1f(U.uFan, p.fan ? 1 : 0); gl.uniform1f(U.uMix, o.mix || 0); gl.uniform1f(U.uDim, o.dim || 0); gl.uniform1f(U.uAlpha, o.alpha ?? 1); gl.uniform1f(U.uCut, o.cut ? 1 : 0);
    gl.uniform3fv(U.uHi, o.hi || HUES[0]); gl.uniform4f(U.uId, (o.id || 0) / 255, 0, 0, o.pick ? 1 : 0);
    for (const s of [1, -1]) { gl.uniform1f(U.uMir, s); if (o.pick) gl.uniform4f(U.uId, (o.id || 0) / 255, s > 0 ? 0 : 1, 0, 1); gl.drawElements(gl.TRIANGLES, p.t, gl.UNSIGNED_SHORT, 0); }
  }
  function setup(w, h) { const m = matrices(); gl.viewport(0, 0, w, h); gl.useProgram(prog); gl.uniformMatrix4fv(U.uVP, false, m.vp); gl.uniform3fv(U.uEye, m.eye); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); }
  const covering = () => new Set(sel.p ? BODY_PARTS[sel.p][5].over || [] : []);
  function draw() {
    queued = false; if (state !== 'bereit' || !cv.isConnected) return;
    const dpr = Math.min(devicePixelRatio || 1, 2.5), w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr); if (!w || !h) return;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    if (anim) { const t = Math.min(1, (performance.now() - anim.t0) / anim.ms), e = 1 - (1 - t) ** 3; for (const k in anim.to) cam[k] = anim.from[k] + (anim.to[k] - anim.from[k]) * e; if (t < 1) redraw(); else anim = null; }
    else if (Math.abs(spin.x) + Math.abs(spin.y) > .0006 && !ptr.size) { turn(spin.x, spin.y); spin.x *= .93; spin.y *= .93; redraw(); }
    setup(w, h);
    const accent = HUES[0], group = sel.g ? BODY_GROUPS[sel.g][2] : [], cover = covering(), any = !!(sel.g || sel.p);
    if (skin) { for (const k of ['haut', 'ohr', 'haar', 'braue', 'auge']) drawPart(parts[k], { hi: accent }); return; }
    for (const p of Object.values(parts)) {
      if (cover.has(p.k)) continue;
      const i = group.indexOf(p.k), on = sel.p ? p.k === sel.p : i >= 0;
      drawPart(p, { cut: true, hi: HUES[(sel.p ? 0 : Math.max(0, i)) % HUES.length], mix: on ? (sel.p ? .8 : .62) : 0, dim: any && !on ? (p.kind >= 2 ? .55 : .8) : 0 });
    }
    if (cover.size) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); for (const k of cover) if (parts[k] && k !== 'k_knochen') drawPart(parts[k], { alpha: .07, dim: .6 }); gl.depthMask(true); gl.disable(gl.BLEND); }
  }
  function redraw() { if (!queued) { queued = true; requestAnimationFrame(draw); } }

  // Muskel unter dem Finger; trifft er nur Knochen oder den Rand, zählt der nächste Muskel im Umkreis
  function pick(cx, cy) {
    const S = 1, w = Math.max(1, Math.round(cv.clientWidth * S)), h = Math.max(1, Math.round(cv.clientHeight * S));
    if (!pickFb || pickFb.w !== w || pickFb.h !== h) {
      if (pickFb) { gl.deleteFramebuffer(pickFb.fb); gl.deleteRenderbuffer(pickFb.c); gl.deleteRenderbuffer(pickFb.d); }
      const fb = gl.createFramebuffer(), c = gl.createRenderbuffer(), d = gl.createRenderbuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.bindRenderbuffer(gl.RENDERBUFFER, c); gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c);
      gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d); pickFb = { fb, c, d, w, h };
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, pickFb.fb); setup(w, h);
    const cover = covering();
    for (const p of Object.values(parts)) if (!cover.has(p.k) && (p.id || p.k === 'haut' || p.k === 'k_knochen')) drawPart(p, { pick: true, id: p.id, cut: true });
    const r = 22, x0 = Math.round(cx * S) - r, y0 = h - 1 - Math.round(cy * S) - r, n = 2 * r + 1, px = new Uint8Array(n * n * 4); gl.readPixels(x0, y0, n, n, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.FRAMEBUFFER, null); redraw();
    let best = null, bd = 1e9; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = 4 * (j * n + i), d = (i - r) ** 2 + (j - r) ** 2; if (px[q] && d < bd && d <= r * r) { bd = d; best = [px[q], px[q + 1]]; } }
    if (!best) return null;
    const side = best[1] ? 1 : -1; if (best[0] >= 250) return { extra: ['kopf', 'hand', 'fuss'][best[0] - 250], side };
    return { part: Object.values(parts).find(p => p.id === best[0]).k, side };
  }

  /* ---------- Kamera und Gesten ---------- */
  const turn = (dx, dy) => { cam.yaw += dx * (Math.cos(cam.pitch) < 0 ? -1 : 1); cam.pitch += dy; };
  function fly(to, ms = 520) {
    for (const k of ['yaw', 'pitch']) if (to[k] !== undefined) { const T = 2 * Math.PI; to[k] += Math.round((cam[k] - to[k]) / T) * T; }
    spin.x = spin.y = 0; anim = { from: { ...cam }, to, t0: performance.now(), ms: matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : ms }; redraw();
  }
  function focus(keys, side, yaw, up = 5) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const k of keys) for (let j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], parts[k].lo[j]); hi[j] = Math.max(hi[j], parts[k].hi[j]); }
    const mid = hi[0] > -25, c = lo.map((x, j) => (x + hi[j]) / 2), h = hi[2] - lo[2], w = mid ? -2 * lo[0] : Math.max(hi[0] - lo[0], hi[1] - lo[1]), asp = cv.clientWidth / cv.clientHeight || 1;
    const to = { x: mid ? 0 : c[0] * (side < 0 ? 1 : -1), y: c[2] - 828, z: -(c[1] + 85), d: Math.max(620, Math.max(h, w / asp) * 1.45 / (2 * Math.tan(FOV / 2)) + 120) };
    if (yaw !== undefined) { to.yaw = (side < 0 ? yaw : -yaw) * RAD; to.pitch = up * RAD; }
    fly(to);
  }
  const ptr = new Map(); let start = null, multi = false;
  function gestures() {
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.clientWidth / r.width, (e.clientY - r.top) * cv.clientHeight / r.height]; };
    const two = () => { const [a, b] = [...ptr.values()]; return { d: Math.hypot(a[0] - b[0], a[1] - b[1]), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }; };
    const zoom = f => { cam.d = Math.min(5200, Math.max(330, cam.d * f)); redraw(); };
    cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch {} anim = null; spin.x = spin.y = 0; ptr.set(e.pointerId, pos(e)); if (ptr.size === 1) { multi = false; start = { p: pos(e), t: performance.now(), moved: false }; } else multi = true; });
    cv.addEventListener('pointermove', e => {
      const o = ptr.get(e.pointerId); if (!o) return; const n = pos(e);
      if (ptr.size === 1) {
        if (!start.moved && Math.hypot(n[0] - start.p[0], n[1] - start.p[1]) < 7) return;
        start.moved = true; const k = Math.min(.0095, .0032 + cam.d * 2e-6), dx = (n[0] - o[0]) * k, dy = (n[1] - o[1]) * k; turn(dx, dy); spin.x = spin.x * .5 + dx * .5; spin.y = spin.y * .5 + dy * .5; start.last = performance.now(); ptr.set(e.pointerId, n);
      } else if (ptr.size === 2) { // zoomen und verschieben
        const a = two(); ptr.set(e.pointerId, n); const b = two(), { R } = matrices(), s = 2 * cam.d * Math.tan(FOV / 2) / cv.clientHeight, mx = -(b.x - a.x) * s, my = (b.y - a.y) * s;
        cam.x += R[0] * mx + R[1] * my; cam.y += R[4] * mx + R[5] * my; cam.z += R[8] * mx + R[9] * my; cam.x = Math.max(-350, Math.min(350, cam.x)); cam.y = Math.max(-850, Math.min(850, cam.y)); cam.z = Math.max(-200, Math.min(200, cam.z)); if (a.d > 5 && b.d > 5) zoom(a.d / b.d);
      }
      redraw();
    });
    const up = e => { const p = ptr.get(e.pointerId); ptr.delete(e.pointerId); if (!p) return; if (e.type === 'pointerup' && !multi && !start.moved && performance.now() - start.t < 600) tap(...p); if (!start.last || performance.now() - start.last > 60) spin.x = spin.y = 0; redraw(); };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', e => { e.preventDefault(); anim = null; zoom(Math.exp(e.deltaY * .001)); }, { passive: false });
    for (const t of ['touchstart', 'touchmove', 'gesturestart']) cv.addEventListener(t, e => e.preventDefault(), { passive: false }); // iOS soll weder scrollen noch die Seite zoomen
    new ResizeObserver(redraw).observe(cv);
  }

  /* ---------- Auswahl ---------- */
  function tap(x, y) {
    const h = pick(x, y); if (!h) { if (sel.g || sel.extra) choose({}); return; }
    if (h.extra) return choose({ extra: h.extra, side: h.side });
    const g = groupOf(h.part), many = BODY_GROUPS[g][2].length > 1;
    choose(!many || sel.g === g ? { g, p: h.part, side: h.side } : { g, hit: h.part, side: h.side });
  }
  // turnTo: zur passenden Seite drehen (Auswahl aus der Liste)
  function choose(s, turnTo) {
    sel = { g: null, p: null, hit: null, extra: null, side: sel.side, ...s };
    if (sel.g && BODY_GROUPS[sel.g][2].length === 1) sel.p = BODY_GROUPS[sel.g][2][0];
    if (state === 'bereit') {
      if (sel.g) { skin = false; const ps = BODY_GROUPS[sel.g][2], deep = sel.p && BODY_PARTS[sel.p][5].over; focus(sel.p ? [sel.p] : ps, sel.side, turnTo || deep ? BODY_PARTS[sel.p || ps[0]][4] : undefined, sel.p && BODY_PARTS[sel.p][5].up); }
      redraw();
    }
    panel(); if (turnTo) document.querySelector('#main').scrollTop = 0;
  }

  /* ---------- Anzeige ---------- */
  const dot = i => `<i class="hue" style="background:rgb(${HUES[i % HUES.length].map(x => Math.round(x * 255)).join(',')})"></i>`;
  const row = (attr, name, small, lead = '') => `<li><button class="pickrow" data-act="bodysel" ${attr}><span>${lead}${name}${small ? `<small>${small}</small>` : ''}</span></button></li>`;
  function exCard(id, i) {
    const e = exById(id);
    return `<li><a href="#uebung/${enc(id)}/koerper"><span><strong>${i + 1}. ${esc(e.name)}</strong><small>${esc(e.move[0])}</small><small>Spüren: ${esc(e.feel)}</small></span></a></li>`;
  }
  function content() {
    if (sel.extra) { const [n, t, g] = BODY_EXTRA[sel.extra]; return `<h2>${n}</h2><p>${t}</p><button class="btn quiet" data-act="bodysel" data-g="${g}">${BODY_GROUPS[g][0]} ansehen</button>` + groups(); }
    if (sel.p) {
      const [n, latin, fn, ex, , o] = BODY_PARTS[sel.p], ps = BODY_GROUPS[sel.g][2];
      return `${ps.length > 1 ? `<button class="link" data-act="bodysel" data-g="${sel.g}">‹ ${BODY_GROUPS[sel.g][0]}</button>` : ''}<h2 class="mname">${n}</h2><p class="muted small">${latin}</p><p>${fn}</p>
        ${o.over ? '<p class="muted small">Er liegt ganz oder teilweise unter anderen Muskeln. Diese sind im Bild durchsichtig.</p>' : ''}
        <h2>Zwei Übungen dafür</h2><ul class="list exs">${ex.map(exCard).join('')}</ul>
        <p class="muted small" style="margin-top:8px">Ganz allein lässt sich kaum ein Muskel trainieren. Diese beiden treffen ihn besonders gut.</p>
        <button class="btn quiet" data-act="bodysel">Anderen Muskel wählen</button>`;
    }
    if (sel.g) {
      const [n, t, ps] = BODY_GROUPS[sel.g], order = sel.hit ? [sel.hit, ...ps.filter(p => p !== sel.hit)] : ps;
      return `<h2 class="mname">${n}</h2><p class="muted small">${t}</p><h2>Welcher Teil genau?</h2><p class="muted small">Tippe im Bild auf eine Farbe oder wähle hier.</p>
        <ul class="list">${order.map(p => row(`data-g="${sel.g}" data-p="${p}"`, BODY_PARTS[p][0], [p === sel.hit ? '<b class="best">Hier hast du getippt</b>' : '', BODY_PARTS[p][5].over && p !== sel.hit ? 'liegt tiefer' : ''].filter(Boolean).join(', '), dot(ps.indexOf(p)))).join('')}</ul><p></p>
        <button class="btn quiet" data-act="bodysel">Anderen Muskel wählen</button>`;
    }
    return groups();
  }
  const groups = () => `<h2>Muskelgruppen</h2><ul class="list">${Object.entries(BODY_GROUPS).map(([g, [n, t, ps]]) => row(`data-g="${g}"`, n, t || BODY_PARTS[ps[0]][1])).join('')}</ul><p class="muted small" style="margin-top:14px">${BODY_CREDIT}</p>`;
  function panel() {
    const el = document.querySelector('#bodypanel'); if (!el) return;
    el.innerHTML = content();
    const name = sel.p ? BODY_PARTS[sel.p][0] : sel.g ? BODY_GROUPS[sel.g][0] : sel.extra ? BODY_EXTRA[sel.extra][0] : '';
    document.querySelector('#bodyname').innerHTML = name ? `<strong>${name}</strong>${sel.hit && !sel.p ? `<small>${BODY_PARTS[sel.hit][0]}</small>` : ''}` : '<small>Drehen mit einem Finger, Zoomen mit zwei. Tippe auf einen Muskel.</small>';
    document.querySelectorAll('[data-act=bodyskin]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.k === 'haut') === skin));
  }
  const html = () => `<h1>Körper</h1><div class="body3d" id="body3d"><div id="bodyname" aria-live="polite"></div><p class="wait muted">Körper wird geladen …</p>
      <div class="bodybtns"><button data-act="bodyzoom" data-k=".72" aria-label="Näher heran">+</button><button data-act="bodyzoom" data-k="1.39" aria-label="Weiter weg">−</button></div></div>
    <div class="bodybar"><div class="seg" role="group" aria-label="Darstellung"><button data-act="bodyskin" data-k="haut">Haut</button><button data-act="bodyskin" data-k="muskel">Muskeln</button></div>
      <div class="seg" role="group" aria-label="Ansicht"><button data-act="bodyview" data-k="0">Vorn</button><button data-act="bodyview" data-k="180">Hinten</button></div></div><div id="bodypanel"></div>`;
  async function mount(root) {
    const box = root.querySelector('#body3d'); if (!box) return; panel();
    if (state === 'aus') await load(); else if (state === 'laden') return;
    const now = document.querySelector('#body3d'), wait = now?.querySelector('.wait'); if (!now) return;
    if (state === 'bereit') { wait?.remove(); now.prepend(cv); redraw(); }
    else if (wait) wait.textContent = 'Die 3D-Ansicht konnte nicht geladen werden. Die Muskeln kannst du unten in der Liste wählen.';
  }
  const actions = {
    bodysel(el) { const { g, p } = el.dataset; choose(g ? { g, p: p || null } : {}, !!g); if (!g) { if (state === 'bereit') fly({ ...HOME, yaw: cam.yaw, pitch: HOME.pitch }); document.querySelector('#main').scrollTop = 0; } },
    bodyskin(el) { skin = el.dataset.k === 'haut'; if (skin && (sel.g || sel.extra)) choose({}); else panel(); redraw(); },
    bodyview(el) { if (state === 'bereit') fly({ ...HOME, yaw: +el.dataset.k * RAD, pitch: 0 }); },
    bodyzoom(el) { if (state === 'bereit') fly({ d: Math.min(5200, Math.max(330, cam.d * +el.dataset.k)) }, 220); }
  };
  return { html, mount, actions, choose, pick, get info() { return { state, sel, skin, cam, parts, cv }; }, set cam(c) { cam = { ...cam, ...c }; anim = null; redraw(); }, draw };
})();
