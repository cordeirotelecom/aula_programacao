class Produto {
    private final String nome;
    private int estoque;

    Produto(String nome, int estoque) {
        if (estoque < 0) {
            throw new IllegalArgumentException("Estoque negativo");
        }
        this.nome = nome;
        this.estoque = estoque;
    }

    void adicionar(int quantidade) {
        if (quantidade < 0) {
            throw new IllegalArgumentException("Quantidade negativa");
        }
        estoque = Math.addExact(estoque, quantidade);
    }

    String consultarNome() {
        return nome;
    }

    int consultarEstoque() {
        return estoque;
    }
}

public class EstoqueProdutos {
    public static void main(String[] args) {
        Produto produto = new Produto("Sensor", 2);
        produto.adicionar(3);
        System.out.println(produto.consultarNome() + ": " + produto.consultarEstoque());
    }
}
