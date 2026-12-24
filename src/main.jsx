import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowRight,
  BookOpen,
  Braces,
  Check,
  ChevronDown,
  CircuitBoard,
  Code2,
  Copy,
  Cpu,
  Download,
  ExternalLink,
  Github,
  GraduationCap,
  Layers3,
  Menu,
  Network,
  Play,
  Search,
  Sparkles,
  Wifi,
  X,
  Database,
  Palette,
  Terminal,
  MonitorDown,
  MonitorPlay,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import './styles.css';
import OnlineClassroom from './OnlineClassroom';

const GITHUB_ZIP =
  'https://github.com/cordeirotelecom/aula_programacao/archive/refs/heads/main.zip';
const GITHUB_URL = 'https://github.com/cordeirotelecom/aula_programacao';
const INSTALL_COMMAND =
  'irm https://raw.githubusercontent.com/cordeirotelecom/aula_programacao/main/instalar_professor.ps1 | iex';

const tracks = [
  {
    id: 'java',
    title: 'Java',
    description: 'Fundamentos, orientação a objetos e padrões de projeto.',
    category: 'Programação',
    level: 'Comece aqui',
    lessons: 20,
    href: 'java/comecar.html',
    icon: Code2,
    color: 'orange',
    online: true,
  },
  {
    id: 'python',
    title: 'Python',
    description: 'Primeiros programas, aplicações e experimentos no navegador.',
    category: 'Programação',
    level: 'Iniciante',
    lessons: 10,
    href: 'python/experimente.html',
    icon: Braces,
    color: 'blue',
    online: true,
  },
  {
    id: 'web',
    title: 'Desenvolvimento Web',
    description: 'HTML, CSS, JavaScript e três projetos completos.',
    category: 'Web',
    level: 'Iniciante',
    lessons: 29,
    href: 'web/01_html/01_primeira_pagina.html',
    icon: Layers3,
    color: 'purple',
    online: true,
  },
  {
    id: 'redes',
    title: 'Redes de computadores',
    description: 'IP, sub-redes, protocolos, exercícios e laboratório.',
    category: 'Infraestrutura',
    level: 'Iniciante',
    lessons: 27,
    href: 'redes/index.html',
    icon: Network,
    color: 'cyan',
    online: true,
  },
  {
    id: 'c-cpp',
    title: 'C e C++',
    description: 'Da lógica básica a aplicações e sistemas embarcados.',
    category: 'Programação',
    level: 'Iniciante',
    lessons: 76,
    href: 'c/01_fundamentos/01_ola_mundo.c',
    icon: Terminal,
    color: 'blue',
    online: true,
  },
  {
    id: 'ux',
    title: 'UX e Design',
    description: 'Pesquisa, usabilidade, protótipos e acessibilidade.',
    category: 'Web',
    level: 'Iniciante',
    lessons: 15,
    href: 'ux_design/00_roteiro_aula_ux_web.html',
    icon: Palette,
    color: 'pink',
    online: true,
  },
  {
    id: 'arduino',
    title: 'Arduino',
    description: 'Entradas, saídas, sensores e projetos com microcontroladores.',
    category: 'Hardware',
    level: 'Prática',
    lessons: 15,
    href: 'arduino/01_blink_led/01_blink_led.ino',
    icon: CircuitBoard,
    color: 'green',
    online: true,
  },
  {
    id: 'esp32',
    title: 'ESP32',
    description: 'Wi-Fi, GPIO, sensores e projetos conectados.',
    category: 'Hardware',
    level: 'Intermediário',
    lessons: 16,
    href: 'esp32/01_conceitos/07_roteiro_passo_a_passo.html',
    icon: Cpu,
    color: 'green',
    online: true,
  },
  {
    id: 'dados',
    title: 'Dados e IA',
    description: 'Análise, Big Data, classificação e limites do aprendizado.',
    category: 'Dados',
    level: 'Intermediário',
    lessons: 4,
    href: 'dados_ia/index.html',
    icon: Database,
    color: 'purple',
    online: true,
  },
  {
    id: 'embarcados',
    title: 'Sistemas embarcados',
    description: 'Conceitos, simulações, VHDL e lógica digital.',
    category: 'Hardware',
    level: 'Intermediário',
    lessons: 12,
    href: 'sistemas_embarcados/03_conceitos/01_o_que_e_sistema_embarcado.html',
    icon: CircuitBoard,
    color: 'orange',
    online: true,
  },
  {
    id: 'mobile',
    title: 'Mobile e IoT',
    description: 'PWA, APIs, estados de interface e integração com sensores.',
    category: 'Web',
    level: 'Intermediário',
    lessons: 15,
    href: 'mobile_iot/01_conceitos/01_visao_geral_mobile_iot.html',
    icon: Wifi,
    color: 'cyan',
    online: true,
  },
  {
    id: 'integracao',
    title: 'Integração IoT',
    description: 'ESP32, MQTT, Node-RED, banco de dados e aplicação.',
    category: 'Projeto',
    level: 'Avançado',
    lessons: 10,
    href: 'integracao/03_passo_a_passo/01_passo_a_passo_completo.html',
    icon: Sparkles,
    color: 'pink',
    online: true,
  },
];

