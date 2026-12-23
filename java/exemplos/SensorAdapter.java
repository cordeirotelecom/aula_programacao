import java.util.Locale;
import java.util.Objects;

interface LeituraTemperatura {
    double lerCelsius();
}

class SensorFahrenheit {
    private final double valor;

    SensorFahrenheit(double valor) {
        if (!Double.isFinite(valor)) {
            throw new IllegalArgumentException("Temperatura deve ser finita");
        }
        this.valor = valor;
    }

    double lerFahrenheit() {
        return valor;
    }
}

class AdaptadorCelsius implements LeituraTemperatura {
    private final SensorFahrenheit sensor;

    AdaptadorCelsius(SensorFahrenheit sensor) {
        this.sensor = Objects.requireNonNull(sensor, "Sensor obrigatorio");
    }

    public double lerCelsius() {
        return (sensor.lerFahrenheit() - 32.0) * (5.0 / 9.0);
    }
}

public class SensorAdapter {
    public static void main(String[] args) {
        LeituraTemperatura leitura = new AdaptadorCelsius(new SensorFahrenheit(77.0));
        System.out.printf(Locale.ROOT, "Leitura: %.1f C%n", leitura.lerCelsius());
    }
}
