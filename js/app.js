// Núcleo do app: navegação e telas principais.
const Telas = {};

const App = (() => {
  const el = document.getElementById("app");
  let aoSair = null;
  let telaAtual = null;

  function render(tela, params = {}) {
    if (!Telas[tela]) tela = "inicio";
    if (aoSair && tela !== telaAtual) { const f = aoSair; aoSair = null; f(); }
    telaAtual = tela;
    document.body.dataset.tela = tela;
    el.classList.remove("entrar");
    void el.offsetWidth;
    el.classList.add("entrar");
    Telas[tela](params);
    window.scrollTo(0, 0);
  }

  function ir(tela, params = {}, { substituir = false } = {}) {
    const n = (history.state && history.state.n) || 0;
    const st = { tela, params, n: substituir ? n : n + 1 };
    try { substituir ? history.replaceState(st, "") : history.pushState(st, ""); } catch { /* ok */ }
    render(tela, params);
  }

  function voltar() {
    if (history.state && history.state.n > 0) history.back();
    else ir("inicio", {}, { substituir: true });
  }

  window.addEventListener("popstate", e => {
    const st = e.state;
    if (!st || !st.tela || st.tela === "jogo" || st.tela === "fim") render("inicio");
    else render(st.tela, st.params);
  });

  function botaoSom() {
    return `<button class="btn-icone" data-som aria-label="Ligar ou desligar o som">${U.somLigado() ? "🔊" : "🔇"}</button>`;
  }

  function topo(titulo, { voltar = true, extra = "" } = {}) {
    return `
      <header class="topo">
        ${voltar ? `<button class="btn-icone" data-voltar aria-label="Voltar">←</button>` : "<span></span>"}
        <h1 class="topo-titulo">${titulo}</h1>
        <div class="topo-acoes">${extra}${botaoSom()}</div>
      </header>`;
  }

  // Liga os botões comuns da tela atual.
  function ligar(raiz = el) {
    raiz.querySelectorAll("[data-voltar]").forEach(b => (b.onclick = () => { U.som.clique(); voltar(); }));
    raiz.querySelectorAll("[data-som]").forEach(b => (b.onclick = () => {
      const ligado = !U.somLigado();
      localStorage.setItem("dh:som", ligado ? "on" : "off");
      raiz.querySelectorAll("[data-som]").forEach(x => (x.textContent = ligado ? "🔊" : "🔇"));
      if (ligado) U.som.acerto();
    }));
    raiz.querySelectorAll("[data-ir]").forEach(b => (b.onclick = e => {
      e.stopPropagation();
      U.som.clique();
      const params = b.dataset.params ? JSON.parse(b.dataset.params) : {};
      ir(b.dataset.ir, params);
    }));
    raiz.querySelectorAll("[data-jogar]").forEach(b => (b.onclick = e => {
      e.stopPropagation();
      U.som.clique();
      Jogo.iniciarModo(b.dataset.jogar, b.dataset.uid ? { uid: b.dataset.uid } : {});
    }));
  }

  async function iniciar() {
    await C.carregar();
    Armazem.pedirArmazenamentoPersistente();
    try { history.replaceState({ tela: "inicio", params: {}, n: 0 }, ""); } catch { /* ok */ }
    render("inicio");
  }

  return {
    el, ir, voltar, render, topo, ligar, botaoSom, iniciar,
    set aoSair(f) { aoSair = f; }
  };
})();

// ---------- pedaços reutilizados ----------
const esc = U.esc;

function nomeAno(n) {
  n = Number(n);
  if (n >= 10) return `${n - 9}º ano do Ensino Médio`;
  return `${n}º ano`;
}

function estrelasHTML(qtd, tamanho = "") {
  return `<span class="mini-estrelas ${tamanho}">${[0, 1, 2].map(i => `<i class="${i < qtd ? "on" : ""}">★</i>`).join("")}</span>`;
}

