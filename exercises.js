// Standardübungen. Texte hier ändern oder neue Einträge ergänzen.
// extra: true = Gewicht ist Zusatzgewicht, 0 kg ist normal (Körpergewicht).
// hits: beteiligte Muskeln (Schlüssel siehe plan.js), 1 = hauptsächlich, 0.5 = hilft mit.
const STANDARD_EXERCISES = [
  {
    id: 'beinpresse', name: 'Beinpresse', muscle: 'Oberschenkel, Gesäß', step: 5, hits: { quad: 1, gesaess: 1 },
    start: ['Rücken und Becken liegen flächig am Polster, der Kopf ebenfalls.', 'Füße hüft- bis schulterbreit mittig auf die Platte, Zehen leicht nach außen.', 'Den Schlitten so einstellen, dass die Knie in der tiefsten Position etwa 90 Grad gebeugt sind.', 'Hände an die Griffe, Bauch anspannen.'],
    move: ['Über die ganze Fußsohle drücken, die Fersen bleiben fest auf der Platte.', 'Die Knie zeigen die ganze Zeit in Richtung der Zehen.', 'Gleichmäßig drücken, ohne am Anfang zu stoßen.'],
    end: ['Die Beine sind fast gestreckt, die Knie bleiben etwa 5 bis 10 Grad gebeugt.', 'Das Gewicht tragen die Muskeln, nicht das durchgedrückte Knie.', 'Becken und unterer Rücken liegen unverändert am Polster.'],
    back: ['In 2 bis 3 Sekunden ablassen, bis die Knie etwa 90 Grad gebeugt sind.', 'Umkehren, bevor sich das Becken vom Polster abrollt oder die Fersen abheben.', 'Das Gewicht unten nicht absetzen.'],
    feel: 'Vorderseite der Oberschenkel und Gesäß. Druck im Knie oder im unteren Rücken ist ein Zeichen, Tiefe oder Gewicht zu verringern.',
    avoid: ['Knie fallen nach innen.', 'Das Becken rollt unten vom Polster ab.', 'Knie am Ende hart durchstrecken.', 'Mit den Händen auf die Knie drücken.'],
    breath: 'Beim Ablassen einatmen, beim Drücken ausatmen.'
  },
  {
    id: 'beinbeuger', name: 'Beinbeuger', muscle: 'Oberschenkelrückseite', step: 2.5, hits: { ham: 1 },
    start: ['Die Kniegelenke liegen genau auf Höhe der Drehachse des Geräts, die Kniescheiben knapp hinter der Polsterkante.', 'Das Fußpolster sitzt knapp oberhalb der Ferse, nicht auf der Wade.', 'Hüfte fest ins Polster drücken, Griffe halten.', 'Die Beine sind fast gestreckt, das Gewicht ist schon leicht angehoben.'],
    move: ['Fersen in einem gleichmäßigen Bogen in Richtung Gesäß ziehen.', 'Nur die Unterschenkel bewegen sich.', 'Füße locker lassen, damit nicht die Wade die Arbeit übernimmt.'],
    end: ['Die Knie sind deutlich über 90 Grad gebeugt, die Unterschenkel stehen mindestens senkrecht.', 'Weiter nur, solange die Hüfte fest auf dem Polster bleibt.', 'Hier etwa eine Sekunde halten.'],
    back: ['In 2 bis 3 Sekunden zurückführen, bis die Beine fast gestreckt sind.', 'Kurz vor der vollen Streckung umkehren, das Gewicht nicht absetzen.'],
    feel: 'Rückseite der Oberschenkel, etwa in der Mitte. Spürst du es im unteren Rücken, ist das Gewicht zu hoch.',
    avoid: ['Mit Schwung arbeiten.', 'Hüfte abheben oder ins Hohlkreuz gehen.', 'Das Gewicht auf dem Rückweg fallen lassen.'],
    breath: 'Beim Beugen ausatmen, beim Zurückführen einatmen.'
  },
  {
    id: 'beinstrecker', name: 'Beinstrecker', muscle: 'Oberschenkelvorderseite', step: 2.5, hits: { quad: 1 },
    start: ['Lehne so einstellen, dass der Rücken ganz anliegt und die Kniekehlen an der Sitzkante sind.', 'Die Kniegelenke liegen genau auf Höhe der Drehachse des Geräts.', 'Das Fußpolster liegt knapp über dem Sprunggelenk auf dem Schienbein.', 'Knie etwa 90 Grad gebeugt, Hände an die seitlichen Griffe.'],
    move: ['Unterschenkel in einem gleichmäßigen Bogen nach vorn oben strecken.', 'Nur die Unterschenkel bewegen sich, die Oberschenkel bleiben auf dem Sitz.', 'Zehen locker nach oben zeigen lassen.'],
    end: ['Die Beine sind fast ganz gestreckt, die Unterschenkel stehen etwa waagerecht.', 'Die Knie nicht mit Schwung in die Streckung schlagen.', 'Gesäß und Rücken liegen noch am Polster. Vorderen Oberschenkel etwa eine Sekunde fest anspannen.'],
    back: ['In 2 bis 3 Sekunden senken, bis die Knie wieder etwa 90 Grad gebeugt sind.', 'Umkehren, bevor sich das Gewicht absetzt.'],
    feel: 'Vorderseite der Oberschenkel bis knapp über das Knie. Bei Druck oder Schmerz im Knie weniger Gewicht nehmen und den Weg verkürzen.',
    avoid: ['Das Gewicht mit Schwung hochreißen.', 'Gesäß vom Sitz abheben oder ins Hohlkreuz gehen.', 'Das Gewicht auf dem Rückweg fallen lassen.', 'Das Fußpolster auf den Fußrücken rutschen lassen.'],
    breath: 'Beim Strecken ausatmen, beim Senken einatmen.'
  },
  {
    id: 'brustpresse', name: 'Brustpresse', muscle: 'Brust, vordere Schulter, Trizeps', step: 2.5, hits: { brust: 1, schulterv: .5, trizeps: .5 },
    start: ['Sitz so einstellen, dass die Griffe auf Höhe der mittleren Brust sind.', 'Schulterblätter nach hinten unten ziehen und dort lassen. Zwischen unterem Rücken und Polster bleibt eine kleine natürliche Lücke.', 'Füße fest auf den Boden, Hinterkopf ans Polster.', 'Handgelenke gerade, der Griff liegt über dem Handballen.'],
    move: ['Griffe gleichmäßig nach vorn drücken.', 'Die Ellbogen laufen etwa 45 bis 70 Grad vom Körper entfernt, also etwas unter Schulterhöhe.', 'Unterarme bleiben in Druckrichtung hinter den Griffen.'],
    end: ['Die Arme sind fast gestreckt, die Ellbogen bleiben leicht gebeugt.', 'Die Hände stehen vor der mittleren Brust, nicht vor dem Gesicht.', 'Die Schulterblätter bleiben am Polster: nicht mit den Schultern nachschieben.'],
    back: ['In 2 bis 3 Sekunden zurück, bis die Hände etwa neben der Brust sind und du eine leichte Dehnung spürst.', 'Umkehren, bevor die Schultern nach vorn kippen.'],
    feel: 'Brust, dazu Trizeps. Spürst du es vor allem vorn in der Schulter, den Sitz höher stellen und die Ellbogen tiefer führen.',
    avoid: ['Schultern nach vorn oder zu den Ohren ziehen.', 'Ellbogen auf Schulterhöhe abspreizen.', 'Den Rücken vom Polster lösen.', 'Handgelenke nach hinten abknicken.'],
    breath: 'Beim Drücken ausatmen, beim Zurückführen einatmen.'
  },
  {
    id: 'butterfly', name: 'Butterfly', muscle: 'Brust', step: 2.5, hits: { brust: 1, schulterv: .5 },
    start: ['Sitz so einstellen, dass Hände und Ellbogen knapp unter Schulterhöhe sind.', 'Rücken anlehnen, Schulterblätter nach hinten unten ziehen.', 'Ellbogen leicht beugen. Dieser Winkel bleibt während der ganzen Übung gleich.', 'Die Hände stehen seitlich etwa auf Höhe der Brust, nicht dahinter.'],
    move: ['Arme in einem weiten Bogen nach vorn führen, als würdest du einen Baum umarmen.', 'Die Bewegung kommt aus der Schulter, die Ellbogen strecken oder beugen sich nicht.', 'Die Oberarme zur Körpermitte führen, statt mit den Händen zu drücken.'],
    end: ['Die Hände treffen sich vor der Mitte der Brust oder stehen wenige Zentimeter auseinander.', 'Schulterblätter und Rücken liegen noch am Polster.', 'Brust hier etwa eine Sekunde bewusst anspannen.'],
    back: ['In 2 bis 3 Sekunden öffnen, bis die Hände seitlich auf Höhe der Brust sind.', 'Bei leichter Dehnung umkehren. Die Ellbogen nicht hinter den Körper führen.'],
    feel: 'Brust, vor allem zur Mitte hin. Ein Ziehen vorn in der Schulter heißt: weniger weit öffnen.',
    avoid: ['Arme zu weit hinter den Körper führen, das belastet die Schulter.', 'Schultern am Ende nach vorn schieben.', 'Mit Schwung oder aus den Armen drücken.'],
    breath: 'Beim Zusammenführen ausatmen, beim Öffnen einatmen.'
  },
  {
    id: 'latzug', name: 'Latzug', muscle: 'Breiter Rücken, Bizeps', step: 2.5, hits: { lat: 1, ruecken: .5, bizeps: .5 },
    start: ['Oberschenkel so unter dem Polster fixieren, dass das Gesäß nicht abhebt.', 'Stange etwas weiter als schulterbreit greifen, Handflächen nach vorn.', 'Brust anheben, Oberkörper 10 bis 20 Grad zurücklehnen und so lassen.', 'Die Arme sind oben fast gestreckt.'],
    move: ['Zuerst die Schultern nach unten ziehen, weg von den Ohren.', 'Dann die Ellbogen nach unten in Richtung der Hosentaschen führen.', 'Die Stange läuft knapp vor dem Gesicht nach unten.'],
    end: ['Die Stange ist etwa auf Höhe des Schlüsselbeins bis knapp darunter an der oberen Brust. Sie muss die Brust nicht berühren.', 'Die Ellbogen zeigen nach unten und stehen neben dem Körper, nicht dahinter.', 'Brust bleibt oben, Schultern tief. Etwa eine Sekunde halten.'],
    back: ['In 2 bis 3 Sekunden nach oben lassen, bis die Arme fast gestreckt sind.', 'Du darfst eine Dehnung seitlich am Rücken spüren, die Schultern behalten aber Spannung.'],
    feel: 'Seitlich am Rücken unter den Achseln. Spürst du nur die Arme, nimm weniger Gewicht und denk an die Ellbogen statt an die Hände.',
    avoid: ['Stange in den Nacken ziehen.', 'Mit dem Oberkörper Schwung holen.', 'Schultern oben zu den Ohren reißen lassen.', 'Stange bis zum Bauch ziehen, dabei kippen die Schultern nach vorn.'],
    breath: 'Beim Ziehen ausatmen, beim Hochlassen einatmen.'
  },
  {
    id: 'rudern', name: 'Rudern', muscle: 'Mittlerer Rücken, breiter Rücken, hintere Schulter', step: 2.5, hits: { ruecken: 1, lat: 1, schulterh: .5, bizeps: .5 },
    start: ['Aufrecht sitzen, Rücken gerade, Brust angehoben, Knie leicht gebeugt.', 'Füße fest gegen die Stützen. Hat das Gerät ein Brustpolster, liegt die Brust daran an.', 'Die Griffe mit fast gestreckten Armen erreichen, ohne den Rücken zu runden.'],
    move: ['Zuerst die Schulterblätter nach hinten ziehen, dann die Arme beugen.', 'Ellbogen nah am Körper gerade nach hinten führen.', 'Die Hände bewegen sich etwa waagerecht, der Oberkörper bleibt aufrecht.'],
    end: ['Enger Griff: bis kurz vor den Bauch ziehen, etwa auf Höhe des Bauchnabels oder knapp darüber.', 'Breiter Griff: bis zu den unteren Rippen ziehen. Die Ellbogen stehen dabei etwas weiter außen.', 'Die Ellbogen sind knapp hinter dem Rücken, die Unterarme zeigen in Zugrichtung.', 'Schulterblätter zusammen, Schultern tief, Brust raus. Etwa eine Sekunde halten.'],
    back: ['In 2 bis 3 Sekunden nach vorn lassen, bis die Arme fast gestreckt sind.', 'Die Schulterblätter dürfen am Ende etwas nach vorn gleiten, der untere Rücken bleibt gerade.'],
    feel: 'Zwischen den Schulterblättern und seitlich am Rücken. Spürst du vor allem den Nacken, ziehst du die Schultern hoch.',
    avoid: ['Rücken rund machen.', 'Mit dem Oberkörper nach hinten wippen.', 'Schultern hochziehen.', 'Griff zur Brust hochziehen, weil das Gewicht zu schwer ist.', 'Ellbogen so weit nach hinten reißen, dass die Schultern nach vorn kippen.'],
    breath: 'Beim Ziehen ausatmen, beim Vorlassen einatmen.'
  },
  {
    id: 'schulterdruecken', name: 'Schulterdrücken', muscle: 'Schulter, Trizeps', step: 2.5, hits: { schulterv: 1, schulters: .5, trizeps: .5 },
    start: ['Sitz so einstellen, dass die Griffe etwa auf Schulter- bis Kinnhöhe sind.', 'Rücken anlehnen, Bauch anspannen, Füße fest auf den Boden.', 'Die Ellbogen stehen leicht vor dem Körper, nicht genau seitlich.', 'Handgelenke gerade über den Ellbogen.'],
    move: ['Griffe gleichmäßig nach oben drücken.', 'Unterarme bleiben möglichst senkrecht.', 'Rippen unten halten, damit der Rücken nicht ins Hohlkreuz geht.'],
    end: ['Die Arme sind über dem Kopf fast gestreckt, die Ellbogen bleiben leicht gebeugt.', 'Die Hände stehen etwa über den Schultern, nicht weit vor dem Kopf.', 'Der Hals bleibt lang, die Schultern drücken nicht gegen die Ohren.'],
    back: ['In 2 bis 3 Sekunden senken, bis die Hände etwa auf Schulter- bis Kinnhöhe sind.', 'Früher umkehren, wenn es in der Schulter zwickt.'],
    feel: 'Vorn und seitlich an der Schulter, dazu Trizeps. Nicht im unteren Rücken.',
    avoid: ['Ins Hohlkreuz ausweichen: dann weniger Gewicht nehmen.', 'Schultern zu den Ohren ziehen.', 'Ellbogen oben hart durchstrecken.'],
    breath: 'Beim Drücken ausatmen, beim Senken einatmen.'
  },
  {
    id: 'bizepscurls', name: 'Kabelcurls mit Stange', muscle: 'Bizeps', step: 2.5, hits: { bizeps: 1 },
    start: ['Rolle ganz nach unten stellen, gerade oder leicht gebogene Stange einhängen.', 'Mit dem Gesicht zum Kabelturm stehen, etwa einen Schritt entfernt, sodass das Kabel unten schon spannt.', 'Schulterbreit greifen, Handflächen nach vorn.', 'Oberarme liegen seitlich am Körper an, Schultern tief, Bauch angespannt.'],
    move: ['Nur die Unterarme nach oben beugen, die Oberarme bleiben fast senkrecht.', 'Die Handgelenke bleiben gerade.', 'Der Oberkörper steht still, kein Schwung aus Rücken oder Hüfte.'],
    end: ['Die Stange ist etwa auf Höhe der oberen Brust, eine Handbreit vor den Schultern.', 'Die Ellbogen sind noch neben dem Körper und nicht nach vorn gewandert.', 'Die Handflächen zeigen zu den Schultern. Den Bizeps etwa eine Sekunde fest anspannen.'],
    back: ['In 2 bis 3 Sekunden senken, bis die Arme fast gestreckt sind.', 'Den ganzen Weg nutzen, das Gewicht aber nicht absetzen.'],
    feel: 'Vorderseite der Oberarme. Spürst du die vordere Schulter, wandern die Ellbogen nach vorn.',
    avoid: ['Mit dem Oberkörper nach hinten lehnen.', 'Ellbogen nach vorn wandern lassen.', 'Handgelenke abknicken.', 'Nur den halben Weg senken.'],
    breath: 'Beim Beugen ausatmen, beim Senken einatmen.'
  },
  {
    id: 'hammercurls', name: 'Hammercurls am Seil', muscle: 'Armbeuger unter dem Bizeps, Unterarm', step: 2.5, hits: { bizeps: 1 },
    start: ['Rolle ganz nach unten stellen, Seil einhängen.', 'Mit dem Gesicht zum Kabelturm stehen, etwa einen Schritt entfernt.', 'Seilenden so greifen, dass die Handflächen zueinander und die Daumen nach oben zeigen.', 'Oberarme liegen seitlich am Körper an.'],
    move: ['Unterarme nach oben beugen, die Daumen zeigen dabei immer in Richtung Schulter.', 'Die Hände drehen sich nicht.', 'Oberarme und Oberkörper bleiben ruhig.'],
    end: ['Die Daumen sind etwa eine Handbreit vor den Schultern.', 'Die Handflächen zeigen noch immer zueinander, die Seilenden sind leicht auseinandergezogen.', 'Die Ellbogen liegen neben dem Körper. Etwa eine Sekunde halten.'],
    back: ['In 2 bis 3 Sekunden senken, bis die Arme fast gestreckt sind.', 'Unten mit Spannung umkehren.'],
    feel: 'Außen am Oberarm und oben am Unterarm. Der Muskel unter dem Bizeps lässt den Arm von vorn breiter wirken.',
    avoid: ['Hände während der Bewegung eindrehen.', 'Mit dem Oberkörper Schwung holen.', 'Ellbogen nach vorn schieben.'],
    breath: 'Beim Beugen ausatmen, beim Senken einatmen.'
  },
  {
    id: 'trizepsdruecken', name: 'Trizepsdrücken am Seil', muscle: 'Trizeps', step: 2.5, hits: { trizeps: 1 },
    start: ['Rolle ganz nach oben stellen, Seil einhängen.', 'Einen kleinen Schritt vor dem Kabelturm stehen, Oberkörper leicht nach vorn geneigt, Knie locker.', 'Oberarme liegen seitlich am Körper an und bleiben dort.', 'Die Unterarme stehen etwa waagerecht oder etwas höher, die Schultern sind tief.'],
    move: ['Seil nach unten drücken, bis sich die Arme strecken.', 'Nur die Unterarme bewegen sich, der Ellbogen ist das Scharnier.', 'Die Handgelenke bleiben gerade.'],
    end: ['Die Arme sind ganz gestreckt, die Hände stehen seitlich vor den Oberschenkeln.', 'Die Seilenden sind unten leicht auseinandergezogen.', 'Die Ellbogen liegen noch am Körper an. Den Trizeps etwa eine Sekunde anspannen.'],
    back: ['In 2 bis 3 Sekunden zurück, bis die Unterarme etwa waagerecht oder etwas höher sind.', 'Umkehren, bevor die Ellbogen nach vorn wandern.'],
    feel: 'Rückseite der Oberarme, vor allem außen. Spürst du Schultern oder Brust, drückst du mit dem Körpergewicht nach.',
    avoid: ['Ellbogen vom Körper wegbewegen.', 'Mit dem Oberkörper nachdrücken.', 'Handgelenke abknicken.'],
    breath: 'Beim Drücken ausatmen, beim Zurückführen einatmen.'
  },
  {
    id: 'ueberkopftrizeps', name: 'Überkopfstrecken am Seil', muscle: 'Trizeps, vor allem der lange Kopf', step: 2.5, hits: { trizeps: 1 },
    start: ['Rolle etwas über Kopfhöhe stellen, Seil einhängen und mit dem Rücken zum Kabelturm stehen.', 'Einen Schritt nach vorn gehen, Oberkörper aus der Hüfte nach vorn neigen, Bauch anspannen.', 'Oberarme neben dem Kopf, die Ellbogen zeigen schräg nach vorn oben.', 'Die Hände sind hinter dem Kopf, die Ellbogen deutlich gebeugt.'],
    move: ['Unterarme nach vorn oben strecken.', 'Die Oberarme bleiben neben dem Kopf stehen, nur die Ellbogen öffnen sich.', 'Der Oberkörper bleibt in derselben Neigung.'],
    end: ['Die Arme sind gestreckt und zeigen in Verlängerung der Oberarme schräg nach vorn oben.', 'Die Seilenden sind leicht auseinandergezogen, die Handgelenke gerade.', 'Rippen unten, kein Hohlkreuz. Etwa eine Sekunde halten.'],
    back: ['In etwa 3 Sekunden beugen, bis die Hände wieder hinter dem Kopf sind und du eine deutliche Dehnung im Trizeps spürst.', 'Umkehren, bevor es im Ellbogen oder in der Schulter zieht.'],
    feel: 'Hinten am Oberarm bis hinauf zur Achsel. Hier arbeitet der lange Kopf des Trizeps in gedehnter Stellung.',
    avoid: ['Ellbogen weit nach außen fallen lassen.', 'Ins Hohlkreuz gehen.', 'Die Oberarme mitbewegen und daraus ein Drücken machen.', 'Zu schwer beginnen, das belastet die Ellbogen.'],
    breath: 'Beim Strecken ausatmen, beim Beugen einatmen.'
  },
  {
    id: 'rueckenstrecker', name: 'Rückenstrecker', muscle: 'Unterer Rücken, Gesäß', step: 2.5, extra: true, hits: { unterruecken: 1, gesaess: .5, ham: .5 },
    start: ['Das Hüftpolster liegt knapp unterhalb des Beckenkamms, die Hüfte kann frei beugen.', 'Fersen unter der Fußrolle fixieren, Knie ganz leicht gebeugt.', 'Rücken gerade, Arme vor der Brust. Zusatzgewicht dicht an die Brust nehmen.', 'Der Oberkörper hängt mit geradem Rücken nach unten.'],
    move: ['Gesäß anspannen und den Oberkörper aus der Hüfte anheben.', 'Der Rücken bleibt die ganze Zeit in derselben geraden Form.', 'Der Kopf bleibt in Verlängerung der Wirbelsäule, der Blick geht schräg nach unten.'],
    end: ['Kopf, Rücken, Hüfte und Beine bilden eine gerade Linie. Nicht höher.', 'Das Gesäß ist fest angespannt, die Rippen bleiben unten.', 'Etwa eine Sekunde halten.'],
    back: ['In 2 bis 3 Sekunden aus der Hüfte senken, so weit der Rücken gerade bleibt.', 'Umkehren, sobald du eine Dehnung hinten im Oberschenkel spürst oder der Rücken rund wird.'],
    feel: 'Unterer Rücken, Gesäß und Rückseite der Oberschenkel. Eine gleichmäßige Anspannung ist richtig, ein stechender Punkt im Rücken nicht.',
    avoid: ['Oben ins Hohlkreuz überstrecken.', 'Mit Schwung hochkommen.', 'Den Kopf in den Nacken legen.'],
    breath: 'Beim Senken einatmen, beim Anheben ausatmen.'
  },
  {
    id: 'bauchpresse', name: 'Bauchpresse', muscle: 'Gerade Bauchmuskeln', step: 2.5, hits: { bauch: 1 },
    start: ['Sitz so einstellen, dass das Polster an der oberen Brust oder den Schultern anliegt.', 'Der Drehpunkt des Geräts liegt etwa auf Höhe der Taille.', 'Füße fixieren, unterer Rücken am Polster, Hände locker an die Griffe.'],
    move: ['Bauch anspannen und den Oberkörper Wirbel für Wirbel einrollen.', 'Die Rippen bewegen sich in Richtung Becken.', 'Die Hüfte bleibt ruhig, die Arme ziehen nicht mit.'],
    end: ['Der obere Rücken ist rund, die Rippen sind dem Becken deutlich näher.', 'Der untere Rücken bleibt am Polster. Der Bauch muss die Oberschenkel nicht berühren.', 'Restluft ausatmen und etwa eine Sekunde halten.'],
    back: ['In 2 bis 3 Sekunden aufrichten, bis der Oberkörper wieder gerade ist.', 'Umkehren, bevor sich das Gewicht ganz absetzt.'],
    feel: 'Vorn am Bauch. Spürst du vor allem die Leiste, beugst du aus der Hüfte, statt den Bauch einzurollen.',
    avoid: ['Mit den Armen oder aus der Hüfte ziehen.', 'Das Kinn auf die Brust pressen.', 'Zu viel Gewicht und zu wenig Bewegung.'],
    breath: 'Beim Einrollen ausatmen, beim Zurückgehen einatmen.'
  }
];

