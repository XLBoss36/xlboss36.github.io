/* =========================================================
   Jump and Run – Einstellungen
   Hier lässt sich das Spiel anpassen, ohne die Spiellogik
   anzufassen. Die Werte entsprechen dem Java-Original
   (GamePanel.java, Player.java).
   ========================================================= */

const SPIEL = {
  TILE_SIZE: 30,          // Größe einer Kachel in Pixeln
  BREITE: 30 * 30,        // 30 Kacheln = 900 px
  HOEHE: 20 * 30,         // 20 Kacheln = 600 px
  FPS: 60,                // Spiel-Schritte pro Sekunde
  PLAYER_X: 60,           // feste x-Position der Spielfigur
  PLAYER_START_Y: 420 - 30, // Spielfigur steht auf dem Boden (y = 420)
  MAX_FALL: 10,           // maximale Fallgeschwindigkeit
  PAUSE_FRAMES: 240,      // nach jedem Phasenwechsel 4 s keine neuen Steine
  INFO_HOEHE: 40,         // Höhe der blauen Leiste oben
};

/* Ab welcher Spielzeit (Sekunden, ohne Pausen) welche Phase beginnt.
   tempo:          Geschwindigkeit neuer Steine (Pixel pro Schritt)
   abstandMin:     Mindestabstand zwischen zwei Steinen (in Schritten)
   abstandZufall:  zufälliger Zusatzabstand (0 bis Wert - 1)
   schwerkraft / sprung: Physik der Spielfigur */
const PHASEN = [
  { ab: 0,   name: "Phase 1",      tempo: 5,  abstandMin: 50, abstandZufall: 30, schwerkraft: 0.25, sprung: -8.5 },
  { ab: 10,  name: "Phase 2",      tempo: 6,  abstandMin: 48, abstandZufall: 30, schwerkraft: 0.25, sprung: -8.5 },
  { ab: 25,  name: "Phase 3",      tempo: 7,  abstandMin: 43, abstandZufall: 30, schwerkraft: 0.25, sprung: -8.5 },
  { ab: 40,  name: "Phase 4",      tempo: 8,  abstandMin: 33, abstandZufall: 30, schwerkraft: 0.25, sprung: -8.5 },
  { ab: 80,  name: "Phase 5",      tempo: 10, abstandMin: 26, abstandZufall: 40, schwerkraft: 0.3,  sprung: -8.5 },
  { ab: 140, name: "Phase 6",      tempo: 12, abstandMin: 21, abstandZufall: 45, schwerkraft: 0.35, sprung: -9 },
  { ab: 180, name: "Phase 7",      tempo: 14, abstandMin: 21, abstandZufall: 40, schwerkraft: 0.35, sprung: -9 },
  { ab: 240, name: "Letzte Phase", tempo: 16, abstandMin: 21, abstandZufall: 30, schwerkraft: 0.35, sprung: -9 },
];

// Bilder (liegen im Ordner imgs/)
const BILDER = {
  sky1: "imgs/SkyTile1.png",
  sky2: "imgs/SkyTile2.png",
  gras1: "imgs/GrasTile1.png",
  gras2: "imgs/GrasTile2.png",
  player1: "imgs/PlayerTile1.png",
  player2: "imgs/PlayerTile2.png",
};

/* Online-Bestenliste mit Firebase
   apiKey: der "Web-API-Schlüssel" aus der Firebase-Konsole
           (Projekteinstellungen → Allgemein). Er ist für Webseiten
           gedacht und darf öffentlich im Code stehen, sollte aber in
           der Google-Cloud-Konsole auf https://xlboss36.github.io/*
           eingeschränkt sein. Solange er leer ist, bleibt die
           Online-Bestenliste ausgeschaltet.
   datenbank: Adresse der Realtime Database
   emailDomain: Firebase braucht für Konten eine E-Mail-Adresse.
           Aus dem Spielernamen wird intern name@<emailDomain>.
           Es werden nie E-Mails verschickt. */
const FIREBASE = {
  apiKey: "AIzaSyBqbSH1VVEHYLOeWG5yerFzD11rqOhW6ts",
  datenbank: "https://jumpandrunhighscores-default-rtdb.europe-west1.firebasedatabase.app",
  emailDomain: "jumpandrun.xlboss36.github.io",
};
