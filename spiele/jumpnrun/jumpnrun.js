/* =========================================================
   Jump and Run – Spielablauf
   Übertragen aus GamePanel.java, GameFrame.java,
   KeyHandler.java und GameOver.java.

   Neu gegenüber dem Original:
   - läuft im Browser und auf dem Handy (Tippen = Springen)
   - Pause (Esc oder Button) und Vollbild
   - Highscore und beste Läufe werden lokal im Browser
     gespeichert; wer angemeldet ist, landet zusätzlich in der
     Online-Bestenliste (siehe online.js und login.js)
   ========================================================= */

const STORAGE_KEY = "jumpnrun-daten";
const SCHRITT_MS = 1000 / SPIEL.FPS;          // Dauer eines Spiel-Schritts
const NEUSTART_SPERRE_MS = 600;               // kein versehentlicher Neustart direkt nach Game Over
const SPRUNG_TASTEN = ["Space", "KeyW", "ArrowUp"];
const SCHRIFT = "system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif";

// ---------- Elemente ----------

const runner = document.getElementById("runner");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const overlays = {
  start: document.getElementById("overlay-start"),
  pause: document.getElementById("overlay-pause"),
  gameover: document.getElementById("overlay-gameover"),
};
const startBtn = document.getElementById("start");
const pauseBtn = document.getElementById("pause-btn");
const fullscreenBtn = document.getElementById("fullscreen-btn");

const finalScoreEl = document.getElementById("final-score");
const finalHighscoreEl = document.getElementById("final-highscore");
const newRecordEl = document.getElementById("new-record");
const onlineStatusEl = document.getElementById("online-status");

const highscoreEl = document.getElementById("highscore");
const lastRunEl = document.getElementById("last-run");
const runsEl = document.getElementById("runs");
const bestPhaseEl = document.getElementById("best-phase");
const bestListEl = document.getElementById("best-list");

// ---------- Zustand ----------

let images = null;
let state = "loading";      // loading | start | running | paused | gameover
let game = null;            // aktueller Spielstand, siehe newGame()
let accumulator = 0;
let lastTime = performance.now();
let gameOverAt = 0;

// Eingaben: gedrückte Tasten und Finger/Maustasten
const keysDown = new Set();
const pointersDown = new Set();
let pressedSinceLastStep = false; // damit auch sehr kurze Tipper zählen

const daten = loadData();

// ---------- Gespeicherte Daten ----------

function loadData() {
  const standard = { bestenliste: [], laeufe: 0, letzter: null, bestePhase: 0 };
  try {
    return Object.assign(standard, JSON.parse(localStorage.getItem(STORAGE_KEY)));
  } catch {
    return standard;
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(daten));
}

function highscore() {
  return daten.bestenliste.length ? daten.bestenliste[0].score : 0;
}

// ---------- Spielstand ----------

function newGame() {
  return {
    player: new Player(),
    world: new World(images),
    obstacles: [],
    frames: 0,                       // zählt jeden Schritt (Score = frames / 10)
    phasenCounter: 0,                // Schritte ohne Pause, bestimmt die Phase
    phase: 0,                        // Index in PHASEN
    pause: false,                    // nach Phasenwechsel kurz keine neuen Steine
    pausenZeit: SPIEL.PAUSE_FRAMES,
    spawnTimer: 0,
    gameOver: false,
  };
}

function score() {
  return Math.floor(game.frames / 10); // im Original: score += 0.1 pro Schritt
}

function isUpPressed() {
  return keysDown.size > 0 || pointersDown.size > 0;
}

// Ein Spiel-Schritt (1/60 Sekunde), entspricht update() und der
// Schleife in run() aus GamePanel.java
function step() {
  const g = game;
  const phase = PHASEN[g.phase];
  const up = isUpPressed() || pressedSinceLastStep;
  pressedSinceLastStep = false;

  // Wie im Original wird die Spielfigur zweimal pro Schritt bewegt
  g.player.update(up);
  g.player.update(up);

  // Hindernisse bewegen, Zusammenstoß prüfen, alte entfernen
  for (const obstacle of g.obstacles) {
    obstacle.update();
    if (obstacle.intersects(g.player)) {
      g.gameOver = true;
    }
  }
  g.obstacles = g.obstacles.filter((obstacle) => obstacle.x + obstacle.width >= 0);

  // Neue Hindernisse erzeugen
  if (!g.pause) {
    g.spawnTimer++;
    const spawnTimerMax = Math.floor(Math.random() * phase.abstandZufall) + phase.abstandMin;
    if (g.spawnTimer > spawnTimerMax) {
      g.obstacles.push(new Obstacle(phase.tempo));
      g.spawnTimer = 0;
    }
  }

  // Pause nach Phasenwechsel herunterzählen
  if (!g.pause) {
    g.pausenZeit = SPIEL.PAUSE_FRAMES;
    g.phasenCounter++;
  } else if (g.pausenZeit <= 0) {
    g.pause = false;
  } else {
    g.pausenZeit--;
  }

  g.frames++;
  g.player.animate();

  // Nächste Phase erreicht?
  const next = PHASEN[g.phase + 1];
  if (next && g.phasenCounter > next.ab * SPIEL.FPS) {
    g.phase++;
    g.pause = true;
    g.player.gravitation = next.schwerkraft;
    g.player.playerJump = next.sprung;
  }

  if (g.gameOver) {
    endGame();
  }
}

