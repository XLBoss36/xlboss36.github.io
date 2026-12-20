/* =========================================================
   Hindernis / Stein (aus Obstacle.java übertragen)
   ========================================================= */

class Obstacle {
  constructor(speed) {
    this.width = 20 + Math.floor(Math.random() * 30);  // Breite: 20–49 px
    this.height = 20 + Math.floor(Math.random() * 40); // Höhe: 20–59 px
    this.x = SPIEL.BREITE;
    this.y = SPIEL.PLAYER_START_Y - this.height + SPIEL.TILE_SIZE;
    this.speed = speed;
  }

  update() {
    this.x -= this.speed;
  }

  draw(ctx) {
    ctx.fillStyle = "#808080";
    ctx.fillRect(Math.trunc(this.x), this.y, this.width, this.height);
  }

  // Rechteck-Überschneidung wie java.awt.Rectangle.intersects
  intersects(player) {
    const x = Math.trunc(this.x);
    const size = SPIEL.TILE_SIZE;
    return x < player.x + size
      && player.x < x + this.width
      && this.y < player.y + size
      && player.y < this.y + this.height;
  }
}
