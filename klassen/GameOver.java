import javax.swing.*;
import java.awt.*;
import java.io.IOException;
import java.util.*;
import java.util.List;
import java.util.Map;

public class GameOver {
    String Nickname;
    int Highscore;
    int score;
    JFrame GameOverFrame;
    JLabel ScoreLabel = new JLabel();
    JLabel HighScoreLabel = new JLabel();
    static GameFrame gf;

    public GameOver(int score, String Nickname) throws IOException {
        this.Nickname = Nickname;
        this.score = score;
        this.Highscore = FirebaseClient.loadHighscore(Nickname);

        if (score > Highscore) {
            Highscore = score;
            FirebaseClient.saveHighscore(Nickname, score);
        }

        GameOverFrame();
    }

    public void GameOverFrame() {
        GameOverFrame = new JFrame("GameOver");
        GameOverFrame.setDefaultCloseOperation(WindowConstants.EXIT_ON_CLOSE);
        GameOverFrame.setSize(600, 500);
        GameOverFrame.setResizable(false);
        GameOverFrame.setLayout(new BorderLayout());


        JLabel GameOverHeader = new JLabel("Game Over");
        GameOverHeader.setFont(new Font("SansSerif", Font.BOLD, 30));
        GameOverFrame.add(GameOverHeader, BorderLayout.NORTH);


        JPanel southPanel = new JPanel();
        southPanel.setLayout(new FlowLayout());


        HighScoreLabel.setText("Dein Highscore: " + Highscore);
        HighScoreLabel.setFont(new Font("SansSerif", Font.ITALIC, 20));
        southPanel.add(HighScoreLabel);


        ScoreLabel.setText("       Dein Score: " + score);
        ScoreLabel.setFont(new Font("SansSerif", Font.ITALIC, 20));
        southPanel.add(ScoreLabel);


        GameOverFrame.add(southPanel, BorderLayout.SOUTH);


        JPanel scoreboardPanel = createScoreboardPanel();
        GameOverFrame.add(scoreboardPanel, BorderLayout.CENTER);


        JPanel restartPanel = getRestartPanel();
        GameOverFrame.add(restartPanel, BorderLayout.EAST);


        GameOverFrame.setLocationRelativeTo(null);
        GameOverFrame.setVisible(true);
    }

    private JPanel getRestartPanel() {
        JButton restartButton = new JButton("Neustart");
        restartButton.setFont(new Font("SansSerif", Font.BOLD, 14));
        restartButton.setFocusPainted(false);
        restartButton.setBackground(new Color(70, 130, 180));
        restartButton.setForeground(Color.WHITE);

        restartButton.addActionListener(e -> {
            GameOverFrame.dispose();
            gf = new GameFrame(Nickname);
            GameFrame.startGame();
        });

        JPanel restartPanel = new JPanel();
        restartPanel.add(restartButton);
        return restartPanel;
    }

    private JPanel createScoreboardPanel() {
        Map<String, Integer> datenMap = new HashMap<>();
        try {
            datenMap = FirebaseClient.showHighscores();
        } catch (Exception e) {
            e.printStackTrace();
        }

        // Sortieren nach Score
        List<Map.Entry<String, Integer>> liste = new ArrayList<>(datenMap.entrySet());
        liste.sort((a, b) -> b.getValue().compareTo(a.getValue()));

        // Daten für JTable aufbereiten
        String[] spalten = {"Platz", "Nickname", "Highscore"};
        String[][] daten = new String[liste.size()][3];

        for (int i = 0; i < liste.size(); i++) {
            Map.Entry<String, Integer> eintrag = liste.get(i);
            daten[i][0] = String.valueOf(i + 1);
            daten[i][1] = eintrag.getKey();
            daten[i][2] = String.valueOf(eintrag.getValue());
        }

        JTable tabelle = new JTable(daten, spalten);
        JScrollPane scrollPane = new JScrollPane(tabelle);

        JPanel panel = new JPanel(new BorderLayout());
        panel.add(scrollPane, BorderLayout.CENTER);

        return panel;
    }
}
