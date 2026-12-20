/* =========================================================
   Geheime Seite: Code-Eingabe
   Der Code steht nicht im Klartext im Quelltext, sondern nur
   als SHA-256-Hash. Wird der richtige Code eingegeben, geht
   es weiter zur nächsten geheimen Seite (tresor.html).

   Code ändern:
   1. geheim.html im Browser öffnen
   2. Entwicklertools öffnen (F12) → Reiter "Konsole"
   3. Eingeben:  sha256("123").then(console.log)
      (statt 123 den gewünschten Code)
   4. Den ausgegebenen Wert unten bei CODE_HASH eintragen
   5. Bei anderer Länge auch CODE_LENGTH und maxlength in
      geheim.html anpassen

   Hinweis: Das ist ein Easter-Egg, kein echter Schutz.
   ========================================================= */

const CODE_HASH = "72805ff7c0f210f3aa6e66f3f208974437611c64a2393f4e7edfef47d8e140a7";
const CODE_LENGTH = 3;
const NEXT_PAGE = "tresor.html";
const UNLOCK_KEY = "tresor-freigeschaltet"; // muss mit js/tresor.js übereinstimmen

const form = document.getElementById("code-form");
const input = document.getElementById("code-input");
const card = document.getElementById("vault-card");
const message = document.getElementById("vault-message");

async function sha256(text) {
  const bytes = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hashBuffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function showMessage(text, type) {
  message.textContent = text;
  message.className = `vault-message ${type}`;
}

function shakeCard() {
  card.classList.remove("shake");
  void card.offsetWidth; // Animation neu starten
  card.classList.add("shake");
}

// Nur Ziffern zulassen
input.addEventListener("input", () => {
  input.value = input.value.replace(/\D/g, "");
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const code = input.value;

  if (code.length !== CODE_LENGTH) {
    showMessage(`Bitte genau ${CODE_LENGTH} Ziffern eingeben.`, "error");
    shakeCard();
    return;
  }

  if (!window.crypto || !crypto.subtle) {
    showMessage("Dein Browser unterstützt die Prüfung leider nicht.", "error");
    return;
  }

  if ((await sha256(code)) === CODE_HASH) {
    sessionStorage.setItem(UNLOCK_KEY, "ja");
    card.classList.add("is-unlocked");
    showMessage("Zugriff gewährt …", "success");
    setTimeout(() => {
      window.location.href = NEXT_PAGE;
    }, 800);
  } else {
    showMessage("Falscher Code.", "error");
    input.value = "";
    shakeCard();
  }
});
