# GameBlamer Author & Screenwriter
Modellunabhängiger deutscher Autoren-Skill, Version 0.3.107. Einstieg: [SKILL.md](SKILL.md). Für ChatGPT: [Export](exports/chatgpt.md); für LM Studio: [System-Prompt](exports/lm-studio.txt). Module in rules/, Quellen in research/, Bewertungsfälle in tests/. Keine Modellgewichte oder Trainingsdatenbank. Keine Kopie von Büchern. Jeder Forschungszyklus dokumentiert tatsächlich gelesene Abschnitte, Regelstatus, originale Tests und überprüfbare Änderungen.

Gezielte [29-Quellen-Forschungsbibliothek](research/reading-queue-theatre-horror-comedy.md) für Theater, Horror-Comedy, Musical und Dialog; Status je Titel beachten.

[Qualitätssicherung und Prüfgrenzen](QA.md): reproduzierbare Strukturprüfung mit `node scripts/audit.mjs`; kein Modelltest. Der ausführliche Referenz-Systemprompt ist [lm-studio.txt](exports/lm-studio.txt); [Kompaktfassung](exports/lm-studio-compact.txt) optional für begrenzten Kontext. Nicht beide gleichzeitig als Systemprompt laden.

[Autoren-Benchmark 1.0](benchmarks/README.md): sechs standardisierte Aufgaben, getrennte Auftragschecks und Rubrik, manuelle Bewertung mit maschinenlesbarer Auswertung. Noch keine tatsächlichen Modellläufe.

[Kontextübergabe für lange Projekte](workflows/context-handoff.md): akzeptierten Kanon, offene Fäden und Zustandsänderungen über Chat- und Kapitelgrenzen nachvollziehbar sichern.

Alle technischen Prüfungen lokal (Node.js 18+): `node scripts/check-all.mjs`. Automatisierte Prüfung auf Ubuntu und Windows: [Quality Workflow](.github/workflows/quality.yml). Keine tatsächliche Modellbewertung durch CI.

[Lokaler LM-Studio-Benchmark-Runner](benchmarks/local-runner.md): Baseline, Vollfassung und Kompaktfassung automatisiert generieren, unveränderte Antworten und Messdaten lokal erfassen. Keine automatische literarische Bewertung.

[Kontext-Builder](workflows/context-builder.md): Fachmodule ausdrücklich auswählen, akzeptierte Zustände und Szenenausschnitte budgetbewusst zu einem Nachrichtenpaket zusammenstellen. Keine automatische Modellanfrage.

[Mehrstufiger Langfilm-Benchmark](benchmarks/longform-protocol.md): vier zusammenhängende Szenen, Vergleich fester und selbst generierter Vorgeschichten, frische Chats, getrennte Kontinuitäts- und Qualitätsbewertung.

Forschungspriorität: [Schreibqualität und menschliches Verhalten](research/writing-quality-priority.md).

Kreative Priorität (Nutzerentscheidung, 08.12.2026): Die Qualität der eigenständigen Geschichte, Prosa oder des Drehbuchs hat Vorrang vor technischen Produktionsfragen. Bei der Weiterentwicklung dieses Skills Forschungs- und Schreibzeit zuerst in originelle Prämissen, kausale Handlung, lebendige Figuren, glaubwürdige Dialoge, emotionale Wirkung, Genre, Sprache und Überarbeitung vollständiger Texte investieren. Keine H3-Prompts, Modell-/Batch-Kompatibilität, Clipplanung oder Produktionsoptimierung als Voraussetzung guter Geschichten behandeln; technische Übergaben nur auf separaten Auftrag. Kontinuität als erzählerische Qualität bewahren, nicht als Ersatz für literarische Qualität. Keine Pflicht zu Checklisten im Lesetext; Regeln selektiv nach ihrer tatsächlichen erzählerischen Funktion nutzen.
