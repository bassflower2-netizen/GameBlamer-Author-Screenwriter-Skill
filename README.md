# GameBlamer Author & Screenwriter
Modellunabhängiger deutscher Autoren-Skill, Version 0.3.29. Einstieg: [SKILL.md](SKILL.md). Für ChatGPT: [Export](exports/chatgpt.md); für LM Studio: [System-Prompt](exports/lm-studio.txt). Module in rules/, Quellen in research/, Bewertungsfälle in tests/. Keine Modellgewichte oder Trainingsdatenbank. Keine Kopie von Büchern. Jeder Forschungszyklus dokumentiert tatsächlich gelesene Abschnitte, Regelstatus, originale Tests und überprüfbare Änderungen.

Gezielte [29-Quellen-Forschungsbibliothek](research/reading-queue-theatre-horror-comedy.md) für Theater, Horror-Comedy, Musical und Dialog; Status je Titel beachten.

[Qualitätssicherung und Prüfgrenzen](QA.md): reproduzierbare Strukturprüfung mit `node scripts/audit.mjs`; kein Modelltest. Der einzige eigenständige LM-Studio-Systemprompt ist [lm-studio.txt](exports/lm-studio.txt).

[Autoren-Benchmark 1.0](benchmarks/README.md): sechs standardisierte Aufgaben, getrennte Auftragschecks und Rubrik, manuelle Bewertung mit maschinenlesbarer Auswertung. Noch keine tatsächlichen Modellläufe.
