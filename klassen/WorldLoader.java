import javax.imageio.ImageIO;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.File;
import java.io.IOException;
import java.util.Random;


public class WorldLoader {
    public BufferedImage sky1, sky2, gras1, gras2;
    public int[][] tileMap = new int[30][20];
    int screenHeight;
    int screenWidth;
    int TileSize;
    Random random = new Random();

    public WorldLoader() {
        try {
            sky1 = ImageIO.read(new File("imgs\\SkyTile1.png"));
            sky2 = ImageIO.read(new File("imgs\\SkyTile2.png"));
            gras1 = ImageIO.read(new File("imgs\\GrasTile1.png"));
            gras2 = ImageIO.read(new File("imgs\\GrasTile2.png"));
        } catch (IOException e) {
            e.printStackTrace();
        }

        this.TileSize = GamePanel.TileSize;
        this.screenHeight = GamePanel.screenHeight;
        this.screenWidth = GamePanel.screenWidth;

        generateTileMap();
    }

    private void generateTileMap() {
        for (int spalte = 0; spalte < screenWidth / TileSize; spalte++) {
            for (int zeile = 0; zeile < screenHeight / TileSize; zeile++) {
                if (zeile < 10) {
                    tileMap[spalte][zeile] = random.nextInt(6);// 0 = sky1, 1 = sky2
                } else if (zeile < 14) {
                    tileMap[spalte][zeile] = 0;
                } else {
                    tileMap[spalte][zeile] = 6 + random.nextInt(2);   // 2 = gras1, 3 = gras2
                }
            }
        }
    }

    public void drawTiles(Graphics g) {
        for (int spalte = 0; spalte < 30; spalte++) {
            for (int zeile = 0; zeile < 20; zeile++) {
                BufferedImage tile = switch (tileMap[spalte][zeile]) {
                    case 0, 1, 2, 3, 4 -> sky1;
                    case 5 -> sky2;
                    case 6 -> gras1;
                    case 7 -> gras2;
                    default -> null;
                };

                if (tile != null) {
                    g.drawImage(tile, spalte * GamePanel.TileSize, zeile * GamePanel.TileSize,
                            GamePanel.TileSize, GamePanel.TileSize, null);
                }
            }
        }
    }
}