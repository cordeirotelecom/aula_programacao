interface Desconto {
    int aplicar(int valorCentavos);
}

class SemDesconto implements Desconto {
    public int aplicar(int valorCentavos) {
        return valorCentavos;
    }
}

class DescontoFixo implements Desconto {
    private final int descontoCentavos;

    DescontoFixo(int descontoCentavos) {
        if (descontoCentavos < 0) {
            throw new IllegalArgumentException("Desconto nao pode ser negativo");
        }
        this.descontoCentavos = descontoCentavos;
    }

    public int aplicar(int valorCentavos) {
        return Math.max(0, valorCentavos - descontoCentavos);
    }
}

class Pedido {
    private final int valorCentavos;
    private final Desconto desconto;

    Pedido(int valorCentavos, Desconto desconto) {
        if (valorCentavos < 0 || desconto == null) {
            throw new IllegalArgumentException("Valor ou desconto invalido");
        }
        this.valorCentavos = valorCentavos;
        this.desconto = desconto;
    }

    int totalCentavos() {
        return desconto.aplicar(valorCentavos);
    }
}

public class LojaStrategy {
    public static void main(String[] args) {
        Pedido normal = new Pedido(5000, new SemDesconto());
        Pedido promocional = new Pedido(5000, new DescontoFixo(800));
        System.out.println("Normal: " + normal.totalCentavos() + " centavos");
        System.out.println("Promocional: " + promocional.totalCentavos() + " centavos");
    }
}
