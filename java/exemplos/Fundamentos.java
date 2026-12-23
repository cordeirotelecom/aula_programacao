public class Fundamentos {
    public static void main(String[] args) {
        String produto = "Sensor";
        int quantidade = 3;
        double preco = 10.0;
        double total = quantidade * preco;

        System.out.println(produto + ": R$ " + total);
        if (total >= 30.0) {
            System.out.println("Pedido a partir de R$ 30");
        } else {
            System.out.println("Pedido abaixo de R$ 30");
        }

        for (int numero = 1; numero <= quantidade; numero++) {
            System.out.println("Separando item " + numero);
        }
    }
}
