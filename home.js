'use strict';
/* Übungen für daheim mit Körpergewicht oder Kettlebell.
   home: 'kg' = Körpergewicht, 'kb' = Kettlebell. hold: true = es zählen Sekunden. side: true = Angaben gelten pro Seite. */
{
  const X = (home, id, name, muscle, hits, t, more = {}) => OPTIONAL_EXERCISES.push({
    id, name, muscle, hits, ...t, home, step: home === 'kb' ? 4 : 1, optional: true, spec: true, ...(home === 'kg' ? { extra: true } : {}),
    breath: 'Bei der Anstrengung ausatmen, beim Zurückführen einatmen.', ...more
  });
  const HOLD = { hold: true, breath: 'Ruhig weiteratmen, nicht die Luft anhalten.' }, SIDE = { side: true };

  /* ---------- Körpergewicht ---------- */
  X('kg', 'kniebeuge', 'Kniebeuge', 'Oberschenkel, Gesäß', { quad: 1, gesaess: 1 }, {
    start: ['Füße etwa schulterbreit, Zehen leicht nach außen.', 'Brust aufrecht, Bauch leicht anspannen, Arme locker.'],
    move: ['Das Gesäß nach hinten unten schieben, als wolltest du dich auf einen Stuhl setzen.', 'Die Arme zum Ausgleich nach vorn heben.', 'Die Knie zeigen in Richtung der Zehen, die Fersen bleiben am Boden.'],
    end: ['Die Oberschenkel sind etwa waagerecht, oder so tief, wie der Rücken gerade bleibt.'],
    back: ['Über den ganzen Fuß hochdrücken, bis Hüfte und Knie gestreckt sind.', 'Leichter: auf einen Stuhl setzen und wieder aufstehen. Schwerer: in 4 Sekunden senken und unten 2 Sekunden halten.'],
    feel: 'Vorderseite der Oberschenkel und Gesäß.', avoid: ['Knie fallen nach innen.', 'Fersen heben ab.', 'Der untere Rücken wird rund.'] , breath: 'Beim Senken einatmen, beim Aufstehen ausatmen.' });
  X('kg', 'ausfallschritt', 'Ausfallschritt nach hinten', 'Oberschenkel, Gesäß', { quad: 1, gesaess: 1, ham: .5 }, {
    start: ['Aufrecht stehen, Füße hüftbreit.', 'Bei Bedarf eine Hand an die Wand legen.'],
    move: ['Mit einem Bein einen großen Schritt nach hinten machen und auf dem Fußballen aufsetzen.', 'Beide Knie beugen, das Gewicht bleibt auf dem vorderen Fuß.'],
    end: ['Das hintere Knie ist knapp über dem Boden, der vordere Oberschenkel etwa waagerecht.', 'Der Oberkörper bleibt aufrecht oder leicht vorgeneigt.'],
    back: ['Über die vordere Ferse hochdrücken und das hintere Bein wieder nach vorn holen.', 'Erst alle Wiederholungen einer Seite, dann wechseln.'],
    feel: 'Oberschenkel und Gesäß des vorderen Beins.', avoid: ['Der Schritt ist zu kurz, die vordere Ferse hebt ab.', 'Das vordere Knie kippt nach innen.', 'Sich mit dem hinteren Bein abstoßen.'], breath: 'Beim Senken einatmen, beim Aufstehen ausatmen.' }, SIDE);
  X('kg', 'bulgarisch', 'Einbeinige Kniebeuge am Stuhl', 'Oberschenkel, Gesäß', { quad: 1, gesaess: 1 }, {
    start: ['Einen stabilen Stuhl an die Wand stellen, damit er nicht rutscht.', 'Einen großen Schritt davor stehen und einen Fußrücken hinten auf die Sitzfläche legen.', 'Zum Balancieren eine Hand an die Wand legen.'],
    move: ['Das vordere Knie beugen und die Hüfte gerade nach unten senken.', 'Fast das ganze Gewicht liegt auf dem vorderen Bein.'],
    end: ['Der vordere Oberschenkel ist etwa waagerecht, die Ferse steht fest.'],
    back: ['Über die vordere Ferse hochdrücken.', 'Beginne ohne Zusatzgewicht. Die Übung ist deutlich schwerer als ein Ausfallschritt.'],
    feel: 'Oberschenkel und Gesäß des vorderen Beins.', avoid: ['Zu nah am Stuhl stehen.', 'Das vordere Knie kippt nach innen.', 'Sich mit dem hinteren Fuß hochdrücken.'], breath: 'Beim Senken einatmen, beim Aufstehen ausatmen.' }, SIDE);
  X('kg', 'beckenheben', 'Beckenheben am Boden', 'Gesäß, Oberschenkel hinten', { gesaess: 1, ham: .5 }, {
    start: ['Auf den Rücken legen, Knie gebeugt, Füße hüftbreit nah am Gesäß.', 'Arme liegen neben dem Körper.'],
    move: ['Über die Fersen drücken und das Becken anheben.', 'Das Becken leicht nach hinten kippen, der untere Rücken bleibt lang.'],
    end: ['Schultern, Hüfte und Knie bilden eine Linie. Gesäß 1 bis 2 Sekunden fest anspannen.'],
    back: ['Langsam senken, den Boden nur kurz berühren.', 'Schwerer: mit nur einem Bein oder mit der Kettlebell auf der Hüfte.'],
    feel: 'Im Gesäß. Spürst du vor allem die Rückseite der Oberschenkel, stell die Füße näher heran.', avoid: ['Ins Hohlkreuz drücken.', 'Die Knie fallen nach außen oder innen.'] });
  X('kg', 'liegestuetz', 'Liegestütze', 'Brust, Trizeps, vordere Schulter', { brust: 1, trizeps: .5, schulterv: .5 }, {
    start: ['Hände etwas breiter als die Schultern aufsetzen, unter der Brust.', 'Der Körper ist von Kopf bis Ferse eine gerade Linie. Bauch und Gesäß anspannen.'],
    move: ['Den ganzen Körper wie ein Brett senken.', 'Die Ellbogen zeigen schräg nach hinten, etwa 45 Grad vom Körper weg.'],
    end: ['Die Brust ist eine Faustbreit über dem Boden.', 'Die Hüfte hängt nicht durch.'],
    back: ['Den Boden wegdrücken, bis die Arme fast gestreckt sind.', 'Leichter: Hände auf eine stabile Tischkante oder Treppenstufe stellen. Schwerer: Füße auf einen Stuhl stellen.'],
    feel: 'In der Brust und hinten am Oberarm.', avoid: ['Die Hüfte hängt durch oder ragt hoch.', 'Die Ellbogen stehen rechtwinklig ab.', 'Nur der Kopf geht nach unten.'], breath: 'Beim Senken einatmen, beim Hochdrücken ausatmen.' });
  X('kg', 'pike', 'Liegestütze mit hoher Hüfte', 'Schulter, Trizeps', { schulterv: 1, schulters: .5, trizeps: .5 }, {
    start: ['Aus der Liegestützposition die Füße heranlaufen, bis der Körper ein umgedrehtes V bildet.', 'Hände schulterbreit, Beine möglichst gestreckt.'],
    move: ['Die Ellbogen beugen und den Kopf schräg nach vorn zum Boden senken.', 'Die Hüfte bleibt hoch.'],
    end: ['Der Kopf ist knapp über dem Boden, etwas vor den Händen.'],
    back: ['Kräftig zurückdrücken, bis die Arme gestreckt sind.', 'Leichter: Hände auf eine stabile Erhöhung stellen und nur den halben Weg gehen.'],
    feel: 'Vorn und seitlich an der Schulter.', avoid: ['Die Hüfte sinkt ab, dann wird es ein normaler Liegestütz.', 'Den Kopf ungebremst zum Boden fallen lassen.'], breath: 'Beim Senken einatmen, beim Hochdrücken ausatmen.' });
  X('kg', 'tischrudern', 'Rudern am Tisch', 'Mittlerer und breiter Rücken, Bizeps', { ruecken: 1, lat: .5, bizeps: .5, schulterh: .5 }, {
    start: ['Nimm nur einen schweren, stabilen Tisch, der nicht kippt oder rutscht. Teste ihn vorher vorsichtig mit wenig Gewicht. Glastische und Klapptische sind ungeeignet.', 'Unter den Tisch legen, Kopf vor der Tischkante, und die Kante schulterbreit greifen.', 'Der Körper ist gestreckt, die Fersen stehen am Boden.'],
    move: ['Schulterblätter nach hinten unten ziehen.', 'Dann die Brust zur Tischkante ziehen, die Ellbogen laufen nah am Körper nach hinten.'],
    end: ['Die Brust ist knapp unter der Kante. Eine Sekunde halten.'],
    back: ['In 2 bis 3 Sekunden senken, bis die Arme gestreckt sind.', 'Leichter: Knie beugen und die Füße flach aufstellen. Hast du keinen passenden Tisch, nimm das Rudern mit der Kettlebell.'],
    feel: 'Zwischen den Schulterblättern und seitlich am Rücken.', avoid: ['Die Hüfte hängt durch.', 'Schultern zu den Ohren ziehen.', 'Ein wackeliger Tisch.'], breath: 'Beim Ziehen ausatmen, beim Senken einatmen.' });
  X('kg', 'stuhldips', 'Dips am Stuhl', 'Trizeps, vordere Schulter', { trizeps: 1, schulterv: .5 }, {
    start: ['Einen stabilen Stuhl an die Wand stellen.', 'Mit dem Rücken davor, die Hände neben der Hüfte an die Sitzkante. Das Gesäß ist knapp vor dem Stuhl.', 'Die Schultern nach unten ziehen.'],
    move: ['Die Ellbogen nach hinten beugen und den Körper dicht am Stuhl senken.'],
    end: ['Die Ellbogen sind höchstens 90 Grad gebeugt.', 'Umkehren, bevor es vorn in der Schulter zieht.'],
    back: ['Hochdrücken, bis die Arme fast gestreckt sind.', 'Leichter: Knie stärker beugen und mit den Beinen helfen.'],
    feel: 'Hinten am Oberarm.', avoid: ['Zu tief gehen.', 'Die Schultern rollen nach vorn oder wandern zu den Ohren.', 'Weit weg vom Stuhl senken.'], breath: 'Beim Senken einatmen, beim Hochdrücken ausatmen.' });
  X('kg', 'crunch', 'Crunches am Boden', 'Gerader Bauch', { bauch: 1 }, {
    start: ['Auf den Rücken legen, Knie gebeugt, Füße flach am Boden.', 'Fingerspitzen leicht an die Schläfen, Ellbogen zeigen nach außen.'],
    move: ['Den Oberkörper Wirbel für Wirbel einrollen, als wolltest du die Rippen zum Becken ziehen.'],
    end: ['Die Schulterblätter sind vom Boden gelöst, der untere Rücken bleibt liegen. Eine Sekunde anspannen.'],
    back: ['In 2 bis 3 Sekunden abrollen, den Kopf nicht ganz ablegen.'],
    feel: 'Vorn am Bauch.', avoid: ['Mit den Händen am Kopf ziehen.', 'Mit Schwung hochreißen.'] });
  X('kg', 'superman', 'Rückenheben am Boden', 'Unterer Rücken, Gesäß', { unterruecken: 1, gesaess: .5 }, {
    start: ['Auf den Bauch legen, Arme nach vorn gestreckt.', 'Der Blick geht zum Boden.'],
    move: ['Gesäß und Rücken anspannen, dann Arme, Brust und Beine gleichzeitig ein Stück anheben.'],
    end: ['Brust und Oberschenkel sind knapp vom Boden gelöst. 2 bis 3 Sekunden halten.'],
    back: ['Langsam ablegen.', 'Leichter: nur einen Arm und das gegenüberliegende Bein heben.'],
    feel: 'Entlang der unteren Wirbelsäule und im Gesäß.', avoid: ['Ruckartig hochreißen.', 'Den Kopf in den Nacken legen.', 'So hoch gehen, dass es im Rücken drückt.'] });

  /* ---------- Kettlebell ---------- */
  X('kb', 'kbgoblet', 'Goblet Squat', 'Oberschenkel, Gesäß', { quad: 1, gesaess: 1, bauch: .5 }, {
    start: ['Die Kettlebell mit beiden Händen seitlich am Griff vor der Brust halten, dicht am Körper.', 'Füße etwa schulterbreit, Zehen leicht nach außen.'],
    move: ['Bauch anspannen und die Hüfte nach hinten unten senken.', 'Die Knie zeigen in Richtung der Zehen.'],
    end: ['Die Oberschenkel sind mindestens etwa waagerecht, die Ellbogen zeigen zwischen die Knie.', 'Der Oberkörper bleibt aufrecht.'],
    back: ['Über den ganzen Fuß hochdrücken, die Kettlebell bleibt an der Brust.'],
    feel: 'Vorderseite der Oberschenkel, Gesäß und Bauch.', avoid: ['Die Kettlebell wandert nach vorn.', 'Der untere Rücken wird rund.', 'Fersen heben ab.'], breath: 'Oben einatmen und Bauch anspannen, beim Aufstehen ausatmen.' });
  X('kb', 'kbkreuzheben', 'Kreuzheben mit Kettlebell', 'Gesäß, Oberschenkel hinten, unterer Rücken', { gesaess: 1, ham: 1, unterruecken: .5 }, {
    start: ['Die Kettlebell steht zwischen den Füßen, auf Höhe der Knöchel.', 'Hüfte nach hinten schieben, Knie leicht beugen, den Griff mit beiden Händen fassen.', 'Der Rücken ist gerade, die Schultern sind tief.'],
    move: ['Den Boden wegdrücken und die Hüfte nach vorn strecken.', 'Die Kettlebell bleibt dicht am Körper.'],
    end: ['Aufrecht stehen, Gesäß fest, Rippen unten. Nicht nach hinten lehnen.'],
    back: ['Die Hüfte wieder nach hinten schieben und die Kettlebell kontrolliert abstellen.', 'Lerne diese Übung vor dem Kettlebell-Schwung.'],
    feel: 'Gesäß und Rückseite der Oberschenkel.', avoid: ['Der Rücken wird rund.', 'Aus den Armen ziehen.', 'Eine Kniebeuge daraus machen.'], breath: 'Unten einatmen und Bauch anspannen, beim Aufrichten ausatmen.' });
  X('kb', 'kbschwung', 'Kettlebell-Schwung', 'Gesäß, Oberschenkel hinten, Ausdauer', { gesaess: 1, ham: 1, unterruecken: .5 }, {
    start: ['Sorge für freien Platz nach vorn und trockene Hände.', 'Die Kettlebell steht eine Fußlänge vor dir. Hüfte zurück, Rücken gerade, mit beiden Händen greifen.', 'Die Kettlebell nach hinten zwischen die Beine schwingen, die Unterarme berühren die Oberschenkel.'],
    move: ['Die Hüfte kräftig nach vorn strecken. Der Schwung kommt aus Gesäß und Beinen, nicht aus den Armen.', 'Die Arme bleiben lang und führen nur.'],
    end: ['Du stehst aufrecht, Gesäß und Bauch sind fest. Die Kettlebell schwebt höchstens auf Brusthöhe.'],
    back: ['Die Kettlebell fallen lassen und erst spät die Hüfte nach hinten schieben.', 'Am Ende die Kettlebell zwischen den Beinen auspendeln lassen und abstellen.'],
    feel: 'Gesäß und Rückseite der Oberschenkel. Spürst du vor allem den unteren Rücken, hör auf und übe das Kreuzheben.', avoid: ['Eine Kniebeuge statt einer Hüftbewegung machen.', 'Die Kettlebell mit den Armen hochziehen.', 'Oben ins Hohlkreuz lehnen.', 'Mit rundem Rücken schwingen.'], breath: 'Beim Hochschwingen kurz und kräftig ausatmen, beim Zurückschwingen einatmen.' });
  X('kb', 'kbrudern', 'Einarmiges Rudern mit Kettlebell', 'Breiter und mittlerer Rücken, Bizeps', { lat: 1, ruecken: 1, bizeps: .5, schulterh: .5 }, {
    start: ['Eine Hand auf einen stabilen Stuhl stützen, die Füße in Schrittstellung.', 'Der Oberkörper ist weit vorgeneigt, der Rücken gerade.', 'Die Kettlebell hängt am langen Arm unter der Schulter.'],
    move: ['Das Schulterblatt nach hinten ziehen, dann den Ellbogen nah am Körper in Richtung Hüfte führen.'],
    end: ['Die Kettlebell ist neben der unteren Rippe, der Ellbogen etwas über dem Rücken. Eine Sekunde halten.'],
    back: ['In 2 bis 3 Sekunden senken, bis der Arm lang ist.'],
    feel: 'Seitlich am Rücken und zwischen den Schulterblättern.', avoid: ['Den Oberkörper aufdrehen.', 'Die Schulter zum Ohr ziehen.', 'Mit Schwung reißen.'], breath: 'Beim Ziehen ausatmen, beim Senken einatmen.' }, SIDE);
  X('kb', 'kbbankdruecken', 'Bodendrücken mit Kettlebell', 'Brust, Trizeps', { brust: 1, trizeps: .5, schulterv: .5 }, {
    start: ['Seitlich neben die Kettlebell legen, sie mit beiden Händen greifen und auf den Rücken rollen.', 'Knie gebeugt, Füße am Boden. Der Oberarm liegt etwa 45 Grad vom Körper, der Unterarm steht senkrecht.', 'Die Kugel liegt außen am Unterarm, das Handgelenk ist gerade.'],
    move: ['Die Kettlebell gerade nach oben drücken, die Schulter bleibt am Boden.'],
    end: ['Der Arm ist gestreckt, die Hand steht über der Schulter.'],
    back: ['In 2 bis 3 Sekunden senken, bis der Oberarm den Boden sanft berührt.', 'Zum Ablegen die zweite Hand dazunehmen und zur Seite rollen.'],
    feel: 'In der Brust und hinten am Oberarm.', avoid: ['Das Handgelenk knickt ab.', 'Den Ellbogen auf den Boden fallen lassen.', 'Die Kettlebell über das Gesicht führen.'], breath: 'Beim Senken einatmen, beim Drücken ausatmen.' }, SIDE);
  X('kb', 'kbdruecken', 'Schulterdrücken mit Kettlebell', 'Schulter, Trizeps', { schulterv: 1, schulters: .5, trizeps: .5 }, {
    start: ['Aufrecht stehen, Gesäß und Bauch fest.', 'Die Kettlebell liegt vor der Schulter am Unterarm, die Faust ist unter dem Kinn, das Handgelenk gerade.'],
    move: ['Senkrecht nach oben drücken, dicht am Kopf vorbei.', 'Die Handfläche dreht sich dabei von selbst nach vorn.'],
    end: ['Der Arm ist gestreckt, der Oberarm nah am Ohr. Die Rippen bleiben unten.'],
    back: ['Kontrolliert zur Schulter zurückführen.'],
    feel: 'Vorn und seitlich an der Schulter, hinten am Oberarm.', avoid: ['Ins Hohlkreuz lehnen.', 'Das Handgelenk knickt nach hinten.', 'Mit den Beinen Schwung holen.'], breath: 'Beim Drücken ausatmen, beim Senken einatmen.' }, SIDE);
  X('kb', 'kbcurl', 'Curls mit Kettlebell', 'Bizeps, Unterarm', { bizeps: 1 }, {
    start: ['Aufrecht stehen, die Kettlebell mit beiden Händen von unten am Griff halten, Handflächen nach vorn.', 'Arme lang, Ellbogen neben dem Körper.'],
    move: ['Die Unterarme beugen, die Oberarme bleiben stehen.'],
    end: ['Die Kettlebell ist vor der oberen Brust, Bizeps fest anspannen.'],
    back: ['In 3 Sekunden senken, bis die Arme fast gestreckt sind.', 'Schwerer: mit nur einem Arm.'],
    feel: 'Vorn am Oberarm.', avoid: ['Mit dem Oberkörper Schwung holen.', 'Die Ellbogen wandern weit nach vorn.'] });
  X('kb', 'kbdrehen', 'Rumpfdrehen mit Kettlebell', 'Seitlicher Bauch, gerader Bauch', { seitbauch: 1, bauch: .5 }, {
    start: ['Auf den Boden setzen, Knie gebeugt, Fersen am Boden.', 'Den Oberkörper mit langem Rücken leicht zurücklehnen, bis der Bauch arbeitet.', 'Die Kettlebell mit beiden Händen vor dem Bauch halten.'],
    move: ['Brust und Schultern gemeinsam zu einer Seite drehen, die Kettlebell geht mit.', 'Das Becken bleibt ruhig.'],
    end: ['Die Kettlebell ist neben der Hüfte, ohne den Boden zu berühren.'],
    back: ['Langsam zur anderen Seite drehen. Jede Drehung zählt als eine Wiederholung.', 'Beginne leicht. Bei Problemen mit den Bandscheiben nimm stattdessen den Seitstütz.'],
    feel: 'Seitlich und vorn am Bauch.', avoid: ['Nur die Arme bewegen.', 'Den Rücken rund machen.', 'Mit Schwung von Seite zu Seite reißen.'], breath: 'Bei jeder Drehung ausatmen, in der Mitte einatmen.' });
  X('kb', 'kbtragen', 'Koffertragen', 'Seitlicher Bauch, Griff, Haltung', { seitbauch: 1 }, {
    start: ['Die Kettlebell steht neben einem Fuß. Mit geradem Rücken wie einen Koffer anheben.', 'Schultern waagerecht, Bauch fest.'],
    move: ['Langsam und aufrecht gehen, in der Wohnung auch auf der Stelle oder in kleinen Runden.', 'Der Körper kippt nicht zur Seite der Kettlebell.'],
    end: ['Gehe, bis die Zeit um ist oder deine Haltung nachlässt.'],
    back: ['Die Kettlebell mit geradem Rücken abstellen und die Seite wechseln.'],
    feel: 'Seitlich am Bauch auf der freien Seite und im Unterarm.', avoid: ['Zur Seite lehnen.', 'Die Schulter hängen lassen.', 'Zu schnell gehen.'] }, { ...HOLD, ...SIDE });

  // Übungen aus dem Körper-Bereich, die auch daheim gehen
  for (const e of OPTIONAL_EXERCISES) {
    if (['plank', 'seitstuetz', 'wadeneinbein'].includes(e.id)) Object.assign(e, { home: 'kg', extra: true, ...(e.id === 'plank' ? {} : { side: true }) });
    // Halteübungen haben ein eigenes Feld für Sekunden, der alte Hinweis entfällt
    for (const k of ['start', 'move', 'end', 'back']) e[k] = e[k].map(x => { const y = x.replace(/ ?Trage als Wiederholungen die Sekunden ein\./, ''); if (y !== x) e.hold = true; return y; }).filter(Boolean);
  }
}
const HOME_LATE = ['plank', 'seitstuetz', 'wadeneinbein']; // stehen in der Liste am Ende
const HOME_KINDS = { alle: 'Alle', kg: 'Körpergewicht', kb: 'Kettlebell' };
// Fertige Trainings für daheim. Sie zählen nicht zum Wechsel im eigenen Plan.
const HOME_WORKOUTS = [
  { id: 'hz-kg', name: 'Zuhause: Körpergewicht', text: 'Ganzer Körper, ohne Geräte. Nötig ist nur ein stabiler Tisch', ex: [['kniebeuge', 3], ['liegestuetz', 3], ['tischrudern', 3], ['ausfallschritt', 2], ['beckenheben', 2], ['superman', 2], ['plank', 2]] },
  { id: 'hz-kb', name: 'Zuhause: Kettlebell', text: 'Ganzer Körper mit einer Kettlebell', ex: [['kbgoblet', 3], ['kbrudern', 3], ['kbbankdruecken', 3], ['kbkreuzheben', 3], ['kbdruecken', 2], ['kbtragen', 2]] },
  { id: 'hz-kurz', name: 'Zuhause: Kurz', text: 'Wenn wenig Zeit ist, mit Kettlebell', ex: [['kbgoblet', 2], ['liegestuetz', 2], ['kbrudern', 2], ['plank', 2]] }
].map(w => ({ ...w, home: true, ex: w.ex.map(([id, n]) => ({ id, n })) }));
