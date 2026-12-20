import java.awt.image.BufferedImage;
import java.io.File;
import java.io.IOException;
import javax.imageio.ImageIO;

public class ImageBufferer {
    BufferedImage image;

    public BufferedImage getImage(String FilePath) {
        try {
            image = ImageIO.read(new File(FilePath));
        } catch (IOException e) {
            e.printStackTrace();
        }

        return image;
    }
}