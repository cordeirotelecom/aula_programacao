import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

class ItemDoPedido {
    private final String nome;
    private final int quantidade;
    private final int precoCentavos;

    ItemDoPedido(String nome, int quantidade, int precoCentavos) {
        if (nome == null || nome.isBlank() || quantidade < 0 || precoCentavos < 0) {
            throw new IllegalArgumentException("Item invalido");
        }
        this.nome = nome;
        this.quantidade = quantidade;
        this.precoCentavos = precoCentavos;
    }

    int subtotal() {
        return Math.multiplyExact(quantidade, precoCentavos);
    }

    String descricao() {
        return quantidade + " x " + nome + ": " + subtotal() + " centavos";
    }
}

class PedidoComItens {
    private final List<ItemDoPedido> itens = new ArrayList<>();

    void adicionar(ItemDoPedido item) {
        itens.add(Objects.requireNonNull(item, "Item obrigatorio"));
    }

    void mostrarItens() {
        for (ItemDoPedido item : itens) {
            System.out.println(item.descricao());
        }
    }

    int total() {
        int soma = 0;
        for (ItemDoPedido item : itens) {
            soma = Math.addExact(soma, item.subtotal());
        }
        return soma;
    }
}

public class ColecoesPedido {
    public static void main(String[] args) {
        PedidoComItens pedido = new PedidoComItens();
        pedido.adicionar(new ItemDoPedido("Sensor", 2, 1500));
        pedido.adicionar(new ItemDoPedido("Cabo", 1, 500));
        pedido.mostrarItens();
        System.out.println("Total: " + pedido.total() + " centavos");
    }
}
