/* =========================================================
   Tic-Tac-Toe
   Modi: "leicht" (Computer zieht zufällig),
         "schwer" (Computer spielt perfekt, Minimax-Verfahren),
         "zweier" (zwei Personen an einem Gerät).
   Du spielst immer X, der Computer O.
   ========================================================= */

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // waagerecht
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // senkrecht
  [0, 4, 8], [2, 4, 6],            // diagonal
];
const COMPUTER_DELAY_MS = 450;

const gridEl = document.getElementById("grid");
const statusEl = document.getElementById("status");
const modeButtons = document.querySelectorAll("#modes button");
const labelX = document.getElementById("label-x");
const labelO = document.getElementById("label-o");
const scoreXEl = document.getElementById("score-x");
const scoreOEl = document.getElementById("score-o");
const scoreDrawEl = document.getElementById("score-draw");
const restartBtn = document.getElementById("restart");

let mode = "schwer";
let board = [];
let current = "X";
let starter = "O"; // wird beim ersten newRound() auf "X" gewechselt
let over = false;
let computerTimeout = null;
let score = { X: 0, O: 0, draw: 0 };

const cells = [];
for (let i = 0; i < 9; i++) {
  const cell = document.createElement("button");
  cell.type = "button";
  cell.className = "ttt-cell";
  cell.setAttribute("aria-label", `Feld ${i + 1}`);
  cell.addEventListener("click", () => humanMove(i));
  gridEl.appendChild(cell);
  cells.push(cell);
}

function vsComputer() {
  return mode !== "zweier";
}

function newRound() {
  clearTimeout(computerTimeout);
  board = Array(9).fill(null);
  over = false;
  starter = starter === "X" ? "O" : "X"; // Anfang wechselt jede Runde
  current = starter;
  render();

  if (vsComputer() && current === "O") {
    computerTimeout = setTimeout(computerMove, COMPUTER_DELAY_MS);
  }
}

function humanMove(index) {
  if (over || board[index] || (vsComputer() && current === "O")) {
    return;
  }

  place(index);

  if (!over && vsComputer()) {
    computerTimeout = setTimeout(computerMove, COMPUTER_DELAY_MS);
  }
}

function computerMove() {
  const free = board.map((value, i) => (value ? null : i)).filter((i) => i !== null);
  const index = mode === "leicht"
    ? free[Math.floor(Math.random() * free.length)]
    : bestMove(board);
  place(index);
}

function place(index) {
  board[index] = current;
  const result = checkResult(board);

  if (result) {
    over = true;
    if (result.winner) {
      score[result.winner]++;
      result.line.forEach((i) => cells[i].classList.add("win"));
    } else {
      score.draw++;
    }
  } else {
    current = current === "X" ? "O" : "X";
  }

  render(result);
}

// Gibt {winner, line} bei Sieg, {winner: null} bei Unentschieden, sonst null zurück
function checkResult(b) {
  for (const line of LINES) {
    const [a, c, d] = line;
    if (b[a] && b[a] === b[c] && b[a] === b[d]) {
      return { winner: b[a], line };
    }
  }
  return b.every(Boolean) ? { winner: null } : null;
}

// Minimax: probiert alle Züge durch und wählt den besten für O
function bestMove(b) {
  let bestScore = -Infinity;
  let move = null;
  b.forEach((value, i) => {
    if (value) return;
    b[i] = "O";
    const s = minimax(b, false, 0);
    b[i] = null;
    if (s > bestScore) {
      bestScore = s;
      move = i;
    }
  });
  return move;
}

function minimax(b, isComputerTurn, depth) {
  const result = checkResult(b);
  if (result) {
    if (result.winner === "O") return 10 - depth;  // schneller Sieg ist besser
    if (result.winner === "X") return depth - 10;
    return 0;
  }

  let best = isComputerTurn ? -Infinity : Infinity;
  b.forEach((value, i) => {
    if (value) return;
    b[i] = isComputerTurn ? "O" : "X";
    const s = minimax(b, !isComputerTurn, depth + 1);
    b[i] = null;
    best = isComputerTurn ? Math.max(best, s) : Math.min(best, s);
  });
  return best;
}

function render(result = null) {
  board.forEach((value, i) => {
    const cell = cells[i];
    cell.textContent = value || "";
    cell.classList.toggle("x", value === "X");
    cell.classList.toggle("o", value === "O");
    cell.disabled = over || Boolean(value);
    if (!result) cell.classList.remove("win");
  });

  // Statuszeile
  statusEl.classList.remove("won", "lost");
  if (result && result.winner) {
    if (!vsComputer()) {
      statusEl.textContent = `${result.winner} gewinnt!`;
      statusEl.classList.add("won");
    } else if (result.winner === "X") {
      statusEl.textContent = "Du hast gewonnen!";
      statusEl.classList.add("won");
    } else {
      statusEl.textContent = "Der Computer gewinnt.";
      statusEl.classList.add("lost");
    }
  } else if (result) {
    statusEl.textContent = "Unentschieden.";
  } else if (vsComputer()) {
    statusEl.textContent = current === "X" ? "Du bist am Zug." : "Der Computer überlegt …";
  } else {
    statusEl.textContent = `${current} ist am Zug.`;
  }

  // Punktestand
  labelX.textContent = vsComputer() ? "Du" : "Spieler X";
  labelO.textContent = vsComputer() ? "Computer" : "Spieler O";
  scoreXEl.textContent = score.X;
  scoreOEl.textContent = score.O;
  scoreDrawEl.textContent = score.draw;
}

// Moduswechsel setzt den Punktestand zurück
modeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    mode = button.dataset.mode;
    modeButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
    score = { X: 0, O: 0, draw: 0 };
    starter = "O";
    newRound();
  });
});

restartBtn.addEventListener("click", newRound);

newRound();
