import React, { useEffect, useRef, useState } from 'react';
import Prism from 'prismjs';
import 'prismjs/components/prism-c';
import 'prismjs/components/prism-cpp';
import 'prismjs/components/prism-java';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-json';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Expand,
  Home,
  LoaderCircle,
  Menu,
  Minimize2,
  MonitorPlay,
  PanelLeftClose,
  PanelLeftOpen,
  Play,
  RotateCcw,
  Search,
  StickyNote,
  Terminal,
  X,
} from 'lucide-react';
import { getTrackCatalog, lessonCatalog } from './lessonCatalog';

let pyodidePromise;

const languageConfig = {
  arduino: { prism: 'cpp', label: 'Arduino / C++', color: 'teal' },
  c: { prism: 'c', label: 'Linguagem C', color: 'blue' },
  cpp: { prism: 'cpp', label: 'C++', color: 'blue' },
  css: { prism: 'css', label: 'CSS', color: 'purple' },
  java: { prism: 'java', label: 'Java', color: 'orange' },
  javascript: { prism: 'javascript', label: 'JavaScript', color: 'yellow' },
  json: { prism: 'json', label: 'JSON', color: 'purple' },
  python: { prism: 'python', label: 'Python', color: 'green' },
  text: { prism: 'plain', label: 'Dados', color: 'slate' },
  vhdl: { prism: 'plain', label: 'VHDL', color: 'orange' },
};

