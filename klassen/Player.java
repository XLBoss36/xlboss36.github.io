import java.awt.*;


public class Player {
    public int x, y;
    public double speedY = 0;
    public boolean onGround = true;
    public double gravitation = 0.25;
    public double PlayerJump = -8.5;
    String FilePath;

    ImageBufferer img = new ImageBufferer();

    public Player() {
        this.x = GamePanel.PlayerX;
        this.y = GamePanel.PlayerStartY;
    }

    public void update(boolean upPressed) {
        if (upPressed && onGround) {
            speedY = PlayerJump;
            onGround = false;
        }

        // Schwerkraft
        speedY += gravitation;
        if (speedY > 10) speedY = 10;

        y += (int) speedY;

        // Begrenzung und Boden-Kollision
        if (y >= GamePanel.PlayerStartY) {
            y = GamePanel.PlayerStartY;
            speedY = 0;
            onGround = true;
        }
    }

    public void draw(Graphics g) {
        // g.fillRect(x, y, GameFrame.TileSize, GameFrame.TileSize);

        if (GamePanel.PlayerImg < 10) {
            FilePath = "imgs\\PlayerTile1.png";
        } else {
            FilePath = "imgs\\PlayerTile2.png";
        }
        g.drawImage(img.getImage(FilePath), x, y, null);
    }
}