function cartaoUnidade(u, { comToggle = false } = {}) {
  const est = P.estrelasSalvas()[`u:${u.id}`] || 0;
  const nP = C.qtdPerguntas(u);
  const nF = (u.fotos || []).length;
  const sel = C.estaSelecionada(u.id);
  return `
    <article class="cartao-unidade" style="--cor:${esc(u.cor)}" data-ir="unidade" data-params='${esc(JSON.stringify({ id: u.id }))}'>
      <div class="cu-icone">${esc(u.icone)}</div>
      <div class="cu-info">
        <h4>${esc(u.titulo)}</h4>
        <p class="cu-meta">${esc(u.materia)} · ${nomeAno(u.ano)}</p>
        <p class="cu-meta">📝 ${nP} · 📷 ${nF} ${est ? estrelasHTML(est) : ""}</p>
      </div>
      ${comToggle
        ? `<label class="interruptor" title="Na prova" onclick="event.stopPropagation()">
             <input type="checkbox" data-sel="${esc(u.id)}" ${sel ? "checked" : ""}>
             <span class="trilho"><span class="bolinha"></span></span>
             <small>Na prova</small>
           </label>`
        : `<button class="btn btn-jogar" data-jogar="unidade" data-uid="${esc(u.id)}" ${nP ? "" : "disabled"} aria-label="Jogar ${esc(u.titulo)}">▶</button>`}
    </article>`;
}

function ligarInterruptores(raiz, aoMudar) {
  raiz.querySelectorAll("[data-sel]").forEach(inp => {
    inp.onchange = () => {
      C.alternarSelecao(inp.dataset.sel, inp.checked);
      U.som.clique();
      if (aoMudar) aoMudar();
    };
  });
}

// ---------- INÍCIO ----------
Telas.inicio = () => {
  const p = P.perfil();
  const n = P.nivelInfo();
  const sel = C.selecionadas();
  const cad = P.caderno().length;
  const med = Object.keys(P.medalhasGanhas()).length;
  const totalPerg = sel.reduce((s, u) => s + C.qtdPerguntas(u), 0);
  const frases = [
    `Bora treinar, ${esc(p.nome)}? 💪`,
    "Cada acerto te deixa mais perto do próximo nível! 🚀",
    "Dica: leia o resumo antes de jogar. 😉",
    "Quantas você acerta em 60 segundos no Relâmpago? ⚡",
    "Errou? O Caderno de Erros guarda pra você revisar! 📕",
    "Consegue 3 estrelas no Modo Prova? 🎓"
  ];
  if (cad >= 3) frases.push(`Você tem ${cad} perguntas no Caderno de Erros. Que tal revisar? 📕`);
  const frase = frases[Math.floor(Math.random() * frases.length)];

  App.el.innerHTML = `
    <header class="hud">
      <button class="avatar" data-ir="perfil" aria-label="Meu perfil">${esc(p.avatar)}<span class="avatar-nivel">${n.nivel}</span></button>
      <div class="hud-info">
        <div class="hud-nome">Olá, ${esc(p.nome)}!</div>
        <div class="hud-nivel">${nomeAno(p.ano)} · ${n.titulo}</div>
        <div class="barra-xp" title="${n.falta} XP para o próximo nível"><span style="width:${n.pct}%"></span></div>
        <div class="hud-xp">${n.atual} / ${n.total} XP</div>
      </div>
      <div class="hud-acoes">
        ${App.botaoSom()}
        <button class="btn-icone" data-ir="conteudo" aria-label="Área de Conteúdo" title="Área de Conteúdo">⚙️</button>
      </div>
    </header>

    <div class="mascote-fala">
      <span class="mascote">🧭</span>
      <div class="balao">${frase}</div>
    </div>

    ${Agenda.cartaoHoje()}

    <section class="hero-prova">
      <div class="hero-brilho"></div>
      <div class="hero-topo">
        <span class="hero-tag">🎓 MODO PROVA</span>
        ${P.estrelasSalvas().prova ? estrelasHTML(P.estrelasSalvas().prova, "grande") : ""}
      </div>
      <h2>Simulado da prova</h2>
      <p>${sel.length ? `${sel.length} ${sel.length === 1 ? "unidade" : "unidades"} · ${totalPerg} perguntas misturadas` : "Escolha na Biblioteca o que vai cair na prova."}</p>
      <div class="hero-chips">${sel.map(u => `<span class="chip" style="--cor:${esc(u.cor)}">${esc(u.icone)} ${esc(u.titulo)}</span>`).join("")}</div>
      ${sel.length
        ? `<button class="btn btn-primario btn-grande" data-jogar="prova">Começar ▶</button>`
        : `<button class="btn btn-primario btn-grande" data-ir="biblioteca">Escolher conteúdos 📚</button>`}
    </section>

    <div class="grade-acoes">
      <button class="acao" style="--cor:#ffc61a" data-jogar="relampago"><span class="acao-icone">⚡</span><b>Relâmpago</b><small>60 segundos!</small></button>
      <button class="acao" style="--cor:#ff5c7a" data-jogar="caderno"><span class="acao-icone">📕</span><b>Caderno de erros</b><small>${cad} para revisar</small>${cad ? `<span class="selo">${cad}</span>` : ""}</button>
      <button class="acao" style="--cor:#00d4ff" data-ir="biblioteca"><span class="acao-icone">📚</span><b>Biblioteca</b><small>Resumos e fotos</small></button>
      <button class="acao" style="--cor:#2bd46b" data-ir="medalhas"><span class="acao-icone">🏅</span><b>Medalhas</b><small>${med} de ${P.MEDALHAS.length}</small></button>
    </div>

    <section>
      <div class="secao-topo">
        <h3>Na prova agora</h3>
        <button class="link" data-ir="biblioteca">Escolher ›</button>
      </div>
      <div class="lista-unidades">
        ${sel.map(u => cartaoUnidade(u)).join("") || `<div class="vazio">Nenhuma unidade escolhida ainda.</div>`}
      </div>
    </section>`;
  App.ligar();
  Agenda.ligarTarefas(App.el);
};