function extractComments(source) {
  return source
    .match(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|#[^\n]*/g)
    ?.map((comment) => comment
      .replace(/^\/\*+|\*+\/$/g, '')
      .replace(/^\/\/|^#/g, '')
      .replace(/^\s*\*?\s*/gm, '')
      .replace(/\n+/g, ' ')
      .trim())
    .filter((comment) => comment.length > 24 && !/^!? ?(?:Elaborado|Executar|#include)/i.test(comment))
    .slice(0, 5) || [];
}

function getLessonGuide(lesson, source) {
  const text = `${lesson.title} ${source}`.toLocaleLowerCase('pt-BR');
  const rules = [
    { match: /uart|serial/, title: 'Comunicação serial', description: 'Entenda como os bits trafegam, como o quadro é montado e como emissor e receptor se sincronizam.' },
    { match: /mqtt|broker|sensor/, title: 'Fluxo de dados conectado', description: 'Acompanhe a origem da informação, o transporte da mensagem e o tratamento no destino.' },
    { match: /pwm|brilho/, title: 'Controle por PWM', description: 'Relacione ciclo de trabalho, intervalo de pulso e intensidade percebida no dispositivo.' },
    { match: /wifi|rede|ip|vlsm|dhcp/, title: 'Conexão e endereçamento', description: 'Identifique origem, destino, conexão e como cada etapa participa da comunicação.' },
    { match: /strategy|factory|observer|adapter|builder|padr/, title: 'Organização com padrões', description: 'Observe quais responsabilidades são separadas e quais partes podem ser trocadas sem quebrar o sistema.' },
    { match: /estrutura|struct|objeto|classe/, title: 'Representação do problema', description: 'Veja como dados e responsabilidades são agrupados para representar uma entidade do problema.' },
    { match: /vetor|lista|array|coleç/, title: 'Organização de coleções', description: 'Acompanhe como vários valores são armazenados, percorridos e transformados.' },
    { match: /laço|repet|while|for/, title: 'Repetição controlada', description: 'Identifique a condição inicial, a repetição, a condição de parada e o efeito em cada passo.' },
    { match: /decis|if|condi|switch/, title: 'Decisão no programa', description: 'Preveja os caminhos possíveis antes de executar e compare cada condição com seu resultado.' },
    { match: /html|página|formul/, title: 'Construção da interface', description: 'Observe a estrutura, a relação entre elementos e o resultado visual apresentado ao usuário.' },
  ];
  const matched = rules.find((rule) => rule.match.test(text));
  const comments = extractComments(source);
  const concepts = [
    ...new Set([
      matched?.title,
      lesson.type === 'python' ? 'Entradas, processamento e saída' : null,
      lesson.type === 'c' || lesson.type === 'cpp' ? 'Tipos, memória e sequência de execução' : null,
      lesson.type === 'java' ? 'Classe, método e responsabilidade' : null,
      lesson.type === 'arduino' ? 'Setup, loop e interação com hardware' : null,
      lesson.type === 'vhdl' ? 'Sinais, concorrência e descrição de hardware' : null,
      /exerc/i.test(source) ? 'Exercício de alteração e validação' : null,
    ].filter(Boolean)),
  ].slice(0, 3);
  const summary = matched?.description ||
    comments[0] ||
    `Explore ${lesson.title.toLocaleLowerCase('pt-BR')} identificando o problema, acompanhando a solução e explicando o resultado esperado.`;
  const exerciseText = source.match(/EXERC[ÍI]CIOS?:?([\s\S]*?)(?:\/\* Executar|# Executar|$)/i)?.[1]
    .replace(/^[\s/*#]+|[\s/*#]+$/gm, '')
    .trim();
  return {
    summary,
    concepts: concepts.length ? concepts : ['Leitura do problema', 'Sequência da solução', 'Validação do resultado'],
    notes: comments.slice(0, 3),
    exercise: exerciseText?.split('\n').filter(Boolean).slice(0, 4).join(' ') ||
      'Altere um valor ou uma condição, preveja a saída e explique por que o resultado mudou.',
  };
}

function SyntaxCode({ source, type }) {
  const config = languageConfig[type] || languageConfig.text;
  const grammar = Prism.languages[config.prism];
  const highlighted = grammar
    ? Prism.highlight(source, grammar, config.prism)
    : Prism.util.encode(source);
  return (
    <pre className={`syntax-code syntax-${config.color}`} aria-label={`Código ${config.label}`}>
      <code dangerouslySetInnerHTML={{ __html: highlighted }} />
    </pre>
  );
}

function loadPyodide() {
  if (pyodidePromise) return pyodidePromise;
  pyodidePromise = new Promise((resolve, reject) => {
    if (window.loadPyodide) {
      window.loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/' }).then(resolve, reject);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js';
    script.onload = () => window.loadPyodide({
      indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/',
    }).then(resolve, reject);
    script.onerror = () => reject(new Error('Não foi possível carregar o motor Python. Confira a conexão.'));
    document.head.appendChild(script);
  });
  return pyodidePromise;
}

function OnlineClassroom() {
  const params = new URLSearchParams(window.location.search);
  const requestedTrack = params.get('trilha') || 'java';
  const trackId = lessonCatalog[requestedTrack] ? requestedTrack : 'java';
  const track = getTrackCatalog(trackId);
  const requestedLesson = Number(params.get('aula'));
  const initialLesson = Number.isInteger(requestedLesson) && requestedLesson >= 0 && requestedLesson < track.lessons.length
    ? requestedLesson
    : 0;
  const [lessonIndex, setLessonIndex] = useState(initialLesson);
  const [source, setSource] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [output, setOutput] = useState('');
  const [running, setRunning] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [presentationMode, setPresentationMode] = useState(false);
  const [codeView, setCodeView] = useState('explain');
  const [lessonQuery, setLessonQuery] = useState('');
  const [completed, setCompleted] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(`course-progress-${trackId}`) || '[]');
    } catch {
      return [];
    }
  });
  const [notes, setNotes] = useState('');
  const classroomRef = useRef(null);
  const lesson = track.lessons[lessonIndex];
  const isHtml = lesson.type === 'html';
  const canRunPython = lesson.type === 'python';
  const progress = Math.round((completed.length / track.lessons.length) * 100);
  const filteredLessons = track.lessons
    .map((item, index) => ({ ...item, index }))
    .filter((item) => item.title.toLocaleLowerCase('pt-BR').includes(lessonQuery.toLocaleLowerCase('pt-BR')));
  const guide = getLessonGuide(lesson, source);

  useEffect(() => {
    const nextParams = new URLSearchParams(window.location.search);
    nextParams.set('trilha', trackId);
    nextParams.set('aula', String(lessonIndex));
    window.history.replaceState({}, '', `aula.html?${nextParams}`);
  }, [lessonIndex, trackId]);

  useEffect(() => {
    setError('');
    setOutput('');
    setSource('');
    setCodeView('explain');
    setSidebarOpen(false);
    setNotes(localStorage.getItem(`course-note-${trackId}-${lessonIndex}`) || '');
    if (isHtml) return;
    let cancelled = false;
    setLoading(true);
    fetch(lesson.path)
      .then(async (response) => {
        if (!response.ok) throw new Error(`Não foi possível abrir esta aula (${response.status}).`);
        return response.text();
      })
      .then((text) => {
        if (!cancelled) setSource(text);
      })
      .catch((fetchError) => {
        if (!cancelled) setError(fetchError.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isHtml, lesson.path, lessonIndex, trackId]);

  useEffect(() => {
    function onFullscreenChange() {
      if (!document.fullscreenElement) setPresentationMode(false);
    }
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  useEffect(() => {
    function onKeyDown(event) {
      const target = event.target;
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return;
      if (event.key === 'Escape' && presentationMode) {
        exitPresentation();
      } else if (presentationMode && event.key === 'ArrowLeft' && lessonIndex > 0) {
        selectLesson(lessonIndex - 1);
      } else if (presentationMode && event.key === 'ArrowRight' && lessonIndex < track.lessons.length - 1) {
        selectLesson(lessonIndex + 1);
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [lessonIndex, presentationMode, track.lessons.length]);

  function selectLesson(index) {
    setLessonIndex(index);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function toggleComplete() {
    const next = completed.includes(lessonIndex)
      ? completed.filter((index) => index !== lessonIndex)
      : [...completed, lessonIndex];
    setCompleted(next);
    localStorage.setItem(`course-progress-${trackId}`, JSON.stringify(next));
  }

  function saveNotes(value) {
    setNotes(value);
    localStorage.setItem(`course-note-${trackId}-${lessonIndex}`, value);
  }

  async function runPython() {
    setRunning(true);
    setOutput('Carregando o Python no navegador...\n');
    try {
      const pyodide = await loadPyodide();
      const chunks = [];
      pyodide.setStdout({ batched: (message) => chunks.push(message) });
      pyodide.setStderr({ batched: (message) => chunks.push(message) });
      pyodide.setStdin({
        stdin: () => window.prompt('Entrada solicitada pelo programa:') || '',
      });
      await pyodide.runPythonAsync(source);
      setOutput(chunks.join('\n') || 'Programa concluído sem saída no console.');
    } catch (runError) {
      setOutput(String(runError));
    } finally {
      setRunning(false);
    }
  }

  async function openPresentation() {
    setPresentationMode(true);
    setSidebarOpen(false);
    if (!document.fullscreenElement && classroomRef.current?.requestFullscreen) {
      try {
        await classroomRef.current.requestFullscreen();
      } catch {
        // The CSS presentation mode remains available when browser fullscreen is blocked.
      }
    }
  }

  async function exitPresentation() {
    setPresentationMode(false);
    if (document.fullscreenElement) await document.exitFullscreen();
  }

  return (
    <div className={`online-classroom ${presentationMode ? 'presentation-mode' : ''} ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`} ref={classroomRef}>
      <header className="class-toolbar">
        <div className="class-toolbar-brand">
          <button type="button" className="toolbar-icon mobile-only" onClick={() => setSidebarOpen(true)} aria-label="Abrir lista de aulas">
            <Menu size={21} />
          </button>
          <button
            type="button"
            className="toolbar-icon desktop-only"
            onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}
            aria-label={sidebarCollapsed ? 'Mostrar barra lateral' : 'Ocultar barra lateral'}
            title={sidebarCollapsed ? 'Mostrar barra lateral' : 'Ocultar barra lateral'}
          >
            {sidebarCollapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
          </button>
          <a href="index.html" className="toolbar-home" aria-label="Voltar ao portal"><Home size={20} /></a>
          <div>
            <span>{track.title}</span>
            <small>{track.subtitle}</small>
          </div>
        </div>
        <div className="class-progress-summary">
          <div><span style={{ width: `${progress}%` }} /></div>
          <strong>{progress}%</strong>
        </div>
        <div className="class-toolbar-actions">
          <a href="sala.html" className="optional-setup"><Terminal size={17} /> Instalação opcional</a>
          <button type="button" className="toolbar-icon" onClick={openPresentation} aria-label="Entrar no modo apresentação">
            <Expand size={20} />
          </button>
        </div>
      </header>

      <aside className={`lesson-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-heading">
          <div>
            <p className="section-kicker">TRILHA ONLINE</p>
            <h2>{track.title}</h2>
          </div>
          <button type="button" className="toolbar-icon mobile-only" onClick={() => setSidebarOpen(false)} aria-label="Fechar lista de aulas">
            <X size={20} />
          </button>
        </div>
        <label className="lesson-search">
          <Search size={17} />
          <input value={lessonQuery} onChange={(event) => setLessonQuery(event.target.value)} placeholder="Buscar nesta trilha" />
        </label>
        <div className="sidebar-progress">
          <span>{completed.length} de {track.lessons.length} materiais concluídos</span>
          <div><span style={{ width: `${progress}%` }} /></div>
        </div>
        <nav className="lesson-list" aria-label={`Aulas de ${track.title}`}>
          {filteredLessons.map((item) => (
            <button
              type="button"
              key={`${item.path}-${item.index}`}
              className={`${item.index === lessonIndex ? 'active' : ''} ${completed.includes(item.index) ? 'completed' : ''}`}
              onClick={() => selectLesson(item.index)}
            >
              <span className="lesson-number">
                {completed.includes(item.index) ? <Check size={14} /> : item.index + 1}
              </span>
              <span>{item.title}<small>{item.type === 'html' ? 'Aula interativa' : 'Código e explicação'}</small></span>
            </button>
          ))}
          {filteredLessons.length === 0 && <p className="sidebar-empty">Nenhuma aula encontrada.</p>}
        </nav>
        <div className="sidebar-footer">
          <a href="index.html"><ArrowLeft size={16} /> Todas as trilhas</a>
          <span>Progresso salvo neste navegador</span>
        </div>
      </aside>
      {sidebarOpen && <button className="sidebar-backdrop mobile-only" type="button" aria-label="Fechar menu" onClick={() => setSidebarOpen(false)} />}

      <main className="lesson-workspace">
        <div className="lesson-topline">
          <div>
            <p>AULA {lessonIndex + 1} DE {track.lessons.length}</p>
            <h1>{lesson.title}</h1>
          </div>
          <div className="lesson-top-actions">
            <button type="button" className={`complete-button ${completed.includes(lessonIndex) ? 'done' : ''}`} onClick={toggleComplete}>
              <Check size={17} /> {completed.includes(lessonIndex) ? 'Concluída' : 'Marcar como concluída'}
            </button>
            <button type="button" className="toolbar-icon" onClick={openPresentation} aria-label="Modo apresentação">
              <MonitorPlay size={20} />
            </button>
          </div>
        </div>

        <section className="lesson-stage" aria-label="Conteúdo da aula">
          {isHtml ? (
            <div className="html-lesson">
              <div className="html-lesson-guide">
                <span className="lesson-guide-kicker">OBJETIVO DA AULA</span>
                <strong>{lesson.title}</strong>
                <p>Leia o material, mostre os exemplos na sequência e peça uma previsão antes de revelar cada resultado.</p>
              </div>
              <iframe
                key={lesson.path}
                src={lesson.path}
                title={lesson.title}
                sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-popups"
              />
            </div>
          ) : (
            <div className="code-classroom">
              <div className="code-intro">
                <div>
                  <span className={`code-language language-${languageConfig[lesson.type]?.color || 'slate'}`}>
                    <Code2 size={16} /> {languageConfig[lesson.type]?.label || lesson.type.toUpperCase()}
                  </span>
                  <h2>{guide.summary}</h2>
                  <p>{canRunPython ? 'Primeiro explique a lógica. Depois execute e compare a previsão com a saída.' : 'Primeiro explique o problema. Depois percorra o código em blocos e mostre onde cada responsabilidade acontece.'}</p>
                </div>
                {canRunPython && (
                  <button type="button" className="button button-primary" onClick={runPython} disabled={running || loading}>
                    {running ? <LoaderCircle className="spin" size={18} /> : <Play size={18} />}
                    {running ? 'Executando...' : 'Executar no navegador'}
                  </button>
                )}
              </div>
              {error ? (
                <div className="lesson-error">{error}</div>
              ) : loading ? (
                <div className="lesson-loading"><LoaderCircle className="spin" size={26} /> Carregando material...</div>
              ) : (
                <>
                  <div className="code-learning-grid">
                    <aside className="lesson-guide-card">
                      <div className="lesson-guide-heading">
                        <BookOpen size={20} />
                        <div><span>ROTEIRO DO PROFESSOR</span><strong>Explique em 3 etapas</strong></div>
                      </div>
                      <ol>
                        <li><span>1</span><div><strong>Faça uma previsão</strong><p>Pergunte o que o programa deve receber e qual resultado deve produzir.</p></div></li>
                        <li><span>2</span><div><strong>Percorra o código</strong><p>Mostre entrada, transformação e saída. Destaque os conceitos abaixo.</p></div></li>
                        <li><span>3</span><div><strong>Valide e altere</strong><p>Execute ou simule a saída, mude um valor e compare novamente.</p></div></li>
                      </ol>
                      <div className="concept-chips">
                        {guide.concepts.map((concept) => <span key={concept}>{concept}</span>)}
                      </div>
                      {guide.notes.length > 0 && (
                        <div className="source-notes">
                          <strong>Pontos do próprio material</strong>
                          {guide.notes.map((note, index) => <p key={index}>{note}</p>)}
                        </div>
                      )}
                      <div className="exercise-callout">
                        <span>DESAFIO PARA A TURMA</span>
                        <p>{guide.exercise}</p>
                      </div>
                    </aside>
                    <div className="code-panel">
                      <div className="code-panel-tabs" role="tablist" aria-label="Modo de visualização do código">
                        <button type="button" role="tab" aria-selected={codeView === 'explain'} className={codeView === 'explain' ? 'active' : ''} onClick={() => setCodeView('explain')}>Explicado</button>
                        <button type="button" role="tab" aria-selected={codeView === 'edit'} className={codeView === 'edit' ? 'active' : ''} onClick={() => setCodeView('edit')}>Editar código</button>
                        <span>{lesson.path.split('/').at(-1)}</span>
                      </div>
                      {codeView === 'explain' ? (
                        <SyntaxCode source={source} type={lesson.type} />
                      ) : (
                        <textarea
                          className="code-editor"
                          value={source}
                          onChange={(event) => setSource(event.target.value)}
                          spellCheck="false"
                          aria-label={`Código da aula ${lesson.title}`}
                        />
                      )}
                    </div>
                  </div>
                  {(canRunPython || output) && (
                    <div className="code-output">
                      <div><Terminal size={17} /><strong>Saída</strong></div>
                      <pre>{output || 'Clique em “Executar no navegador” para ver o resultado.'}</pre>
                    </div>
                  )}
                  {!canRunPython && (
                    <div className="browser-note">
                      <BookOpen size={19} />
                      <p>
                        O navegador carrega e permite editar este material para ensino.
                        A gravação em placa, compilação {lesson.type === 'java' ? 'Java' : lesson.type.toUpperCase()}
                        {' '}e acesso ao hardware são ações opcionais do computador.
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </section>

        <details className="notes-panel">
          <summary><StickyNote size={17} /> Anotações desta aula</summary>
          <textarea
            value={notes}
            onChange={(event) => saveNotes(event.target.value)}
            placeholder="Escreva pontos para explicar, dúvidas e observações. As anotações ficam salvas neste navegador."
          />
        </details>

        <nav className="lesson-navigation" aria-label="Navegação entre aulas">
          <button type="button" className="button previous-lesson" disabled={lessonIndex === 0} onClick={() => selectLesson(lessonIndex - 1)}>
            <ChevronLeft size={19} /> Aula anterior
          </button>
          <button type="button" className="button reset-code" onClick={() => window.location.reload()}>
            <RotateCcw size={16} /> Restaurar aula
          </button>
          <button type="button" className="button button-primary next-lesson" disabled={lessonIndex === track.lessons.length - 1} onClick={() => selectLesson(lessonIndex + 1)}>
            Próxima aula <ChevronRight size={19} />
          </button>
        </nav>
      </main>
      {presentationMode && (
        <div className="presentation-controls" aria-label="Controles da apresentação">
          <div className="presentation-title">
            <span>{lessonIndex + 1} / {track.lessons.length}</span>
            <strong>{lesson.title}</strong>
          </div>
          <button
            type="button"
            disabled={lessonIndex === 0}
            onClick={() => selectLesson(lessonIndex - 1)}
            aria-label="Slide anterior"
          ><ChevronLeft size={20} /></button>
          <button
            type="button"
            disabled={lessonIndex === track.lessons.length - 1}
            onClick={() => selectLesson(lessonIndex + 1)}
            aria-label="Próximo slide"
          ><ChevronRight size={20} /></button>
          <button type="button" onClick={exitPresentation} className="presentation-exit">
            <Minimize2 size={18} /> Sair <kbd>Esc</kbd>
          </button>
        </div>
      )}
    </div>
  );
}

export default OnlineClassroom;
