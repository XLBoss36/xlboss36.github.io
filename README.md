# xlboss36.github.io

Meine persönliche Website, gehostet mit GitHub Pages.

## Aufbau

```
index.html        Startseite (Über mich, Projekte, Kontakt)
hangman.html      Hangman-Spiel
impressum.html    Impressum und Datenschutz
geheim.html       Easter-Egg: Code-Eingabe
tresor.html       Easter-Egg: geheime Seite nach richtigem Code
favicon.svg       Symbol im Browser-Tab

css/
  style.css       Gemeinsames Design für alle Seiten (Farben in :root)
  hangman.css     Zusätzliche Styles für das Hangman-Spiel
  geheim.css      Dunkler Look für die beiden geheimen Seiten

js/
  main.js         Startseite: Auslöser für das Easter-Egg
  hangman.js      Spiellogik von Hangman (Wortliste oben in der Datei)
  geheim.js       Prüft den Code (Anleitung zum Ändern im Kommentar)
  tresor.js       Leitet zurück, wenn der Code nicht eingegeben wurde

downloads/        Herunterladbare Projektdateien (.zip)
```

## Häufige Änderungen

- **Farben oder Schrift:** Variablen ganz oben in `css/style.css`
- **Texte:** direkt in der jeweiligen HTML-Datei
- **Neues Projekt:** in `index.html` im Abschnitt `projekte` einen weiteren `<li class="card">` anlegen
- **Code für das Easter-Egg:** Anleitung oben in `js/geheim.js`

Lokal ansehen: `index.html` einfach im Browser öffnen.
