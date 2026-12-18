# Qualitätssicherung

## Prüfverfahren
`node scripts/audit.mjs` (Node.js 18+, keine Abhängigkeiten). Das Skript liest dreiunddreißig Kerndateien aus dem Checkout, ermittelt vorhandene Dateipfade und prüft Versionsgleichheit, explizit ausgeschriebene Regel-IDs zwischen SKILL und den beiden aktiven Exporten, Weiterleitung des Alt-Exports, 29 nummerierte Zeilen der Forschungsbibliothek und einfache relative Markdown-Links dieser Kerndateien. Sechs Mutationskontrollen müssen jeweils einen absichtlich eingefügten Defekt erkennen. Exit 1 bei Befunden oder fehlgeschlagener Kontrolle. Das Skript ist kein semantischer Drehbuchprüfer; Schrägstrich-Kurzformen von IDs werden nicht expandiert, Linkfragmente und externe URLs werden nicht geprüft, komplexe Markdown-Linksyntax nicht vollständig unterstützt. Gleiche IDs bedeuten nicht gleiche Regelbedeutung.

## Umfang der Iteration 0.3.28
Ausgangsstand: 78b2e909c108fe3cc6628825015da09901bf6e9b. Alt-Export V0.3.4 ersetzt; vier veraltete Leselistenzeilen (11/19/21/23) und widersprüchliche Fortschrittsangaben zur modernen Comedy auf vorhandene Analysedateien abgeglichen. QA-01 und Negativkontrollen ergänzt. Keine neue Fachliteratur gelesen; bestehende Quellenangaben nicht erneut extern validiert. Auch ältere Behauptungen über Lektüre sind durch Dateiexistenz allein nicht bestätigt.

## Prüfgrenzen und nächste Schritte
Die reine JavaScript-Prüffunktion und ihre Mutationskontrollen werden in dieser Iteration auf den abgerufenen und geänderten Kerndateien ausgeführt. Der Node-Dateisystem-Adapter wird separat im lokalen Checkout zu testen sein. Weitere Module und Tests, semantische Regelgleichheit, externe Quellen und unabhängige Modellläufe bleiben offen. Bei Lektorat stets Negativkontrollen anwenden; siehe [Überarbeitung](rules/revision.md) und [Regressionstest](tests/revision-regression-01.md).

## V0.3.29
[Benchmark 1.0](benchmarks/README.md) ergänzt. Bewertungslogik separat mit sieben synthetischen Kontrollen ausgeführt; keine tatsächlichen Modellantworten, keine semantische Automatik. Node-Dateisystemadapter noch nicht im Checkout ausgeführt.

## V0.3.30
Kompaktfassung als separate Variante: Version und relative Zeichenlänge geprüft; Regel-ID-Parität gilt nur für die zwei ausführlichen Exporte. CTX-01 und Kontextvalidator mit neun synthetischen Kontrollen ausgeführt. Keine Tokenmessung, keine semantische Validierung, keine tatsächliche Modellgenerierung. Node-Dateisystemadapter noch nicht im Checkout ausgeführt.

## V0.3.31
Einheitlicher CLI-Test `node scripts/check-all.mjs` mit zehn positiven und negativen Prüfungen, einschließlich tatsächlicher Prozess-Exitcodes und JSON-Dateien. GitHub Actions [Qualitätsworkflow](.github/workflows/quality.yml) für Ubuntu und Windows, nur lesender Token, keine Modellgenerierung. Laufstatus in GitHub Actions prüfen; Workflow-Existenz allein ist kein erfolgreicher Lauf. Kontextvalidator untersagt ungeprüfte neue Constraints; genehmigte Vertragsänderungen getrennt dokumentieren. Keine neue Literatur oder Modellbewertung.

## V0.3.32
V0.3.31: GitHub Actions Run 48073440381 erfolgreich abgeschlossen. Neuer lokaler Runner mit synthetischem HTTP-Mock in CI. Kein tatsächlicher LM-Studio-Modelllauf durchgeführt. Laufzeit und Tokenfelder werden bei echten Anfragen erfasst, nicht geschätzt. Kontextzusammenstellung bleibt separat offen.

