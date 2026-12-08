// Motor do jogo: partida normal, Modo Prova, Relâmpago e Caderno de Erros.
const Jogo = (() => {
  const ITENS_SORT = 6;
  const TEMPO_RAIO = 60;
  let E = null;          // estado da partida
  let R = null;          // resultado da última partida
  let relogio = null;

  function pararRelogio() {
    if (relogio) clearInterval(relogio);
    relogio = null;
  }

  function preparar(q) {
    if (q.tipo === "mc") {
      const certa = q.ops[0];
      const ops = U.embaralhar(q.ops);
      return { ...q, opsEmb: ops, certa: ops.indexOf(certa) };
    }
    if (q.tipo === "vf") return { ...q, opsEmb: ["Verdadeiro", "Falso"], certa: q.v ? 0 : 1 };
    if (q.tipo === "ordem") {
      let partesEmb = U.embaralhar(q.partes);
      for (let t = 0; t < 8 && q.partes.length > 1 && partesEmb.join("|") === q.partes.join("|"); t++) partesEmb = U.embaralhar(q.partes);
      return { ...q, partesEmb };
    }
    return { ...q, itensEmb: U.embaralhar(q.itens).slice(0, ITENS_SORT) };
  }

  function montarFila(pool, total, qtdSort) {
    const sorts = U.embaralhar(pool.filter(q => q.tipo === "sort")).slice(0, qtdSort);
    const outras = U.embaralhar(pool.filter(q => q.tipo !== "sort")).slice(0, Math.max(0, total - sorts.length));
    const fila = outras.slice();
    sorts.forEach((s, i) => {
      const meio = Math.floor(fila.length / 2);
      const pos = meio + Math.floor(((i + Math.random()) / sorts.length) * (fila.length - meio + 1));
      fila.splice(Math.min(pos, fila.length), 0, s);
    });
    return fila.map(preparar);
  }

  function iniciarModo(modo, opts = {}) {
    let pool = [], cfg;
    if (modo === "unidade") {
      const u = C.porId(opts.uid);
      if (!u) return;
      pool = C.perguntasDe(u);
      cfg = { titulo: u.titulo, icone: u.icone, cor: u.cor, chave: "u:" + u.id, total: 10, qtdSort: 1, unidadesIds: [u.id] };
    } else if (modo === "prova") {
      const sel = C.selecionadas();
      pool = sel.flatMap(C.perguntasDe);
      cfg = { titulo: "Modo Prova", icone: "🎓", cor: "#7c5cff", chave: "prova", total: 20, qtdSort: Math.min(2, sel.length), unidadesIds: sel.map(u => u.id) };
    } else if (modo === "revisao") {
      const us = (opts.uids || []).map(C.porId).filter(Boolean);
      pool = us.flatMap(C.perguntasDe);
      cfg = { titulo: opts.titulo || "Revisão", icone: "🎓", cor: "#7c5cff", chave: null, total: 20, qtdSort: Math.min(2, us.length), unidadesIds: us.map(u => u.id), uids: opts.uids };
    } else if (modo === "relampago") {
      const us = opts.uid ? [C.porId(opts.uid)].filter(Boolean) : C.selecionadas();
      pool = us.flatMap(C.perguntasDe).filter(q => q.tipo !== "sort" && q.tipo !== "ordem");
      cfg = { titulo: "Relâmpago", icone: "⚡", cor: "#ffc61a", chave: opts.uid ? "r:" + opts.uid : "relampago", unidadesIds: us.map(u => u.id) };
    } else if (modo === "caderno") {
      pool = P.caderno();
      cfg = { titulo: "Caderno de Erros", icone: "📕", cor: "#ff5c7a", chave: null, total: 10, qtdSort: 0, unidadesIds: [] };
      if (!pool.length) {
        U.avisar("📕 Caderno vazio!", "Quando você errar uma pergunta, ela vem pra cá para você treinar de novo. Por enquanto, nenhum erro guardado. 🎉");
        return;
      }
    }
    if (!pool.length) {
      U.avisar("Sem perguntas", modo === "unidade" || modo === "revisao" ? "Essa unidade ainda não tem perguntas." : "Escolha na Biblioteca pelo menos uma unidade <b>Na prova</b>.");
      return;
    }

    E = {
      modo, ...cfg,
      fila: modo === "relampago" ? U.embaralhar(pool).map(preparar) : montarFila(pool, cfg.total, cfg.qtdSort),
      pool,
      idx: 0, pontos: 0, acertos: 0, total: 0, sequencia: 0, melhorSequencia: 0,
      erros: [], cadernoLimpos: 0, respondida: false, sortIdx: 0, sortAcertos: 0,
      tempo: TEMPO_RAIO,
      tarefa: opts.tarefa || null
    };
    App.ir("jogo");
    App.aoSair = () => { pararRelogio(); E = null; };
    if (modo === "relampago") contagem();
  }

  // ---------- tela de pergunta ----------
  Telas.jogo = () => {
    if (!E) return App.render("inicio");
    const q = E.fila[E.idx];
    E.respondida = false;
    E.sortIdx = 0;
    E.sortAcertos = 0;
    const raio = E.modo === "relampago";
    const n = E.fila.length;
    const pct = raio ? (E.tempo / TEMPO_RAIO) * 100 : (E.idx / n) * 100;

    let corpo;
    if (q.tipo === "sort") {
      corpo = `<div id="area-sort"></div>`;
    } else if (q.tipo === "ordem") {
      corpo = `<div id="area-ordem"></div>`;
    } else {
      corpo = `
        <div class="opcoes ${q.tipo === "vf" ? "opcoes-vf" : ""}">
          ${q.opsEmb.map((o, i) => `
            <button class="opcao" data-i="${i}" style="--d:${i * 60}ms">
              ${q.tipo === "mc" ? `<span class="letra">${"ABCD"[i]}</span>` : `<span class="letra">${i === 0 ? "✓" : "✗"}</span>`}
              <span class="opcao-texto">${esc(o)}</span>
            </button>`).join("")}
        </div>`;
    }

    App.el.innerHTML = `
      <section class="tela-jogo" style="--cor:${esc(E.cor)}">
        <div class="jogo-topo">
          <button class="btn-icone" id="btn-sair" aria-label="Sair">✕</button>
          <div class="placar">
            <span class="pill">${esc(E.icone)} ${raio ? `<b id="tempo">${E.tempo}s</b>` : `${E.idx + 1}/${n}`}</span>
            <span class="pill pontos" id="pontos">${E.pontos}</span>
            <span class="pill fogo ${E.sequencia >= 2 ? "ativo" : ""}" id="fogo">🔥 ${E.sequencia}</span>
          </div>
          ${App.botaoSom()}
        </div>
        <div class="trilha ${raio ? "trilha-tempo" : ""}">
          <div class="trilha-cheia" id="trilha" style="width:${pct}%"></div>
          ${raio ? "" : `<span class="foguete" style="left:${pct}%">🚀</span><span class="chegada">🏁</span>`}
        </div>
        <div class="cartao-pergunta" id="cartao">
          <div class="cp-etiquetas">
            <span class="etiqueta">${q.tipo === "sort" ? "🧩 Classifique" : q.tipo === "ordem" ? "🔤 Coloque em ordem" : q.tipo === "vf" ? "🤔 Verdadeiro ou falso?" : "❓ Escolha a certa"}</span>
            ${q.unidade && E.modo !== "unidade" ? `<span class="etiqueta clara" style="--c:${esc(q.cor || E.cor)}">${esc(q.icone || "")} ${esc(q.unidade)}</span>` : ""}
          </div>
          <h2 class="pergunta">${esc(q.p)}</h2>
          ${corpo}
          <div class="feedback" id="feedback" aria-live="polite"></div>
        </div>
      </section>`;
    App.ligar();
    document.getElementById("btn-sair").onclick = async () => {
      const pausar = raio && relogio;
      if (pausar) pararRelogio();
      if (await U.confirmar("Sair da partida? Você vai perder o progresso dela.", "Sair", "Continuar")) {
        E = null;
        App.voltar();
      } else if (pausar) {
        rodarRelogio();
      }
    };
    if (q.tipo === "sort") mostrarItemSort();
    else if (q.tipo === "ordem") mostrarOrdem();
    else App.el.querySelectorAll(".opcao").forEach(b => (b.onclick = () => responder(Number(b.dataset.i), b)));
  };

  // ---------- pontuação ----------
  function acerto(valor, botao) {
    E.acertos++;
    E.total++;
    E.sequencia++;
    E.melhorSequencia = Math.max(E.melhorSequencia, E.sequencia);
    const bonus = valor >= 100 ? Math.min(E.sequencia - 1, 5) * 20 : 0;
    E.pontos += valor + bonus;
    atualizarPlacar(true);
    if (botao) {
      const r = botao.getBoundingClientRect();
      U.particulas(r.left + r.width / 2, r.top + r.height / 2);
    }
    if (E.sequencia >= 3 && valor >= 100) {
      U.som.combo();
      mostrarCombo();
    } else {
      U.som.acerto();
    }
    return bonus;
  }

  function erro(registro, q) {
    E.total++;
    E.sequencia = 0;
    if (registro) E.erros.push(registro);
    if (q) P.adicionarAoCaderno(q);
    atualizarPlacar(false);
    U.som.erro();
    const c = document.getElementById("cartao");
    if (c) { c.classList.remove("tremer"); void c.offsetWidth; c.classList.add("tremer"); }
  }

  function atualizarPlacar(ganhou) {
    const p = document.getElementById("pontos");
    const f = document.getElementById("fogo");
    if (p) {
      p.textContent = E.pontos;
      if (ganhou) { p.classList.remove("pulo"); void p.offsetWidth; p.classList.add("pulo"); }
    }
    if (f) {
      f.textContent = `🔥 ${E.sequencia}`;
      f.classList.toggle("ativo", E.sequencia >= 2);
    }
  }

  function mostrarCombo() {
    const c = document.getElementById("cartao");
    if (!c) return;
    const el = document.createElement("div");
    el.className = "combo-pop";
    const textos = { 3: "COMBO x3!", 5: "EM CHAMAS!", 7: "INCRÍVEL!", 10: "IMPARÁVEL!" };
    el.textContent = textos[E.sequencia] || `COMBO x${E.sequencia}!`;
    c.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }

  // ---------- coloque em ordem ----------
  const fraseOrdem = (partes, fim) => {
    const t = partes.join(" ") + (fim || "");
    return t.charAt(0).toUpperCase() + t.slice(1);
  };

  function mostrarOrdem() {
    const q = E.fila[E.idx];
    const area = document.getElementById("area-ordem");
    const escolhidas = [];          // índices de q.partesEmb, na ordem escolhida
    let primeira = true;
    const desenhar = (novaPos = -1) => {
      const livres = q.partesEmb.map((_, i) => i).filter(i => !escolhidas.includes(i));
      area.innerHTML = `
        <div class="ordem-linha" id="ordem-linha">
          ${escolhidas.length ? escolhidas.map((i, pos) => `<button class="chip-ordem escolhida ${pos === novaPos ? "nova" : ""}" data-pos="${pos}">${esc(q.partesEmb[i])}</button>`).join("") : `<span class="ordem-vazia">Toque nas palavras na ordem certa 👇</span>`}
          ${q.fim ? `<span class="ordem-fim">${esc(q.fim)}</span>` : ""}
        </div>
        <div class="ordem-banco ${primeira ? "entrando" : ""}">
          ${livres.map(i => `<button class="chip-ordem" data-i="${i}">${esc(q.partesEmb[i])}</button>`).join("")}
        </div>
        <button class="btn btn-primario btn-bloco" id="btn-conferir" ${livres.length ? "disabled" : ""}>Conferir ✓</button>`;
      area.querySelectorAll(".ordem-banco .chip-ordem").forEach(b => (b.onclick = () => { escolhidas.push(Number(b.dataset.i)); U.som.clique(); desenhar(escolhidas.length - 1); }));
      area.querySelectorAll(".ordem-linha .chip-ordem").forEach(b => (b.onclick = () => { escolhidas.splice(Number(b.dataset.pos), 1); desenhar(); }));
      const conferir = document.getElementById("btn-conferir");
      conferir.onclick = () => conferirOrdem(escolhidas.map(i => q.partesEmb[i]), conferir);
      if (!livres.length) conferir.focus({ preventScroll: true });
      primeira = false;
    };
    desenhar();
  }

  function conferirOrdem(resposta, botao) {
    if (E.respondida) return;
    E.respondida = true;
    const q = E.fila[E.idx];
    const area = document.getElementById("area-ordem");
    area.querySelectorAll("button").forEach(b => (b.disabled = true));
    const norm = a => a.join(" ").toLowerCase().replace(/\s+/g, " ").trim();
    const certa = fraseOrdem(q.partes, q.fim);
    const linha = document.getElementById("ordem-linha");
    botao.remove();
    if (norm(resposta) === norm(q.partes)) {
      linha.classList.add("certa");
      const bonus = acerto(100, linha);
      if (P.tirarDoCaderno(q.k)) E.cadernoLimpos++;
      feedback(true, `🎉 Acertou! <span class="ganho">+${100 + bonus}</span>${bonus ? ` <small>🔥 bônus de sequência</small>` : ""}`, q.exp || certa);
    } else {
      linha.classList.add("errada");
      erro({ p: q.p, certa, exp: q.exp }, q);
      feedback(false, `😅 Quase! O certo é: <b>${esc(certa)}</b>`, q.exp && q.exp !== certa ? q.exp : "");
    }
  }

  // ---------- múltipla escolha / V ou F ----------
  function responder(i, botao) {
    if (E.respondida) return;
    E.respondida = true;
    const q = E.fila[E.idx];
    const botoes = App.el.querySelectorAll(".opcao");
    botoes.forEach(b => (b.disabled = true));
    botoes[q.certa].classList.add("certa");
    const acertou = i === q.certa;

    if (acertou) {
      const bonus = acerto(100, botao);
      if (P.tirarDoCaderno(q.k)) E.cadernoLimpos++;
      if (E.modo === "relampago") return proximaRaio();
      feedback(true, `🎉 Acertou! <span class="ganho">+${100 + bonus}</span>${bonus ? ` <small>🔥 bônus de sequência</small>` : ""}`, q.exp);
    } else {
      botao.classList.add("errada");
      erro({ p: q.p, certa: q.opsEmb[q.certa], exp: q.exp }, q);
      if (E.modo === "relampago") {
        E.tempo = Math.max(0, E.tempo - 3);
        mostrarPenalidade();
        return proximaRaio();
      }
      feedback(false, `😅 Quase! A certa é: <b>${esc(q.opsEmb[q.certa])}</b>`, q.exp);
    }
  }

  function feedback(acertou, titulo, exp) {
    const fb = document.getElementById("feedback");
    const ultima = E.idx === E.fila.length - 1;
    fb.className = `feedback mostrar ${acertou ? "ok" : "erro"}`;
    fb.innerHTML = `
      <p class="fb-titulo">${titulo}</p>
      ${exp ? `<p class="fb-exp">💡 ${esc(exp)}</p>` : ""}
      <button class="btn btn-primario btn-bloco" id="btn-proxima">${ultima ? "Ver resultado 🏁" : "Próxima ➜"}</button>`;
    const btn = document.getElementById("btn-proxima");
    btn.onclick = proxima;
    btn.focus({ preventScroll: true });
    setTimeout(() => fb.scrollIntoView({ behavior: "smooth", block: "nearest" }), 50);
  }

  function proxima() {
    E.idx++;
    if (E.idx >= E.fila.length) terminar();
    else App.render("jogo");
  }

  // ---------- relâmpago ----------
  function contagem() {
    const ov = document.createElement("div");
    ov.className = "contagem";
    document.body.appendChild(ov);
    let n = 3;
    const passo = () => {
      if (!E) { ov.remove(); return; }
      if (n < 0) { ov.remove(); rodarRelogio(); return; }
      ov.innerHTML = `<span>${n > 0 ? n : "JÁ!"}</span>`;
      n > 0 ? U.som.tique() : U.som.combo();
      n--;
      setTimeout(passo, n < 0 ? 500 : 750);
    };
    passo();
  }

  function rodarRelogio() {
    pararRelogio();
    relogio = setInterval(() => {
      if (!E) return pararRelogio();
      E.tempo--;
      const t = document.getElementById("tempo");
      const tr = document.getElementById("trilha");
      if (t) t.textContent = E.tempo + "s";
      if (tr) { tr.style.width = (E.tempo / TEMPO_RAIO) * 100 + "%"; tr.classList.toggle("perigo", E.tempo <= 10); }
      if (E.tempo <= 10 && E.tempo > 0) U.som.tique();
      if (E.tempo <= 0) { pararRelogio(); terminar(); }
    }, 1000);
  }

  function mostrarPenalidade() {
    const t = document.getElementById("tempo");
    if (!t) return;
    t.textContent = E.tempo + "s";
    const el = document.createElement("span");
    el.className = "penalidade";
    el.textContent = "-3s";
    t.parentElement.appendChild(el);
    setTimeout(() => el.remove(), 900);
  }

  function proximaRaio() {
    setTimeout(() => {
      if (!E || E.modo !== "relampago") return;
      if (E.tempo <= 0) { pararRelogio(); return terminar(); }
      E.idx++;
      if (E.idx >= E.fila.length) {
        E.fila = U.embaralhar(E.pool).map(preparar);
        E.idx = 0;
      }
      App.render("jogo");
    }, 550);
  }

  // ---------- classificar ----------
  function mostrarItemSort() {
    const q = E.fila[E.idx];
    const area = document.getElementById("area-sort");
    const item = q.itensEmb[E.sortIdx];
    E.respondida = false;
    area.innerHTML = `
      <div class="sort-progresso">${q.itensEmb.map((_, i) => `<i class="${i < E.sortIdx ? "feito" : i === E.sortIdx ? "atual" : ""}"></i>`).join("")}</div>
      <div class="item-sort" id="item-sort">${esc(item[0])}</div>
      <div class="cats-sort">
        ${q.cats.map((c, i) => `<button class="opcao cat" data-i="${i}">${esc(c)}</button>`).join("")}
      </div>
      <p class="dica-sort" id="dica-sort" aria-live="polite"></p>`;
    area.querySelectorAll(".cat").forEach(b => (b.onclick = () => responderSort(Number(b.dataset.i), b)));
  }

  function responderSort(i, botao) {
    if (E.respondida) return;
    E.respondida = true;
    const q = E.fila[E.idx];
    const item = q.itensEmb[E.sortIdx];
    const botoes = App.el.querySelectorAll(".cat");
    botoes.forEach(b => (b.disabled = true));
    botoes[item[1]].classList.add("certa");
    const dica = document.getElementById("dica-sort");
    const card = document.getElementById("item-sort");

    if (i === item[1]) {
      E.sortAcertos++;
      acerto(40, botao);
      card.classList.add("certa");
      dica.innerHTML = `✅ Isso! ${esc(item[2] || "")}`;
    } else {
      botao.classList.add("errada");
      card.classList.add("errada");
      erro({ p: `${q.p} → ${item[0]}`, certa: q.cats[item[1]], exp: item[2] || "" });
      dica.innerHTML = `❌ É <b>${esc(q.cats[item[1]])}</b>. ${esc(item[2] || "")}`;
    }

    const ultimo = E.sortIdx === q.itensEmb.length - 1;
    const btn = document.createElement("button");
    btn.className = "btn btn-primario btn-bloco";
    btn.id = "btn-item";
    btn.textContent = ultimo ? "Terminar rodada ✔" : "Próximo item ➜";
    btn.onclick = () => {
      if (ultimo) {
        btn.remove();
        const nI = q.itensEmb.length;
        feedback(E.sortAcertos >= nI / 2,
          E.sortAcertos === nI ? `🌟 Perfeito! Acertou os ${nI}!` : `Você acertou ${E.sortAcertos} de ${nI}.`,
          q.exp);
      } else {
        E.sortIdx++;
        mostrarItemSort();
      }
    };
    dica.after(btn);
    btn.focus({ preventScroll: true });
  }

  // ---------- fim ----------
  function terminar() {
    pararRelogio();
    if (!E) return;
    const raio = E.modo === "relampago";
    const pct = E.total ? E.acertos / E.total : 0;
    let estrelas;
    if (raio) estrelas = E.acertos >= 20 ? 3 : E.acertos >= 12 ? 2 : E.acertos >= 6 ? 1 : 0;
    else estrelas = pct >= 0.9 ? 3 : pct >= 0.7 ? 2 : pct >= 0.5 ? 1 : 0;
    const res = P.registrarPartida({
      modo: E.modo, pontos: E.pontos, acertos: E.acertos, total: E.total, estrelas,
      melhorSequencia: E.melhorSequencia, chave: E.chave, unidadesIds: E.unidadesIds, cadernoLimpos: E.cadernoLimpos
    });
    const missao = E.tarefa ? Agenda.concluir(E.tarefa) : null;
    R = { ...E, estrelas, ...res, missao };
    E = null;
    App.aoSair = null;
    App.ir("fim", {}, { substituir: true });
  }

  Telas.fim = () => {
    if (!R) return App.render("inicio");
    const raio = R.modo === "relampago";
    const msgs = [
      "Continue treinando, você consegue! Releia o resumo e tente de novo. 💪",
      "Bom começo! Mais uma partida e você melhora. 📚",
      "Muito bem! Você está quase pronto pra prova! 👏",
      "INCRÍVEL! Você está craque nesse conteúdo! 🏆"
    ];
    U.som.fim();
    if (R.estrelas === 3) setTimeout(() => U.confete(), 300);

    const revisao = R.erros.length
      ? `<h3>📖 Revise o que você errou</h3>
         <p class="pequeno">As perguntas erradas foram guardadas no <b>Caderno de Erros</b>.</p>
         <ul class="lista-erros">${R.erros.map(e => `
           <li><p class="erro-p">${esc(e.p)}</p><p class="erro-r">✔ ${esc(e.certa)}</p>${e.exp ? `<p class="erro-exp">${esc(e.exp)}</p>` : ""}</li>`).join("")}
         </ul>`
      : `<p class="sem-erros">Nenhum erro! 🎯</p>`;

    App.el.innerHTML = `
      <section class="tela-fim" style="--cor:${esc(R.cor)}">
        <div class="topo-fim">${App.botaoSom()}</div>
        <div class="trofeu">${R.estrelas === 3 ? "🏆" : R.estrelas >= 1 ? "🎖️" : "📚"}</div>
        <h1>${esc(R.icone)} ${esc(R.titulo)}</h1>
        <div class="estrelas">${[0, 1, 2].map(i => `<span class="${i < R.estrelas ? "acesa" : ""}" style="animation-delay:${0.3 + i * 0.3}s">★</span>`).join("")}</div>
        <p class="mensagem">${msgs[R.estrelas]}</p>
        ${R.missao ? `<p class="missao-ok">✅ Missão do dia concluída!${R.missao.diaCompleto ? " Hoje está tudo feito! 🎉" : ""}</p>` : ""}
        <div class="placar-fim">
          <div><b class="contador" data-alvo="${R.pontos}">0</b><span>pontos</span></div>
          <div><b>${R.acertos}${raio ? "" : "/" + R.total}</b><span>acertos</span></div>
          <div><b>🔥 ${R.melhorSequencia}</b><span>melhor sequência</span></div>
        </div>
        ${R.novoRecorde ? `<p class="novo-recorde">🏆 NOVO RECORDE!</p>` : ""}
        <div class="cartao-xp">
          <div class="cx-topo"><span>Nível ${R.depois.nivel} · ${R.depois.titulo}</span><b>+${R.xpGanho} XP</b></div>
          <div class="barra-xp grande"><span id="barra-fim" style="width:${R.subiu ? 0 : R.antes.pct}%"></span></div>
          <small>${R.depois.falta} XP para o próximo nível</small>
        </div>
        <div class="botoes-fim">
          <button class="btn btn-primario btn-grande" id="btn-denovo">Jogar de novo 🔄</button>
          ${R.tarefa ? `<button class="btn btn-vidro" id="btn-agenda">📅 Voltar à agenda</button>` : ""}
          <button class="btn btn-vidro" id="btn-inicio">🏠 Início</button>
        </div>
        <div class="revisao">${revisao}</div>
      </section>`;
    App.ligar();

    const cont = App.el.querySelector(".contador");
    const alvo = R.pontos;
    const t0 = performance.now();
    const anim = t => {
      const p = Math.min(1, (t - t0) / 1000);
      cont.textContent = Math.round(alvo * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(anim);
    };
    requestAnimationFrame(anim);
    setTimeout(() => { const b = document.getElementById("barra-fim"); if (b) b.style.width = R.depois.pct + "%"; }, 400);
    if (R.subiu) setTimeout(() => {
      U.som.nivel();
      U.confete(80);
      U.modal({
        titulo: "",
        html: `<div class="subiu-nivel"><div class="sn-num">${R.depois.nivel}</div><h2>SUBIU DE NÍVEL!</h2><p>Agora você é <b>${R.depois.titulo}</b>!</p></div>`,
        botoes: [{ texto: "Bora! 🚀", valor: true, classe: "btn-primario" }]
      });
    }, 1200);

    const modo = R.modo;
    const uid = R.modo === "unidade" || (R.modo === "relampago" && R.chave && R.chave.startsWith("r:")) ? R.unidadesIds[0] : null;
    const opts = modo === "revisao" ? { uids: R.uids, titulo: R.titulo } : uid ? { uid } : {};
    document.getElementById("btn-denovo").onclick = () => iniciarModo(modo, opts);
    const ba = document.getElementById("btn-agenda");
    if (ba) ba.onclick = () => App.ir("agenda", { dia: R.tarefa.data }, { substituir: true });
    document.getElementById("btn-inicio").onclick = () => App.ir("inicio", {}, { substituir: true });
  };

  // Teclado (computador): 1–5 respondem, Enter avança.
  document.addEventListener("keydown", e => {
    if (document.body.dataset.tela !== "jogo" || document.querySelector(".modal-fundo")) return;
    if (e.key === "Enter") {
      const b = document.getElementById("btn-proxima") || document.getElementById("btn-item") || document.querySelector("#btn-conferir:not([disabled])");
      if (b && document.activeElement !== b) { e.preventDefault(); b.click(); }
      return;
    }
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= 5) {
      const ops = App.el.querySelectorAll(".opcao:not([disabled])");
      if (ops[n - 1]) ops[n - 1].click();
    }
  });

  return { iniciarModo };
})();