const categories = ['Todas', 'Programação', 'Web', 'Infraestrutura', 'Hardware', 'Dados', 'Projeto'];

const classroomTracks = [
  { id: 'java', name: 'Java', tool: 'JDK 21', action: 'A aula guiada será aberta', time: 'primeira vez: 5–10 min' },
  { id: 'python', name: 'Python', tool: 'Python 3', action: 'O primeiro programa será executado', time: 'primeira vez: 3–8 min' },
  { id: 'c-cpp', name: 'C e C++', tool: 'GCC e G++', action: 'O primeiro programa será compilado e executado', time: 'primeira vez: 5–12 min' },
  { id: 'web', name: 'Desenvolvimento Web', tool: 'Somente navegador', action: 'A primeira aula será aberta', time: 'cerca de 1 minuto' },
  { id: 'redes', name: 'Redes', tool: 'Somente navegador', action: 'O mapa da trilha será aberto', time: 'cerca de 1 minuto' },
  { id: 'ux', name: 'UX e Design', tool: 'Somente navegador', action: 'O roteiro de aula será aberto', time: 'cerca de 1 minuto' },
  { id: 'arduino', name: 'Arduino', tool: 'Arduino IDE', action: 'O primeiro código será aberto', time: 'primeira vez: 5–10 min' },
  { id: 'esp32', name: 'ESP32', tool: 'Arduino IDE', action: 'O roteiro passo a passo será aberto', time: 'primeira vez: 5–10 min' },
  { id: 'dados', name: 'Dados e IA', tool: 'Python 3', action: 'A análise de dados será executada', time: 'primeira vez: 3–8 min' },
  { id: 'embarcados', name: 'Sistemas embarcados', tool: 'GCC; GHDL quando necessário', action: 'A aula inicial será aberta', time: 'primeira vez: 5–12 min' },
  { id: 'mobile', name: 'Mobile e IoT', tool: 'Somente navegador', action: 'A visão geral será aberta', time: 'cerca de 1 minuto' },
  { id: 'integracao', name: 'Integração IoT', tool: 'Node.js e npm', action: 'Dependências serão instaladas e o roteiro aberto', time: 'primeira vez: 5–12 min' },
];

