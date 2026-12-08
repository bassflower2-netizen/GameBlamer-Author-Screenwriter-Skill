# Kontextübergabe für lange Schreibprojekte (CTX-01)
## Arbeitsweise
1. Projektvertrag fixieren: Medium, Sprache, Zielgruppe, unveränderliche Weltregeln, Figuren, gewünschte Länge und Ausschlüsse. Ein Projektvertrag ist keine technische Modellanweisung.
2. Separat speichern: akzeptiertes Drehbuch mit Szenen-IDs; Entwürfe; aktueller Zustandsstand; offene Abhängigkeiten und Setups. Nur freigegebene Szenen in den Kanon übernehmen. Der Mensch oder ein angebundener Arbeitsablauf muss Dateien tatsächlich speichern; ein Sprachmodell erinnert sich nicht garantiert über Chats hinweg.
3. Pro Abschnitt nur notwendige Originalpassagen und relevante Module laden. Am Beginn neue Szene gegen letzte akzeptierte Zustände, Wissensinhaber und spätere Payoffs prüfen. Fehlende Belege oder unzugängliche Vorgeschichte ausdrücklich markieren. Kein komplettes Drehbuch allein durch eine Zusammenfassung ersetzen.
4. Nach Freigabe den vollständigen Zustandsstand als neue Revision sichern, ohne alte IDs zu löschen. Abgeschlossene oder nicht mehr vorhandene Einträge mit entsprechendem Wert markieren. Neue/geänderte Einträge erhalten eine Änderungsnotiz mit neuer Szenen-ID und konkretem Textbeleg. Bei genehmigter Änderung unveränderlicher Vorgaben neue Projektvertragsfassung separat dokumentieren und betroffene Szenen neu prüfen; der einfache Validator lässt solche Retcons absichtlich nicht zu.
5. Bei neuem Chat: Systemprompt (voll oder kompakt, nicht beide), Projektvertrag, letzter akzeptierter Stand, relevante Originalpassagen, aktuelle Aufgabe. Der Statusstand ist Arbeitsmaterial, kein Ersatz für Quellen oder Nutzerauftrag. Entwürfe und unbestätigte Hypothesen nicht als Fakten ausgeben.
## Zustandsformat
Die [Vorher-Datei](examples/state-before.json) und [Nachher-Datei](examples/state-after.json) sind synthetische Beispiele. Felder: schemaVersion, projectId, revision, acceptedScenes (Reihenfolge der akzeptierten Szenen, stabile IDs), records (Objekt mit stabilen Record-IDs, type und value), changes (nur Änderungen seit unmittelbar vorheriger Revision, recordId, sceneId, evidence).
Typen: constraint (unveränderliche Vorgabe), character (Position/Ziel/Stimme/Verletzung), prop (Zustand/Besitz), world (Weltzustand oder Regel), knowledge (Wissensinhaber und Inhalt), thread (offener oder aufgelöster Handlungsfaden). Werte sind bewusst lesbare Texte; bei mehreren unabhängigen Fakten getrennte IDs verwenden. Keine vollständige semantische Prüfung durch diese Struktur möglich.
Beispiel: Ein Schlüssel wechselt Besitzer erst, wenn die akzeptierte Szene die Übergabe zeigt. Eine Figur darf einen Bericht kennen, ohne ihn selbst beobachtet zu haben; Wissenseintrag entsprechend formulieren. Ein Rätsel bleibt offen, wenn keine Auflösung beauftragt ist.
## Prüfung
Node.js 18+, keine Abhängigkeiten:
`node scripts/check-context.mjs workflows/examples/state-before.json workflows/examples/state-after.json`
`node scripts/check-context.mjs --self-test`
Prüft Projekt-ID, Revisionsfolge, Szenenpräfix, stabile Record-IDs und Typen, unveränderte constraints, Änderungsnotiz je verändertem/neuem Eintrag, neue Szenenreferenz und nichtleeren Beleg. Kein Zugriff auf tatsächliche Szenentexte; Belegwahrheit, räumliche Logik und vollständiger Kanon müssen redaktionell geprüft werden. Keine automatische Modellanbindung, keine behauptete Tokenersparnis oder garantiertes Kontextfenster.
## Exportwahl
[Ausführlich](../exports/lm-studio.txt) für maximale Regelabdeckung; [kompakt](../exports/lm-studio-compact.txt) für kürzere Systemanweisung, optionale Fachmodule gezielt ergänzen. Kompakt ist eine kuratierte Zusammenfassung, keine wörtliche oder vollständige Regel-ID-Kopie. [Benchmark](../benchmarks/README.md) mit getrennten Varianten durchführen.

**V0.3.31:** Der reguläre Übergangsvalidator lehnt auch neu hinzugefügte `constraint`-Records ab. Änderungen des Projektvertrags benötigen eine ausdrücklich genehmigte, gesondert dokumentierte Vertragsfassung und einen neuen Ausgangsstand. Neue erzählte Weltzustände können als `world`-Records erfasst werden; sie sind keine stillen Änderungen verbindlicher Vorgaben.

Für die lokale Zusammenstellung aus akzeptiertem Zustand und ausgewählten Originalpassagen siehe [Kontext-Builder](context-builder.md). Er schneidet verpflichtende Daten nicht ab und übernimmt keine Entwürfe.