// ---------- BIBLIOTECA ----------
let filtroAno = null;
Telas.biblioteca = () => {
  const anos = C.anos();
  if (filtroAno === null) filtroAno = anos.includes(P.perfil().ano) ? P.perfil().ano : "todos";
  if (filtroAno !== "todos" && !anos.includes(filtroAno)) filtroAno = "todos";
  const lista = C.visiveis().filter(u => filtroAno === "todos" || u.ano === filtroAno);
  const porMateria = {};
  lista.forEach(u => (porMateria[u.materia] = porMateria[u.materia] || []).push(u));

  App.el.innerHTML = `
    ${App.topo("📚 Biblioteca")}
    <p class="dica-topo">Toque numa unidade para ver o <b>resumo</b> e as <b>fotos do livro</b>. Ligue <b>Na prova</b> no que vai cair na próxima prova.</p>
    <div class="chips-filtro">
      <button class="chip-filtro ${filtroAno === "todos" ? "ativo" : ""}" data-ano="todos">Todos</button>
      ${anos.map(a => `<button class="chip-filtro ${filtroAno === a ? "ativo" : ""}" data-ano="${a}">${nomeAno(a)}</button>`).join("")}
    </div>
    ${Object.keys(porMateria).sort().map(m => `
      <section class="grupo-materia">
        <h3 class="titulo-materia">${esc(m)}</h3>
        <div class="lista-unidades">${porMateria[m].map(u => cartaoUnidade(u, { comToggle: true })).join("")}</div>
      </section>`).join("") || `<div class="vazio">Nada aqui ainda. Adicione conteúdo pela ⚙️ Área de Conteúdo.</div>`}
    <button class="btn btn-vidro btn-bloco" data-ir="conteudo">⚙️ Área de Conteúdo: adicionar ou editar</button>`;
  App.ligar();
  ligarInterruptores(App.el);
  App.el.querySelectorAll("[data-ano]").forEach(b => (b.onclick = () => {
    U.som.clique();
    filtroAno = b.dataset.ano === "todos" ? "todos" : Number(b.dataset.ano);
    App.render("biblioteca");
  }));
};

