import javax.swing.*;
import java.awt.*;
import java.io.IOException;

public class GameFrame {
    static JFrame gameFenster;
    static JLabel SteuerungLabel1 = new JLabel("Steuerung");
    static JLabel SteuerungLabel2 = new JLabel("<HTML><p>Drücke Pfeil nach oben, W oder Leertaste zum Springen!</p> " +
            "<p> Springe über die spitzen Steine ohne sie zu berühren! </p>" +
            "<p> (Sie werden schneller mit der Zeit)</p>" +
            "<p> </p>" +
            "<p> Viel Spaß beim Spiel!! </HTML>");
    static GamePanel gp;
    static String Nickname;

    public GameFrame (String Nickname) {
        this.Nickname = Nickname;
    }

    public static void SteuerungPanel() {
        JFrame SteuerungFrame = new JFrame("Steuerung");
        SteuerungFrame.setSize(900, 600);

        JButton startButton = new JButton("Start Game");
        startButton.setFont(new Font("SansSerif", Font.BOLD, 14));
        startButton.setFocusPainted(false);
        startButton.setBackground(new Color(70, 130, 180));
        startButton.setForeground(Color.WHITE);

        JPanel startButtonPanel = new JPanel(new BorderLayout());
        SteuerungLabel1.setFont(new Font("SansSerif", Font.BOLD, 30));
        SteuerungLabel1.setHorizontalAlignment(SwingConstants.CENTER);
        SteuerungLabel2.setFont(new Font("SansSerif", Font.ITALIC, 20));
        SteuerungLabel2.setHorizontalAlignment(SwingConstants.CENTER);

        startButtonPanel.add(SteuerungLabel1, BorderLayout.NORTH);
        startButtonPanel.add(SteuerungLabel2, BorderLayout.CENTER);
        startButtonPanel.add(startButton, BorderLayout.SOUTH);
        SteuerungFrame.add(startButtonPanel);

        SteuerungFrame.setLocationRelativeTo(null);
        SteuerungFrame.setFocusable(true);
        SteuerungFrame.setVisible(true);

        startButton.addActionListener(e -> {

            SteuerungFrame.dispose();
            startGame();
        });
    }

    public static void startGame() {

        gameFenster = new JFrame("Jump And Run");
        gameFenster.setDefaultCloseOperation(WindowConstants.EXIT_ON_CLOSE);
        gameFenster.setResizable(false);
        gameFenster.setSize(900, 600);

        gp = new GamePanel(Nickname);
        gp.setFocusable(true);
        gameFenster.add(gp);

        gameFenster.setLocationRelativeTo(null);
        gameFenster.setVisible(true);



    }

    public static void callGameOver(int score, String Nickname) {
        gameFenster.dispose();

        try {
            new GameOver(score, Nickname);
        } catch (IOException e) {
            e.printStackTrace(); // oder eigene Fehlerbehandlung
        }

    }
}