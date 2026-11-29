# Erkennungstest mit echten Aufnahmen

Aufnahmen (WAV aus „Testaufnahme“) liegen im Google-Drive-Ordner „Gitarrentrainer Aufnahmen“
(A = Notenständer, B = nah, C = iPhone-Filter, 29.11.2026). Als `A.wav`, `B.wav`, `C.wav` nach `/home/claude/h/` legen.

1. Testkopie bauen: `index.html` → `app.html` mit Hooks (`window.__on` bei jedem Anschlag), dann `python3 addexp.py app.html`
2. `./pbench.sh app.html` – spielt jede Aufnahme als Mikrofon in Chrome ab und zählt Treffer gegen `truth.json`
   (Zeit in Sekunden ab Aufnahmebeginn, MIDI-Ton). Seriell laufen lassen: parallele Chrome-Instanzen verfälschen das Timing.

Stand 48c6f20: A 28/30, B 33/33, C 34/38 (mit Tab-Erwartung).