// ---------- UNIDADE ----------
Telas.unidade = ({ id, aba = "resumo" }) => {
  const u = C.porId(id);
  if (!u) return App.render("biblioteca");
  const nP = C.qtdPerguntas(u);
  const fotos = u.fotos || [];
  const rec = P.recordes();
  const est = P.estrelasSalvas();
  let corpo = "";

  if (aba === "resumo") {
    corpo = u.resumo
      ? `<article class="resumo">${U.md(u.resumo)}</article>
         <div class="resumo-fim">
           <button class="btn btn-vidro" id="btn-li">✔ Terminei de ler</button>
           <button class="btn btn-primario" data-jogar="unidade" data-uid="${esc(u.id)}" ${nP ? "" : "disabled"}>Testar agora ▶</button>
         </div>`
      : `<div class="vazio">Esta unidade ainda não tem resumo.</div>`;
  } else if (aba === "fotos") {
    corpo = fotos.length
      ? `<p class="dica-topo">Toque numa foto para ampliar.</p>
         <div class="grade-fotos">${fotos.map((f, i) => `
           <button class="foto-mini" data-foto="${i}">
             <img src="${esc(f.src)}" alt="${esc(f.legenda || "Foto " + (i + 1))}" loading="lazy">
             <span>${esc(f.legenda || "Foto " + (i + 1))}</span>
           </button>`).join("")}</div>`
      : `<div class="vazio">Esta unidade ainda não tem fotos.</div>`;
  } else {
    corpo = `
      <div class="opcoes-jogo">
        <button class="opcao-jogo" style="--cor:${esc(u.cor)}" data-jogar="unidade" data-uid="${esc(u.id)}" ${nP ? "" : "disabled"}>
          <span class="oj-icone">🎯</span>
          <span><b>Partida normal</b><small>10 desafios com explicação</small></span>
          <span class="oj-rec">${est["u:" + u.id] ? estrelasHTML(est["u:" + u.id]) : ""}${rec["u:" + u.id] ? `<small>🏆 ${rec["u:" + u.id]}</small>` : ""}</span>
        </button>
        <button class="opcao-jogo" style="--cor:#ffc61a" data-jogar="relampago" data-uid="${esc(u.id)}" ${nP ? "" : "disabled"}>
          <span class="oj-icone">⚡</span>
          <span><b>Relâmpago</b><small>Quantas em 60 segundos?</small></span>
          <span class="oj-rec">${rec["r:" + u.id] ? `<small>🏆 ${rec["r:" + u.id]}</small>` : ""}</span>
        </button>
      </div>
      ${nP
        ? `<p class="dica-topo">Esta unidade tem ${nP} perguntas${C.perguntasAutomaticas(u) ? " ✨ geradas do resumo" : ""}.</p>`
        : `<div class="cartao-vidro sem-perguntas">
             <h3>📝 Ainda sem perguntas</h3>
             <p>Para jogar com esta unidade, escolha um jeito:</p>
             <ul>
               <li>✨ <b>Gerar do resumo:</b> no editor, escreva linhas como <code>dog = cachorro</code> ou destaque palavras com <code>**negrito**</code>, e toque em <b>✨ Gerar do resumo</b>.</li>
               <li>✏️ <b>Criar à mão</b> no editor.</li>
               <li>📸 <b>Pedir ao Claude:</b> mande as fotos com o texto do <i>como-pedir-conteudo-novo.txt</i> e importe o pacote.</li>
             </ul>
             <button class="btn btn-primario btn-bloco" data-ir="editor" data-params='${esc(JSON.stringify({ id: u.id }))}'>✏️ Abrir no editor</button>
           </div>`}`;
  }

  App.el.innerHTML = `
    ${App.topo("", {})}
    <section class="hero-unidade" style="--cor:${esc(u.cor)}">
      <div class="hu-icone">${esc(u.icone)}</div>
      <div>
        <p class="hu-meta">${esc(u.materia)} · ${nomeAno(u.ano)}</p>
        <h2>${esc(u.titulo)}</h2>
        <p class="hu-desc">${esc(u.descricao || "")}</p>
      </div>
      <label class="interruptor claro">
        <input type="checkbox" data-sel="${esc(u.id)}" ${C.estaSelecionada(u.id) ? "checked" : ""}>
        <span class="trilho"><span class="bolinha"></span></span>
        <small>Na prova</small>
      </label>
    </section>
    <nav class="abas" style="--cor:${esc(u.cor)}">
      <button class="${aba === "resumo" ? "ativa" : ""}" data-aba="resumo">📖 Resumo</button>
      <button class="${aba === "fotos" ? "ativa" : ""}" data-aba="fotos">📷 Fotos (${fotos.length})</button>
      <button class="${aba === "jogar" ? "ativa" : ""}" data-aba="jogar">🎮 Jogar</button>
    </nav>
    <div class="aba-corpo" style="--cor:${esc(u.cor)}">${corpo}</div>`;
  App.ligar();
  ligarInterruptores(App.el);
  App.el.querySelectorAll("[data-aba]").forEach(b => (b.onclick = () => {
    U.som.clique();
    App.ir("unidade", { id, aba: b.dataset.aba }, { substituir: true });
  }));
  App.el.querySelectorAll("[data-foto]").forEach(b => (b.onclick = () => abrirFotos(fotos, Number(b.dataset.foto))));
  const li = document.getElementById("btn-li");
  if (li) li.onclick = () => {
    U.som.acerto();
    if (!P.desbloquear("estudioso")) U.toast("Mandou bem! Agora teste o que aprendeu. 💪", "📖");
    li.disabled = true;
    li.textContent = "✔ Lido!";
  };
};

