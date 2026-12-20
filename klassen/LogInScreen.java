import javax.swing.*;
import java.awt.*;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;
import java.io.IOException;

public class LogInScreen extends JFrame implements ActionListener {
    JButton AnmeldeButton;
    JButton RegistrierButton;
    JTextField NicknameFeld;
    JPasswordField PasswortFeld;
    JLabel AnmelungsStatus;
    String Passwort;
    String Nickname;
    GameFrame game;


    LogInScreen(){

        this.setTitle("LogIn");
        this.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        this.setSize(700, 500);
        this.setResizable(false);
        this.setLayout(new BorderLayout());

        TitelOben();
        EingabeFelder();
        SouthPanel();

        this.setVisible(true);
        this.setLocationRelativeTo(null);
    }

    public void TitelOben() {
        JLabel titelLabel = new JLabel("Melde dich an");
        titelLabel.setFont(new Font("SansSerif", Font.BOLD, 24)); // fette große Schrift
        titelLabel.setHorizontalAlignment(SwingConstants.CENTER); // zentriert im Panel

        AnmelungsStatus = new JLabel();
        AnmelungsStatus.setFont(new Font("SansSerif", Font.ITALIC, 15)); // fette große Schrift
        AnmelungsStatus.setHorizontalAlignment(SwingConstants.CENTER); // zentriert im Panel

        JPanel titelPanel = new JPanel(new BorderLayout());
        titelPanel.setBorder(BorderFactory.createEmptyBorder(20, 10, 10, 10));
        titelPanel.add(titelLabel, BorderLayout.CENTER);
        titelPanel.add(AnmelungsStatus, BorderLayout.SOUTH);

        this.add(titelPanel, BorderLayout.NORTH);
    }

    public void EingabeFelder() {
        JPanel centerPanel = new JPanel();
        centerPanel.setLayout(new BoxLayout(centerPanel, BoxLayout.Y_AXIS));
        centerPanel.setBorder(BorderFactory.createEmptyBorder(20, 60, 20, 60)); // mehr horizontaler Rand
        this.add(centerPanel, BorderLayout.CENTER);

        // Nickname
        JLabel nicknameLabel = new JLabel("Nickname:");
        nicknameLabel.setFont(new Font("SansSerif", Font.PLAIN, 16));
        nicknameLabel.setAlignmentX(Component.CENTER_ALIGNMENT);
        centerPanel.add(nicknameLabel);

        NicknameFeld = new JTextField();
        NicknameFeld.setMaximumSize(new Dimension(250, 35));
        NicknameFeld.setAlignmentX(Component.CENTER_ALIGNMENT);
        centerPanel.add(NicknameFeld);
        centerPanel.add(Box.createRigidArea(new Dimension(0, 15)));

        // Passwort
        JLabel passwortLabel = new JLabel("Passwort:");
        passwortLabel.setFont(new Font("SansSerif", Font.PLAIN, 16));
        passwortLabel.setAlignmentX(Component.CENTER_ALIGNMENT);
        centerPanel.add(passwortLabel);

        PasswortFeld = new JPasswordField();
        PasswortFeld.setMaximumSize(new Dimension(250, 35));
        PasswortFeld.setAlignmentX(Component.CENTER_ALIGNMENT);
        centerPanel.add(PasswortFeld);
        centerPanel.add(Box.createRigidArea(new Dimension(0, 20)));

        // Button

    }

    public void SouthPanel() {
        JPanel southPanel = new JPanel();
        southPanel.setLayout(new FlowLayout());
        this.add(southPanel, BorderLayout.SOUTH);

        AnmeldeButton = new JButton("Anmelden");
        AnmeldeButton.addActionListener(this);
        AnmeldeButton.setBackground(new Color(70, 130, 180)); // leichtes Blau
        AnmeldeButton.setForeground(Color.WHITE);
        AnmeldeButton.setFont(new Font("SansSerif", Font.BOLD, 14));
        southPanel.add(AnmeldeButton);

        RegistrierButton = new JButton("Registrieren");
        RegistrierButton.addActionListener(this);
        RegistrierButton.setBackground(new Color(70, 130, 180)); // leichtes Blau
        RegistrierButton.setForeground(Color.WHITE);
        RegistrierButton.setFont(new Font("SansSerif", Font.BOLD, 14));
        southPanel.add(RegistrierButton);
    }

    @Override
    public void actionPerformed(ActionEvent e) {
        Object quelle = e.getSource();
        Nickname = NicknameFeld.getText();
        Passwort = PasswortFeld.getText();

        if (quelle == AnmeldeButton) {
            try {
                boolean success = FirebaseClient.loginUser(Nickname, Passwort);
                if (success) {
                    AnmelungsStatus.setText("");
                    NicknameFeld.setBackground(Color.WHITE);
                    PasswortFeld.setBackground(Color.WHITE);

                    dispose();
                    game = new GameFrame(Nickname);
                    GameFrame.SteuerungPanel();

                } else {
                    AnmelungsStatus.setText("Passwort oder Nickname falsch");
                    NicknameFeld.setBackground(Color.red);
                    PasswortFeld.setBackground(Color.red);
                }
            } catch (IOException x) {
                x.printStackTrace();
            }

        } else if (quelle == RegistrierButton) {
            try {
                boolean success = FirebaseClient.registerUser(Nickname, Passwort);
                if (success) {
                    AnmelungsStatus.setText("");
                    NicknameFeld.setBackground(Color.WHITE);

                    dispose();
                    game = new GameFrame(Nickname);
                    GameFrame.SteuerungPanel();
                } else {
                    AnmelungsStatus.setText("Benutzername existiert bereits");
                    NicknameFeld.setBackground(Color.red);
                }
            } catch (Exception ex) {
                ex.printStackTrace();
            }
        }
    }
}