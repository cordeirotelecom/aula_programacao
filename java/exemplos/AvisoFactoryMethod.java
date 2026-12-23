interface MensagemAviso {
    void enviar(String texto);
}

class MensagemEmail implements MensagemAviso {
    public void enviar(String texto) {
        System.out.println("Email simulado: " + texto);
    }
}

class MensagemSms implements MensagemAviso {
    public void enviar(String texto) {
        System.out.println("SMS simulado: " + texto);
    }
}

abstract class CriadorAviso {
    protected abstract MensagemAviso criarMensagem();

    final void avisar(String texto) {
        if (texto == null || texto.isBlank()) {
            throw new IllegalArgumentException("Mensagem obrigatoria");
        }
        MensagemAviso mensagem = criarMensagem();
        mensagem.enviar(texto);
    }
}

class CriadorAvisoEmail extends CriadorAviso {
    protected MensagemAviso criarMensagem() {
        return new MensagemEmail();
    }
}

class CriadorAvisoSms extends CriadorAviso {
    protected MensagemAviso criarMensagem() {
        return new MensagemSms();
    }
}

public class AvisoFactoryMethod {
    public static void main(String[] args) {
        CriadorAviso email = new CriadorAvisoEmail();
        CriadorAviso sms = new CriadorAvisoSms();
        email.avisar("Pedido recebido");
        sms.avisar("Pedido enviado");
    }
}
