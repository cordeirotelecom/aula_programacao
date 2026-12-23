class PedidoConfigurado {
    private final String cliente;
    private final String entrega;
    private final String observacao;

    private PedidoConfigurado(Builder builder) {
        cliente = builder.cliente;
        entrega = builder.entrega;
        observacao = builder.observacao;
    }

    String descricao() {
        return "Cliente: " + cliente + "; entrega: " + entrega + "; observacao: " + observacao;
    }

    static class Builder {
        private final String cliente;
        private String entrega = "balcao";
        private String observacao = "nenhuma";

        Builder(String cliente) {
            if (cliente == null || cliente.isBlank()) {
                throw new IllegalArgumentException("Cliente obrigatorio");
            }
            this.cliente = cliente;
        }

        Builder entrega(String entrega) {
            if (!"balcao".equals(entrega) && !"domicilio".equals(entrega)) {
                throw new IllegalArgumentException("Entrega deve ser balcao ou domicilio");
            }
            this.entrega = entrega;
            return this;
        }

        Builder observacao(String observacao) {
            if (observacao == null || observacao.isBlank()) {
                throw new IllegalArgumentException("Observacao nao pode ser vazia");
            }
            this.observacao = observacao;
            return this;
        }

        PedidoConfigurado construir() {
            return new PedidoConfigurado(this);
        }
    }
}

public class PedidoBuilder {
    public static void main(String[] args) {
        PedidoConfigurado pedido = new PedidoConfigurado.Builder("Ana")
            .entrega("domicilio")
            .observacao("Entregar pela manha")
            .construir();
        System.out.println(pedido.descricao());
    }
}
