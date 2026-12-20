import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.*;
import org.json.JSONObject;
import org.json.JSONArray;
import org.json.JSONObject;

public class FirebaseClient {

    private static final String DATABASE_URL = "https://jumpandrunhighscores-default-rtdb.europe-west1.firebasedatabase.app/";
    private static final String USERS_PATH = "users";

    public static boolean registerUser(String nickname, String password) throws IOException {
        String path = USERS_PATH + "/" + nickname + ".json";
        URL url = new URL(DATABASE_URL + path);

        // Existiert der Nutzer?
        HttpURLConnection checkConn = (HttpURLConnection) url.openConnection();
        checkConn.setRequestMethod("GET");
        BufferedReader reader = new BufferedReader(new InputStreamReader(checkConn.getInputStream()));
        String response = reader.readLine();
        if (!response.equals("null")) {
            return false; // Nutzer existiert schon
        }

        // Neues Konto anlegen
        String hashedPassword = AnmeldeManager.hashPassword(password);
        String json = "{\"password\":\"" + hashedPassword + "\",\"highscore\":0}";

        HttpURLConnection conn = (HttpURLConnection) url.openConnection();
        conn.setRequestMethod("PUT");
        conn.setRequestProperty("Content-Type", "application/json");
        conn.setDoOutput(true);

        try (OutputStream os = conn.getOutputStream()) {
            os.write(json.getBytes());
        }

        return conn.getResponseCode() == 200;
    }

    public static boolean loginUser(String nickname, String password) throws IOException {
        String path = USERS_PATH + "/" + nickname + "/password.json";
        URL url = new URL(DATABASE_URL + path);

        HttpURLConnection conn = (HttpURLConnection) url.openConnection();
        conn.setRequestMethod("GET");

        BufferedReader reader = new BufferedReader(new InputStreamReader(conn.getInputStream()));
        String storedHash = reader.readLine();
        if (storedHash == null || storedHash.equals("null")) {
            return false; // Nutzer nicht gefunden
        }

        storedHash = storedHash.replace("\"", ""); // Anführungszeichen entfernen
        String inputHash = AnmeldeManager.hashPassword(password);

        return storedHash.equals(inputHash);
    }

    public static void saveHighscore(String nickname, int score) throws IOException {
        String path = USERS_PATH + "/" + nickname + "/highscore.json";
        URL url = new URL(DATABASE_URL + path);

        HttpURLConnection conn = (HttpURLConnection) url.openConnection();
        conn.setRequestMethod("PUT");
        conn.setRequestProperty("Content-Type", "application/json");
        conn.setDoOutput(true);

        String json = String.valueOf(score);

        try (OutputStream os = conn.getOutputStream()) {
            os.write(json.getBytes());
        }

        conn.getResponseCode(); // Wir ignorieren die Antwort hier
    }

    public static int loadHighscore(String nickname) throws IOException {
        String path = USERS_PATH + "/" + nickname + "/highscore.json";
        URL url = new URL(DATABASE_URL + path);

        HttpURLConnection conn = (HttpURLConnection) url.openConnection();
        conn.setRequestMethod("GET");

        BufferedReader reader = new BufferedReader(new InputStreamReader(conn.getInputStream()));
        String line = reader.readLine();
        if (line == null || line.equals("null")) {
            return 0;
        }

        return Integer.parseInt(line);
    }

    public static Map<String, Integer> showHighscores() throws Exception {
        URL url = new URL(DATABASE_URL + USERS_PATH + ".json");
        HttpURLConnection conn = (HttpURLConnection) url.openConnection();
        conn.setRequestMethod("GET");

        BufferedReader in = new BufferedReader(new InputStreamReader(conn.getInputStream()));
        StringBuilder responseText = new StringBuilder();
        String inputLine;

        while ((inputLine = in.readLine()) != null) {
            responseText.append(inputLine);
        }
        in.close();

        JSONObject usersJson = new JSONObject(responseText.toString());
        Map<String, Integer> highscores = new HashMap<>();

        for (String key : usersJson.keySet()) {
            JSONObject userObj = usersJson.getJSONObject(key);
            if (userObj.has("highscore")) {
                highscores.put(key, userObj.getInt("highscore"));
            }
        }

        return highscores;
    }
}

