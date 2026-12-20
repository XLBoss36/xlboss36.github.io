/* =========================================================
   Startseite: Easter-Egg
   Wer den unsichtbaren Button in der Fußzeile dreimal
   schnell hintereinander anklickt, landet auf geheim.html.
   ========================================================= */

const CLICKS_NEEDED = 3;    // So oft muss geklickt werden
const MAX_PAUSE_MS = 1000;  // Maximale Pause zwischen zwei Klicks
const SECRET_PAGE = "geheim.html";

const trigger = document.getElementById("secret-trigger");

if (trigger) {
  let clickCount = 0;
  let lastClick = 0;

  trigger.addEventListener("click", () => {
    const now = Date.now();

    // Zu langsam geklickt? Dann wieder von vorne zählen.
    if (now - lastClick > MAX_PAUSE_MS) {
      clickCount = 0;
    }

    clickCount++;
    lastClick = now;

    if (clickCount >= CLICKS_NEEDED) {
      window.location.href = SECRET_PAGE;
    }
  });
}