// Ergänzungen: erscheinen erst in der Übungsliste, wenn sie über die Planbewertung aufgenommen werden.
const OPTIONAL_EXERCISES = [
  {
    id: 'wadenheben', name: 'Wadenheben', muscle: 'Waden', step: 5, optional: true, hits: { waden: 1 },
    start: ['An der Wadenmaschine oder an der Beinpresse: Fußballen auf die Kante, Fersen frei.', 'Füße hüftbreit, Zehen nach vorn, Knie fast gestreckt, aber nicht durchgedrückt.', 'Die Fersen stehen etwas tiefer als die Zehen.'],
    move: ['Über den Fußballen hochdrücken, vor allem über den großen Zeh.', 'Nur das Sprunggelenk bewegt sich, die Knie bleiben ruhig.'],
    end: ['Die Fersen sind so hoch wie möglich, du stehst ganz auf den Fußballen.', 'Die Knöchel kippen nicht nach außen.', 'Etwa eine Sekunde halten.'],
    back: ['In 2 bis 3 Sekunden senken, bis die Fersen unter der Kante sind und du eine Dehnung in der Wade spürst.', 'Unten kurz bleiben und nicht federn.'],
    feel: 'In der Wade. Ein Ziehen direkt an der Achillessehne heißt: weniger tief und weniger Gewicht.',
    avoid: ['Unten federn.', 'Nur kleine Bewegungen machen.', 'Aus den Knien mitdrücken.'],
    breath: 'Beim Hochdrücken ausatmen, beim Senken einatmen.'
  },
  {
    id: 'seitheben', name: 'Seitheben', muscle: 'Seitliche Schulter', step: 1, optional: true, hits: { schulters: 1 },
    start: ['Aufrecht stehen, Kurzhanteln seitlich neben den Oberschenkeln.', 'Ellbogen leicht beugen und den Winkel halten.', 'Schultern tief, Bauch angespannt. Mit wenig Gewicht beginnen.'],
    move: ['Arme seitlich und leicht vor dem Körper anheben.', 'Die Ellbogen führen, die Hände folgen.', 'Der Oberkörper bleibt ruhig.'],
    end: ['Ellbogen und Hände sind etwa auf Schulterhöhe, nicht höher.', 'Die Hände stehen nicht höher als die Ellbogen.', 'Die Schultern bleiben tief, der Nacken ist locker.'],
    back: ['In 2 bis 3 Sekunden senken, bis die Hände fast an den Oberschenkeln sind.', 'Vor dem Ablegen mit Spannung umkehren.'],
    feel: 'Seitlich an der Schulter. Spürst du den Nacken, ist das Gewicht zu hoch.',
    avoid: ['Schwung aus den Knien oder dem Rücken holen.', 'Schultern hochziehen.', 'Arme weit über Schulterhöhe heben.'],
    breath: 'Beim Anheben ausatmen, beim Senken einatmen.'
  },
  {
    id: 'reversebutterfly', name: 'Reverse Butterfly', muscle: 'Hintere Schulter, mittlerer Rücken', step: 2.5, optional: true, hits: { schulterh: 1, ruecken: .5 },
    start: ['Mit der Brust zum Polster sitzen, die Brust liegt an.', 'Sitz so einstellen, dass die Griffe auf Schulterhöhe sind.', 'Arme nach vorn, Ellbogen leicht gebeugt, Schultern tief.'],
    move: ['Arme in einem weiten Bogen nach außen und hinten führen.', 'Der Winkel im Ellbogen bleibt gleich.', 'Die Brust bleibt am Polster.'],
    end: ['Die Arme stehen seitlich auf Schulterhöhe und bilden mit den Schultern etwa eine Linie.', 'Nicht weiter nach hinten reißen.', 'Etwa eine Sekunde halten.'],
    back: ['In 2 bis 3 Sekunden nach vorn, bis die Hände wieder vor der Brust stehen.', 'Das Gewicht nicht absetzen.'],
    feel: 'Hinten an der Schulter und zwischen den Schulterblättern.',
    avoid: ['Schultern hochziehen.', 'Die Brust vom Polster lösen.', 'Die Ellbogen beugen und daraus ein Rudern machen.'],
    breath: 'Beim Öffnen ausatmen, beim Zurückführen einatmen.'
  },
  {
    id: 'pallofpress', name: 'Pallof Press', muscle: 'Seitlicher Bauch, Rumpf', step: 2.5, optional: true, hits: { seitbauch: 1, bauch: .5 },
    start: ['Seitlich zum Kabelzug stehen, der Griff ist auf Höhe der Brust.', 'Griff mit beiden Händen vor die Brust nehmen und einen Schritt vom Gerät weggehen.', 'Füße schulterbreit, Knie locker, Bauch und Gesäß anspannen.'],
    move: ['Hände langsam gerade nach vorn schieben.', 'Der Oberkörper dreht sich dabei nicht zum Kabel.'],
    end: ['Die Arme sind gestreckt, die Hände stehen genau vor der Mitte der Brust.', 'Hüfte und Schultern zeigen gerade nach vorn.', 'Etwa zwei Sekunden halten, hier ist der Zug am stärksten.'],
    back: ['Hände langsam zur Brust zurückholen und die Spannung im Bauch behalten.', 'Alle Wiederholungen machen, dann die Seite wechseln. Beide Seiten zusammen sind ein Satz.'],
    feel: 'Seitlich am Bauch und tief im Rumpf, nicht in den Schultern.',
    avoid: ['Den Oberkörper zum Gerät drehen lassen.', 'Ins Hohlkreuz gehen.', 'Die Luft anhalten.'],
    breath: 'Beim Vorschieben ausatmen, beim Zurückholen einatmen.'
  }
];
