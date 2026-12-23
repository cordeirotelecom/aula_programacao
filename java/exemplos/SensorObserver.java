import java.beans.PropertyChangeListener;
import java.beans.PropertyChangeSupport;

class Sensor {
    private int temperatura;
    private final PropertyChangeSupport eventos = new PropertyChangeSupport(this);

    void adicionarOuvinte(PropertyChangeListener ouvinte) {
        eventos.addPropertyChangeListener("temperatura", ouvinte);
    }

    void alterarTemperatura(int novaTemperatura) {
        int anterior = temperatura;
        temperatura = novaTemperatura;
        eventos.firePropertyChange("temperatura", anterior, novaTemperatura);
    }
}

public class SensorObserver {
    public static void main(String[] args) {
        Sensor sensor = new Sensor();
        sensor.adicionarOuvinte(evento ->
            System.out.println("Painel: " + evento.getNewValue() + " graus"));
        sensor.adicionarOuvinte(evento ->
            System.out.println("Registro: " + evento.getOldValue() + " -> " + evento.getNewValue()));
        sensor.alterarTemperatura(25);
        sensor.alterarTemperatura(30);
    }
}
