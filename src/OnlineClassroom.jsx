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
  html: { prism: 'plain', label: 'HTML e Web', color: 'teal' },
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

function chunkCode(source, size = 10) {
  const lines = source.replace(/^\uFEFF/, '').split('\n');
  const chunks = [];
  for (let index = 0; index < lines.length; index += size) {
    chunks.push({
      from: index + 1,
      to: Math.min(index + size, lines.length),
      source: lines.slice(index, index + size).join('\n'),
    });
  }
  return chunks.length ? chunks : [{ from: 1, to: 1, source }];
}

function createSessionPlan(lesson, guide) {
  return [
    { time: '00:00–00:30', title: 'Abertura e contexto', description: `Apresente "${lesson.title}", conecte o tema a uma situação real e levante o conhecimento prévio da turma.` },
    { time: '00:30–01:25', title: 'Fundamentos e modelo mental', description: `Explique ${guide.concepts.join(', ')}. Use desenhos, exemplos simples e perguntas de previsão.` },
    { time: '01:25–02:10', title: 'Leitura guiada', description: 'Percorra o material em blocos. A cada bloco, peça à turma para explicar entrada, transformação e saída.' },
    { time: '02:10–02:25', title: 'Intervalo', description: 'Pausa de 15 minutos. Retome com uma pergunta de recuperação sobre o último bloco.' },
    { time: '02:25–03:05', title: 'Demonstração', description: 'Execute, simule ou acompanhe o resultado. Compare a saída esperada com a saída observada.' },
    { time: '03:05–04:05', title: 'Prática guiada', description: guide.exercise },
    { time: '04:05–04:50', title: 'Desafios e depuração', description: 'Proponha variações, antecipe erros comuns e faça a turma justificar as correções.' },
    { time: '04:50–05:10', title: 'Revisão e avaliação', description: 'Cada estudante explica um conceito, um trecho do código e uma decisão tomada durante a prática.' },
  ];
}

function createPresentationSlides(lesson, source, guide) {
  const plan = createSessionPlan(lesson, guide);
  const common = { plan };
  const sharedDepth = [
    { type: 'analogy', ...common, title: 'Uma analogia antes do código' },
    { type: 'foundation', ...common, title: 'Fundamentos que precisam ficar claros' },
    { type: 'mistakes', ...common, title: 'Erros comuns antes que aconteçam' },
    { type: 'diagnosis', ...common, title: 'Como diagnosticar sem adivinhar' },
    { type: 'case', ...common, title: 'Estudo de caso: do problema à solução' },
  ];
  if (lesson.type === 'html') {
    return [
      { type: 'cover', ...common, title: lesson.title, subtitle: guide.summary },
      ...guide.concepts.flatMap((concept, conceptIndex) =>
        ['Descrever sem consultar o código', 'Localizar no material', 'Aplicar em um caso novo'].map((action, actionIndex) => ({
          type: 'objective',
          ...common,
          title: `Objetivo ${conceptIndex + 1}.${actionIndex + 1}`,
          concept,
          conceptIndex,
          action,
          actionIndex,
        })),
      ),
      { type: 'plan', ...common, title: 'Primeira parte · 00:00–02:25', plan: plan.slice(0, 4) },
      ...sharedDepth.slice(0, 3),
      { type: 'plan', ...common, title: 'Segunda parte · 02:25–05:10', plan: plan.slice(4) },
      { type: 'iframe', ...common, title: 'Material interativo', path: lesson.path },
      { type: 'discussion', ...common, title: 'Discussão guiada' },
      { type: 'practice', ...common, title: 'Prática orientada' },
      ...sharedDepth.slice(3),
      { type: 'levels', ...common, title: 'Três níveis de aprofundamento' },
      { type: 'challenge', ...common, title: 'Desafio de extensão' },
      { type: 'rubric', ...common, title: 'Como avaliar o aprendizado' },
      { type: 'review', ...common, title: 'Revisão e avaliação' },
    ];
  }
  const codeChunks = chunkCode(source);
  return [
    { type: 'cover', ...common, title: lesson.title, subtitle: guide.summary },
    ...guide.concepts.flatMap((concept, conceptIndex) =>
      ['Descrever sem consultar o código', 'Localizar no material', 'Aplicar em um caso novo'].map((action, actionIndex) => ({
        type: 'objective',
        ...common,
        title: `Objetivo ${conceptIndex + 1}.${actionIndex + 1}`,
        concept,
        conceptIndex,
        action,
        actionIndex,
      })),
    ),
    { type: 'plan', ...common, title: 'Primeira parte · 00:00–02:25', plan: plan.slice(0, 4) },
    ...sharedDepth.slice(0, 2),
    { type: 'concepts', ...common, title: 'Mapa mental dos conceitos' },
    { type: 'plan', ...common, title: 'Segunda parte · 02:25–05:10', plan: plan.slice(4) },
    ...(guide.notes.length ? [{ type: 'material', ...common, title: 'O que o próprio material destaca' }] : []),
    ...codeChunks.map((chunk, index) => ({
      type: 'code',
      ...common,
      title: `Código ${index + 1} de ${codeChunks.length}`,
      chunk,
      block: Math.floor(index / 2) + 1,
    })),
    { type: 'execution', ...common, title: 'Demonstração e saída esperada' },
    ...sharedDepth.slice(2),
    { type: 'levels', ...common, title: 'Três níveis de aprofundamento' },
    { type: 'practice', ...common, title: 'Prática guiada' },
    { type: 'challenge', ...common, title: 'Desafios e depuração' },
    { type: 'rubric', ...common, title: 'Como avaliar o aprendizado' },
    { type: 'review', ...common, title: 'Revisão e avaliação' },
  ];
}

