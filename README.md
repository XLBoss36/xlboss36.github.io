# xlboss36.github.io

Meine persönliche Website, gehostet mit GitHub Pages.

## Aufbau

```
index.html            Startseite (Über mich, Projekte, Kontakt)
impressum.html        Impressum und Datenschutz
geheim.html           Easter-Egg: Code-Eingabe
tresor.html           Easter-Egg: geheime Seite nach richtigem Code
favicon.svg           Symbol im Browser-Tab

css/
  style.css           Gemeinsames Design für alle Seiten (Farben in :root)
  spiele.css          Gemeinsames Layout für alle Spielseiten
  geheim.css          Dunkler Look für die beiden geheimen Seiten

js/
  main.js             Startseite: Auslöser für das Easter-Egg
  geheim.js           Prüft den Code (Anleitung zum Ändern im Kommentar)
  tresor.js           Leitet zurück, wenn der Code nicht eingegeben wurde

spiele/               Jedes Spiel hat einen eigenen Ordner
  flaggen/            index.html, flaggen.css, flaggen.js
    daten/            laender.js (Länderliste) und flags/ (Flaggenbilder)
  jumpnrun/           index.html, jumpnrun.css und mehrere Skripte:
                        einstellungen.js (Tempo, Phasen), player.js,
                        obstacle.js, world.js, jumpnrun.js (Ablauf)
    imgs/             Grafiken (Himmel, Gras, Spielfigur)
  hangman/            index.html, hangman.css, hangman.js
  memory/             index.html, memory.css, memory.js
  tictactoe/          index.html, tictactoe.css, tictactoe.js
  reaktion/           index.html, reaktion.css, reaktion.js
  kopfrechnen/        index.html, kopfrechnen.css, kopfrechnen.js

downloads/            Herunterladbare Projektdateien (.zip)
```

## Häufige Änderungen

- **Farben, Schrift, Breite:** Variablen ganz oben in `css/style.css`
- **Texte:** direkt in der jeweiligen HTML-Datei
- **Code für das Easter-Egg:** Anleitung oben in `js/geheim.js`

## Neues Spiel hinzufügen

1. Einen bestehenden Spiele-Ordner (z. B. `spiele/memory/`) kopieren und umbenennen.
2. In der neuen `index.html` Titel und Texte anpassen. Das Spielfeld kommt in
   `<section class="game-board">`, Statistik und Regeln in `<aside class="game-panel">`.
3. Die Pfade zu den gemeinsamen Dateien beginnen mit `../../`
   (z. B. `../../css/style.css`), weil das Spiel zwei Ordner tiefer liegt.
4. Auf der Startseite (`index.html`, Abschnitt `projekte`) eine neue Karte
   `<li class="card">` anlegen und auf `spiele/<ordner>/index.html` verlinken.

Spielstände (Bestwerte usw.) werden nur lokal im Browser gespeichert (`localStorage`).

Lokal ansehen: `index.html` einfach im Browser öffnen.