/*
import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.*;
import org.json.*;

public class FirebaseClient {

    private static final String DATABASE_URL = "https://jumpandrunhighscores-default-rtdb.europe-west1.firebasedatabase.app/";
    private static final String API_KEY = "AIzaSyBqbSH1VVEHYLOeWG5yerFzD11rqOhW6ts"; // <- !!! Wichtig !!!
    private static final String USERS_PATH = "users";

    private static String idToken = null;
    private static String localId = null;

    public static boolean registerUser(String email, String password) throws IOException {
        URL url = new URL("https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=" + API_KEY);
        String payload = String.format("{\"email\":\"%s\",\"password\":\"%s\",\"returnSecureToken\":true}", email, password);

        HttpURLConnection conn = (HttpURLConnection) url.openConnection();
        conn.setRequestMethod("POST");
        conn.setRequestProperty("Content-Type", "application/json");
        conn.setDoOutput(true);

        try (OutputStream os = conn.getOutputStream()) {
            os.write(payload.getBytes());
        }

        int responseCode = conn.getResponseCode();
        if (responseCode != 200) return false;

        // Token speichern
        JSONObject json = new JSONObject(readResponse(conn));
        idToken = json.getString("idToken");
        localId = json.getString("localId");

        return true;
    }

    public static boolean loginUser(String email, String password) throws IOException {
        URL url = new URL("https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=" + API_KEY);
        String payload = String.format("{\"email\":\"%s\",\"password\":\"%s\",\"returnSecureToken\":true}", email, password);

        HttpURLConnection conn = (HttpURLConnection) url.openConnection();
        conn.setRequestMethod("POST");
        conn.setRequestProperty("Content-Type", "application/json");
        conn.setDoOutput(true);

        try (OutputStream os = conn.getOutputStream()) {
            os.write(payload.getBytes());
        }

        int responseCode = conn.getResponseCode();
        if (responseCode != 200) return false;

        // Token speichern
        JSONObject json = new JSONObject(readResponse(conn));
        idToken = json.getString("idToken");
        localId = json.getString("localId");

        return true;
    }

    public static void saveHighscore(String nickname, int score) throws IOException {
        if (idToken == null) {
            throw new IllegalStateException("Nicht eingeloggt.");
        }

        String path = USERS_PATH + "/" + nickname + "/highscore.json?auth=" + idToken;
        URL url = new URL(DATABASE_URL + path);

        HttpURLConnection conn = (HttpURLConnection) url.openConnection();
        conn.setRequestMethod("PUT");
        conn.setRequestProperty("Content-Type", "application/json");
        conn.setDoOutput(true);

        try (OutputStream os = conn.getOutputStream()) {
            os.write(String.valueOf(score).getBytes());
        }

        conn.getResponseCode(); // Ignorieren
    }

    public static int loadHighscore(String nickname) throws IOException {
        String path = USERS_PATH + "/" + nickname + "/highscore.json";
        URL url = new URL(DATABASE_URL + path);

        HttpURLConnection conn = (HttpURLConnection) url.openConnection();
        conn.setRequestMethod("GET");

        String line = readResponse(conn);
        if (line == null || line.equals("null")) {
            return 0;
        }

        return Integer.parseInt(line);
    }

    public static Map<String, Integer> showHighscores() throws Exception {
        URL url = new URL(DATABASE_URL + USERS_PATH + ".json");
        HttpURLConnection conn = (HttpURLConnection) url.openConnection();
        conn.setRequestMethod("GET");

        String responseText = readResponse(conn);
        JSONObject usersJson = new JSONObject(responseText);
        Map<String, Integer> highscores = new HashMap<>();

        for (String key : usersJson.keySet()) {
            JSONObject userObj = usersJson.getJSONObject(key);
            if (userObj.has("highscore")) {
                highscores.put(key, userObj.getInt("highscore"));
            }
        }

        return highscores;
    }

    // Hilfsmethode zum Lesen des Response-Bodys
    private static String readResponse(HttpURLConnection conn) throws IOException {
        try (BufferedReader in = new BufferedReader(new InputStreamReader(conn.getInputStream()))) {
            StringBuilder responseText = new StringBuilder();
            String inputLine;
            while ((inputLine = in.readLine()) != null) {
                responseText.append(inputLine);
            }
            return responseText.toString();
        }
    }
}

*/
