# Elaborado pelo Prof. Vagner Cordeiro
# Classificacao didatica com o vizinho mais proximo (k=1), sem bibliotecas externas.
import csv
from pathlib import Path

ARQUIVO = Path(__file__).resolve().parent / "dados" / "temperaturas.csv"
TAMANHO_TREINO = 6


def main():
    with ARQUIVO.open(encoding="utf-8", newline="") as arquivo:
        leituras = [
            (float(linha["temperatura"]), linha["estado"])
            for linha in csv.DictReader(arquivo)
        ]

    treino = leituras[:TAMANHO_TREINO]
    teste = leituras[TAMANHO_TREINO:]
    if len(treino) != TAMANHO_TREINO or not teste:
        raise ValueError("Sao necessarias 6 leituras de treino e pelo menos 1 de teste.")
    if any(estado not in ("normal", "alerta") for _, estado in leituras):
        raise ValueError("O estado deve ser normal ou alerta.")

    acertos = 0
    for temperatura, esperado in teste:
        _, previsto = min(treino, key=lambda exemplo: abs(exemplo[0] - temperatura))
        acertos += previsto == esperado
        print(f"{temperatura:g} C: previsto={previsto}, esperado={esperado}")
    print(f"Acertos no teste: {acertos}/{len(teste)}")


if __name__ == "__main__":
    main()

# EXERCICIOS: altere uma leitura de teste e explique a previsao.
# Executar: powershell -ExecutionPolicy Bypass -File ".\rodar.ps1" 02_classificador_vizinho.py
