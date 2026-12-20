/* =========================================================
   Hangman
   Neue Wörter einfach in die Liste WORDS eintragen
   (nur Kleinbuchstaben a–z, keine Umlaute).
   ========================================================= */

const WORDS = ["hangman", "javascript", "html", "css", "developer"];
const MAX_MISTAKES = 6; // entspricht den 6 Körperteilen im Bild
const ALPHABET = "abcdefghijklmnopqrstuvwxyz";
const STORAGE_KEY = "hangman-statistik"; // Siege/Niederlagen im Browser speichern

const wordEl = document.getElementById("word");
const statusEl = document.getElementById("status");
const keyboardEl = document.getElementById("keyboard");
const attemptsEl = document.getElementById("attempts");
const wrongLettersEl = document.getElementById("wrong-letters");
const winsEl = document.getElementById("wins");
const lossesEl = document.getElementById("losses");
const restartBtn = document.getElementById("restart");
const parts = document.querySelectorAll(".hangman-part");

const stats = JSON.parse(localStorage.getItem(STORAGE_KEY)) || { wins: 0, losses: 0 };

let word = "";
let guessed = new Set();
let mistakes = 0;
let gameOver = false;

function newGame() {
  word = WORDS[Math.floor(Math.random() * WORDS.length)];
  guessed = new Set();
  mistakes = 0;
  gameOver = false;
  buildKeyboard();
  render();
}

function buildKeyboard() {
  keyboardEl.innerHTML = "";

  for (const letter of ALPHABET) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = letter.toUpperCase();
    button.dataset.letter = letter;
    button.addEventListener("click", () => guess(letter));
    keyboardEl.appendChild(button);
  }
}

function guess(letter) {
  if (gameOver || guessed.has(letter)) {
    return;
  }

  guessed.add(letter);

  const button = keyboardEl.querySelector(`[data-letter="${letter}"]`);
  button.disabled = true;

  if (word.includes(letter)) {
    button.classList.add("correct");
  } else {
    button.classList.add("wrong");
    mistakes++;
  }

  render();
}

function render() {
  const won = [...word].every((letter) => guessed.has(letter));
  const lost = mistakes >= MAX_MISTAKES;

  // Wort anzeigen: erratene Buchstaben, sonst Lücke (bei Niederlage aufdecken)
  wordEl.innerHTML = "";
  for (const letter of word) {
    const span = document.createElement("span");
    if (guessed.has(letter)) {
      span.textContent = letter.toUpperCase();
    } else if (lost) {
      span.textContent = letter.toUpperCase();
      span.classList.add("missed");
    } else {
      span.textContent = "\u00A0"; // geschütztes Leerzeichen als Platzhalter
    }
    wordEl.appendChild(span);
  }

  // Männchen zeichnen
  parts.forEach((part, index) => {
    part.classList.toggle("visible", index < mistakes);
  });

  // Seitenleiste
  const wrongLetters = [...guessed].filter((letter) => !word.includes(letter));
  attemptsEl.textContent = MAX_MISTAKES - mistakes;
  wrongLettersEl.textContent = wrongLetters.length ? wrongLetters.join(" ").toUpperCase() : "–";

  // Statuszeile
  statusEl.classList.remove("won", "lost");
  if (won) {
    statusEl.textContent = "Richtig! Du hast das Wort erraten.";
    statusEl.classList.add("won");
  } else if (lost) {
    statusEl.textContent = "Leider verloren – versuch es gleich noch einmal.";
    statusEl.classList.add("lost");
  } else {
    statusEl.textContent = "Wähle einen Buchstaben.";
  }

  // Spielende: Statistik speichern und keine weiteren Eingaben zulassen
  if ((won || lost) && !gameOver) {
    gameOver = true;
    if (won) {
      stats.wins++;
    } else {
      stats.losses++;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
    keyboardEl.querySelectorAll("button").forEach((button) => {
      button.disabled = true;
    });
  }

  winsEl.textContent = stats.wins;
  lossesEl.textContent = stats.losses;
}

// Eingabe über die echte Tastatur
document.addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) {
    return;
  }

  const key = event.key.toLowerCase();
  if (key.length === 1 && ALPHABET.includes(key)) {
    guess(key);
  }
});

restartBtn.addEventListener("click", newGame);

newGame();
