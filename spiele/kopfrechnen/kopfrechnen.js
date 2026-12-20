/* =========================================================
   Kopfrechnen
   Die Zahlenbereiche der Aufgaben stehen in newTask().
   ========================================================= */

const DURATION_S = 60;
const STORAGE_KEY = "kopfrechnen-rekord";

const taskEl = document.getElementById("task");
const form = document.getElementById("form");
const input = document.getElementById("answer");
const statusEl = document.getElementById("status");
const startBtn = document.getElementById("start");
const timerFill = document.getElementById("timer-fill");
const timeEl = document.getElementById("time");
const scoreEl = document.getElementById("score");
const mistakesEl = document.getElementById("mistakes");
const highscoreEl = document.getElementById("highscore");

let running = false;
let score = 0;
let mistakes = 0;
let answer = 0;
let endTime = 0;
let interval = null;
let flashTimeout = null;

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function newTask() {
  const operator = ["+", "−", "×", "÷"][rand(0, 3)];
  let a;
  let b;

  if (operator === "+") {        // Ergebnis höchstens 100
    a = rand(5, 89);
    b = rand(2, 100 - a);
    answer = a + b;
  } else if (operator === "−") { // Ergebnis immer positiv
    a = rand(10, 100);
    b = rand(2, a - 1);
    answer = a - b;
  } else if (operator === "×") { // kleines Einmaleins
    a = rand(2, 10);
    b = rand(2, 10);
    answer = a * b;
  } else {                       // Division ohne Rest
    b = rand(2, 10);
    answer = rand(2, 10);
    a = b * answer;
  }

  taskEl.textContent = `${a} ${operator} ${b}`;
  input.value = "";
}

function start() {
  running = true;
  score = 0;
  mistakes = 0;
  endTime = performance.now() + DURATION_S * 1000;

  input.disabled = false;
  input.focus();
  startBtn.hidden = true;
  statusEl.textContent = "Los geht's!";
  statusEl.classList.remove("won");

  newTask();
  updateStats();
  interval = setInterval(tick, 100);
  tick();
}

function tick() {
  const remaining = Math.max(0, endTime - performance.now());
  timerFill.style.width = `${(remaining / (DURATION_S * 1000)) * 100}%`;
  timerFill.classList.toggle("is-low", remaining < 10000);
  timeEl.textContent = `${Math.ceil(remaining / 1000)} s`;

  if (remaining <= 0) {
    finish();
  }
}

function finish() {
  clearInterval(interval);
  running = false;
  input.disabled = true;
  input.value = "";
  taskEl.textContent = "Zeit um!";

  const record = Number(localStorage.getItem(STORAGE_KEY)) || 0;
  const isRecord = score > record;
  if (isRecord) {
    localStorage.setItem(STORAGE_KEY, score);
  }

  statusEl.textContent = `Du hast ${score} Aufgaben gelöst.` + (isRecord ? " Neuer Rekord!" : "");
  statusEl.classList.toggle("won", isRecord);
  startBtn.textContent = "Nochmal";
  startBtn.hidden = false;
  startBtn.focus();
  updateStats();
}

function flash(className) {
  input.classList.remove("is-correct", "is-wrong", "shake");
  void input.offsetWidth; // Animation neu starten
  input.classList.add(className);
  if (className === "is-wrong") {
    input.classList.add("shake");
  }
  clearTimeout(flashTimeout);
  flashTimeout = setTimeout(() => input.classList.remove("is-correct", "is-wrong"), 400);
}

function updateStats() {
  const record = localStorage.getItem(STORAGE_KEY);
  scoreEl.textContent = score;
  mistakesEl.textContent = mistakes;
  highscoreEl.textContent = record || "–";
}

// Nur Ziffern zulassen; richtige Ergebnisse sofort erkennen
input.addEventListener("input", () => {
  input.value = input.value.replace(/\D/g, "");
  if (running && input.value !== "" && Number(input.value) === answer) {
    score++;
    flash("is-correct");
    newTask();
    updateStats();
  }
});

// Enter: Eingabe prüfen (richtige wurden schon oben erkannt)
form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!running || input.value === "") {
    return;
  }
  mistakes++;
  flash("is-wrong");
  input.value = "";
  updateStats();
});

startBtn.addEventListener("click", start);

updateStats();
