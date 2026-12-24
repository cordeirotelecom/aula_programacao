import React, { useEffect, useRef, useState } from 'react';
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
  Play,
  RotateCcw,
  Search,
  StickyNote,
  Terminal,
  X,
} from 'lucide-react';
import { getTrackCatalog, lessonCatalog } from './lessonCatalog';

let pyodidePromise;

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
  const [presentationMode, setPresentationMode] = useState(false);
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
    <div className={`online-classroom ${presentationMode ? 'presentation-mode' : ''}`} ref={classroomRef}>
      <header className="class-toolbar">
        <div className="class-toolbar-brand">
          <button type="button" className="toolbar-icon mobile-only" onClick={() => setSidebarOpen(true)} aria-label="Abrir lista de aulas">
            <Menu size={21} />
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
            <iframe
              key={lesson.path}
              src={lesson.path}
              title={lesson.title}
              sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-popups"
            />
          ) : (
            <div className="code-classroom">
              <div className="code-intro">
                <div>
                  <span className="code-language"><Code2 size={16} /> {lesson.type.toUpperCase()}</span>
                  <h2>Leia, edite e ensine pelo código</h2>
                  <p>
                    {canRunPython
                      ? 'Este código roda diretamente no navegador. Você pode alterá-lo e executar novamente.'
                      : 'O código e os comentários estão disponíveis online para explicar cada etapa. Compilar continua sendo opcional.'}
                  </p>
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
                  <div className="code-editor-label"><span>{lesson.path.split('/').at(-1)}</span><span>Código editável</span></div>
                  <textarea
                    className="code-editor"
                    value={source}
                    onChange={(event) => setSource(event.target.value)}
                    spellCheck="false"
                    aria-label={`Código da aula ${lesson.title}`}
                  />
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
