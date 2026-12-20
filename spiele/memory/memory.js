/* =========================================================
   Memory
   Die Symbole und ihre Farben stehen in SYMBOLS.
   Für ein 4×4-Feld werden genau 8 Symbole gebraucht.
   ========================================================= */

const SYMBOLS = [
  { text: "π", color: "#2f5bd3" },
  { text: "∑", color: "#d64545" },
  { text: "√", color: "#2e9e5b" },
  { text: "∞", color: "#c47a12" },
  { text: "Δ", color: "#8a4fd8" },
  { text: "λ", color: "#0f8f9c" },
  { text: "Ω", color: "#c2407e" },
  { text: "{ }", color: "#6b7a90" },
];
const FLIP_BACK_MS = 900;          // so lange bleiben falsche Paare sichtbar
const STORAGE_KEY = "memory-bestwert";

const gridEl = document.getElementById("grid");
const statusEl = document.getElementById("status");
const movesEl = document.getElementById("moves");
const pairsEl = document.getElementById("pairs");
const timeEl = document.getElementById("time");
const bestEl = document.getElementById("best");
const restartBtn = document.getElementById("restart");

let firstCard = null;
let locked = false;
let moves = 0;
let pairs = 0;
let seconds = 0;
let timer = null;

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const rest = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${rest}`;
}

function newGame() {
  clearInterval(timer);
  timer = null;
  firstCard = null;
  locked = false;
  moves = 0;
  pairs = 0;
  seconds = 0;

  gridEl.innerHTML = "";
  const deck = shuffle([...SYMBOLS, ...SYMBOLS]);

  for (const symbol of deck) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "memory-card";
    card.dataset.symbol = symbol.text;
    card.style.setProperty("--tone", symbol.color);
    card.setAttribute("aria-label", "Verdeckte Karte");
    card.innerHTML = `
      <span class="memory-face memory-back"></span>
      <span class="memory-face memory-front">${symbol.text}</span>`;
    card.addEventListener("click", () => flip(card));
    gridEl.appendChild(card);
  }

  statusEl.textContent = "Decke zwei Karten auf.";
  statusEl.classList.remove("won");
  updateStats();
}

function startTimer() {
  if (timer) {
    return;
  }
  timer = setInterval(() => {
    seconds++;
    timeEl.textContent = formatTime(seconds);
  }, 1000);
}

function flip(card) {
  if (locked || card === firstCard || card.classList.contains("is-matched")) {
    return;
  }

  startTimer();
  card.classList.add("is-flipped");
  card.setAttribute("aria-label", card.dataset.symbol);

  // Erste Karte des Zuges
  if (!firstCard) {
    firstCard = card;
    return;
  }

  // Zweite Karte: vergleichen
  moves++;
  const secondCard = card;

  if (firstCard.dataset.symbol === secondCard.dataset.symbol) {
    firstCard.classList.add("is-matched");
    secondCard.classList.add("is-matched");
    firstCard = null;
    pairs++;
    if (pairs === SYMBOLS.length) {
      finish();
    }
  } else {
    locked = true;
    const cardA = firstCard;
    firstCard = null;
    setTimeout(() => {
      for (const c of [cardA, secondCard]) {
        c.classList.remove("is-flipped");
        c.setAttribute("aria-label", "Verdeckte Karte");
      }
      locked = false;
    }, FLIP_BACK_MS);
  }

  updateStats();
}

function finish() {
  clearInterval(timer);

  const best = Number(localStorage.getItem(STORAGE_KEY));
  const isRecord = !best || moves < best;
  if (isRecord) {
    localStorage.setItem(STORAGE_KEY, moves);
  }

  statusEl.textContent = `Geschafft! Alle Paare in ${moves} Zügen und ${formatTime(seconds)}.`
    + (isRecord ? " Neuer Bestwert!" : "");
  statusEl.classList.add("won");
}

function updateStats() {
  const best = localStorage.getItem(STORAGE_KEY);
  movesEl.textContent = moves;
  pairsEl.textContent = `${pairs} / ${SYMBOLS.length}`;
  timeEl.textContent = formatTime(seconds);
  bestEl.textContent = best ? `${best} Züge` : "–";
}

restartBtn.addEventListener("click", newGame);

newGame();