## V0.3.33
V0.3.32: CI-Lauf 48073977213 erfolgreich abgeschlossen. Kontext-Builder mit expliziter Modulauswahl, vollständigem Zustand, Pflichtauszügen, optionalen chronologischen Szenenausschnitten, Zeichenbudget und Hashes. Gemeinsame Zustandsvalidierung extrahiert. Neue CLI- und Negativtests in CI; kein Modelllauf. Externe Quellen nicht neu ausgewertet.

## V0.3.34
V0.3.33: CI-Lauf 48074582476 erfolgreich abgeschlossen. Neuer mehrstufiger Benchmark mit vier Szenen, 16 Auftragschecks, /64 Rubrik, getrennten anchored/rolling Designs und synthetischen CLI-Tests. Kein tatsächlicher Langfilm-, Gedächtnis- oder Modelltest. Kein neuer externer Forschungsabschnitt.

## V0.3.47
Manueller [Regressionstest für transitive Szenenabhängigkeiten](tests/revision-transitive-01.md); keine automatisierte semantische Prüfung, kein unabhängiger Modelllauf.

## V0.3.62
Kompaktexport manuell thematisch konsolidiert. Zeichenlänge 18372 → 7854; keine Tokenmessung oder semantische Gleichwertigkeitsgarantie. Vollständige Exporte bleiben Referenz. Dialogprobe und Grenzen: [Test](tests/compact-consolidation-01.md).

## V0.3.63
CI 48095101646 (V0.3.62) auf Windows und Ubuntu im CLI-Schritt fehlgeschlagen. README meldete 0.3.34 statt 0.3.62; dies verletzt die Versionsprüfung in audit.mjs. Explizite Regel-ID-Mengen der beiden Volltexte stimmen mit SKILL überein. README und aktive Exporte auf 0.3.63 synchronisiert. Keine vollständige lokale CLI-Ausführung; weitere Fehler nicht ausgeschlossen. Keine neue Literatur oder Modellmessung.

## V0.3.64
V0.3.63: CI 48095684962 erfolgreich. Neuer Versionssynchronisierer: node scripts/sync-version.mjs (Vorschau), --write (Schreiben), --self-test (synthetische Kontrollen). SKILL ist maßgeblich; Changelog bleibt manuell. Neue CI noch nicht bestätigt.

## V0.3.65
V0.3.64: CI 48096290583 erfolgreich. Neue Regel manuell geprüft, keine Modellmessung.

### Kompaktexport-Konsolidierung 0.3.75
Zehn Ergänzungen thematisch integriert; manuelle Zuordnung in [Test](tests/compact-consolidation-02.md). Keine semantische Gleichwertigkeit oder Modellwirkung behauptet.

### Integrierter Dialogtest 0.3.81
[Test mit Kontext, Gegenfassungen und Rubrik](tests/integrated-dialogue-01.md). Redaktioneller Test, keine unabhängige Modellmessung oder gemessene Spielzeit.

### Kompaktexport 0.3.91
[Abdeckungsprüfung](tests/compact-consolidation-03.md); keine semantische Gleichwertigkeit oder Tokenmessung behauptet.

## Faire Wendung (nach 0.3.123)
[Faire Wendung: A/B-Probe](tests/twist-fair-play-03.md), sieben Szenen, dokumentierte Wendungswahrheit und zwei Informationsverteilungen an derselben Szene. Vier Gegenproben (Hinweissentfernen, Zufallsprüfung, Gimmickry-Prüfung der Weltregeln, gestrichene Erklärnotiz). F-TWIST-02 und D-UPTAKE-01 nur angewendet, keine neue explizite Regel-ID, daher unveränderte Regel-ID-Parität der Volltexte. Variante A nicht als vollständige Fassung geschrieben; Bewertung redaktionell, kein Modelllauf, keine Spielzeitmessung.

## V0.3.122
Vorheriger GitHub-Workflow 48221783447 zu 24798f4 erfolgreich. [Integrierter kreativer Vergleich](tests/integrated-papiermuseum-review.md) mit vollständiger A/B-Fassung; keine automatisierte semantische Prüfung und keine externe Wirkungsmessung. Versionskopf und explizite Regel-ID-Parität der Volltexte geprüft; neue CI separat bestätigen.
