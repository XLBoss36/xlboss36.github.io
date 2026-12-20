import java.io.File;
import java.nio.file.Paths;

public class PathHelper {
    public static File getImageFile(String name) {
        // Ordner, in dem das Programm (EXE/JAR) liegt
        String basePath = new File(System.getProperty("user.dir")).getAbsolutePath();

        // Bilderpfad relativ dazu
        return Paths.get(basePath, "Main", "imgs", name).toFile();
    }
}