import java.io.FileInputStream;
import java.io.IOException;

public class files {
    public static void main(String[] args) throws IOException {
        java.io.File file = new java.io.File("./myfiles.txt");
        if (!file.exists()) {
            System.out.println("File not found, creating a new one.");
            file.createNewFile();
        }

        try (FileInputStream fis = new FileInputStream(file)) {
            System.out.println(fis.read());
        }
    }
}