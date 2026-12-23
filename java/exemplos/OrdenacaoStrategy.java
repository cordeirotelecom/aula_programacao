import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

public class OrdenacaoStrategy {
    public static void main(String[] args) {
        List<String> itens = new ArrayList<>(List.of("sensor", "cabo", "led"));
        itens.sort(Comparator.naturalOrder());
        System.out.println("Alfabetica: " + itens);

        Comparator<String> porTamanho = Comparator.comparingInt(String::length);
        itens.sort(porTamanho.thenComparing(Comparator.naturalOrder()));
        System.out.println("Tamanho: " + itens);
    }
}
