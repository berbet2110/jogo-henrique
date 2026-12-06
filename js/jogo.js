// Lógica do jogo "Desafio do Henrique"
(() => {
  const app = document.getElementById("app");
  const PERGUNTAS_POR_TEMA = 10;
  const PERGUNTAS_MODO_PROVA = 20;
  const ITENS_POR_RODADA_SORT = 6;
  const CHAVE_RECORDES = "jh-recordes";
  const CHAVE_SOM = "jh-som";

  const MODO_PROVA = {
    nome: "Modo Prova",
    icone: "📝",
    cor: "#7c3aed",
    descricao: "Perguntas misturadas de todas as unidades, como na prova!"
  };

  let estado = null;
  let somLigado = localStorage.getItem(CHAVE_SOM) !== "off";

  // ---------- utilidades ----------
  function embaralhar(lista) {
    const a = lista.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function lerRecordes() {
    try { return JSON.parse(localStorage.getItem(CHAVE_RECORDES)) || {}; }
    catch { return {}; }
  }

  function salvarRecorde(chave, pontos) {
    const r = lerRecordes();
    const novo = !r[chave] || pontos > r[chave];
    if (novo) {
      r[chave] = pontos;
      localStorage.setItem(CHAVE_RECORDES, JSON.stringify(r));
    }
    return novo;
  }

  // ---------- sons ----------
  let audioCtx = null;
  function tocar(notas) {
    if (!somLigado) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      let t = audioCtx.currentTime;
      for (const [freq, dur, tipo] of notas) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = tipo || "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.18, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + dur);
        t += dur * 0.8;
      }
    } catch { /* sem som, tudo bem */ }
  }
  const somAcerto = () => tocar([[660, 0.12], [880, 0.2]]);
  const somErro = () => tocar([[220, 0.25, "square"]]);
  const somFim = () => tocar([[523, 0.15], [659, 0.15], [784, 0.15], [1047, 0.35]]);

  // ---------- montagem da partida ----------
  function prepararPergunta(q) {
    if (q.tipo === "mc") {
      const certa = q.ops[0];
      const ops = embaralhar(q.ops);
      return { ...q, opsEmb: ops, certa: ops.indexOf(certa) };
    }
    if (q.tipo === "vf") {
      return { ...q, opsEmb: ["✅ Verdadeiro", "❌ Falso"], certa: q.v ? 0 : 1 };
    }
    // sort
    return { ...q, itensEmb: embaralhar(q.itens).slice(0, ITENS_POR_RODADA_SORT) };
  }

  function montarFila(chaveTema) {
    let pool, total, qtdSort;
    if (chaveTema === "prova") {
      pool = Object.values(TEMAS).flatMap(t => t.perguntas.map(q => ({ ...q, tema: t.nome })));
      total = PERGUNTAS_MODO_PROVA;
      qtdSort = 2;
    } else {
      const t = TEMAS[chaveTema];
      pool = t.perguntas.map(q => ({ ...q, tema: t.nome }));
      total = PERGUNTAS_POR_TEMA;
      qtdSort = 1;
    }
    const sorts = embaralhar(pool.filter(q => q.tipo === "sort")).slice(0, qtdSort);
    const outras = embaralhar(pool.filter(q => q.tipo !== "sort")).slice(0, total - sorts.length);
    const fila = embaralhar(outras);
    // coloca as rodadas de classificar espalhadas pela segunda metade
    sorts.forEach((s, i) => {
      const meio = Math.floor(fila.length / 2);
      const pos = meio + Math.floor(((i + Math.random()) / sorts.length) * (fila.length - meio + 1));
      fila.splice(Math.min(pos, fila.length), 0, s);
    });
    return fila.map(prepararPergunta);
  }

  function infoTema(chave) {
    return chave === "prova" ? MODO_PROVA : TEMAS[chave];
  }

  // ---------- telas ----------
  function botaoSom() {
    return `<button class="btn-icone" id="btn-som" aria-label="Ligar ou desligar o som">${somLigado ? "🔊" : "🔇"}</button>`;
  }

  function ligarBotaoSom() {
    const b = document.getElementById("btn-som");
    if (!b) return;
    b.onclick = () => {
      somLigado = !somLigado;
      localStorage.setItem(CHAVE_SOM, somLigado ? "on" : "off");
      b.textContent = somLigado ? "🔊" : "🔇";
      if (somLigado) somAcerto();
    };
  }

  function cartaoTema(chave, t, recorde) {
    return `
      <button class="cartao-tema" data-tema="${chave}" style="--cor:${t.cor}">
        <span class="cartao-icone">${t.icone}</span>
        <span class="cartao-nome">${t.nome}</span>
        <span class="cartao-desc">${t.descricao}</span>
        <span class="cartao-recorde">${recorde ? `🏆 Recorde: ${recorde} pts` : "Ainda não jogado"}</span>
      </button>`;
  }

  function telaInicio() {
    estado = null;
    const r = lerRecordes();
    const cartoes = Object.entries(TEMAS).map(([k, t]) => cartaoTema(k, t, r[k])).join("");
    app.innerHTML = `
      <section class="tela tela-inicio">
        <div class="topo">${botaoSom()}</div>
        <div class="mascote" aria-hidden="true">🧭</div>
        <h1>Desafio do Henrique</h1>
        <p class="subtitulo">Escolha uma unidade e mostre o que você sabe!</p>
        <div class="grade-temas">
          ${cartoes}
          ${cartaoTema("prova", MODO_PROVA, r.prova)}
        </div>
        <div class="como-jogar">
          <strong>Como jogar:</strong> cada acerto vale <b>100 pontos</b>.
          Acertos seguidos dão bônus 🔥. No fim, você vê as estrelas ⭐ e revisa o que errou.
        </div>
      </section>`;
    ligarBotaoSom();
    app.querySelectorAll(".cartao-tema").forEach(b => {
      b.onclick = () => iniciar(b.dataset.tema);
    });
  }

  function iniciar(chaveTema) {
    estado = {
      tema: chaveTema,
      fila: montarFila(chaveTema),
      idx: 0,
      pontos: 0,
      acertos: 0,
      total: 0,
      sequencia: 0,
      melhorSequencia: 0,
      erros: [],
      sortIdx: 0,
      respondida: false
    };
    telaPergunta();
  }

  function cabecalhoJogo() {
    const t = infoTema(estado.tema);
    const n = estado.fila.length;
    const pct = (estado.idx / n) * 100;
    return `
      <div class="barra-topo">
        <button class="btn-icone" id="btn-sair" aria-label="Sair">✕</button>
        <div class="placar">
          <span>${t.icone} ${estado.idx + 1}/${n}</span>
          <span class="pontos" id="pontos">${estado.pontos} pts</span>
          <span class="fogo ${estado.sequencia >= 2 ? "ativo" : ""}" id="fogo">🔥 ${estado.sequencia}</span>
        </div>
        ${botaoSom()}
      </div>
      <div class="estrada" aria-hidden="true">
        <div class="estrada-preenchida" style="width:${pct}%"></div>
        <span class="carrinho" style="left:${pct}%">🚙</span>
        <span class="bandeira">🏁</span>
      </div>`;
  }

  function ligarCabecalho() {
    ligarBotaoSom();
    document.getElementById("btn-sair").onclick = () => {
      if (confirm("Quer mesmo sair? Você vai perder o progresso desta partida.")) telaInicio();
    };
  }

  function telaPergunta() {
    const q = estado.fila[estado.idx];
    estado.respondida = false;
    estado.sortIdx = 0;
    estado.sortAcertos = 0;
    const t = infoTema(estado.tema);

    let corpo;
    if (q.tipo === "sort") {
      corpo = `<div id="area-sort"></div>`;
    } else {
      const letras = ["A", "B", "C", "D"];
      corpo = `
        <div class="opcoes ${q.tipo === "vf" ? "opcoes-vf" : ""}">
          ${q.opsEmb.map((o, i) => `
            <button class="opcao" data-i="${i}">
              ${q.tipo === "mc" ? `<span class="letra">${letras[i]}</span>` : ""}
              <span>${o}</span>
            </button>`).join("")}
        </div>`;
    }

    app.innerHTML = `
      <section class="tela tela-jogo" style="--cor:${t.cor}">
        ${cabecalhoJogo()}
        <div class="cartao-pergunta">
          <span class="etiqueta">${q.tipo === "sort" ? "🧩 Classifique" : q.tipo === "vf" ? "🤔 Verdadeiro ou falso?" : q.tema}</span>
          <h2 class="pergunta">${q.p}</h2>
          ${corpo}
          <div class="feedback" id="feedback" aria-live="polite"></div>
        </div>
      </section>`;
    ligarCabecalho();

    if (q.tipo === "sort") {
      mostrarItemSort();
    } else {
      app.querySelectorAll(".opcao").forEach(b => {
        b.onclick = () => responder(Number(b.dataset.i));
      });
    }
  }

  function registrarAcerto(valor) {
    estado.acertos++;
    estado.total++;
    estado.sequencia++;
    estado.melhorSequencia = Math.max(estado.melhorSequencia, estado.sequencia);
    const bonus = Math.min(estado.sequencia - 1, 5) * 20;
    const ganho = valor + (valor >= 100 ? bonus : 0);
    estado.pontos += ganho;
    atualizarPlacar(ganho);
    somAcerto();
    return bonus;
  }

  function registrarErro(registro) {
    estado.total++;
    estado.sequencia = 0;
    estado.erros.push(registro);
    atualizarPlacar(0);
    somErro();
  }

  function atualizarPlacar(ganho) {
    const p = document.getElementById("pontos");
    const f = document.getElementById("fogo");
    if (p) {
      p.textContent = `${estado.pontos} pts`;
      if (ganho) {
        p.classList.remove("pulo");
        void p.offsetWidth;
        p.classList.add("pulo");
      }
    }
    if (f) {
      f.textContent = `🔥 ${estado.sequencia}`;
      f.classList.toggle("ativo", estado.sequencia >= 2);
    }
  }

  function responder(i) {
    if (estado.respondida) return;
    estado.respondida = true;
    const q = estado.fila[estado.idx];
    const botoes = app.querySelectorAll(".opcao");
    botoes.forEach(b => (b.disabled = true));
    botoes[q.certa].classList.add("certa");

    let titulo;
    if (i === q.certa) {
      const bonus = registrarAcerto(100);
      titulo = `🎉 Acertou! +${100 + bonus} pts${bonus ? ` <small>(🔥 bônus de sequência)</small>` : ""}`;
    } else {
      botoes[i].classList.add("errada");
      registrarErro({ p: q.p, certa: q.opsEmb[q.certa].replace(/^[✅❌]\s*/, ""), exp: q.exp });
      titulo = `😅 Quase! A resposta certa é: <b>${q.opsEmb[q.certa]}</b>`;
    }
    mostrarFeedback(i === q.certa, titulo, q.exp);
  }

  function mostrarFeedback(acertou, titulo, exp) {
    const fb = document.getElementById("feedback");
    const ultima = estado.idx === estado.fila.length - 1;
    fb.className = `feedback mostrar ${acertou ? "ok" : "erro"}`;
    fb.innerHTML = `
      <p class="fb-titulo">${titulo}</p>
      <p class="fb-exp">💡 ${exp}</p>
      <button class="btn-principal" id="btn-proxima">${ultima ? "Ver resultado 🏁" : "Próxima ➜"}</button>`;
    const btn = document.getElementById("btn-proxima");
    btn.onclick = proxima;
    btn.focus({ preventScroll: true });
    fb.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function proxima() {
    estado.idx++;
    if (estado.idx >= estado.fila.length) telaFim();
    else telaPergunta();
  }

  // ---------- rodada de classificar ----------
  function mostrarItemSort() {
    const q = estado.fila[estado.idx];
    const area = document.getElementById("area-sort");
    const item = q.itensEmb[estado.sortIdx];
    estado.respondida = false;
    area.innerHTML = `
      <p class="contador-sort">Item ${estado.sortIdx + 1} de ${q.itensEmb.length}</p>
      <div class="item-sort" id="item-sort">${item[0]}</div>
      <div class="cats-sort ${q.cats.length > 3 ? "muitas" : ""}">
        ${q.cats.map((c, i) => `<button class="opcao cat" data-i="${i}">${c}</button>`).join("")}
      </div>
      <p class="dica-sort" id="dica-sort" aria-live="polite"></p>`;
    area.querySelectorAll(".cat").forEach(b => {
      b.onclick = () => responderSort(Number(b.dataset.i));
    });
  }

  function responderSort(i) {
    if (estado.respondida) return;
    estado.respondida = true;
    const q = estado.fila[estado.idx];
    const item = q.itensEmb[estado.sortIdx];
    const botoes = app.querySelectorAll(".cat");
    botoes.forEach(b => (b.disabled = true));
    botoes[item[1]].classList.add("certa");
    const dica = document.getElementById("dica-sort");
    const card = document.getElementById("item-sort");

    if (i === item[1]) {
      estado.sortAcertos++;
      registrarAcerto(40);
      card.classList.add("certa");
      dica.innerHTML = `✅ Isso! ${item[2]}`;
    } else {
      botoes[i].classList.add("errada");
      card.classList.add("errada");
      registrarErro({ p: `${q.p} → ${item[0]}`, certa: q.cats[item[1]], exp: item[2] });
      dica.innerHTML = `❌ É <b>${q.cats[item[1]]}</b>. ${item[2]}`;
    }

    const ultimoItem = estado.sortIdx === q.itensEmb.length - 1;
    const btn = document.createElement("button");
    btn.className = "btn-principal";
    btn.textContent = ultimoItem ? "Terminar rodada ✔" : "Próximo item ➜";
    btn.onclick = () => {
      if (ultimoItem) {
        const n = q.itensEmb.length;
        const tudo = estado.sortAcertos === n;
        mostrarFeedback(estado.sortAcertos >= n / 2,
          tudo ? `🌟 Perfeito! Você acertou os ${n} itens!` : `Você acertou ${estado.sortAcertos} de ${n} itens.`,
          q.exp);
        btn.remove();
      } else {
        estado.sortIdx++;
        mostrarItemSort();
      }
    };
    dica.after(btn);
    btn.focus({ preventScroll: true });
  }

  // ---------- tela final ----------
  function telaFim() {
    const t = infoTema(estado.tema);
    const pct = estado.total ? estado.acertos / estado.total : 0;
    const estrelas = pct >= 0.9 ? 3 : pct >= 0.7 ? 2 : pct >= 0.5 ? 1 : 0;
    const novoRecorde = salvarRecorde(estado.tema, estado.pontos);
    const mensagens = [
      "Continue estudando, você consegue! Releia o livro e tente de novo. 💪",
      "Bom começo! Mais uma partida e você melhora. 📚",
      "Muito bem! Você está quase pronto para a prova! 👏",
      "Incrível! Você está craque nesse conteúdo! 🏆"
    ];
    somFim();
    if (estrelas === 3) confete();

    const revisao = estado.erros.length
      ? `<h3>📖 Revise o que você errou</h3>
         <ul class="lista-erros">
           ${estado.erros.map(e => `
             <li>
               <p class="erro-p">${e.p}</p>
               <p class="erro-r">✔ ${e.certa}</p>
               <p class="erro-exp">${e.exp}</p>
             </li>`).join("")}
         </ul>`
      : `<p class="sem-erros">Você não errou nenhuma! 🎯</p>`;

    app.innerHTML = `
      <section class="tela tela-fim" style="--cor:${t.cor}">
        <div class="topo">${botaoSom()}</div>
        <div class="trofeu">${estrelas === 3 ? "🏆" : estrelas >= 1 ? "🎖️" : "📚"}</div>
        <h1>${t.icone} ${t.nome}</h1>
        <div class="estrelas" aria-label="${estrelas} de 3 estrelas">
          ${[0, 1, 2].map(i => `<span class="${i < estrelas ? "acesa" : ""}" style="animation-delay:${i * 0.25}s">⭐</span>`).join("")}
        </div>
        <p class="mensagem">${mensagens[estrelas]}</p>
        <div class="resumo">
          <div><b>${estado.pontos}</b><span>pontos</span></div>
          <div><b>${estado.acertos}/${estado.total}</b><span>acertos</span></div>
          <div><b>🔥 ${estado.melhorSequencia}</b><span>melhor sequência</span></div>
        </div>
        ${novoRecorde && estado.pontos > 0 ? `<p class="novo-recorde">🏆 Novo recorde!</p>` : ""}
        <div class="botoes-fim">
          <button class="btn-principal" id="btn-denovo">Jogar de novo 🔄</button>
          <button class="btn-secundario" id="btn-menu">Escolher outra unidade</button>
        </div>
        <div class="revisao">${revisao}</div>
      </section>`;
    ligarBotaoSom();
    document.getElementById("btn-denovo").onclick = () => iniciar(estado.tema);
    document.getElementById("btn-menu").onclick = telaInicio;
  }

  function confete() {
    const cores = ["#f97316", "#eab308", "#16a34a", "#3b82f6", "#ec4899", "#7c3aed"];
    for (let i = 0; i < 80; i++) {
      const c = document.createElement("span");
      c.className = "confete";
      c.style.left = Math.random() * 100 + "vw";
      c.style.background = cores[i % cores.length];
      c.style.animationDelay = Math.random() * 0.8 + "s";
      c.style.animationDuration = 2 + Math.random() * 2 + "s";
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 5000);
    }
  }

  // ---------- teclado (computador) ----------
  document.addEventListener("keydown", e => {
    if (!estado) return;
    if (e.key === "Enter") {
      const b = document.getElementById("btn-proxima") || document.querySelector(".btn-principal");
      if (b && document.activeElement !== b) { b.click(); e.preventDefault(); }
      return;
    }
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= 5 && !estado.respondida) {
      const opcoes = app.querySelectorAll(".opcao:not([disabled])");
      if (opcoes[n - 1]) opcoes[n - 1].click();
    }
  });

  telaInicio();
})();