// ---------- Zeichnen ----------

function draw() {
  if (!game) {
    return;
  }

  game.world.draw(ctx);

  // Bodenlinie
  ctx.fillStyle = "#000";
  ctx.fillRect(0, SPIEL.PLAYER_START_Y + SPIEL.TILE_SIZE, SPIEL.BREITE, 1);

  game.player.draw(ctx, images);
  for (const obstacle of game.obstacles) {
    obstacle.draw(ctx);
  }

  drawInfoBar();

  if (game.pause && state === "running") {
    drawPhaseBanner();
  }
}

// Blaue Leiste oben mit Phase und Score (InfoPanel im Original)
function drawInfoBar() {
  ctx.fillStyle = "rgb(50, 100, 200)";
  ctx.fillRect(0, 0, SPIEL.BREITE, SPIEL.INFO_HOEHE);

  ctx.fillStyle = "#fff";
  ctx.font = `bold 26px ${SCHRIFT}`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText(PHASEN[game.phase].name, 14, SPIEL.INFO_HOEHE / 2 + 1);
  ctx.textAlign = "right";
  ctx.fillText(`Score: ${score()}`, SPIEL.BREITE - 14, SPIEL.INFO_HOEHE / 2 + 1);
}

// Hinweis in der Mitte, solange nach einem Phasenwechsel Pause ist
function drawPhaseBanner() {
  ctx.save();
  ctx.globalAlpha = Math.min(1, game.pausenZeit / 60); // am Ende ausblenden
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fff";
  ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
  ctx.shadowBlur = 8;
  ctx.font = `bold 56px ${SCHRIFT}`;
  ctx.fillText(PHASEN[game.phase].name, SPIEL.BREITE / 2, 200);
  ctx.font = `600 24px ${SCHRIFT}`;
  ctx.fillText("Die Steine werden schneller!", SPIEL.BREITE / 2, 250);
  ctx.restore();
}

// Canvas scharf an Bildschirmgröße und Pixeldichte anpassen
function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0) {
    return;
  }
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  ctx.setTransform(canvas.width / SPIEL.BREITE, 0, 0, canvas.height / SPIEL.HOEHE, 0, 0);
  ctx.imageSmoothingEnabled = false; // Pixelgrafik bleibt scharf
  draw();
}

// ---------- Spielschleife ----------

function loop(now) {
  if (state === "running") {
    accumulator += Math.min(now - lastTime, 250);
    while (accumulator >= SCHRITT_MS && state === "running") {
      step();
      accumulator -= SCHRITT_MS;
    }
    draw();
  }
  lastTime = now;
  requestAnimationFrame(loop);
}

// ---------- Ablauf: Start, Pause, Game Over ----------

function showOverlay(name) {
  for (const [key, element] of Object.entries(overlays)) {
    element.hidden = key !== name;
  }
  runner.classList.toggle("is-running", state === "running");
  pauseBtn.disabled = state !== "running" && state !== "paused";
  pauseBtn.textContent = state === "paused" ? "Weiter" : "Pause";
}

function resetInput() {
  keysDown.clear();
  pointersDown.clear();
  pressedSinceLastStep = false;
}

