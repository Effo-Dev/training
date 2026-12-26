'use strict';
// Zielübungen für einzelne Muskeln. Sie erscheinen im Körper-Bereich und erst nach dem Aufnehmen in der Übungsliste.
// spec: true = wird von der Planbewertung nicht von selbst vorgeschlagen.
{
  const X = (id, name, muscle, step, hits, start, move, end, back, feel, avoid, more = {}) => OPTIONAL_EXERCISES.push({
    id, name, muscle, step, hits, start, move, end, back, feel, avoid, optional: true, spec: true,
    breath: 'Bei der Anstrengung ausatmen, beim Zurückführen einatmen.', ...more
  });
  const HOLD = { extra: true, breath: 'Ruhig weiteratmen, nicht die Luft anhalten.' };

  /* Brust */
  X('schraegbank', 'Schrägbankdrücken', 'Obere Brust, vordere Schulter', 2.5, { brust: 1, schulterv: .5, trizeps: .5 },
    ['Bank auf etwa 30 Grad stellen. Steiler wandert die Arbeit in die Schulter.', 'Schulterblätter nach hinten unten ziehen, Füße fest auf den Boden.', 'Kurzhanteln oder Griffe stehen neben der oberen Brust.'],
    ['Gerade nach oben drücken, die Ellbogen etwa 45 bis 60 Grad vom Körper entfernt.'], ['Arme fast gestreckt, Hände über der oberen Brust.'],
    ['In 2 bis 3 Sekunden senken, bis die Hände neben der oberen Brust sind.'], 'Oben an der Brust, unter dem Schlüsselbein.', ['Bank zu steil stellen.', 'Schultern nach vorn schieben.']);
  X('kabelflyunten', 'Kabelzug von unten nach oben', 'Obere Brust', 2.5, { brust: 1, schulterv: .5 },
    ['Beide Rollen ganz nach unten stellen und in der Mitte einen Schritt davor stehen.', 'Handflächen nach vorn, Arme schräg unten neben den Hüften, Ellbogen leicht gebeugt.'],
    ['Hände in einem Bogen nach vorn oben zusammenführen.', 'Der Winkel im Ellbogen bleibt gleich.'], ['Die Hände treffen sich etwa auf Höhe von Brust bis Kinn. Eine Sekunde anspannen.'],
    ['Langsam zurück, bis die Hände wieder neben den Hüften sind.'], 'Oben an der Brust zum Schlüsselbein hin.', ['Aus den Armen curlen.', 'Mit dem Oberkörper Schwung holen.']);
  X('kabelflyoben', 'Kabelzug von oben nach unten', 'Untere Brust', 2.5, { brust: 1 },
    ['Beide Rollen über Schulterhöhe stellen, einen Schritt nach vorn gehen.', 'Oberkörper leicht vorneigen, Arme seitlich, Ellbogen leicht gebeugt.'],
    ['Hände in einem Bogen nach vorn unten zusammenführen.'], ['Die Hände treffen sich etwa vor dem Bauchnabel. Eine Sekunde anspannen.'],
    ['Langsam öffnen, bis die Hände etwa auf Brusthöhe sind.'], 'Unten an der Brust.', ['Aus dem Trizeps drücken.', 'Arme hinter den Körper reißen lassen.']);
  X('dips', 'Dips, vorgeneigt', 'Untere Brust, Trizeps', 2.5, { brust: 1, trizeps: 1, schulterv: .5 },
    ['Am Barren oder Gerät mit Unterstützung stützen, Arme gestreckt.', 'Oberkörper leicht nach vorn neigen, Schultern tief.'],
    ['Ellbogen beugen und den Körper kontrolliert senken, dann nach oben drücken.'], ['Oben sind die Arme fast gestreckt, die Schultern bleiben tief.'],
    ['Nur so tief gehen, bis die Oberarme etwa waagerecht sind.'], 'Unten an der Brust und hinten am Oberarm.', ['Zu tief gehen, das belastet die Schulter.', 'Schultern zu den Ohren ziehen.'], { extra: true });
  X('kabelpunch', 'Kabel nach vorn schieben', 'Sägemuskel', 2.5, {},
    ['Mit dem Rücken zum Kabelturm stehen, Rolle auf Brusthöhe, Griff in einer Hand.', 'Den Arm nach vorn strecken, die Schulter ist noch hinten.'],
    ['Nur das Schulterblatt nach vorn schieben, der Ellbogen bleibt gestreckt.'], ['Die Hand ist einige Zentimeter weiter vorn, das Schulterblatt liegt um den Brustkorb. Zwei Sekunden halten.'],
    ['Schulterblatt langsam zurückgleiten lassen.'], 'Seitlich an den Rippen unter der Achsel.', ['Den Ellbogen beugen.', 'Den Oberkörper mitdrehen.']);
  X('liegestuetzplus', 'Liegestütz mit Schulterschub', 'Sägemuskel, Brust', 2.5, { brust: .5, trizeps: .5 },
    ['Liegestützposition, Hände unter den Schultern. Leichter geht es mit den Händen auf einer Bank.', 'Körper gerade, Bauch angespannt.'],
    ['Einen Liegestütz machen und oben den Boden zusätzlich wegdrücken.'], ['Der obere Rücken ist leicht rund, die Schulterblätter sind weit auseinander. Kurz halten.'],
    ['Zuerst die Schulterblätter zusammen lassen, dann senken.'], 'Seitlich an den Rippen, dazu die Brust.', ['Hüfte durchhängen lassen.', 'Den Kopf vorschieben.'], { extra: true });

  /* Schulter */
  X('frontheben', 'Frontheben am Kabel', 'Vordere Schulter', 1, { schulterv: 1 },
    ['Rolle ganz unten, mit dem Rücken zum Kabelturm stehen.', 'Griff neben dem Oberschenkel, Ellbogen leicht gebeugt.'], ['Den Arm gerade nach vorn anheben.'],
    ['Die Hand ist auf Schulter- bis Augenhöhe.'], ['In 2 bis 3 Sekunden senken.'], 'Vorn an der Schulter.', ['Schwung holen.', 'Die Schulter hochziehen.']);
  X('kabelseitheben', 'Seitheben am Kabel', 'Seitliche Schulter', 1, { schulters: 1 },
    ['Seitlich zum Kabelturm stehen, Rolle etwa auf Höhe der Hand.', 'Griff mit der äußeren Hand nehmen, das Kabel läuft vor dem Körper.'], ['Den Arm seitlich und leicht nach vorn anheben, der Ellbogen führt.'],
    ['Die Hand ist etwa auf Schulterhöhe.'], ['In 2 bis 3 Sekunden senken, das Kabel bleibt gespannt.'], 'Seitlich an der Schulter.', ['Schulter zum Ohr ziehen.', 'Zur Seite wegkippen.']);
  X('facepull', 'Face Pull', 'Hintere Schulter, Außenrotatoren', 2.5, { schulterh: 1, ruecken: .5 },
    ['Rolle etwas über Kopfhöhe, Seil einhängen.', 'Seil mit den Daumen nach hinten greifen und einen Schritt zurückgehen.'], ['Das Seil zum Gesicht ziehen und die Enden dabei auseinanderführen.', 'Zum Schluss die Unterarme nach hinten drehen.'],
    ['Die Hände stehen neben den Ohren, die Ellbogen auf Schulterhöhe. Eine Sekunde halten.'], ['Langsam nach vorn, bis die Arme fast gestreckt sind.'], 'Hinten an der Schulter und zwischen den Schulterblättern.', ['Ins Hohlkreuz gehen.', 'Zu schwer wählen und mit dem Körper ziehen.']);
  X('aussenrotation', 'Außenrotation am Kabel', 'Untergrätenmuskel, Rotatorenmanschette', 1, {},
    ['Seitlich zum Kabelturm stehen, Rolle auf Ellbogenhöhe, Griff in der äußeren Hand.', 'Ellbogen 90 Grad gebeugt am Körper, ein gefaltetes Handtuch dazwischen.'], ['Den Unterarm nach außen drehen, der Ellbogen bleibt am Körper.'],
    ['Der Unterarm zeigt nach vorn außen, so weit es ohne Ausweichen geht.'], ['In 3 Sekunden zurück bis vor den Bauch.'], 'Hinten auf dem Schulterblatt.', ['Den Oberkörper mitdrehen.', 'Zu viel Gewicht. 12 bis 20 saubere Wiederholungen sind richtig.']);
  X('innenrotation', 'Innenrotation am Kabel', 'Unterschulterblattmuskel', 1, {},
    ['Seitlich zum Kabelturm stehen, Rolle auf Ellbogenhöhe, Griff in der inneren Hand.', 'Ellbogen 90 Grad gebeugt am Körper, der Unterarm zeigt nach außen.'], ['Den Unterarm nach innen drehen, bis er vor dem Bauch ist.'],
    ['Die Hand ist vor dem Bauchnabel, der Ellbogen noch am Körper.'], ['In 3 Sekunden zurück nach außen.'], 'Tief vorn in der Schulter und Achsel, oft nur schwach.', ['Den Ellbogen vom Körper lösen.', 'Die Schulter nach vorn kippen.']);

  /* Rücken */
  X('geradarm', 'Überzug mit gestreckten Armen', 'Breiter Rücken, großer Rundmuskel', 2.5, { lat: 1 },
    ['Rolle ganz oben, Stange oder Seil einhängen, zwei Schritte zurückgehen.', 'Oberkörper leicht vorneigen, Arme fast gestreckt nach vorn oben.'], ['Die Arme in einem Bogen nach unten ziehen, die Ellbogen bleiben fast gestreckt.'],
    ['Die Hände sind an den Oberschenkeln. Eine Sekunde anspannen.'], ['Langsam nach oben, bis die Hände etwa auf Kopfhöhe sind.'], 'Seitlich am Rücken unter der Achsel.', ['Daraus ein Trizepsdrücken machen.', 'Mit dem Oberkörper wippen.']);
  X('shrugs', 'Schulterheben', 'Oberer Trapezmuskel', 5, {},
    ['Aufrecht stehen, Kurzhanteln seitlich, Arme lang.'], ['Die Schultern gerade nach oben Richtung Ohren ziehen.'], ['So hoch wie möglich, eine bis zwei Sekunden halten.'],
    ['In 2 bis 3 Sekunden ganz nach unten lassen.'], 'Zwischen Hals und Schulter.', ['Die Schultern kreisen.', 'Die Arme beugen.']);
  X('farmers', 'Farmers Walk', 'Griff, oberer Trapezmuskel, Rumpf', 5, {},
    ['Zwei schwere Kurzhanteln oder Kettlebells mit geradem Rücken aufheben.', 'Aufrecht stehen, Schultern tief und leicht zurück.'], ['Mit kurzen, ruhigen Schritten 20 bis 40 Meter gehen.'], ['Der Körper bleibt aufrecht und schwankt nicht.'],
    ['Die Gewichte mit geradem Rücken absetzen. Trage als Wiederholungen die Schritte ein.'], 'In den Unterarmen, im Nacken und im Rumpf.', ['Schultern nach vorn fallen lassen.', 'Zu große Schritte machen.'], { breath: 'Ruhig weiteratmen, nicht die Luft anhalten.' });
  X('yheben', 'Y-Heben am Kabel', 'Unterer Trapezmuskel', 1, { ruecken: .5, schulterh: .5 },
    ['Beide Rollen tief, die Kabel über Kreuz greifen, zum Turm schauen.', 'Arme fast gestreckt schräg nach unten, Oberkörper leicht zurück.'], ['Die Arme schräg nach oben außen führen, sodass ein Y entsteht.', 'Die Schulterblätter dabei nach hinten unten ziehen.'],
    ['Die Hände sind etwas über Kopfhöhe, die Daumen zeigen nach hinten.'], ['In 3 Sekunden senken.'], 'Unten zwischen den Schulterblättern.', ['Die Schultern zu den Ohren ziehen.', 'Zu schwer wählen.']);
  X('rdl', 'Rumänisches Kreuzheben', 'Oberschenkelrückseite, Gesäß, Rückenstrecker', 5, { ham: 1, gesaess: 1, unterruecken: .5 },
    ['Hüftbreit stehen, Hanteln vor den Oberschenkeln, Knie leicht gebeugt.', 'Rücken gerade, Schulterblätter leicht zurück.'], ['Die Hüfte nach hinten schieben, die Hanteln gleiten nah an den Beinen nach unten.', 'Dann die Hüfte nach vorn bringen und aufrichten.'],
    ['Oben stehst du aufrecht mit angespanntem Gesäß, ohne ins Hohlkreuz zu gehen.'], ['Nur so tief, wie der Rücken gerade bleibt, meist bis unter das Knie.'], 'Dehnung hinten im Oberschenkel, dazu das Gesäß.', ['Den Rücken rund machen.', 'Daraus eine Kniebeuge machen.'], { breath: 'Vor dem Senken einatmen, beim Aufrichten ausatmen.' });

  /* Rumpf */
  X('seitbeuge', 'Seitbeugen am Kabel', 'Seitlicher Bauch, quadratischer Lendenmuskel', 2.5, { seitbauch: 1 },
    ['Seitlich zum Kabelturm stehen, Rolle ganz unten, Griff in der inneren Hand.', 'Aufrecht stehen, Hüfte gerade.'], ['Den Oberkörper vom Turm weg zur Seite beugen.'], ['Die Rippen nähern sich auf der äußeren Seite dem Becken.'],
    ['Langsam zurück und leicht zum Turm hin dehnen.'], 'Seitlich an der Taille.', ['Nach vorn oder hinten kippen.', 'Die Hüfte zur Seite schieben.']);
  X('seitstuetz', 'Seitstütz', 'Innerer schräger Bauchmuskel, seitlicher Rumpf', 2.5, { seitbauch: 1 },
    ['Seitlich auf den Unterarm stützen, der Ellbogen steht unter der Schulter.', 'Füße aufeinander, leichter geht es auf den Knien.'], ['Die Hüfte anheben, bis der Körper gerade ist.'], ['Kopf, Hüfte und Füße bilden eine Linie. 15 bis 45 Sekunden halten.'],
    ['Langsam ablegen und die Seite wechseln. Trage als Wiederholungen die Sekunden ein.'], 'Seitlich an der unteren Körperseite.', ['Die Hüfte absinken lassen.', 'In die Schulter einsinken.'], HOLD);
  X('beinheben', 'Knieheben im Stütz', 'Gerader Bauch, Hüftbeuger', 2.5, { bauch: 1 },
    ['Unterarme auf die Polster, Rücken anlehnen, Beine hängen.'], ['Die Knie anheben und zum Schluss das Becken einrollen.'], ['Die Knie sind über Hüfthöhe, der untere Rücken ist leicht rund.'],
    ['In 2 bis 3 Sekunden senken, ohne zu schwingen.'], 'Unten am Bauch. Ohne das Einrollen arbeitet fast nur der Hüftbeuger.', ['Mit den Beinen schwingen.', 'Ins Hohlkreuz fallen.'], { extra: true });
  X('kabelrotation', 'Rumpfdrehen am Kabel', 'Schräge Bauchmuskeln', 2.5, { seitbauch: 1 },
    ['Seitlich zum Kabelturm stehen, Rolle auf Brusthöhe, Griff mit beiden Händen.', 'Arme fast gestreckt, Knie locker.'], ['Brustkorb und Arme gemeinsam vom Turm wegdrehen.'], ['Die Hände zeigen auf die andere Seite, das Becken dreht nur wenig mit.'],
    ['In 3 Sekunden zurück.'], 'Seitlich am Bauch.', ['Nur mit den Armen ziehen.', 'Ruckartig drehen.']);
  X('plank', 'Unterarmstütz', 'Quer verlaufender Bauchmuskel, Rumpf', 2.5, { bauch: .5, seitbauch: .5 },
    ['Unterarme auf den Boden, Ellbogen unter den Schultern, Beine gestreckt.'], ['Bauch und Gesäß anspannen, den Bauchnabel leicht nach innen ziehen.'], ['Der Körper ist eine gerade Linie. 20 bis 60 Sekunden halten.'],
    ['Ablegen, bevor die Hüfte absinkt. Trage als Wiederholungen die Sekunden ein.'], 'Rund um den Bauch.', ['Ins Hohlkreuz sinken.', 'Das Gesäß hochschieben.'], HOLD);

  /* Arme */
  X('kabelcurlshinten', 'Kabelcurls mit Arm hinter dem Körper', 'Bizeps, langer Kopf', 1, { bizeps: 1 },
    ['Rolle ganz unten, mit dem Rücken zum Turm stehen, Griff in einer Hand.', 'Einen Schritt nach vorn, der Oberarm steht leicht hinter dem Körper.'], ['Den Unterarm beugen, der Oberarm bleibt hinten.'], ['Die Hand ist vor der Schulter. Eine Sekunde anspannen.'],
    ['In 3 Sekunden strecken, bis du vorn am Oberarm eine Dehnung spürst.'], 'Außen am Bizeps bis hinauf zur Schulter.', ['Den Ellbogen nach vorn ziehen.', 'Die Schulter nach vorn kippen.']);
  X('scottcurls', 'Scottcurls', 'Bizeps, kurzer Kopf', 2.5, { bizeps: 1 },
    ['Oberarme ganz auf das schräge Polster legen, Achseln an die Oberkante.', 'Handflächen nach oben.'], ['Die Unterarme beugen, die Oberarme bleiben liegen.'], ['Die Unterarme stehen fast senkrecht, der Bizeps bleibt gespannt.'],
    ['In 3 Sekunden senken, bis die Arme fast gestreckt sind.'], 'Innen und unten am Bizeps.', ['Unten in die Streckung fallen.', 'Die Ellbogen anheben.']);
  X('reversecurls', 'Curls im Obergriff', 'Oberarmspeichenmuskel, Armbeuger', 2.5, { bizeps: .5 },
    ['Stange am unteren Kabel, Handrücken nach oben, schulterbreit greifen.', 'Oberarme am Körper.'], ['Die Unterarme beugen, die Handgelenke bleiben gerade.'], ['Die Stange ist auf Brusthöhe.'],
    ['In 2 bis 3 Sekunden senken.'], 'Oben am Unterarm und außen am Oberarm.', ['Die Handgelenke abknicken.', 'Schwung holen.']);
  X('trizepsstange', 'Trizepsdrücken mit Stange', 'Trizeps, seitlicher Kopf', 2.5, { trizeps: 1 },
    ['Rolle ganz oben, kurze gerade Stange, Handrücken nach oben.', 'Oberarme am Körper, Oberkörper leicht vorgeneigt.'], ['Die Stange nach unten drücken, bis die Arme gestreckt sind.'], ['Die Stange ist vor den Oberschenkeln. Eine Sekunde anspannen.'],
    ['In 2 bis 3 Sekunden zurück, bis die Unterarme etwas über der Waagerechten sind.'], 'Außen hinten am Oberarm.', ['Die Ellbogen nach außen wandern lassen.', 'Mit dem Körpergewicht drücken.']);
  X('handcurls', 'Handgelenkcurls', 'Unterarmbeuger', 1, {},
    ['Sitzen, Unterarme auf die Oberschenkel, Handflächen nach oben, Hände ragen über die Knie.'], ['Die Hände nach oben beugen.'], ['Die Handgelenke sind ganz gebeugt. Eine Sekunde halten.'],
    ['Langsam senken und die Hanteln bis in die Finger rollen lassen.'], 'Innen am Unterarm.', ['Die Unterarme anheben.', 'Mit Schwung arbeiten.']);
  X('handstrecker', 'Handgelenkstrecken', 'Unterarmstrecker', 1, {},
    ['Sitzen, Unterarme auf die Oberschenkel, Handrücken nach oben, Hände ragen über die Knie.', 'Mit sehr wenig Gewicht beginnen.'], ['Die Handrücken nach oben ziehen.'], ['Die Handgelenke sind ganz gestreckt. Eine Sekunde halten.'],
    ['In 3 Sekunden senken.'], 'Oben außen am Unterarm.', ['Zu schwer wählen, das reizt den Ellbogen.', 'Die Unterarme mitbewegen.']);

  /* Hüfte und Oberschenkel */
  X('hipthrust', 'Hip Thrust', 'Großer Gesäßmuskel', 5, { gesaess: 1, ham: .5 },
    ['Oberer Rücken an einer Bank oder am Gerät, Gewicht mit Polster auf der Hüfte.', 'Füße hüftbreit, sodass die Unterschenkel oben senkrecht stehen.'], ['Die Hüfte über die Fersen nach oben drücken.'], ['Knie, Hüfte und Schultern sind auf einer Höhe, das Gesäß ist fest angespannt. Eine Sekunde halten.'],
    ['In 2 bis 3 Sekunden senken.'], 'Im Gesäß, nicht im unteren Rücken.', ['Oben ins Hohlkreuz gehen.', 'Über die Zehen drücken.']);
  X('kickback', 'Beinstrecken nach hinten am Kabel', 'Großer Gesäßmuskel', 2.5, { gesaess: 1 },
    ['Fußschlaufe an der unteren Rolle, zum Turm schauen und festhalten.', 'Oberkörper leicht vorneigen, Standbein locker.'], ['Das Bein mit leicht gebeugtem Knie nach hinten führen.'], ['Das Gesäß ist fest, der untere Rücken bewegt sich nicht.'],
    ['Langsam nach vorn, bis der Fuß neben dem Standbein ist.'], 'Im Gesäß.', ['Ins Hohlkreuz ausweichen.', 'Das Bein schwingen.']);
  X('abduktion', 'Abduktionsmaschine', 'Mittlerer und kleiner Gesäßmuskel', 5, { gesaess: .5 },
    ['Aufrecht sitzen, Rücken am Polster, die Polster liegen außen an den Knien.'], ['Die Knie gleichmäßig nach außen drücken.'], ['So weit wie möglich, ohne dass sich das Becken bewegt. Eine Sekunde halten.'],
    ['In 2 bis 3 Sekunden schließen, das Gewicht nicht absetzen.'], 'Seitlich oben am Gesäß.', ['Mit dem Oberkörper Schwung holen.', 'Das Gewicht zurückfallen lassen.']);
  X('kabelabduktion', 'Beinheben zur Seite am Kabel', 'Mittlerer Gesäßmuskel, Schenkelbindenspanner', 1, { gesaess: .5 },
    ['Fußschlaufe am äußeren Bein, seitlich zum Turm stehen und festhalten.'], ['Das gestreckte Bein zur Seite führen, die Zehen zeigen nach vorn.'], ['Etwa 30 Grad zur Seite, das Becken bleibt gerade.'],
    ['Langsam zurück.'], 'Seitlich an der Hüfte, auch am Standbein.', ['Den Oberkörper wegkippen.', 'Den Fuß nach außen drehen.']);
  X('hueftbeugekabel', 'Knieheben am Kabel', 'Hüftbeuger', 2.5, {},
    ['Fußschlaufe an der unteren Rolle, mit dem Rücken zum Turm stehen und festhalten.'], ['Das Knie nach vorn oben ziehen.'], ['Das Knie ist etwas über Hüfthöhe, der Rücken bleibt gerade.'],
    ['In 3 Sekunden zurück, bis das Bein leicht hinter dem Körper ist.'], 'Vorn tief in der Leiste und oben am Oberschenkel.', ['Den Oberkörper zurücklehnen.', 'Schwung holen.']);
  X('hackenschmidt', 'Hackenschmidt-Kniebeuge', 'Oberschenkelvorderseite', 5, { quad: 1, gesaess: .5 },
    ['Rücken und Schultern an die Polster, Füße schulterbreit mittig oder etwas tiefer auf die Platte.'], ['Kontrolliert in die Knie gehen und wieder hochdrücken, die Fersen bleiben unten.'], ['Oben bleiben die Knie leicht gebeugt.'],
    ['In 3 Sekunden senken, so tief wie es ohne Schmerz und mit anliegendem Becken geht.'], 'Vorn am Oberschenkel, vor allem außen und innen über dem Knie.', ['Die Knie nach innen fallen lassen.', 'Die Fersen anheben.'], { breath: 'Beim Senken einatmen, beim Hochdrücken ausatmen.' });
  X('adduktion', 'Adduktionsmaschine', 'Schenkelanzieher', 5, {},
    ['Aufrecht sitzen, die Polster liegen innen an den Knien.', 'Die Startweite so wählen, dass du nur eine leichte Dehnung spürst.'], ['Die Knie gleichmäßig zusammendrücken.'], ['Die Polster berühren sich fast. Eine Sekunde halten.'],
    ['In 3 Sekunden öffnen.'], 'Innen am Oberschenkel.', ['Zu weit öffnen.', 'Ruckartig starten, das reizt die Leiste.']);
  X('kabeladduktion', 'Bein nach innen ziehen am Kabel', 'Schenkelanzieher, schlanker Muskel', 1, {},
    ['Fußschlaufe am inneren Bein, seitlich zum Turm stehen und festhalten.', 'Das Bein ist leicht zum Turm hin abgespreizt.'], ['Das gestreckte Bein vor das Standbein ziehen.'], ['Der Fuß ist knapp vor dem Standbein, das Becken bleibt gerade.'],
    ['Langsam zurück zum Turm.'], 'Innen am Oberschenkel.', ['Den Oberkörper mitdrehen.', 'Zu schwer wählen.']);

  /* Unterschenkel */
  X('wadeneinbein', 'Einbeiniges Wadenheben im Stehen', 'Zwillingswadenmuskel', 2.5, { waden: 1 },
    ['Mit einem Fußballen auf eine Stufe, Knie gestreckt, eine Hand hält das Gleichgewicht.'], ['Über den großen Zeh ganz nach oben drücken.'], ['Die Ferse ist so hoch wie möglich. Eine Sekunde halten.'],
    ['In 3 Sekunden senken, bis die Ferse unter der Stufe ist.'], 'Oben in der Wade.', ['Das Knie beugen.', 'Unten federn.'], { extra: true });
  X('wadensitz', 'Wadenheben im Sitzen', 'Schollenmuskel', 5, { waden: 1 },
    ['An der Maschine sitzen, Knie 90 Grad gebeugt, das Polster liegt knapp über dem Knie.', 'Fußballen auf die Kante, Fersen frei.'], ['Die Fersen nach oben drücken.'], ['Die Fersen sind so hoch wie möglich. Eine Sekunde halten.'],
    ['In 3 Sekunden senken, unten kurz bleiben.'], 'Tief und weiter unten in der Wade.', ['Mit den Händen am Polster ziehen.', 'Unten federn.']);
  X('wadenhocke', 'Wadenheben mit gebeugten Knien', 'Schollenmuskel', 2.5, { waden: 1 },
    ['Fußballen auf eine Stufe, Knie etwa 40 bis 60 Grad gebeugt, festhalten.'], ['Die Fersen anheben, der Kniewinkel bleibt gleich.'], ['Die Fersen sind ganz oben. Eine Sekunde halten.'],
    ['In 3 Sekunden senken.'], 'Tief in der Wade, dazu arbeitet der Oberschenkel mit.', ['Aus den Knien hochkommen.', 'Unten federn.'], { extra: true });
  X('fussheben', 'Fußheben am Kabel', 'Vorderer Schienbeinmuskel', 1, {},
    ['Auf den Boden setzen, Bein gestreckt, Fußschlaufe um den Vorfuß, das Kabel zieht nach vorn.'], ['Die Fußspitze zum Schienbein ziehen.'], ['Der Fuß ist ganz angezogen. Eine Sekunde halten.'],
    ['In 3 Sekunden strecken.'], 'Vorn neben dem Schienbein.', ['Das Knie mitbeugen.', 'Nur die Zehen anziehen.']);
  X('fersengang', 'Zehenheben an der Wand', 'Vorderer Schienbeinmuskel', 2.5, {},
    ['Mit dem Rücken an die Wand lehnen, Füße etwa 30 Zentimeter davor, Knie gestreckt.'], ['Beide Vorfüße so hoch wie möglich anheben.'], ['Du stehst nur auf den Fersen. Eine Sekunde halten.'],
    ['Langsam senken, ohne aufzuklatschen.'], 'Vorn neben dem Schienbein.', ['Die Knie beugen.', 'Mit der Hüfte nachhelfen.'], { extra: true });
  X('fussaussen', 'Fuß nach außen kippen mit Band', 'Wadenbeinmuskeln', 1, {},
    ['Sitzen, Bein gestreckt, ein Band liegt um den Vorfuß und zieht nach innen.'], ['Die Fußaußenkante nach außen oben ziehen.'], ['Der Fuß ist ganz nach außen gekippt. Eine Sekunde halten.'],
    ['In 3 Sekunden zurück.'], 'Außen am Unterschenkel.', ['Das ganze Bein drehen.', 'Zu schnell zurückschnappen lassen.'], { extra: true });

  /* Hals */
  X('nackenvorn', 'Kopf gegen die Hand drücken, vorn', 'Kopfwender, vordere Halsmuskeln', 1, {},
    ['Aufrecht sitzen, eine Handfläche an die Stirn legen.', 'Das Kinn leicht zurückziehen.'], ['Den Kopf sanft gegen die Hand drücken, der Kopf bewegt sich nicht.'], ['Mit etwa halber Kraft 5 bis 10 Sekunden halten.'],
    ['Den Druck langsam lösen. Trage als Wiederholungen die Sekunden ein.'], 'Vorn am Hals.', ['Ruckartig drücken.', 'Bei Schwindel oder Schmerz weitermachen.'], HOLD);
  X('nackenseite', 'Kopf gegen die Hand drücken, seitlich', 'Kopfwender, seitliche Halsmuskeln', 1, {},
    ['Aufrecht sitzen, eine Handfläche seitlich über das Ohr legen.'], ['Den Kopf sanft zur Seite gegen die Hand drücken, der Kopf bewegt sich nicht.'], ['Mit etwa halber Kraft 5 bis 10 Sekunden halten.'],
    ['Langsam lösen und die Seite wechseln. Trage als Wiederholungen die Sekunden ein.'], 'Seitlich am Hals.', ['Die Schulter hochziehen.', 'Bei Schwindel oder Schmerz weitermachen.'], HOLD);
  X('nackenhinten', 'Kopf gegen die Hände drücken, hinten', 'Nackenstrecker', 1, {},
    ['Aufrecht sitzen, beide Hände an den Hinterkopf legen.', 'Das Kinn leicht zurückziehen.'], ['Den Kopf sanft nach hinten gegen die Hände drücken, der Kopf bewegt sich nicht.'], ['Mit etwa halber Kraft 5 bis 10 Sekunden halten.'],
    ['Den Druck langsam lösen. Trage als Wiederholungen die Sekunden ein.'], 'Hinten am Nacken.', ['Den Kopf in den Nacken legen.', 'Bei Schwindel oder Schmerz weitermachen.'], HOLD);
}
