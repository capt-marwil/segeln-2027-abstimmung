# Entscheidungen

## ADR-1: GitHub Pages + Firebase Firestore (2026-12-12)
Kontext: Seite muss ohne Login für 9 Personen per Link erreichbar sein; Stimmen geteilt und live.
Entscheidung: Statische Seite auf GitHub Pages, Stimmen in Firestore (kostenloser Spark-Plan). Claude-Artifact verworfen, da dort jeder Abstimmende einen Claude-Account bräuchte.
Folgen: Kein Login → jeder mit Link könnte theoretisch unter fremdem Namen abstimmen. Für eine Freundesgruppe akzeptiert; Missbrauch ist im Leaderboard sichtbar und in der Konsole korrigierbar.

## ADR-2: Eine Stimme pro Person, nicht änderbar
Dokument-ID = Personen-ID (`votes/marcus`), Regeln erlauben nur `create`. Damit max. 9 Stimmen, keine Doppelstimmen. Korrekturen nur durch den Admin in der Firebase-Konsole.

## ADR-3: Demo-Modus
Ohne Firebase-Config speichert die Seite lokal (localStorage) und zeigt einen Hinweis – so ist sie vor dem Setup testbar.

```
Browser ──(Firebase JS SDK)──> Firestore: votes/{personId} {voter, boat, ts}
   ^
GitHub Pages (index.html, css, js)
```