function startGame() {
  if (state === "loading" || state === "running" || state === "paused") {
    return;
  }
  if (state === "gameover" && performance.now() - gameOverAt < NEUSTART_SPERRE_MS) {
    return;
  }

  game = newGame();
  resetInput();
  accumulator = 0;
  lastTime = performance.now();
  state = "running";
  showOverlay(null);
  document.activeElement?.blur();
  runner.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

function pauseGame() {
  if (state !== "running") {
    return;
  }
  state = "paused";
  resetInput();
  showOverlay("pause");
  draw();
}

function resumeGame() {
  if (state !== "paused") {
    return;
  }
  state = "running";
  resetInput();
  accumulator = 0;
  lastTime = performance.now();
  showOverlay(null);
  document.activeElement?.blur();
}

function endGame() {
  state = "gameover";
  gameOverAt = performance.now();
  resetInput();

  const punkte = score();
  const bisher = highscore();

  daten.laeufe++;
  daten.letzter = punkte;
  daten.bestePhase = Math.max(daten.bestePhase, game.phase);
  daten.bestenliste.push({ score: punkte, datum: new Date().toLocaleDateString("de-DE") });
  daten.bestenliste.sort((a, b) => b.score - a.score);
  daten.bestenliste = daten.bestenliste.slice(0, 5);
  saveData();

  finalScoreEl.textContent = punkte;
  finalHighscoreEl.textContent = Math.max(punkte, bisher);
  newRecordEl.hidden = punkte <= bisher;

  updatePanel();
  draw();
  showOverlay("gameover");

  // Online-Highscore speichern, falls angemeldet (siehe login.js)
  onlineStatusEl.textContent = "";
  OnlineUI.spielBeendet(punkte).then((text) => {
    if (state === "gameover") {
      onlineStatusEl.textContent = text;
    }
  });
}

// ---------- Seitenleiste ----------

function updatePanel() {
  highscoreEl.textContent = highscore();
  lastRunEl.textContent = daten.letzter ?? "–";
  runsEl.textContent = daten.laeufe;
  bestPhaseEl.textContent = daten.laeufe ? daten.bestePhase + 1 : "–";

  bestListEl.innerHTML = "";
  if (daten.bestenliste.length === 0) {
    const li = document.createElement("li");
    li.className = "is-empty";
    li.textContent = "Noch keine Läufe – leg los!";
    bestListEl.appendChild(li);
    return;
  }
  daten.bestenliste.forEach((eintrag) => {
    const li = document.createElement("li");
    const punkte = document.createElement("strong");
    punkte.textContent = eintrag.score;
    const datum = document.createElement("span");
    datum.textContent = eintrag.datum;
    li.append(punkte, datum);
    bestListEl.appendChild(li);
  });
}

// ---------- Eingaben ----------

// Tastatur (KeyHandler im Original)
document.addEventListener("keydown", (event) => {
  // Tippen im Anmeldeformular soll das Spiel nicht steuern
  if (event.target instanceof Element && event.target.closest("input, textarea, select")) {
    return;
  }

  if (state === "running") {
    if (SPRUNG_TASTEN.includes(event.code)) {
      event.preventDefault(); // Seite soll nicht scrollen
      keysDown.add(event.code);
      pressedSinceLastStep = true;
    } else if (event.key === "Escape" || event.key === "p") {
      pauseGame();
    }
    return;
  }

  // In den Menüs: Buttons und Links reagieren selbst
  if (event.repeat || (event.target instanceof Element && event.target.closest("button, a"))) {
    return;
  }
  if (SPRUNG_TASTEN.includes(event.code) || event.key === "Enter") {
    event.preventDefault();
    if (state === "paused") {
      resumeGame();
    } else {
      startGame();
    }
  }
});

document.addEventListener("keyup", (event) => {
  keysDown.delete(event.code);
});

// Maus und Touch: Drücken auf das Spielfeld = Springen
canvas.addEventListener("pointerdown", (event) => {
  if (state !== "running") {
    return;
  }
  event.preventDefault();
  pointersDown.add(event.pointerId);
  pressedSinceLastStep = true;
  canvas.setPointerCapture(event.pointerId);
});

for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
  canvas.addEventListener(type, (event) => pointersDown.delete(event.pointerId));
}

// Kein Kontextmenü bei langem Drücken auf dem Handy
runner.addEventListener("contextmenu", (event) => event.preventDefault());

// Tippen auf eine Einblendung startet bzw. setzt fort
overlays.start.addEventListener("click", startGame);
overlays.gameover.addEventListener("click", startGame);
overlays.pause.addEventListener("click", resumeGame);

pauseBtn.addEventListener("click", () => {
  pauseBtn.blur();
  if (state === "running") {
    pauseGame();
  } else {
    resumeGame();
  }
});

// Automatisch pausieren, wenn der Tab oder das Fenster verlassen wird
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    pauseGame();
  }
});
window.addEventListener("blur", pauseGame);

// ---------- Vollbild ----------

const vollbildMoeglich = document.fullscreenEnabled || document.webkitFullscreenEnabled;

function isFullscreen() {
  return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
}

if (vollbildMoeglich) {
  fullscreenBtn.hidden = false;
  fullscreenBtn.addEventListener("click", async () => {
    fullscreenBtn.blur();
    try {
      if (isFullscreen()) {
        await (document.exitFullscreen?.() ?? document.webkitExitFullscreen?.());
      } else {
        await (runner.requestFullscreen?.() ?? runner.webkitRequestFullscreen?.());
        await screen.orientation?.lock?.("landscape"); // auf Handys ins Querformat
      }
    } catch {
      // Querformat sperren klappt nicht überall – dann eben ohne
    }
  });
}

// ---------- Start ----------

function loadImages() {
  return Promise.all(Object.entries(BILDER).map(([name, src]) => new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve([name, image]);
    image.onerror = () => reject(new Error(`Bild fehlt: ${src}`));
    image.src = src;
  }))).then(Object.fromEntries);
}

new ResizeObserver(resizeCanvas).observe(canvas);
updatePanel();
showOverlay("start");

loadImages()
  .then((geladen) => {
    images = geladen;
    game = newGame(); // Vorschau hinter dem Startbildschirm
    state = "start";
    startBtn.disabled = false;
    startBtn.textContent = "Spiel starten";
    resizeCanvas();
  })
  .catch((error) => {
    console.error(error);
    startBtn.textContent = "Grafiken konnten nicht geladen werden";
  });

requestAnimationFrame(loop);
