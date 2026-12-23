interface Notificacao {
    void enviar(String mensagem);
}

class NotificacaoEmail implements Notificacao {
    public void enviar(String mensagem) {
        System.out.println("EMAIL simulado: " + mensagem);
    }
}

class NotificacaoSms implements Notificacao {
    public void enviar(String mensagem) {
        System.out.println("SMS simulado: " + mensagem);
    }
}

class FabricaNotificacao {
    static Notificacao criar(String canal) {
        if ("email".equals(canal)) {
            return new NotificacaoEmail();
        }
        if ("sms".equals(canal)) {
            return new NotificacaoSms();
        }
        throw new IllegalArgumentException("Canal desconhecido: " + canal);
    }
}

public class NotificacoesFactory {
    public static void main(String[] args) {
        Notificacao notificacao = FabricaNotificacao.criar("email");
        notificacao.enviar("Pedido recebido");
        FabricaNotificacao.criar("sms").enviar("Pedido enviado");
    }
}
