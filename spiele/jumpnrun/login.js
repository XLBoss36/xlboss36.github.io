/* =========================================================
   Anmeldung und Online-Bestenliste
   (Nachfolger von LogInScreen.java und der Bestenliste aus
   GameOver.java)

   Datenschutz: Die Seite verbindet sich erst mit Firebase
   (Google), wenn man die Bestenliste lädt oder sich anmeldet.
   Danach wird das für die nächsten Besuche gemerkt.
   ========================================================= */

const OnlineUI = (() => {
  const ERLAUBT_KEY = "jumpnrun-online-erlaubt";

  const el = {
    aus: document.getElementById("online-aus"),
    formular: document.getElementById("login-form"),
    name: document.getElementById("login-name"),
    passwort: document.getElementById("login-passwort"),
    registrieren: document.getElementById("login-registrieren"),
    konto: document.getElementById("konto"),
    kontoName: document.getElementById("konto-name"),
    kontoScore: document.getElementById("konto-score"),
    abmelden: document.getElementById("logout"),
    meldung: document.getElementById("online-meldung"),
    listeStart: document.getElementById("liste-start"),
    listeLaden: document.getElementById("liste-laden"),
    liste: document.getElementById("online-liste"),
    listeHinweis: document.getElementById("liste-hinweis"),
  };

  let onlineHighscore = null;
  let listeGeladen = false;

  function fehlerMeldung(fehler) {
    if (fehler instanceof Online.Fehler) {
      return fehler.message;
    }
    console.error(fehler);
    return "Das hat leider nicht geklappt.";
  }

  function meldung(text, art = "") {
    el.meldung.textContent = text;
    el.meldung.className = `online-meldung ${art}`;
  }

  function erlauben() {
    localStorage.setItem(ERLAUBT_KEY, "ja");
  }

  // Formular oder Kontoanzeige einblenden
  function kontoAnzeigen() {
    const konto = Online.angemeldet();
    el.aus.hidden = Online.eingerichtet();
    el.formular.hidden = !Online.eingerichtet() || Boolean(konto);
    el.konto.hidden = !konto;
    if (konto) {
      el.kontoName.textContent = konto.name;
      el.kontoScore.textContent = onlineHighscore ?? "…";
    }
  }

  // Anmelden oder Registrieren ausführen
  async function ausfuehren(aktion) {
    const felder = el.formular.querySelectorAll("button, input");
    felder.forEach((feld) => (feld.disabled = true));
    meldung("Einen Moment …");
    try {
      const ergebnis = await aktion();
      onlineHighscore = ergebnis.highscore;
      el.passwort.value = "";
      meldung("");
      erlauben();
      kontoAnzeigen();
      listeLaden();
    } catch (fehler) {
      meldung(fehlerMeldung(fehler), "fehler");
    } finally {
      felder.forEach((feld) => (feld.disabled = false));
    }
  }

  // ---------- Bestenliste ----------

  async function listeLaden() {
    erlauben();
    el.listeStart.hidden = true;
    el.liste.hidden = false;
    el.listeHinweis.textContent = "Lädt …";

    let spieler = [];
    try {
      spieler = await Online.bestenliste();
      el.listeHinweis.textContent = "";
    } catch {
      el.listeHinweis.textContent = "Die aktuellen Online-Einträge konnten gerade nicht geladen werden. "
        + "Zu sehen sind die Highscores aus der Java-Version.";
    }
    listeGeladen = true;
    listeAnzeigen(spieler);
  }

  function listeAnzeigen(spieler) {
    const eigeneUid = Online.angemeldet()?.uid;
    const eintraege = [
      ...spieler.map((s) => ({ name: s.name, highscore: s.highscore, eigen: s.uid === eigeneUid })),
      ...ALTE_HIGHSCORES.map((a) => ({ name: a.name, highscore: a.highscore, alt: true })),
    ].sort((a, b) => b.highscore - a.highscore);

    el.liste.innerHTML = "";
    eintraege.forEach((eintrag, index) => {
      const li = document.createElement("li");
      li.classList.toggle("is-eigen", Boolean(eintrag.eigen));

      const platz = document.createElement("span");
      platz.className = "platz";
      platz.textContent = `${index + 1}.`;

      const name = document.createElement("span");
      name.className = "name";
      name.textContent = eintrag.name;
      if (eintrag.alt) {
        const tag = document.createElement("span");
        tag.className = "tag-alt";
        tag.textContent = "Java";
        tag.title = "Highscore aus der Java-Version";
        name.append(" ", tag);
      }

      const punkte = document.createElement("span");
      punkte.className = "punkte";
      punkte.textContent = eintrag.highscore;

      li.append(platz, name, punkte);
      el.liste.appendChild(li);
    });
  }

  // ---------- Nach jedem Spiel (wird von jumpnrun.js aufgerufen) ----------

  async function spielBeendet(score) {
    if (!Online.eingerichtet()) {
      return "";
    }
    if (!Online.angemeldet()) {
      return "Melde dich unter dem Spiel an, um online mitzuspielen.";
    }
    try {
      const ergebnis = await Online.highscoreMelden(score);
      onlineHighscore = ergebnis.highscore;
      kontoAnzeigen();
      if (ergebnis.gespeichert && listeGeladen) {
        listeLaden();
      }
      return ergebnis.gespeichert
        ? "Neuer Online-Highscore gespeichert!"
        : `Dein Online-Highscore: ${ergebnis.highscore}`;
    } catch (fehler) {
      kontoAnzeigen();
      return fehlerMeldung(fehler);
    }
  }

  // ---------- Start ----------

  el.formular.addEventListener("submit", (event) => {
    event.preventDefault();
    ausfuehren(() => Online.anmelden(el.name.value, el.passwort.value));
  });

  el.registrieren.addEventListener("click", () => {
    ausfuehren(() => Online.registrieren(el.name.value, el.passwort.value));
  });

  el.abmelden.addEventListener("click", () => {
    Online.abmelden();
    onlineHighscore = null;
    kontoAnzeigen();
    meldung("Du bist abgemeldet.");
    if (listeGeladen) {
      listeLaden();
    }
  });

  el.listeLaden.addEventListener("click", listeLaden);

  kontoAnzeigen();
  if (localStorage.getItem(ERLAUBT_KEY) === "ja") {
    listeLaden();
    if (Online.angemeldet()) {
      Online.eigenerEintrag()
        .then((eintrag) => {
          onlineHighscore = eintrag?.highscore || 0;
          kontoAnzeigen();
        })
        .catch(() => {});
    }
  }

  return { spielBeendet };
})();
