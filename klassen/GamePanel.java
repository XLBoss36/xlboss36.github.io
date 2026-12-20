import javax.swing.*;
import java.awt.*;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.Random;

public class GamePanel extends JPanel implements Runnable {
    String Nickname;
    double score = 0;
    int spawnTimerMaxConstante = 50;
    int spawnAbstandMax = 30;
    public static int TileSize = 30;
    public static int screenWidth = 30 * TileSize;
    public static int screenHeight = 20 * TileSize;
    public static int PlayerStartY = 420 - TileSize;
    public static int PlayerX = 60;
    public static int PlayerImg = 1;
    int FPS = 60;
    int PhasenCounter = 0;
    int PausenZeit = 240;
    int spawnTimerMax;
    public static float ObstacleSpeed;
    ArrayList<Obstacle> obstacles = new ArrayList<>();
    int spawnTimer = 0;
    boolean gameOver = false;
    boolean Pause = false;
    boolean Phase1Reached = false;
    boolean Phase2Reached = false;
    boolean Phase3Reached = false;
    boolean Phase4Reached = false;
    boolean Phase5Reached = false;
    boolean Phase6Reached = false;
    boolean Phase7Reached = false;
    Random random = new Random();
    JLabel ScoreLabel = new JLabel("Score: " + score);
    JLabel PhasenLabel = new JLabel("Phase 1");
    JPanel InfoPanel = new JPanel(new BorderLayout());
    Player player = new Player();
    KeyHandler kh = new KeyHandler();
    WorldLoader wl = new WorldLoader();
    Thread gameThread = new Thread(this);


    public GamePanel(String Nickname) {
        this.Nickname = Nickname;
        ObstacleSpeed = 5;
        this.setLayout(new BorderLayout());
        this.setPreferredSize(new Dimension(screenWidth, screenHeight));
        this.setFocusable(true);
        this.addKeyListener(kh);

        ScoreLabel.setFont(new Font("SansSerif", Font.BOLD, 30));
        // ScoreLabel.setAlignmentX(Component.RIGHT_ALIGNMENT);
        InfoPanel.add(ScoreLabel, BorderLayout.EAST);

        PhasenLabel.setFont(new Font("SansSerif", Font.BOLD, 30));
        // PhasenLabel.setAlignmentX(Component.LEFT_ALIGNMENT);
        InfoPanel.add(PhasenLabel, BorderLayout.WEST);

        InfoPanel.setBackground(new Color(50, 100, 200));
        this.add(InfoPanel, BorderLayout.NORTH);


        gameThread.start();
    }

    public void update() {
        if (!gameOver) {
            player.update(kh.upPressed);
            ScoreLabel.setText("Score: " + (int) score);

            player.update(kh.upPressed);

            // Hindernisse aktualisieren
            Iterator<Obstacle> iter = obstacles.iterator();
            while (iter.hasNext()) {
                Obstacle ob = iter.next();
                ob.update();

                if (ob.intersects(player)) {
                    gameOver = true;
                    gameThread = null;
                }

                if (ob.x + ob.width < 0) {
                    iter.remove();
                }
            }

            if (!Pause) {
                spawnTimer++;
                spawnTimerMax = random.nextInt(spawnAbstandMax) + spawnTimerMaxConstante;
                if (spawnTimer > spawnTimerMax) {
                    obstacles.add(new Obstacle());
                    spawnTimer = 0;
                }
            }

        }
    }

    public void paintComponent(Graphics g) {
        super.paintComponent(g);

        wl.drawTiles(g);

        g.drawLine(0, PlayerStartY + GamePanel.TileSize, 900, PlayerStartY + GamePanel.TileSize);

        player.draw(g);

        // Hindernisse zeichnen
        for (Obstacle ob : obstacles) {
            ob.draw(g);
        }


        if (gameOver) {
            g.setColor(Color.WHITE);
            g.drawString("Game Over!", GamePanel.screenWidth / 2 - 30, 100);
        }
    }

    @Override
    public void run() {
        double drawInterval = (float) 1000000000/FPS;
        double delta = 0;
        long lastTime = System.nanoTime();
        long currentTime;

        while (gameThread != null) {
            currentTime = System.nanoTime();
            delta += (currentTime - lastTime) / drawInterval;
            lastTime = currentTime;

            if (delta >= 1) {
                update();
                repaint();

                if (!Pause) {
                    PausenZeit = 240;
                    PhasenCounter++;
                } else if (PausenZeit <= 0) {
                    Pause = false;
                } else {
                    PausenZeit--;
                }
                delta--;
                score += 0.1;

                if (PlayerImg == 20) {
                    PlayerImg = 1;
                } else if (!player.onGround) {
                    PlayerImg = 1;
                } else {
                    PlayerImg++;
                }



                if (PhasenCounter > 240*FPS && !Phase7Reached) {
                    ObstacleSpeed = 16;
                    spawnAbstandMax -= 10;
                    Phase7Reached = true;
                    Pause = true;

                    PhasenLabel.setText("letzte Phase");
                } else if (PhasenCounter > 180*FPS && !Phase6Reached) {
                    ObstacleSpeed = 14;
                    spawnAbstandMax -= 5;
                    Phase6Reached = true;
                    Pause = true;


                    PhasenLabel.setText("Phase 7");
                } else if (PhasenCounter > 140*FPS && !Phase5Reached) {
                    ObstacleSpeed = 12;
                    spawnTimerMaxConstante -= 5;
                    spawnAbstandMax = 45;
                    Phase5Reached = true;
                    Pause = true;
                    player.gravitation = 0.35;
                    player.PlayerJump = -9;

                    PhasenLabel.setText("Phase 6");
                } else if (PhasenCounter > 80*FPS && !Phase4Reached) {
                    ObstacleSpeed = 10;
                    spawnTimerMaxConstante -= 7;
                    spawnAbstandMax = 40;
                    Phase4Reached = true;
                    Pause = true;
                    player.gravitation = 0.3;


                    PhasenLabel.setText("Phase 5");
                } else if (PhasenCounter > 40*FPS && !Phase3Reached) {
                    ObstacleSpeed = 8;
                    spawnTimerMaxConstante -= 10;
                    Phase3Reached = true;
                    Pause = true;

                    PhasenLabel.setText("Phase 4");
                } else if (PhasenCounter > 25*FPS && !Phase2Reached) {
                    ObstacleSpeed = 7;
                    spawnTimerMaxConstante -= 5;
                    Phase2Reached = true;
                    Pause = true;

                    PhasenLabel.setText("Phase 3");
                } else if (PhasenCounter > 10*FPS && !Phase1Reached) {
                    ObstacleSpeed = 6;
                    spawnTimerMaxConstante -= 2;
                    Phase1Reached = true;
                    Pause = true;

                    PhasenLabel.setText("Phase 2");
                }


            }

        }

        GameFrame.callGameOver((int)score, Nickname);
    }
}