function material(title, path, type = 'html') {
  return { title, path, type };
}

function numbered(prefix, files, extension = 'html') {
  return files.map(([title, file]) =>
    material(title, `${prefix}/${file}`, extension),
  );
}

export const lessonCatalog = {
  java: {
    title: 'Java',
    subtitle: 'Do primeiro programa aos padrões de projeto',
    lessons: [
      material('Aula guiada: comece aqui', 'java/comecar.html'),
      ...Array.from({ length: 20 }, (_, index) =>
        material(
          `Aula ${String(index + 1).padStart(2, '0')}`,
          `java/index.html#aula${String(index + 1).padStart(2, '0')}`,
        ),
      ),
      material('Exemplo: Olá, mundo', 'java/exemplos/OlaMundo.java', 'java'),
      material('Exemplo: Strategy', 'java/exemplos/LojaStrategy.java', 'java'),
      material('Exemplo: Observer', 'java/exemplos/SensorObserver.java', 'java'),
    ],
  },
  python: {
    title: 'Python',
    subtitle: 'Fundamentos, lógica e aplicações práticas',
    lessons: [
      material('Experimentar Python no navegador', 'python/experimente.html'),
      ...numbered('python/01_fundamentos', [
        ['Olá, mundo', '01_ola_mundo.py'],
        ['Variáveis', '02_variaveis.py'],
        ['Operações', '03_operacoes.py'],
        ['Entrada de dados', '04_entrada_dados.py'],
        ['Decisões', '05_decisoes.py'],
        ['Repetições', '06_repeticoes.py'],
        ['Listas', '07_listas.py'],
        ['Funções', '08_funcoes.py'],
      ], 'python'),
      ...numbered('python/02_aplicacoes', [
        ['Cálculo de rede e máscara', '01_redes_mascara.py'],
        ['Sensor IoT simulado', '02_sensor_simulado.py'],
      ], 'python'),
    ],
  },
  web: {
    title: 'Desenvolvimento Web',
    subtitle: 'HTML, CSS, JavaScript e projetos',
    lessons: [
      ...numbered('web/01_html', [
        ['Primeira página', '01_primeira_pagina.html'],
        ['Textos e títulos', '02_textos_titulos.html'],
        ['Links e imagens', '03_links_imagens.html'],
        ['Listas', '04_listas.html'],
        ['Tabelas', '05_tabelas.html'],
        ['Formulários', '06_formularios.html'],
        ['HTML semântico', '07_semantica.html'],
        ['Página completa', '08_pagina_completa.html'],
      ]),
      ...numbered('web/02_css', [
        ['Cores e fontes', '01_cores_fontes.html'],
        ['Seletores', '02_seletores.html'],
        ['Caixa e margens', '03_caixa_margens.html'],
        ['Display e posição', '04_display_posicao.html'],
        ['Flexbox', '05_flexbox.html'],
        ['Grid', '06_grid.html'],
        ['Layout responsivo', '07_responsivo.html'],
        ['Animações', '08_animacoes.html'],
      ]),
      ...numbered('web/03_javascript', [
        ['Variáveis', '01_variaveis.html'],
        ['Operadores e condições', '02_operadores_condicoes.html'],
        ['Repetições', '03_repeticoes.html'],
        ['Funções', '04_funcoes.html'],
        ['Arrays e objetos', '05_arrays_objetos.html'],
        ['DOM', '06_dom.html'],
        ['Eventos', '07_eventos.html'],
        ['Validação de formulário', '08_formulario_validacao.html'],
        ['Temporizador', '09_temporizador.html'],
        ['LocalStorage', '10_localstorage.html'],
      ]),
      material('Projeto: calculadora', 'web/04_projetos/calculadora_web/index.html'),
      material('Projeto: lista de tarefas', 'web/04_projetos/lista_tarefas/index.html'),
      material('Projeto: relógio digital', 'web/04_projetos/relogio_digital/index.html'),
    ],
  },
  redes: {
    title: 'Redes de computadores',
    subtitle: 'Conceitos, cálculos, exercícios e laboratório',
    lessons: [
      material('Mapa da trilha', 'redes/index.html'),
      ...numbered('redes/01_teoria', [
        ['Para que serve?', '00_para_que_serve.html'],
        ['Modelo OSI e TCP/IP', '01_modelo_osi_tcpip.html'],
        ['Binário e decimal', '02_binario_decimal.html'],
        ['Endereços IP', '03_enderecos_ip.html'],
        ['Máscara e CIDR', '04_mascara_cidr.html'],
        ['Rede e broadcast', '05_rede_broadcast.html'],
        ['Sub-redes', '06_subredes.html'],
        ['VLSM', '07_vlsm.html'],
        ['Portas e protocolos', '08_portas_protocolos.html'],
        ['Comandos Windows', '09_comandos_windows.html'],
        ['Cálculo passo a passo', '10_passo_a_passo_calculo.html'],
        ['Gateway, DHCP, DNS e NAT', '11_gateway_dhcp_dns_nat.html'],
        ['ARP, MAC e switch', '12_arp_mac_switch.html'],
        ['Roteamento', '13_roteamento.html'],
        ['IPv6', '14_ipv6.html'],
        ['Segurança e firewall', '15_seguranca_firewall.html'],
        ['Projeto: rede de escola', '16_projeto_rede_escola.html'],
        ['Laboratório de comandos', '17_laboratorio_comandos.html'],
      ]),
      material('Calculadora de redes', 'redes/03_calculadora_web/index.html'),
      material('Exercícios com respostas', 'redes/04_exercicios/exercicios_sub_redes.html'),
      material('Laboratório interativo', 'redes/05_laboratorio/index.html'),
    ],
  },
  'c-cpp': {
    title: 'C e C++',
    subtitle: 'Fundamentos apresentados e explicados no site',
    lessons: [
      ...numbered('c/01_fundamentos', [
        ['C: Olá, mundo', '01_ola_mundo.c'],
        ['C: Variáveis', '02_variaveis.c'],
        ['C: Operações', '03_operacoes.c'],
        ['C: Entrada de dados', '04_entrada_dados.c'],
        ['C: Decisões', '05_decisoes.c'],
        ['C: Repetições', '06_repeticoes.c'],
        ['C: Vetores', '07_vetores.c'],
        ['C: Funções', '08_funcoes.c'],
      ], 'c'),
      ...numbered('cpp/01_fundamentos', [
        ['C++: Olá, mundo', '01_ola_mundo.cpp'],
        ['C++: Variáveis', '02_variaveis.cpp'],
        ['C++: Operações', '03_operacoes.cpp'],
        ['C++: Entrada de dados', '04_entrada_dados.cpp'],
        ['C++: Decisões', '05_decisoes.cpp'],
        ['C++: Repetições', '06_repeticoes.cpp'],
        ['C++: Vetores', '07_vetores.cpp'],
        ['C++: Funções', '08_funcoes.cpp'],
      ], 'cpp'),
    ],
  },
  ux: {
    title: 'UX e Design',
    subtitle: 'Pesquisa, usabilidade, prototipação e acessibilidade',
    lessons: [
      material('Roteiro UX + Web', 'ux_design/00_roteiro_aula_ux_web.html'),
      ...numbered('ux_design/01_conceitos', [
        ['O que são UX e UI', '01_o_que_e_ux_ui.html'],
        ['Usuário e pesquisa', '02_usuario_e_pesquisa.html'],
        ['Princípios de usabilidade', '03_principios_usabilidade.html'],
        ['Hierarquia visual e layout', '04_hierarquia_visual_layout.html'],
        ['Cores, contraste e tipografia', '05_cores_contraste_tipografia.html'],
        ['Acessibilidade', '06_acessibilidade.html'],
        ['Mobile first e toque', '07_mobile_first_toque.html'],
        ['UX para IoT', '08_ux_para_iot.html'],
      ]),
      ...numbered('ux_design/02_na_pratica', [
        ['Antes e depois: formulário', '01_antes_depois_formulario.html'],
        ['Antes e depois: painel IoT', '02_antes_depois_painel_iot.html'],
        ['Checklist de UX', '03_checklist_ux.html'],
        ['Oficina UX + Web', '04_exemplo_oficina_ux_web.html'],
        ['Protótipo de painel', '05_prototipo_painel_sensor.html'],
      ]),
      material('Exercícios de UX', 'ux_design/03_exercicios/exercicios_ux.html'),
    ],
  },
  arduino: {
    title: 'Arduino',
    subtitle: 'Entrada, saída, sensores e projetos',
    lessons: [
      ...[
        '01_blink_led/01_blink_led',
        '02_botao_led/02_botao_led',
        '03_semaforo/03_semaforo',
        '04_pwm_fade/04_pwm_fade',
        '05_potenciometro/05_potenciometro',
        '06_serial_monitor/06_serial_monitor',
        '07_sensor_ldr/07_sensor_ldr',
        '08_sensor_temperatura_lm35/08_sensor_temperatura_lm35',
        '09_buzzer_melodia/09_buzzer_melodia',
      ].map((file, index) => material(
        `${String(index + 1).padStart(2, '0')}: ${file.split('/')[0].replaceAll('_', ' ')}`,
        `arduino/${file}.ino`,
        'arduino',
      )),
    ],
  },
  esp32: {
    title: 'ESP32',
    subtitle: 'Conceitos, configuração e projetos conectados',
    lessons: [
      ...numbered('esp32/01_conceitos', [
        ['Comparação de microcontroladores', '01_comparacao_microcontroladores.html'],
        ['ESP32 x ESP32-S3', '02_esp32_vs_esp32s3.html'],
        ['Quando usar cada um', '03_quando_usar_cada_um.html'],
        ['Pinagem e cuidados', '04_pinagem_e_cuidados.html'],
        ['Preparar a Arduino IDE', '05_instalar_arduino_ide.html'],
        ['Escolha interativa', '06_escolhedor.html'],
        ['Roteiro passo a passo', '07_roteiro_passo_a_passo.html'],
      ]),
      material('Hello serial', 'esp32/02_passo_a_passo/01_hello_serial/01_hello_serial.ino', 'arduino'),
      material('Piscar LED', 'esp32/02_passo_a_passo/02_piscar_led/02_piscar_led.ino', 'arduino'),
      material('Conectar ao Wi-Fi', 'esp32/02_passo_a_passo/07_wifi_conectar/07_wifi_conectar.ino', 'arduino'),
      material('Servidor Web para LED', 'esp32/02_passo_a_passo/08_servidor_web_led/08_servidor_web_led.ino', 'arduino'),
      material('Projetos ESP32', 'esp32/03_projetos/projetos_esp32.html'),
      material('Exercícios ESP32', 'esp32/04_exercicios/exercicios_esp32.html'),
    ],
  },
  dados: {
    title: 'Dados e IA',
    subtitle: 'Análise, Big Data e aprendizado de máquina',
    lessons: [
      material('Percurso completo de Dados e IA', 'dados_ia/index.html'),
      material('Análise de temperaturas', 'dados_ia/01_analise_temperaturas.py', 'python'),
      material('Classificador de vizinho próximo', 'dados_ia/02_classificador_vizinho.py', 'python'),
      material('Dados: temperaturas', 'dados_ia/dados/temperaturas.csv', 'text'),
    ],
  },
  embarcados: {
    title: 'Sistemas embarcados',
    subtitle: 'Conceitos, periféricos e boas práticas',
    lessons: numbered('sistemas_embarcados/03_conceitos', [
      ['O que é um sistema embarcado', '01_o_que_e_sistema_embarcado.html'],
      ['Microcontrolador, FPGA e CPU', '02_microcontrolador_vs_fpga_vs_cpu.html'],
      ['Periféricos e protocolos', '03_perifericos_e_protocolos.html'],
      ['RTOS e interrupções', '04_rtos_e_interrupcoes.html'],
      ['Baixo consumo', '05_baixo_consumo.html'],
      ['Depuração e boas práticas', '06_depuracao_e_boas_praticas.html'],
      ['Monitor temporizado', '07_monitor_temporizado.html'],
    ]).concat(
      material('Exercícios', 'sistemas_embarcados/04_exercicios/exercicios_embarcados.html'),
    ),
  },
  mobile: {
    title: 'Mobile e IoT',
    subtitle: 'PWA, APIs, estados e experiência móvel',
    lessons: [
      ...numbered('mobile_iot/01_conceitos', [
        ['Visão geral', '01_visao_geral_mobile_iot.html'],
        ['Nativo, híbrido e PWA', '02_nativo_hibrido_pwa.html'],
        ['HTTP, MQTT e BLE', '03_protocolos_http_mqtt_ble.html'],
        ['JSON e API REST', '04_json_e_api_rest.html'],
        ['Segurança básica', '05_seguranca_basica.html'],
      ]),
      ...numbered('mobile_iot/02_pwa_passo_a_passo', [
        ['Página mobile', '01_pagina_mobile.html'],
        ['Buscar dados com fetch', '02_buscar_dados_fetch.html'],
        ['Estados da tela', '03_estados_da_tela.html'],
        ['Manifesto e instalação', '04_manifest_instalar.html'],
        ['Service Worker offline', '05_service_worker_offline.html'],
        ['Testar no celular', '06_testar_no_celular.html'],
        ['ESP32 como servidor', '07_esp32_servidor.html'],
      ]),
      material('Projeto: controle de dispositivo', 'mobile_iot/03_projetos/controle_dispositivo/index.html'),
      material('Projeto: painel de sensores', 'mobile_iot/03_projetos/painel_sensores/index.html'),
      material('Exercícios Mobile e IoT', 'mobile_iot/05_exercicios/exercicios_mobile.html'),
    ],
  },
  integracao: {
    title: 'Integração IoT',
    subtitle: 'Sensor, MQTT, API, banco de dados e aplicação',
    lessons: [
      material('Como as peças se encaixam', 'integracao/01_conceitos/01_como_as_pecas_se_encaixam.html'),
      material('Aplicação de demonstração', 'integracao/02_projeto/app/index.html'),
      material('Passo a passo completo', 'integracao/03_passo_a_passo/01_passo_a_passo_completo.html'),
      material('Exercícios de integração', 'integracao/04_exercicios/exercicios_integracao.html'),
    ],
  },
};

export function getTrackCatalog(id) {
  return lessonCatalog[id] || lessonCatalog.web;
}
