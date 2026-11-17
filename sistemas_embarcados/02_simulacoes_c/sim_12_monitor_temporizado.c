/* Elaborado pelo Prof. Vagner Cordeiro */
/* Simulacao em PC: leitura periodica e estados de um monitor de temperatura. */
#include <stdint.h>
#include <stdio.h>

#define PERIODO_MS UINT32_C(100)
#define LIMITE_ALERTA 28

typedef enum { NORMAL, ALERTA } Estado;

int main(void)
{
    const uint32_t instantes[] = {
        UINT32_MAX - UINT32_C(49), UINT32_MAX - UINT32_C(9),
        UINT32_C(50), UINT32_C(150), UINT32_C(425)
    };
    const int temperaturas[] = { 22, 22, 29, 25, 23 };
    const size_t quantidade = sizeof(instantes) / sizeof(instantes[0]);
    uint32_t ultima_leitura = instantes[0];
    Estado estado = NORMAL;

    puts("Simulacao: relogio em ms e temperatura ficticios");
    for (size_t i = 0; i < quantidade; i++) {
        uint32_t agora = instantes[i];
        uint32_t decorrido = agora - ultima_leitura;

        if (decorrido >= PERIODO_MS) {
            ultima_leitura = agora;
            estado = temperaturas[i] >= LIMITE_ALERTA ? ALERTA : NORMAL;
            printf("tempo=%lu ms, decorrido=%lu ms, temperatura=%d C, estado=%s\n",
                   (unsigned long)agora, (unsigned long)decorrido,
                   temperaturas[i], estado == ALERTA ? "ALERTA" : "NORMAL");
        }
    }
    return 0;
}

/* EXERCICIOS:
   1) Mude o limite de alerta e preveja quais leituras mudam de estado.
   2) Acrescente um estado de erro para uma leitura de sensor invalida.
   3) Explique o que acontece quando o laco atrasa mais de um periodo. */
/* Executar (PowerShell): powershell -ExecutionPolicy Bypass -File ".\executar.ps1" c sim_12_monitor_temporizado */