// ---------- VISUALIZADOR DE FOTOS ----------
function abrirFotos(fotos, inicio = 0) {
  let i = inicio;
  const v = document.createElement("div");
  v.className = "visualizador";
  v.innerHTML = `
    <div class="vis-topo">
      <span class="vis-contador"></span>
      <button class="btn-icone" data-fechar aria-label="Fechar">✕</button>
    </div>
    <div class="vis-area"><img alt=""></div>
    <p class="vis-legenda"></p>
    <div class="vis-nav">
      <button class="btn-icone" data-ant aria-label="Anterior">‹</button>
      <button class="btn btn-vidro" data-zoom>🔍 Ampliar</button>
      <button class="btn-icone" data-prox aria-label="Próxima">›</button>
    </div>`;
  document.body.appendChild(v);
  const img = v.querySelector("img");
  const area = v.querySelector(".vis-area");
  function mostrar() {
    const f = fotos[i];
    img.src = f.src;
    img.alt = f.legenda || "";
    v.querySelector(".vis-legenda").textContent = f.legenda || "";
    v.querySelector(".vis-contador").textContent = `${i + 1} / ${fotos.length}`;
    area.classList.remove("zoom");
    v.querySelector("[data-zoom]").textContent = "🔍 Ampliar";
  }
  const mover = d => { i = (i + d + fotos.length) % fotos.length; mostrar(); };
  const fechar = () => { v.remove(); document.removeEventListener("keydown", tecla); };
  const tecla = e => {
    if (e.key === "Escape") fechar();
    if (e.key === "ArrowRight") mover(1);
    if (e.key === "ArrowLeft") mover(-1);
  };
  document.addEventListener("keydown", tecla);
  v.querySelector("[data-fechar]").onclick = fechar;
  v.querySelector("[data-ant]").onclick = () => mover(-1);
  v.querySelector("[data-prox]").onclick = () => mover(1);
  const alternarZoom = () => {
    const z = area.classList.toggle("zoom");
    v.querySelector("[data-zoom]").textContent = z ? "↩ Ajustar" : "🔍 Ampliar";
  };
  v.querySelector("[data-zoom]").onclick = alternarZoom;
  img.ondblclick = alternarZoom;
  let x0 = null;
  area.addEventListener("touchstart", e => { x0 = area.classList.contains("zoom") ? null : e.touches[0].clientX; }, { passive: true });
  area.addEventListener("touchend", e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) mover(dx < 0 ? 1 : -1);
    x0 = null;
  });
  mostrar();
}