function PresentationSlide({ slide, slideIndex, slideCount, lesson, guide, sourceType, output, running, onRunPython }) {
  const hourClock = Math.round((slideIndex / Math.max(slideCount - 1, 1)) * 310);
  const hours = Math.floor(hourClock / 60);
  const minutes = hourClock % 60;
  const codeType = languageConfig[sourceType] || languageConfig.text;
  let content;

  if (slide.type === 'cover') {
    content = (
      <div className="slide-cover-content">
        <span className="slide-eyebrow">{codeType.label} · AULA COMPLETA</span>
        <h1>{slide.title}</h1>
        <p>{slide.subtitle}</p>
        <div className="slide-cover-meta">
          <span><strong>5h10</strong> de trabalho didático</span>
          <span><strong>{slideCount}</strong> telas de apresentação</span>
          <span><strong>3</strong> momentos de prática</span>
        </div>
      </div>
    );
  } else if (slide.type === 'plan') {
    content = (
      <div className="agenda-slide">
        {slide.plan.map((item, index) => (
          <div className="agenda-item" key={item.time}>
            <span>{String(index + 1).padStart(2, '0')}</span>
            <div><strong>{item.title}</strong><p>{item.description}</p></div>
            <time>{item.time}</time>
          </div>
        ))}
      </div>
    );
  } else if (slide.type === 'objective') {
    content = (
      <div className="objective-focus">
        <div className="objective-number">{String(slide.conceptIndex + 1).padStart(2, '0')}</div>
        <div>
          <span>EVIDÊNCIA {slide.actionIndex + 1} DO OBJETIVO</span>
          <h2>{slide.concept}</h2>
          <p className="objective-action">{slide.action}</p>
        </div>
      </div>
    );
  } else if (slide.type === 'concepts') {
    content = (
      <div className="concept-map">
        <div className="concept-map-core"><Code2 size={28} /><strong>{guide.concepts[0]}</strong></div>
        {guide.concepts.map((concept, index) => (
          <article key={concept}>
            <span>{index + 1}</span>
            <strong>{concept}</strong>
            <p>O que entra, o que muda e o que pode ser observado.</p>
          </article>
        ))}
      </div>
    );
  } else if (slide.type === 'material') {
    content = (
      <div className="material-notes-grid">
        {guide.notes.map((note, index) => (
          <article key={index}>
            <span>PONTO {index + 1}</span>
            <blockquote>{note}</blockquote>
          </article>
        ))}
        <div className="teacher-question"><strong>Pergunta ao grupo</strong><p>Onde essa ideia aparece no código e como podemos comprová-la?</p></div>
      </div>
    );
  } else if (slide.type === 'code') {
    content = (
      <div className="slide-code-layout">
        <div className="slide-code-meta">
          <span>BLOCO {slide.block}</span>
          <strong>Linhas {slide.chunk.from}–{slide.chunk.to}</strong>
          <p>Pare depois de cada trecho e peça uma previsão para a próxima transformação.</p>
        </div>
        <SyntaxCode source={slide.chunk.source} type={sourceType} />
      </div>
    );
  } else if (slide.type === 'iframe') {
    content = (
      <iframe
        className="presentation-iframe"
        src={slide.path}
        title={slide.title}
        sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-popups"
      />
    );
  } else if (slide.type === 'execution') {
    content = (
      <div className="execution-slide">
        <div>
          <Terminal size={28} />
          <h2>Antes de executar</h2>
          <ol>
            <li>Escreva a saída esperada no quadro.</li>
            <li>Identifique a condição ou cálculo decisivo.</li>
            <li>{sourceType === 'python' ? 'Execute pelo botão abaixo.' : 'Simule o resultado passo a passo ou compile localmente como complemento.'}</li>
          </ol>
        </div>
        <div className="execution-console">
          <div><span>SAÍDA</span>{sourceType === 'python' && (
            <button type="button" onClick={onRunPython} disabled={running}>
              {running ? <LoaderCircle className="spin" size={17} /> : <Play size={17} />}
              {running ? 'Executando' : 'Executar Python'}
            </button>
          )}</div>
          <pre>{output || 'Registre a previsão aqui e compare com o resultado observado.'}</pre>
        </div>
      </div>
    );
  } else if (slide.type === 'analogy') {
    content = (
      <div className="analogy-slide">
        <span className="slide-phase">ANTES DO CÓDIGO · MODELO MENTAL</span>
        <h2>Pense em uma linha de produção</h2>
        <div className="analogy-flow">
          <article><span>ENTRADA</span><strong>O material chega</strong><p>São dados, uma ação do usuário, um sinal ou uma leitura.</p></article>
          <b>→</b>
          <article><span>PROCESSO</span><strong>A regra transforma</strong><p>Decisões e cálculos mudam o estado de maneira verificável.</p></article>
          <b>→</b>
          <article><span>SAÍDA</span><strong>O resultado aparece</strong><p>Uma mensagem, tela, sinal, arquivo ou comportamento confirma.</p></article>
        </div>
        <p className="analogy-application"><strong>Aplicação desta aula:</strong> {guide.summary}</p>
      </div>
    );
  } else if (slide.type === 'foundation') {
    content = (
      <div className="foundation-slide">
        <div className="foundation-definition">
          <span>DEFINIÇÃO</span>
          <h2>{guide.concepts[0]}</h2>
          <p>É a ideia principal usada para organizar o problema e explicar por que cada parte do material existe.</p>
        </div>
        <div className="foundation-list">
          <article><strong>Observe</strong><p>Localize onde a ideia aparece.</p></article>
          <article><strong>Explique</strong><p>Diga o que entra, muda e sai.</p></article>
          <article><strong>Preveja</strong><p>Anticipe o resultado antes da demonstração.</p></article>
          <article><strong>Compare</strong><p>Relacione previsão e evidência observada.</p></article>
        </div>
      </div>
    );
  } else if (slide.type === 'mistakes') {
    content = (
      <div className="mistakes-slide">
        <article><span>01</span><h2>Confundir sintaxe com lógica</h2><p>O programa pode estar escrito corretamente e ainda resolver o problema errado. Teste os dois separadamente.</p></article>
        <article><span>02</span><h2>Executar antes de prever</h2><p>Sem uma previsão, qualquer saída parece válida. Registre o resultado esperado e compare depois.</p></article>
        <article><span>03</span><h2>Mudar várias coisas ao mesmo tempo</h2><p>Faça uma alteração por vez para descobrir qual mudança produziu cada efeito.</p></article>
      </div>
    );
  } else if (slide.type === 'diagnosis') {
    content = (
      <div className="diagnosis-slide">
        <span className="slide-phase">DEPURAÇÃO · MÉTODO REPRODUTÍVEL</span>
        <h2>Observe → isole → teste → compare → explique</h2>
        <ol>
          <li><strong>Reproduza</strong><p>Escreva os passos exatos que levam ao problema.</p></li>
          <li><strong>Isole</strong><p>Reduza o caso até encontrar a menor condição que falha.</p></li>
          <li><strong>Teste</strong><p>Mude apenas uma variável, entrada ou condição.</p></li>
          <li><strong>Compare</strong><p>Confronte esperado, observado e trecho responsável.</p></li>
          <li><strong>Explique</strong><p>Registre a causa e como impedir que aconteça novamente.</p></li>
        </ol>
      </div>
    );
  } else if (slide.type === 'case') {
    content = (
      <div className="case-slide">
        <div><span>CENÁRIO</span><h2>Um requisito aparece durante a aula</h2><p>A turma deve alterar a solução sem destruir o comportamento já validado.</p></div>
        <ol>
          <li><strong>Requisito</strong><p>{guide.exercise}</p></li>
          <li><strong>Investigação</strong><p>Quais partes precisam mudar e quais devem permanecer iguais?</p></li>
          <li><strong>Implementação</strong><p>Faça a menor alteração que atende ao requisito.</p></li>
          <li><strong>Validação</strong><p>Teste um caso comum, um limite e um caso inválido.</p></li>
        </ol>
      </div>
    );
  } else if (slide.type === 'levels') {
    content = (
      <div className="levels-slide">
        <article><span>NÍVEL 1</span><h2>Reproduzir</h2><p>Execute ou simule o exemplo original e explique sua sequência.</p><strong>15–25 min</strong></article>
        <article><span>NÍVEL 2</span><h2>Adaptar</h2><p>Altere entrada, regra ou saída mantendo o comportamento principal.</p><strong>25–40 min</strong></article>
        <article><span>NÍVEL 3</span><h2>Criar</h2><p>Resolva uma situação nova e defenda escolhas, limites e testes.</p><strong>40–60 min</strong></article>
      </div>
    );
  } else if (slide.type === 'rubric') {
    content = (
      <div className="rubric-slide">
        <article><strong>Conceito</strong><span>40 pontos</span><p>Explica o funcionamento usando termos corretos.</p></article>
        <article><strong>Leitura</strong><span>20 pontos</span><p>Localiza entrada, processamento e saída.</p></article>
        <article><strong>Prática</strong><span>25 pontos</span><p>Produz alteração funcional e validada.</p></article>
        <article><strong>Argumentação</strong><span>15 pontos</span><p>Justifica escolhas, limites e testes.</p></article>
      </div>
    );
  } else if (slide.type === 'discussion') {
    content = (
      <div className="discussion-slide">
        <span>PERGUNTE ANTES DE RESPONDER</span>
        <h2>Qual é o problema central deste material?</h2>
        <div className="question-grid">
          <article><strong>Entrada</strong><p>Que dados ou ações chegam ao sistema?</p></article>
          <article><strong>Processamento</strong><p>Qual transformação ou regra resolve o problema?</p></article>
          <article><strong>Saída</strong><p>Que resultado prova que a solução funcionou?</p></article>
          <article><strong>Limites</strong><p>O que ainda não está coberto e pode gerar erro?</p></article>
        </div>
      </div>
    );
  } else if (slide.type === 'practice') {
    content = (
      <div className="practice-slide">
        <span className="slide-phase">PRÁTICA · 60 MIN</span>
        <h2>Reproduzir, alterar, explicar</h2>
        <div className="practice-columns">
          <article><span>1</span><h3>Reproduzir</h3><p>Refaça o exemplo sem copiar bloco por bloco. Compare a estrutura e o resultado.</p></article>
          <article><span>2</span><h3>Alterar</h3><p>{guide.exercise}</p></article>
          <article><span>3</span><h3>Explicar</h3><p>Apresente a mudança, a previsão, a saída observada e o motivo da diferença.</p></article>
        </div>
      </div>
    );
  } else if (slide.type === 'challenge') {
    content = (
      <div className="challenge-slide">
        <div>
          <span className="slide-phase">DESAFIO · 45 MIN</span>
          <h2>Quebre a solução para entendê-la melhor</h2>
          <ol>
            <li>Crie uma entrada inválida ou fora do caso comum.</li>
            <li>Preveja qual parte deve falhar e por quê.</li>
            <li>Corrija o problema sem remover a validação.</li>
            <li>Compare a versão original com a solução da turma.</li>
          </ol>
        </div>
        <aside>
          <strong>Critérios de qualidade</strong>
          <p>✓ O resultado é verificável<br />✓ A explicação usa termos corretos<br />✓ O erro é tratado<br />✓ A alteração é justificada</p>
        </aside>
      </div>
    );
  } else {
    content = (
      <div className="review-slide">
        <span className="slide-phase">FECHAMENTO · 20 MIN</span>
        <h2>Explique em 90 segundos</h2>
        <div className="review-questions">
          <p><strong>1.</strong> Qual conceito principal desta aula?</p>
          <p><strong>2.</strong> Qual trecho prova esse conceito?</p>
          <p><strong>3.</strong> O que acontece se alterarmos uma condição?</p>
          <p><strong>4.</strong> Onde usar essa solução em outro problema?</p>
        </div>
        <div className="exit-ticket"><strong>Ticket de saída</strong><span>Uma coisa aprendida + uma dúvida + uma aplicação real</span></div>
      </div>
    );
  }

  return (
    <article className={`presentation-slide presentation-slide-${slide.type}`}>
      <header className="presentation-slide-header">
        <span>{lesson.title}</span>
        <span>{String(hours).padStart(2, '0')}h{String(minutes).padStart(2, '0')} de 05h10</span>
      </header>
      <div className="presentation-slide-body">
        {!['cover', 'iframe', 'objective'].includes(slide.type) && <h1>{slide.title}</h1>}
        {content}
      </div>
      <footer className="presentation-slide-footer">
        <span>Portal de Aulas · Prof. Vagner Cordeiro</span>
        <strong>{slideIndex + 1} / {slideCount}</strong>
      </footer>
    </article>
  );
}

