# Segeln 2027 – Boots-Abstimmung

Statische Abstimmungsseite (GitHub Pages) für den Törn 02.–09.10.2027. Stimmen liegen in Firebase Firestore.

## Struktur
- `index.html` – Seite
- `css/style.css` – Gestaltung (griechisches Blau/Weiß)
- `js/app.js` – Oberfläche (Karten, Leaderboard, Formular)
- `js/store.js` – Speicher: Firestore oder lokaler Demo-Modus
- `js/config.js` – Abstimmende, Reviere, Firebase-Zugang
- `js/boats.js` – Bootsdaten aus dem Angebot von Sailing Office
- `firestore.rules` – Regeln: 9 Namen, je eine Stimme, keine Änderung

## Lokal starten
`python3 -m http.server 8765` → http://localhost:8765

## Stimme zurücksetzen
Firebase-Konsole → Firestore → `votes` → Dokument der Person löschen.
