# Elaborado pelo Prof. Vagner Cordeiro
# Analise em fluxo: nao carrega todas as linhas do CSV na memoria.
import csv
from pathlib import Path

ARQUIVO = Path(__file__).resolve().parent / "dados" / "temperaturas.csv"


def main():
    total = 0
    soma = 0.0
    por_sensor = {}
    with ARQUIVO.open(encoding="utf-8", newline="") as arquivo:
        for linha in csv.DictReader(arquivo):
            sensor = linha["sensor"]
            temperatura = float(linha["temperatura"])
            quantidade, soma_sensor = por_sensor.get(sensor, (0, 0.0))
            por_sensor[sensor] = (quantidade + 1, soma_sensor + temperatura)
            total += 1
            soma += temperatura

    if total == 0:
        raise ValueError("O arquivo nao contem leituras.")

    print(f"Leituras: {total}")
    print(f"Media geral: {soma / total:.1f} C")
    for sensor, (quantidade, soma_sensor) in sorted(por_sensor.items()):
        print(f"Sensor {sensor}: {quantidade} leituras, media {soma_sensor / quantidade:.1f} C")


if __name__ == "__main__":
    main()

# EXERCICIOS: calcule a temperatura maxima; conte as leituras em alerta.
# Executar: powershell -ExecutionPolicy Bypass -File ".\rodar.ps1" 01_analise_temperaturas.py