function downloadClassLauncher(trackId, trackName) {
  const scriptUrl = `${window.location.origin.replace(/\/$/, '')}/preparar_aula.ps1`;
  const commandFile = `@echo off\r\n` +
    `chcp 65001 >nul\r\n` +
    `title Portal de Aulas - ${trackName}\r\n` +
    `echo Preparando a aula: ${trackName}\r\n` +
    `echo Este arquivo baixa o preparador oficial do Portal de Aulas.\r\n` +
    `set "SCRIPT=%TEMP%\\portal-preparar-aula.ps1"\r\n` +
    `set "SCRIPT_AULA=%SCRIPT%"\r\n` +
    `powershell -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference='Stop'; Invoke-WebRequest -UseBasicParsing -Uri '${scriptUrl}' -OutFile $env:SCRIPT_AULA" \r\n` +
    `if errorlevel 1 goto erro\r\n` +
    `powershell -NoProfile -ExecutionPolicy Bypass -File "%SCRIPT%" -Trilha "${trackId}"\r\n` +
    `set "RESULTADO=%ERRORLEVEL%"\r\n` +
    `del /q "%SCRIPT%" 2>nul\r\n` +
    `if not "%RESULTADO%"=="0" goto erro\r\n` +
    `pause\r\n` +
    `exit /b 0\r\n` +
    `:erro\r\n` +
    `echo.\r\n` +
    `echo A preparacao nao foi concluida. Confira a mensagem acima.\r\n` +
    `pause\r\n` +
    `exit /b 1\r\n`;
  const blob = new Blob([commandFile], { type: 'application/x-msdownload;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `PREPARAR_${trackId.toUpperCase().replaceAll('-', '_')}.cmd`;
  link.click();
  URL.revokeObjectURL(link.href);
}

function App() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Todas');
  const [onlineOnly, setOnlineOnly] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const filteredTracks = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('pt-BR');
    return tracks.filter((track) => {
      const matchesQuery = `${track.title} ${track.description} ${track.category}`
        .toLocaleLowerCase('pt-BR')
        .includes(normalized);
      const matchesCategory = category === 'Todas' || track.category === category;
      return matchesQuery && matchesCategory && (!onlineOnly || track.online);
    });
  }, [category, onlineOnly, query]);

  async function copyCommand() {
    try {
      await navigator.clipboard.writeText(INSTALL_COMMAND);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = INSTALL_COMMAND;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      textarea.remove();
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  }

  return (
    <>
      <a className="skip-link" href="#trilhas">
        Pular para as trilhas
      </a>
      <header className="site-header">
        <div className="container nav-row">
          <a className="brand" href="#" aria-label="Portal de Aulas, página inicial">
            <span className="brand-mark"><Code2 size={21} /></span>
            <span>Portal de Aulas<small>Prof. Vagner Cordeiro</small></span>
          </a>
          <nav className={menuOpen ? 'nav-links is-open' : 'nav-links'} aria-label="Navegação principal">
            <a href="#trilhas" onClick={() => setMenuOpen(false)}>Aulas</a>
            <a href="aula.html?trilha=java" onClick={() => setMenuOpen(false)}>Sala virtual</a>
            <a href="mapa_curso.html" onClick={() => setMenuOpen(false)}>Mapa do curso</a>
            <a className="github-link" href={GITHUB_URL} target="_blank" rel="noreferrer">
              <Github size={18} /> GitHub
            </a>
          </nav>
          <button
            className="menu-button"
            type="button"
            aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-grid container">
            <div className="hero-copy">
              <div className="eyebrow"><span className="status-dot" /> Pronto para a próxima aula</div>
              <h1>Entre na sala.<br /><span>Escolha a aula.</span><br />Comece a ensinar.</h1>
              <p className="hero-description">
                Um portal organizado com materiais de programação, web, redes,
                dados, IA, hardware e IoT. Abra pelo navegador ou leve todo o
                ambiente para qualquer computador.
              </p>
              <div className="hero-actions">
                <a className="button button-primary" href="aula.html?trilha=java">
                  Ensinar agora <Play size={19} />
                </a>
                <a className="button button-secondary" href="aula.html?trilha=web">
                  <MonitorPlay size={19} /> Abrir sala virtual
                </a>
              </div>
              <div className="hero-facts" aria-label="Resumo do curso">
                <span><strong>12</strong> trilhas</span>
                <span><strong>100+</strong> materiais</span>
                <span><strong>1</strong> portal</span>
              </div>
            </div>

            <div className="lesson-preview" aria-label="Demonstração de uma aula">
              <div className="preview-top">
                <div className="window-dots"><span /><span /><span /></div>
                <span>java / aula-01</span>
              </div>
              <div className="preview-body">
                <div className="preview-nav">
                  <span className="mini-logo"><Code2 size={15} /></span>
                  <span>Introdução ao Java</span>
                </div>
                <div className="preview-progress"><span /></div>
                <p className="preview-kicker">AULA 01 · PREPARAÇÃO</p>
                <h2>Seu primeiro programa</h2>
                <p>Prepare o ambiente e transforme uma ideia em código executável.</p>
                <div className="code-window">
                  <code><i>public class</i> OlaMundo {'{'}</code>
                  <code>&nbsp;&nbsp;<i>public static void</i> main(String[] args) {'{'}</code>
                  <code>&nbsp;&nbsp;&nbsp;&nbsp;System.out.<b>println</b>(<em>"Olá, mundo!"</em>);</code>
                  <code>&nbsp;&nbsp;{'}'}</code>
                  <code>{'}'}</code>
                </div>
                <div className="preview-footer">
                  <span><Check size={15} /> Ambiente pronto</span>
                  <a href="java/comecar.html">Começar <ArrowRight size={15} /></a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="tracks-section container" id="trilhas">
          <div className="section-heading">
            <div>
              <p className="section-kicker">ACERVO DO CURSO</p>
              <h2>Encontre a próxima aula</h2>
              <p>Escolha uma trilha ou procure pelo assunto que você quer trabalhar.</p>
            </div>
            <a className="text-link" href="mapa_curso.html">
              Ver percurso completo <ArrowRight size={17} />
            </a>
          </div>

          <div className="finder">
            <label className="search-box">
              <Search size={20} />
              <span className="sr-only">Buscar aulas</span>
              <input
                type="search"
                value={query}
                placeholder="Buscar por aula, tecnologia ou assunto"
                onChange={(event) => setQuery(event.target.value)}
              />
              {query && (
                <button type="button" onClick={() => setQuery('')} aria-label="Limpar busca"><X size={18} /></button>
              )}
            </label>
            <label className="online-toggle">
              <input
                type="checkbox"
                checked={onlineOnly}
                onChange={(event) => setOnlineOnly(event.target.checked)}
              />
              <span className="toggle-control" />
              Ensinar no navegador
            </label>
          </div>

          <div className="category-tabs" aria-label="Filtrar trilhas por categoria">
            {categories.map((item) => (
              <button
                type="button"
                className={category === item ? 'active' : ''}
                key={item}
                onClick={() => setCategory(item)}
                aria-pressed={category === item}
              >
                {item}
              </button>
            ))}
          </div>

          <p className="result-count" aria-live="polite">
            {filteredTracks.length} {filteredTracks.length === 1 ? 'trilha encontrada' : 'trilhas encontradas'}
          </p>

          <div className="track-grid">
            {filteredTracks.map((track) => {
              const Icon = track.icon;
              return (
                <article className="track-card" key={track.title}>
                  <div className={`track-icon ${track.color}`}><Icon size={24} /></div>
                  <div className="track-meta">
                    <span>{track.category}</span><span>{track.level}</span>
                  </div>
                  <h3>{track.title}</h3>
                  <p>{track.description}</p>
                  <div className="track-footer">
                    <span><BookOpen size={16} /> {track.lessons} {track.lessons === 1 ? 'aula' : 'materiais'}</span>
                    <a href={`aula.html?trilha=${track.id}`} aria-label={`Ensinar trilha ${track.title} online`}>
                      Ensinar online <ArrowRight size={17} />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>

          {filteredTracks.length === 0 && (
            <div className="empty-state">
              <Search size={30} />
              <h3>Nenhuma trilha encontrada</h3>
              <p>Tente outra palavra ou remova os filtros.</p>
              <button type="button" className="button button-secondary" onClick={() => {
                setQuery('');
                setCategory('Todas');
                setOnlineOnly(false);
              }}>Limpar filtros</button>
            </div>
          )}
        </section>

        <section className="classroom-section" id="modo-sala">
          <div className="container classroom-grid">
            <div className="classroom-copy">
              <p className="section-kicker">SALA VIRTUAL</p>
              <h2>Chegou, abriu, ensinou. Tudo pelo site.</h2>
              <p>
                Leia, projete, navegue pelos materiais e execute exemplos
                compatíveis sem sair do portal. O download só aparece quando
                você realmente quiser compilar, gravar uma placa ou trabalhar
                sem internet.
              </p>
              <div className="steps">
                <div className="step"><span>1</span><div><strong>Escolha uma trilha</strong><p>Todos os materiais podem ser apresentados na sala virtual.</p></div></div>
                <div className="step"><span>2</span><div><strong>Navegue e interaja</strong><p>Vá de aula em aula, marque o progresso e salve anotações no navegador.</p></div></div>
                <div className="step"><span>3</span><div><strong>Execute o que for compatível</strong><p>Python e experiências Web rodam online; compiladores e hardware continuam opcionais.</p></div></div>
              </div>
            </div>
            <div className="download-panel">
              <span className="download-icon"><Download size={26} /></span>
              <p className="section-kicker">OPCIONAL · TRABALHAR OFFLINE</p>
              <h3>Levar para o computador</h3>
              <p>Use apenas se precisar compilar, gravar hardware ou dar aulas sem internet.</p>
              <a className="button button-primary full-width" href={GITHUB_ZIP}>
                <Download size={19} /> Baixar arquivo ZIP
              </a>
              <div className="command-title">
                <span>Ou preparar automaticamente no PowerShell</span>
              </div>
              <div className="command-box">
                <code>{INSTALL_COMMAND}</code>
                <button type="button" onClick={copyCommand} aria-label="Copiar comando de instalação">
                  {copied ? <Check size={18} /> : <Copy size={18} />}
                </button>
              </div>
              <small>{copied ? 'Comando copiado!' : 'Confira o script no GitHub antes de executá-lo.'}</small>
            </div>
          </div>
        </section>

        <section className="reliable-section container">
          <div className="reliable-card">
            <span><GraduationCap size={28} /></span>
            <div>
              <p className="section-kicker">MATERIAL DIDÁTICO</p>
              <h2>O site ensina. A instalação só complementa.</h2>
              <p>
                As aulas, códigos, laboratórios visuais e exercícios ficam disponíveis
                dentro da sala online. Compilação de C/C++ e Java, envio para
                Arduino/ESP32 e simulação VHDL podem continuar usando ferramentas locais.
              </p>
            </div>
            <a className="button button-secondary" href="LEIA-ME.html">
              Ver guia <ExternalLink size={17} />
            </a>
          </div>
        </section>

        <section className="cta-section container">
          <div>
            <Play size={22} />
            <h2>Pronto para abrir a primeira aula?</h2>
            <p>Uma apresentação guiada, exemplos e atividades já organizados.</p>
          </div>
          <a className="button button-light" href="aula.html?trilha=java">
            Começar aula de Java <ArrowRight size={19} />
          </a>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div>
            <a className="brand footer-brand" href="#">
              <span className="brand-mark"><Code2 size={20} /></span>
              <span>Portal de Aulas<small>Prof. Vagner Cordeiro</small></span>
            </a>
            <p>Conhecimento organizado para ensinar, praticar e construir.</p>
          </div>
          <div className="footer-links">
            <a href="#trilhas">Aulas</a>
            <a href="mapa_curso.html">Mapa do curso</a>
            <a href="LEIA-ME.html">Como usar</a>
            <a href={GITHUB_URL} target="_blank" rel="noreferrer">GitHub</a>
          </div>
          <p className="copyright">© {new Date().getFullYear()} Prof. Vagner Cordeiro</p>
        </div>
      </footer>
    </>
  );
}

function ClassroomPage() {
  const [selectedId, setSelectedId] = useState(
    new URLSearchParams(window.location.search).get('aula') || 'web',
  );
  const selected = classroomTracks.find((item) => item.id === selectedId) || classroomTracks[0];
  const track = tracks.find((item) => item.id === selected.id);
  const Icon = track?.icon || MonitorDown;

  return (
    <>
      <header className="classroom-header">
        <div className="container nav-row">
          <a className="brand" href="index.html" aria-label="Voltar ao Portal de Aulas">
            <span className="brand-mark"><Code2 size={21} /></span>
            <span>Portal de Aulas<small>Preparar aula</small></span>
          </a>
          <a className="github-link" href="index.html">Voltar ao portal</a>
        </div>
      </header>

      <main className="setup-page">
        <section className="setup-hero">
          <div className="container setup-hero-grid">
            <div>
              <div className="eyebrow"><span className="status-dot" /> PREPARAÇÃO PARA HOJE</div>
              <h1>Escolha a aula.<br /><span>O computador prepara o resto.</span></h1>
              <p>
                Baixe um único preparador para a trilha selecionada. Depois de
                um duplo clique, ele atualiza as aulas, instala apenas o que
                aquela matéria precisa e abre ou executa o primeiro material.
              </p>
              <div className="security-note">
                <ShieldCheck size={20} />
                <span>
                  <strong>Seguro e transparente:</strong> nenhum site pode executar
                  arquivos sem sua permissão. O Windows pedirá que você abra o
                  preparador baixado.
                </span>
              </div>
            </div>
            <div className="setup-summary">
              <div className={`track-icon ${track?.color || 'green'}`}><Icon size={25} /></div>
              <p className="section-kicker">AULA SELECIONADA</p>
              <h2>{selected.name}</h2>
              <ul>
                <li><Check size={17} /><span><strong>Ferramenta:</strong> {selected.tool}</span></li>
                <li><Check size={17} /><span>{selected.action}</span></li>
                <li><Check size={17} /><span><strong>Tempo:</strong> {selected.time}</span></li>
              </ul>
              <button
                type="button"
                className="button button-primary full-width"
                onClick={() => downloadClassLauncher(selected.id, selected.name)}
              >
                <MonitorDown size={20} /> Baixar preparador desta aula
              </button>
              <small>Windows 10 ou 11 · internet necessária na primeira preparação</small>
            </div>
          </div>
        </section>

        <section className="container setup-content">
          <div className="section-heading">
            <div>
              <p className="section-kicker">1. ESCOLHER A TRILHA</p>
              <h2>O que vamos usar hoje?</h2>
              <p>O preparador instala somente os componentes necessários para esta escolha.</p>
            </div>
          </div>
          <div className="class-options">
            {classroomTracks.map((item) => {
              const optionTrack = tracks.find((candidate) => candidate.id === item.id);
              const OptionIcon = optionTrack?.icon || BookOpen;
              const active = item.id === selected.id;
              return (
                <button
                  type="button"
                  className={`class-option ${active ? 'selected' : ''}`}
                  aria-pressed={active}
                  key={item.id}
                  onClick={() => {
                    setSelectedId(item.id);
                    window.history.replaceState({}, '', `sala.html?aula=${item.id}`);
                  }}
                >
                  <span className={`track-icon ${optionTrack?.color || 'green'}`}><OptionIcon size={22} /></span>
                  <span>
                    <strong>{item.name}</strong>
                    <small>{item.tool}</small>
                  </span>
                  {active ? <Check size={20} className="option-check" /> : <ArrowRight size={18} className="option-arrow" />}
                </button>
              );
            })}
          </div>

          <div className="how-it-works">
            <div className="section-heading">
              <div>
                <p className="section-kicker">2. INICIAR A PREPARAÇÃO</p>
                <h2>Três passos e a aula está pronta</h2>
              </div>
            </div>
            <div className="workflow-grid">
              <article>
                <span className="workflow-number">1</span>
                <Download size={24} />
                <h3>Baixe o preparador</h3>
                <p>Use o botão da aula selecionada. O arquivo `.cmd` fica na pasta Downloads.</p>
              </article>
              <article>
                <span className="workflow-number">2</span>
                <Zap size={24} />
                <h3>Dê um duplo clique</h3>
                <p>Confirme a execução no Windows. O terminal mostra cada etapa sem esconder erros.</p>
              </article>
              <article>
                <span className="workflow-number">3</span>
                <Play size={24} />
                <h3>Comece a aula</h3>
                <p>A página é aberta ou o primeiro exemplo é executado quando a preparação termina.</p>
              </article>
            </div>
            <div className="setup-callout">
              <ShieldCheck size={23} />
              <div>
                <strong>O que será feito no computador?</strong>
                <p>
                  O curso será atualizado em <code>Documentos\programacao\curso_programacao</code>.
                  A ferramenta exigida será instalada para o seu usuário, sem administrador.
                  Java, Arduino e Python usam o winget do Windows quando necessário.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div>
            <a className="brand footer-brand" href="index.html">
              <span className="brand-mark"><Code2 size={20} /></span>
              <span>Portal de Aulas<small>Prof. Vagner Cordeiro</small></span>
            </a>
            <p>Preparação completa e orientada por aula.</p>
          </div>
          <div className="footer-links">
            <a href="index.html">Portal</a>
            <a href="mapa_curso.html">Mapa do curso</a>
            <a href={GITHUB_URL} target="_blank" rel="noreferrer">GitHub</a>
          </div>
          <p className="copyright">© {new Date().getFullYear()} Prof. Vagner Cordeiro</p>
        </div>
      </footer>
    </>
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {document.body.dataset.page === 'aula'
      ? <OnlineClassroom />
      : document.body.dataset.page === 'sala'
        ? <ClassroomPage />
        : <App />}
  </React.StrictMode>,
);
