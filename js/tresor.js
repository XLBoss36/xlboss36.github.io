/* =========================================================
   Tresor: Zugangsprüfung
   Wird im <head> geladen. Wer die Seite direkt aufruft, ohne
   vorher auf geheim.html den Code eingegeben zu haben, wird
   dorthin zurückgeschickt. Die Freischaltung gilt, bis der
   Browser-Tab geschlossen wird.
   ========================================================= */

const UNLOCK_KEY = "tresor-freigeschaltet"; // muss mit js/geheim.js übereinstimmen

if (sessionStorage.getItem(UNLOCK_KEY) !== "ja") {
  document.documentElement.style.visibility = "hidden";
  window.location.replace("geheim.html");
}
