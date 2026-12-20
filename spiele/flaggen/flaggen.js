/* =========================================================
   Flaggen-Quiz
   Ursprünglich in PHP geschrieben (selection.php, view.php),
   hier nach JavaScript übertragen, weil GitHub Pages kein
   PHP ausführen kann.

   Die Länderliste (LAENDER) steht in daten/laender.js,
   die Bilder liegen in daten/flags/.
   ========================================================= */

const FLAG_PATH = "daten/flags/";
const OPTION_COUNT = 4;                     // Anzahl der Antwortmöglichkeiten
const STORAGE_KEY = "flaggen-beste-serie";  // Bestwert im Browser speichern

const flagEl = document.getElementById("flag");
const statusEl = document.getElementById("status");
const optionsEl = document.getElementById("options");
const nextBtn = document.getElementById("next");
const restartBtn = document.getElementById("restart");
const correctEl = document.getElementById("correct");
const wrongEl = document.getElementById("wrong");
const streakEl = document.getElementById("streak");
const bestEl = document.getElementById("best");
const totalEl = document.getElementById("total");

let deck = [];        // noch nicht gezeigte Länder in zufälliger Reihenfolge
let current = null;   // aktuelles Land: [Name, Dateiname]
let answered = false;
let failedImages = 0; // fehlende Bilder hintereinander
let stats = { correct: 0, wrong: 0, streak: 0 };
let best = Number(localStorage.getItem(STORAGE_KEY)) || 0;

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function flagUrl(country) {
  return `${FLAG_PATH}${country[1]}.png`;
}

// Nächstes Land aus dem Stapel ziehen; ist er leer, neu mischen
function drawCountry() {
  if (deck.length === 0) {
    deck = shuffle([...LAENDER]);
    // nicht dieselbe Flagge zweimal direkt hintereinander
    if (current && deck[deck.length - 1] === current) {
      deck.unshift(deck.pop());
    }
  }
  return deck.pop();
}

// Drei falsche Antworten zufällig auswählen (wie früher in selection.php)
function pickWrongAnswers() {
  const wrong = [];
  while (wrong.length < OPTION_COUNT - 1) {
    const country = LAENDER[Math.floor(Math.random() * LAENDER.length)];
    if (country !== current && !wrong.includes(country)) {
      wrong.push(country);
    }
  }
  return wrong;
}

function newQuestion() {
  current = drawCountry();
  answered = false;

  // Flagge erst zeigen, wenn sie geladen ist (siehe "load" weiter unten)
  flagEl.classList.add("is-loading");
  flagEl.src = flagUrl(current);

  // Antworten mischen und als Buttons anzeigen
  const choices = shuffle([current, ...pickWrongAnswers()]);
  optionsEl.innerHTML = "";
  choices.forEach((country, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "option";
    button.disabled = true;
    button.dataset.code = country[1];

    const key = document.createElement("span");
    key.className = "option-key";
    key.textContent = index + 1;
    const name = document.createElement("span");
    name.textContent = country[0];

    button.append(key, name);
    button.addEventListener("click", () => answer(button));
    optionsEl.appendChild(button);
  });

  statusEl.textContent = "Welches Land ist das?";
  statusEl.classList.remove("won", "lost");
  nextBtn.classList.add("is-waiting");

  // Nächste Flagge schon im Hintergrund laden, damit es flüssig weitergeht
  if (deck.length > 0) {
    new Image().src = flagUrl(deck[deck.length - 1]);
  }
}

function answer(chosenButton) {
  if (answered) {
    return;
  }
  answered = true;

  const isRight = chosenButton.dataset.code === current[1];

  optionsEl.querySelectorAll(".option").forEach((button) => {
    button.disabled = true;
    if (button.dataset.code === current[1]) {
      button.classList.add("is-correct");
    } else if (button === chosenButton) {
      button.classList.add("is-wrong");
    } else {
      button.classList.add("is-dimmed");
    }
  });

  if (isRight) {
    stats.correct++;
    stats.streak++;
    if (stats.streak > best) {
      best = stats.streak;
      localStorage.setItem(STORAGE_KEY, best);
    }
    statusEl.textContent = "Richtig!";
    statusEl.classList.add("won");
  } else {
    stats.wrong++;
    stats.streak = 0;
    statusEl.textContent = `Leider falsch – das ist ${current[0]}.`;
    statusEl.classList.add("lost");
  }

  updateStats();
  nextBtn.classList.remove("is-waiting");
  nextBtn.focus({ preventScroll: true });
}

function updateStats() {
  correctEl.textContent = stats.correct;
  wrongEl.textContent = stats.wrong;
  streakEl.textContent = stats.streak;
  bestEl.textContent = best;
}

function restart() {
  stats = { correct: 0, wrong: 0, streak: 0 };
  deck = [];
  updateStats();
  newQuestion();
}

// Flagge geladen: anzeigen und Antworten freigeben
flagEl.addEventListener("load", () => {
  failedImages = 0;
  flagEl.classList.remove("is-loading");
  if (!answered) {
    optionsEl.querySelectorAll(".option").forEach((button) => {
      button.disabled = false;
    });
  }
});

// Bild fehlt: Hinweis in der Konsole und einfach die nächste Flagge nehmen
flagEl.addEventListener("error", () => {
  console.warn(`Flaggenbild fehlt: ${flagUrl(current)}`);
  failedImages++;
  if (failedImages < 10) {
    newQuestion();
  } else {
    statusEl.textContent = "Die Flaggenbilder konnten nicht geladen werden.";
    statusEl.classList.add("lost");
  }
});

// Tastatur: 1–4 wählt eine Antwort, Enter zeigt die nächste Flagge
document.addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) {
    return;
  }

  const number = Number(event.key);
  if (!answered && number >= 1 && number <= OPTION_COUNT) {
    const button = optionsEl.children[number - 1];
    if (button && !button.disabled) {
      answer(button);
    }
  } else if (answered && event.key === "Enter" && !event.target.closest("button")) {
    newQuestion();
  }
});

nextBtn.addEventListener("click", () => {
  if (answered) {
    newQuestion();
  }
});

restartBtn.addEventListener("click", restart);

totalEl.textContent = LAENDER.length;
updateStats();
newQuestion();
