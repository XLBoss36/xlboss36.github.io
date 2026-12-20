/* =========================================================
   Hintergrund aus Kacheln (aus WorldLoader.java übertragen)
   Die Kacheln werden einmal pro Spiel zufällig verteilt und
   in ein unsichtbares Canvas gezeichnet. Danach muss pro Bild
   nur noch dieses eine Canvas gezeichnet werden.
   ========================================================= */

class World {
  constructor(images) {
    this.images = images;
    this.canvas = document.createElement("canvas");
    this.canvas.width = SPIEL.BREITE;
    this.canvas.height = SPIEL.HOEHE;
    this.generateTileMap();
  }

  generateTileMap() {
    const ctx = this.canvas.getContext("2d");
    const size = SPIEL.TILE_SIZE;
    const spalten = SPIEL.BREITE / size;
    const zeilen = SPIEL.HOEHE / size;

    for (let spalte = 0; spalte < spalten; spalte++) {
      for (let zeile = 0; zeile < zeilen; zeile++) {
        let tile;
        if (zeile < 10) {
          // oberer Himmel: meist sky1, manchmal Vögel (sky2)
          tile = Math.floor(Math.random() * 6) === 5 ? this.images.sky2 : this.images.sky1;
        } else if (zeile < 14) {
          tile = this.images.sky1;
        } else {
          tile = Math.random() < 0.5 ? this.images.gras1 : this.images.gras2;
        }
        ctx.drawImage(tile, spalte * size, zeile * size, size, size);
      }
    }
  }

  draw(ctx) {
    ctx.drawImage(this.canvas, 0, 0, SPIEL.BREITE, SPIEL.HOEHE);
  }
}
