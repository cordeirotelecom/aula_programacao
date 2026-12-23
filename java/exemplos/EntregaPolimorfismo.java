interface MeioDeEntrega {
    void entregar();
}

class EntregaBalcao implements MeioDeEntrega {
    public void entregar() {
        System.out.println("Retirar no balcao");
    }
}

class EntregaDomicilio implements MeioDeEntrega {
    public void entregar() {
        System.out.println("Entregar no domicilio");
    }
}

public class EntregaPolimorfismo {
    static void realizarEntrega(MeioDeEntrega entrega) {
        entrega.entregar();
    }

    public static void main(String[] args) {
        realizarEntrega(new EntregaBalcao());
        realizarEntrega(new EntregaDomicilio());
    }
}