// ---------- MEDALHAS ----------
Telas.medalhas = () => {
  const g = P.medalhasGanhas();
  const s = P.stats();
  const n = P.nivelInfo();
  const pct = s.respostas ? Math.round((s.acertos / s.respostas) * 100) : 0;
  App.el.innerHTML = `
    ${App.topo("🏅 Medalhas")}
    <div class="painel-stats">
      <div><b>${n.nivel}</b><span>nível</span></div>
      <div><b>${s.partidas}</b><span>partidas</span></div>
      <div><b>${pct}%</b><span>de acertos</span></div>
      <div><b>⚡ ${s.melhorRaio}</b><span>recorde relâmpago</span></div>
    </div>
    <p class="dica-topo">${Object.keys(g).length} de ${P.MEDALHAS.length} medalhas conquistadas</p>
    <div class="grade-medalhas">
      ${P.MEDALHAS.map(m => `
        <div class="medalha ${g[m.id] ? "ganha" : ""}">
          <div class="medalha-icone">${g[m.id] ? m.icone : "🔒"}</div>
          <b>${m.nome}</b>
          <small>${m.desc}</small>
        </div>`).join("")}
    </div>`;
  App.ligar();
};

// ---------- PERFIL ----------
Telas.perfil = () => {
  const p = P.perfil();
  let avatar = p.avatar;
  const opcoesAno = Array.from({ length: 12 }, (_, i) => i + 1)
    .map(a => `<option value="${a}" ${a === p.ano ? "selected" : ""}>${nomeAno(a)}</option>`).join("");
  App.el.innerHTML = `
    ${App.topo("👤 Meu perfil")}
    <div class="cartao-vidro form">
      <label>Nome<input id="pf-nome" maxlength="24" value="${esc(p.nome)}"></label>
      <label>Ano escolar<select id="pf-ano">${opcoesAno}</select></label>
      <div class="rotulo">Avatar</div>
      <div class="grade-avatares">
        ${P.AVATARES.map(a => `<button class="av ${a === avatar ? "ativo" : ""}" data-av="${a}">${a}</button>`).join("")}
      </div>
      <button class="btn btn-primario btn-bloco" id="pf-salvar">Salvar</button>
    </div>
    <div class="cartao-vidro">
      <h3>Progresso</h3>
      <p>Isso apaga XP, níveis, medalhas, recordes e o Caderno de Erros. O conteúdo (unidades) continua.</p>
      <button class="btn btn-perigo" id="pf-zerar">Zerar progresso</button>
    </div>`;
  App.ligar();
  App.el.querySelectorAll("[data-av]").forEach(b => (b.onclick = () => {
    U.som.clique();
    avatar = b.dataset.av;
    App.el.querySelectorAll(".av").forEach(x => x.classList.toggle("ativo", x === b));
  }));
  document.getElementById("pf-salvar").onclick = async () => {
    const nome = document.getElementById("pf-nome").value.trim() || "Henrique";
    const ano = Number(document.getElementById("pf-ano").value);
    const mudouAno = ano !== p.ano;
    P.salvarPerfil({ ...p, nome, ano, avatar });
    filtroAno = null;
    if (mudouAno) {
      const doAno = C.visiveis().filter(u => u.ano === ano);
      if (doAno.length && await U.confirmar(`Quer colocar na prova as ${doAno.length} unidades do ${nomeAno(ano)}?`, "Sim, colocar", "Agora não")) {
        C.definirSelecao(doAno.map(u => u.id));
      }
    }
    U.som.acerto();
    U.toast("Perfil salvo!", avatar);
    App.voltar();
  };
  document.getElementById("pf-zerar").onclick = async () => {
    if (await U.confirmar("Apagar todo o progresso? Isso não pode ser desfeito.", "Apagar", "Cancelar", true)) {
      P.zerarProgresso();
      U.toast("Progresso zerado.", "🧹");
      App.ir("inicio", {}, { substituir: true });
    }
  };
};
