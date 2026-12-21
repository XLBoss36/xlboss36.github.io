/* =========================================================
   Online-Funktionen mit Firebase
   (Nachfolger von FirebaseClient.java und AnmeldeManager.java)

   Warum das jetzt sicher ist:
   - Passwörter verwaltet Firebase Authentication. Sie werden
     dort sicher gespeichert, niemand kann sie auslesen.
   - Die Datenbank-Regeln (firebase-regeln.json) erlauben
     jedem nur, seinen eigenen Eintrag zu ändern.
   - Öffentlich lesbar sind nur Spielernamen und Highscores.

   Datenbank-Aufbau:
     spieler/<uid> = { name, highscore }   Bestenliste
     namen/<name>  = <uid>                 damit jeder Name nur einmal vergeben wird
   ========================================================= */

const Online = (() => {
  const SITZUNG_KEY = "jumpnrun-sitzung";
  const AUTH_URL = "https://identitytoolkit.googleapis.com/v1/accounts";
  const TOKEN_URL = "https://securetoken.googleapis.com/v1/token";

  class OnlineFehler extends Error {}

  let sitzung = sitzungLaden();

  // ---------- Hilfsfunktionen ----------

  function eingerichtet() {
    return Boolean(FIREBASE.apiKey);
  }

  function sitzungLaden() {
    try {
      return JSON.parse(localStorage.getItem(SITZUNG_KEY));
    } catch {
      return null;
    }
  }

  function sitzungSpeichern() {
    if (sitzung) {
      localStorage.setItem(SITZUNG_KEY, JSON.stringify(sitzung));
    } else {
      localStorage.removeItem(SITZUNG_KEY);
    }
  }

  function schluessel(name) {
    return name.toLowerCase();
  }

  function email(name) {
    return `${schluessel(name)}@${FIREBASE.emailDomain}`;
  }

  function nameBereinigen(name) {
    const bereinigt = (name || "").trim();
    if (!/^[A-Za-z0-9_-]{3,16}$/.test(bereinigt)) {
      throw new OnlineFehler("Der Name braucht 3 bis 16 Zeichen: Buchstaben, Ziffern, _ oder -.");
    }
    return bereinigt;
  }

  function fehlerText(meldung) {
    if (/API.?key/i.test(meldung)) {
      return "Die Online-Bestenliste ist falsch eingerichtet (API-Schlüssel).";
    }
    if (/referer/i.test(meldung)) {
      return "Die Online-Bestenliste ist für diese Adresse nicht freigegeben.";
    }
    const code = meldung.split(/[\s:]/)[0];
    const texte = {
      EMAIL_EXISTS: "Dieser Name ist schon vergeben.",
      INVALID_LOGIN_CREDENTIALS: "Name oder Passwort ist falsch.",
      EMAIL_NOT_FOUND: "Name oder Passwort ist falsch.",
      INVALID_PASSWORD: "Name oder Passwort ist falsch.",
      INVALID_EMAIL: "Name oder Passwort ist falsch.",
      MISSING_PASSWORD: "Bitte gib ein Passwort ein.",
      WEAK_PASSWORD: "Das Passwort braucht mindestens 6 Zeichen.",
      USER_DISABLED: "Dieses Konto ist gesperrt.",
      TOO_MANY_ATTEMPTS_TRY_LATER: "Zu viele Versuche. Bitte probier es später noch einmal.",
      OPERATION_NOT_ALLOWED: "Die Anmeldung ist noch nicht freigeschaltet.",
      PASSWORD_LOGIN_DISABLED: "Die Anmeldung ist noch nicht freigeschaltet.",
      TOKEN_EXPIRED: "Bitte melde dich neu an.",
      INVALID_REFRESH_TOKEN: "Bitte melde dich neu an.",
      Permission: "Keine Berechtigung – die Online-Bestenliste ist noch nicht fertig eingerichtet.",
    };
    return texte[code] || "Das hat leider nicht geklappt. Bitte später noch einmal versuchen.";
  }

  // Eine Anfrage an Firebase; Fehler werden in verständlichen Text übersetzt
  async function anfrage(url, optionen = {}) {
    let antwort;
    try {
      antwort = await fetch(url, optionen);
    } catch {
      throw new OnlineFehler("Keine Verbindung zum Server.");
    }

    const daten = await antwort.json().catch(() => null);
    if (!antwort.ok) {
      const meldung = String(daten?.error?.message ?? daten?.error ?? "");
      throw new OnlineFehler(fehlerText(meldung));
    }
    return daten;
  }

  function datenbank(pfad, idToken) {
    const auth = idToken ? `?auth=${encodeURIComponent(idToken)}` : "";
    return `${FIREBASE.datenbank}/${pfad}.json${auth}`;
  }

  function authAnfrage(aktion, inhalt) {
    return anfrage(`${AUTH_URL}:${aktion}?key=${FIREBASE.apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(inhalt),
    });
  }

  function sitzungSetzen(antwort, name) {
    sitzung = {
      uid: antwort.localId,
      name,
      idToken: antwort.idToken,
      refreshToken: antwort.refreshToken,
      ablauf: Date.now() + Number(antwort.expiresIn) * 1000,
    };
    sitzungSpeichern();
  }

  // Gültigen Zugangs-Token holen (läuft nach einer Stunde ab und wird erneuert)
  async function token() {
    if (!sitzung) {
      throw new OnlineFehler("Du bist nicht angemeldet.");
    }
    if (Date.now() < sitzung.ablauf - 60 * 1000) {
      return sitzung.idToken;
    }
    try {
      const daten = await anfrage(`${TOKEN_URL}?key=${FIREBASE.apiKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(sitzung.refreshToken)}`,
      });
      sitzung.idToken = daten.id_token;
      sitzung.refreshToken = daten.refresh_token;
      sitzung.ablauf = Date.now() + Number(daten.expires_in) * 1000;
      sitzungSpeichern();
      return sitzung.idToken;
    } catch (fehler) {
      abmelden();
      throw fehler;
    }
  }

  // ---------- Öffentliche Funktionen ----------

  async function registrieren(name, passwort) {
    name = nameBereinigen(name);

    if (await anfrage(datenbank(`namen/${schluessel(name)}`))) {
      throw new OnlineFehler("Dieser Name ist schon vergeben.");
    }

    const antwort = await authAnfrage("signUp", { email: email(name), password: passwort, returnSecureToken: true });

    try {
      // Name reservieren und Eintrag anlegen – beides in einem Schritt
      await anfrage(datenbank("", antwort.idToken), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          [`namen/${schluessel(name)}`]: antwort.localId,
          [`spieler/${antwort.localId}`]: { name, highscore: 0 },
        }),
      });
    } catch (fehler) {
      // Hat nicht geklappt (z. B. Name gerade vergeben): Konto wieder löschen
      await authAnfrage("delete", { idToken: antwort.idToken }).catch(() => {});
      throw fehler;
    }

    sitzungSetzen(antwort, name);
    return { name, highscore: 0 };
  }

  async function anmelden(name, passwort) {
    if (!name || !name.trim() || !passwort) {
      throw new OnlineFehler("Bitte gib Name und Passwort ein.");
    }
    const antwort = await authAnfrage("signInWithPassword", {
      email: email(name.trim()),
      password: passwort,
      returnSecureToken: true,
    });
    const eintrag = await anfrage(datenbank(`spieler/${antwort.localId}`));
    sitzungSetzen(antwort, eintrag?.name || name.trim());
    return { name: sitzung.name, highscore: eintrag?.highscore || 0 };
  }

  function abmelden() {
    sitzung = null;
    sitzungSpeichern();
  }

  function angemeldet() {
    return sitzung ? { uid: sitzung.uid, name: sitzung.name } : null;
  }

  async function eigenerEintrag() {
    if (!sitzung) {
      return null;
    }
    return anfrage(datenbank(`spieler/${sitzung.uid}`));
  }

  // Speichert den Score nur, wenn er höher als der bisherige Online-Highscore ist
  async function highscoreMelden(score) {
    const eintrag = await eigenerEintrag();
    const bisher = eintrag?.highscore || 0;
    if (score <= bisher) {
      return { gespeichert: false, highscore: bisher };
    }
    await anfrage(datenbank(`spieler/${sitzung.uid}`, await token()), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: sitzung.name, highscore: score }),
    });
    return { gespeichert: true, highscore: score };
  }

  // Alle Spieler der Online-Bestenliste: [{ uid, name, highscore }]
  async function bestenliste() {
    const spieler = await anfrage(datenbank("spieler"));
    return Object.entries(spieler || {}).map(([uid, eintrag]) => ({ uid, ...eintrag }));
  }

  return {
    Fehler: OnlineFehler,
    eingerichtet,
    angemeldet,
    registrieren,
    anmelden,
    abmelden,
    highscoreMelden,
    eigenerEintrag,
    bestenliste,
  };
})();
