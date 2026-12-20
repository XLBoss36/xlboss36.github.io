/* =========================================================
   Spielfigur (aus Player.java übertragen)
   ========================================================= */

class Player {
  constructor() {
    this.x = SPIEL.PLAYER_X;
    this.y = SPIEL.PLAYER_START_Y;
    this.speedY = 0;
    this.onGround = true;
    this.gravitation = PHASEN[0].schwerkraft;
    this.playerJump = PHASEN[0].sprung;
    this.animation = 1; // zählt 1–20 für die Laufanimation (PlayerImg im Original)
  }

  update(upPressed) {
    if (upPressed && this.onGround) {
      this.speedY = this.playerJump;
      this.onGround = false;
    }

    // Schwerkraft
    this.speedY += this.gravitation;
    if (this.speedY > SPIEL.MAX_FALL) {
      this.speedY = SPIEL.MAX_FALL;
    }

    // Math.trunc entspricht dem (int)-Cast in Java
    this.y += Math.trunc(this.speedY);

    // Begrenzung und Boden-Kollision
    if (this.y >= SPIEL.PLAYER_START_Y) {
      this.y = SPIEL.PLAYER_START_Y;
      this.speedY = 0;
      this.onGround = true;
    }
  }

  // Laufanimation: am Boden 20 Schritte lang durchzählen, in der Luft Bild 1
  animate() {
    if (this.animation === 20 || !this.onGround) {
      this.animation = 1;
    } else {
      this.animation++;
    }
  }

  draw(ctx, images) {
    const image = this.animation < 10 ? images.player1 : images.player2;
    ctx.drawImage(image, this.x, this.y, SPIEL.TILE_SIZE, SPIEL.TILE_SIZE);
  }
}
