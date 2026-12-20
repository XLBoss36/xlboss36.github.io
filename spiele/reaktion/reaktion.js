/* =========================================================
   Reaktionstest
   Ablauf: idle → waiting (rot) → go (grün) → result
           Wer bei "waiting" klickt, landet bei "early".
           Nach ROUNDS Versuchen: done (Durchschnitt).
   ========================================================= */

const ROUNDS = 5;
const MIN_DELAY_MS = 1500;   // kürzeste Wartezeit bis Grün
const MAX_DELAY_MS = 4500;   // längste Wartezeit bis Grün
const STORAGE_KEY = "reaktion-bestzeit";

const area = document.getElementById("area");
const titleEl = document.getElementById("area-title");
const textEl = document.getElementById("area-text");
const attemptsEl = document.getElementById("attempts");
const roundEl = document.getElementById("round");
const lastEl = document.getElementById("last");
const averageEl = document.getElementById("average");
const bestEl = document.getElementById("best");
const restartBtn = document.getElementById("restart");

let state = "idle";
let times = [];
let timeout = null;
let goTime = 0;

function setState(newState, title, text) {
  state = newState;
  area.dataset.state = newState;
  titleEl.textContent = title;
  textEl.textContent = text;
}

function rating(ms) {
  if (ms < 200) return "Blitzschnell!";
  if (ms < 250) return "Sehr gut!";
  if (ms < 300) return "Gut.";
  if (ms < 400) return "Solide.";
  return "Da geht noch was.";
}

function average() {
  return Math.round(times.reduce((sum, t) => sum + t, 0) / times.length);
}

function handlePress() {
  switch (state) {
    case "idle":
    case "result":
    case "early":
      startWaiting();
      break;
    case "waiting":
      clearTimeout(timeout);
      setState("early", "Zu früh!", "Warte, bis die Fläche grün ist. Klicken für einen neuen Versuch.");
      break;
    case "go":
      record();
      break;
    case "done":
      resetRound();
      startWaiting();
      break;
  }
}

function startWaiting() {
  setState("waiting", "Warte auf Grün …", "Noch nicht klicken.");
  const delay = MIN_DELAY_MS + Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS);
  timeout = setTimeout(() => {
    setState("go", "Jetzt klicken!", "");
    goTime = performance.now();
  }, delay);
}

function record() {
  const ms = Math.round(performance.now() - goTime);
  times.push(ms);

  const best = Number(localStorage.getItem(STORAGE_KEY));
  if (!best || ms < best) {
    localStorage.setItem(STORAGE_KEY, ms);
  }

  if (times.length >= ROUNDS) {
    const avg = average();
    setState("done", `Durchschnitt: ${avg} ms`, `${rating(avg)} Klicken für eine neue Runde.`);
  } else {
    setState("result", `${ms} ms`, `${rating(ms)} Klicken für Versuch ${times.length + 1} von ${ROUNDS}.`);
  }

  updateStats();
}

function resetRound() {
  clearTimeout(timeout);
  times = [];
  updateStats();
}

function updateStats() {
  const best = localStorage.getItem(STORAGE_KEY);
  roundEl.textContent = `${times.length} / ${ROUNDS}`;
  lastEl.textContent = times.length ? `${times[times.length - 1]} ms` : "–";
  averageEl.textContent = times.length ? `${average()} ms` : "–";
  bestEl.textContent = best ? `${best} ms` : "–";

  // Versuche als kleine Liste anzeigen, schnellster hervorgehoben
  const fastest = Math.min(...times);
  attemptsEl.innerHTML = "";
  times.forEach((t, i) => {
    const li = document.createElement("li");
    li.textContent = `${i + 1}. ${t} ms`;
    if (times.length > 1 && t === fastest) {
      li.classList.add("is-best");
    }
    attemptsEl.appendChild(li);
  });
}

// pointerdown statt click: reagiert ohne Verzögerung, auch auf Touch-Geräten
area.addEventListener("pointerdown", (event) => {
  if (event.button === 0) {
    handlePress();
  }
});

// Leertaste (oder Enter, wenn die Fläche ausgewählt ist)
document.addEventListener("keydown", (event) => {
  if (event.repeat || event.target.closest("button, a, input")) {
    return;
  }
  if (event.code === "Space" || (event.key === "Enter" && event.target === area)) {
    event.preventDefault();
    handlePress();
  }
});

restartBtn.addEventListener("click", () => {
  restartBtn.blur(); // damit die Leertaste danach wieder das Spiel steuert
  resetRound();
  setState("idle", "Klicke hier, um zu starten", "Statt zu klicken kannst du auch die Leertaste drücken.");
});

updateStats();
