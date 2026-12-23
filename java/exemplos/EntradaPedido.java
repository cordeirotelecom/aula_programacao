import java.util.Scanner;

public class EntradaPedido {
    private static int lerNaoNegativo(Scanner entrada, String nome) {
        System.out.print(nome + ": ");
        if (!entrada.hasNextInt()) {
            throw new IllegalArgumentException(nome + " deve ser um numero inteiro");
        }
        int valor = entrada.nextInt();
        if (valor < 0) {
            throw new IllegalArgumentException(nome + " nao pode ser negativo");
        }
        return valor;
    }

    public static void main(String[] args) {
        try (Scanner entrada = new Scanner(System.in)) {
            int quantidade = lerNaoNegativo(entrada, "Quantidade");
            int precoCentavos = lerNaoNegativo(entrada, "Preco unitario em centavos");
            int total = Math.multiplyExact(quantidade, precoCentavos);
            System.out.println("Total: " + total + " centavos");
        }
    }
}
