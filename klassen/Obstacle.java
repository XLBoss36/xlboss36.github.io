import java.awt.*;
import java.util.Random;

public class Obstacle {
    public int y, width, height;
    public float x;
    public float speed;

    public Obstacle() {
        Random rand = new Random();
        this.width = 20 + rand.nextInt(30);   // Breite: 20–50 px
        this.height = 20 + rand.nextInt(40);  // Höhe: 20–60 px
        this.x = GamePanel.screenWidth;
        this.y = GamePanel.PlayerStartY - height + GamePanel.TileSize;
        this.speed = GamePanel.ObstacleSpeed;
    }

    public void update() {
        x -= speed;
    }

    public void draw(Graphics g) {
        g.setColor(Color.gray);
        g.fillRect((int) x, y, width, height);
    }

    public boolean intersects(Player player) {
        Rectangle r1 = new Rectangle((int) x, y, width, height);
        Rectangle r2 = new Rectangle(player.x, player.y, GamePanel.TileSize, GamePanel.TileSize);
        return r1.intersects(r2);
    }
}