function SessionPlan({ lesson, guide }) {
  return (
    <details className="session-plan">
      <summary>
        <span><MonitorPlay size={18} /> Plano completo para 5 horas e 10 minutos</span>
        <small>Abertura, explicação, prática, intervalo e avaliação</small>
      </summary>
      <div className="session-plan-grid">
        {createSessionPlan(lesson, guide).map((item, index) => (
          <article key={item.time}>
            <span>{String(index + 1).padStart(2, '0')}</span>
            <time>{item.time}</time>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </article>
        ))}
      </div>
    </details>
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
  const [slideIndex, setSlideIndex] = useState(0);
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
  const presentationSlides = createPresentationSlides(lesson, source, guide);
  const currentSlide = presentationSlides[Math.min(slideIndex, presentationSlides.length - 1)];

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
    setSlideIndex(0);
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
      } else if (presentationMode && event.key === 'ArrowLeft') {
        previousSlide();
      } else if (presentationMode && event.key === 'ArrowRight') {
        nextSlide();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [lessonIndex, presentationMode, presentationSlides.length, slideIndex, track.lessons.length]);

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

  function previousSlide() {
    if (slideIndex > 0) {
      setSlideIndex((index) => index - 1);
    } else if (lessonIndex > 0) {
      selectLesson(lessonIndex - 1);
      setSlideIndex(0);
    }
  }

  function nextSlide() {
    if (slideIndex < presentationSlides.length - 1) {
      setSlideIndex((index) => index + 1);
    } else if (lessonIndex < track.lessons.length - 1) {
      selectLesson(lessonIndex + 1);
      setSlideIndex(0);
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
              <SessionPlan lesson={lesson} guide={guide} />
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
                  <SessionPlan lesson={lesson} guide={guide} />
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
        <div className="presentation-canvas">
          <PresentationSlide
            slide={currentSlide}
            slideIndex={slideIndex}
            slideCount={presentationSlides.length}
            lesson={lesson}
            guide={guide}
            sourceType={lesson.type}
            output={output}
            running={running}
            onRunPython={runPython}
          />
        </div>
      )}
      {presentationMode && (
        <div className="presentation-controls" aria-label="Controles da apresentação">
          <div className="presentation-title">
            <span>{lessonIndex + 1} / {track.lessons.length}</span>
            <strong>Slide {slideIndex + 1} de {presentationSlides.length}</strong>
          </div>
          <button
            type="button"
            disabled={slideIndex === 0 && lessonIndex === 0}
            onClick={previousSlide}
            aria-label="Slide anterior"
          ><ChevronLeft size={20} /></button>
          <button
            type="button"
            disabled={slideIndex === presentationSlides.length - 1 && lessonIndex === track.lessons.length - 1}
            onClick={nextSlide}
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
