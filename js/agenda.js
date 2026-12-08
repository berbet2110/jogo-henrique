// Agenda de estudos: provas, rotina da semana e dias marcados.
// Cada dia o app monta as "missões": um pedaço do resumo para ler + perguntas para treinar.
const Agenda = (() => {
  const DIAS_CURTO = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  const DIAS_LONGO = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
  const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  const TIPOS = {
    prova: { icone: "🎓", nome: "Prova ou teste", desc: "O app divide o conteúdo até o dia da prova. Na véspera, revisão geral." },
    semana: { icone: "🔁", nome: "Toda semana", desc: "Nos dias escolhidos, um conteúdo por dia, revezando." },
    dia: { icone: "📌", nome: "Um dia só", desc: "Estudar estes conteúdos num dia marcado." }
  };

  // ---------- datas (sempre "AAAA-MM-DD", horário local) ----------
  const hoje = () => U.dataHoje();
  const partes = d => d.split("-").map(Number);
  const utc = d => { const [a, m, dd] = partes(d); return Date.UTC(a, m - 1, dd); };
  const iso = t => new Date(t).toISOString().slice(0, 10);
  const somar = (d, n) => iso(utc(d) + n * 86400000);
  const diff = (a, b) => Math.round((utc(b) - utc(a)) / 86400000); // dias de a até b
  const diaSemana = d => new Date(utc(d)).getUTCDay();
  const nomeDia = d => {
    const [, m, dd] = partes(d);
    const n = diff(hoje(), d);
    const rel = n === 0 ? "Hoje · " : n === 1 ? "Amanhã · " : n === -1 ? "Ontem · " : "";
    return `${rel}${DIAS_LONGO[diaSemana(d)]}, ${dd} de ${MESES[m - 1]}`;
  };
  const dataCurta = d => { const [, m, dd] = partes(d); return `${dd}/${String(m).padStart(2, "0")}`; };

  // ---------- dados ----------
  const lista = () => Armazem.ler("agenda", []);
  const salvarLista = l => Armazem.gravar("agenda", l);
  const feitos = () => Armazem.ler("agendaFeito", {});
  const porId = id => lista().find(e => e.id === id);
  const unidadesDe = e => (e.unidades || []).map(C.porId).filter(Boolean);

  function salvar(entrada) {
    const l = lista();
    const i = l.findIndex(e => e.id === entrada.id);
    if (i >= 0) l[i] = entrada; else l.push(entrada);
    salvarLista(l);
  }
  function apagar(id) { salvarLista(lista().filter(e => e.id !== id)); }

  // Divide o resumo nas partes "## ..." (cada dia, uma parte).
  function secoes(u) {
    const linhas = String(u.resumo || "").split("\n");
    const out = [];
    let atual = null;
    for (const l of linhas) {
      if (/^##\s/.test(l)) { atual = { titulo: l.replace(/^##\s*/, ""), linhas: [l] }; out.push(atual); }
      else if (atual) atual.linhas.push(l);
    }
    if (!out.length && u.resumo && u.resumo.trim()) return [{ titulo: u.titulo, texto: u.resumo }];
    return out.map(s => ({ titulo: s.titulo, texto: s.linhas.join("\n") }));
  }

  const tarefaEstudo = (e, u, n, dia, inteira = false) => {
    const sec = secoes(u);
    if (inteira && u.resumo) return { key: `${e.id}:${u.id}`, tipo: "estudo", entrada: e, uid: u.id, secao: -1, secTitulo: "Resumo completo", data: dia };
    const idx = sec.length ? Math.floor(n / Math.max(1, unidadesDe(e).length)) % sec.length : -2;
    return { key: `${e.id}:${u.id}`, tipo: "estudo", entrada: e, uid: u.id, secao: idx, secTitulo: idx >= 0 ? sec[idx].titulo : "", data: dia };
  };

  // Missões de um dia.
  function tarefasDo(dia) {
    const out = [];
    for (const e of lista()) {
      const us = unidadesDe(e);
      const inicio = e.inicio || hoje();
      if (e.tipo === "dia") {
        if (dia !== e.data) continue;
        us.forEach(u => out.push(tarefaEstudo(e, u, 0, dia, true)));
        if (!us.length) out.push({ key: `${e.id}:nota`, tipo: "nota", entrada: e, data: dia });
      } else if (e.tipo === "semana") {
        const dias = e.dias || [];
        if (dia < inicio || !dias.includes(diaSemana(dia))) continue;
        let k = 0;
        for (let d = inicio; d < dia; d = somar(d, 1)) if (dias.includes(diaSemana(d))) k++;
        if (us.length) out.push(tarefaEstudo(e, us[k % us.length], k, dia));
        else out.push({ key: `${e.id}:nota`, tipo: "nota", entrada: e, data: dia });
      } else if (e.tipo === "prova") {
        if (!e.data || dia > e.data) continue;
        if (dia === e.data) {
          out.push({ key: `${e.id}:dia`, tipo: us.length ? "revisao" : "nota", entrada: e, uids: us.map(u => u.id), data: dia, diaProva: true });
          continue;
        }
        const ini = inicio < e.data ? inicio : dia;
        if (dia < ini) continue;
        if (dia === somar(e.data, -1) && us.length) {
          out.push({ key: `${e.id}:rev`, tipo: "revisao", entrada: e, uids: us.map(u => u.id), data: dia });
        } else if (us.length) {
          const i = diff(ini, dia);
          out.push(tarefaEstudo(e, us[i % us.length], i, dia));
        } else {
          out.push({ key: `${e.id}:nota`, tipo: "nota", entrada: e, data: dia });
        }
      }
    }
    return out;
  }

  const estaFeita = t => (feitos()[t.data] || []).includes(t.key);

  function marcar(t, valor = true) {
    const f = feitos();
    const l = new Set(f[t.data] || []);
    valor ? l.add(t.key) : l.delete(t.key);
    f[t.data] = [...l];
    // guarda só os últimos 400 dias
    Object.keys(f).sort().slice(0, -400).forEach(k => delete f[k]);
    Armazem.gravar("agendaFeito", f);
  }

  const diaCompleto = dia => { const ts = tarefasDo(dia); return ts.length > 0 && ts.every(estaFeita); };

  // Dias seguidos com tudo feito (dias sem missão não quebram a sequência).
  function sequencia() {
    let n = 0;
    let d = hoje();
    if (!diaCompleto(d)) d = somar(d, -1);
    for (let i = 0; i < 400; i++, d = somar(d, -1)) {
      const ts = tarefasDo(d);
      if (!ts.length) continue;
      if (ts.every(estaFeita)) n++; else break;
    }
    return n;
  }

  // Chamado pelo jogo (ou pelo botão "Feito"). Devolve o que aconteceu.
  function concluir(ref) {
    const t = tarefasDo(ref.data).find(x => x.key === ref.key);
    if (!t) return null;
    const ja = estaFeita(t);
    marcar(t, true);
    const completo = diaCompleto(t.data);
    if (!ja && completo) {
      P.desbloquear("agenda1");
      if (sequencia() >= 5) P.desbloquear("agenda5");
    }
    return { diaCompleto: completo && !ja };
  }

  const proximasProvas = () => lista()
    .filter(e => e.tipo === "prova" && e.data && e.data >= hoje())
    .sort((a, b) => a.data.localeCompare(b.data));

  const falta = d => { const n = diff(hoje(), d); return n === 0 ? "é hoje!" : n === 1 ? "é amanhã!" : `faltam ${n} dias`; };

  // ---------- pedaços de tela ----------
  function tarefaHTML(t, { compacta = false } = {}) {
    const e = t.entrada;
    const feita = estaFeita(t);
    const ref = esc(JSON.stringify({ data: t.data, key: t.key }));
    let icone, titulo, sub, botoes;
    if (t.tipo === "estudo") {
      const u = C.porId(t.uid);
      const nP = C.qtdPerguntas(u);
      icone = u.icone;
      titulo = u.titulo;
      sub = t.secTitulo ? `Hoje: ${esc(t.secTitulo)}` : "Leia o resumo e treine";
      botoes = `
        <button class="btn btn-vidro btn-peq" data-estudar='${esc(JSON.stringify({ uid: u.id, secao: t.secao, data: t.data, key: t.key }))}'>📖 Estudar</button>
        ${nP ? `<button class="btn btn-primario btn-peq" data-treinar='${esc(JSON.stringify({ uid: u.id, data: t.data, key: t.key }))}'>🎮 Treinar</button>`
             : `<button class="btn btn-primario btn-peq" data-feito='${ref}'>${feita ? "↩️ Desmarcar" : "✔ Feito"}</button>`}`;
      return item(u.cor);
    }
    if (t.tipo === "revisao") {
      icone = "🎓";
      titulo = t.diaProva ? `Dia da prova: ${esc(e.titulo)}` : `Revisão geral: ${esc(e.titulo)}`;
      sub = t.diaProva ? "Uma revisão rápida antes da prova. Boa sorte! 🍀" : "Véspera da prova: todas as unidades misturadas";
      botoes = `<button class="btn btn-primario btn-peq" data-revisao='${esc(JSON.stringify({ uids: t.uids, titulo: e.titulo, data: t.data, key: t.key }))}'>🎓 Fazer revisão</button>`;
      return item("#7c5cff", true);
    }
    icone = TIPOS[e.tipo].icone;
    titulo = esc(e.titulo);
    sub = e.nota ? esc(e.nota) : "Marque quando terminar";
    botoes = `<button class="btn btn-primario btn-peq" data-feito='${ref}'>${feita ? "↩️ Desmarcar" : "✔ Feito"}</button>`;
    return item("#ffc61a", true);

    function item(cor, tituloPronto = false) {
      return `
        <div class="missao ${feita ? "feita" : ""} ${compacta ? "compacta" : ""}" style="--cor:${esc(cor)}">
          <div class="missao-icone">${feita ? "✅" : esc(icone)}</div>
          <div class="missao-info">
            <b>${tituloPronto ? titulo : esc(titulo)}</b>
            <small>${sub}</small>
            ${!compacta && e.nota && t.tipo !== "nota" ? `<small class="missao-nota">📝 ${esc(e.nota)}</small>` : ""}
            ${!compacta ? `<small class="missao-origem">${TIPOS[e.tipo].icone} ${esc(e.titulo)}${e.tipo === "prova" && e.data ? ` · prova em ${dataCurta(e.data)}` : ""}</small>` : ""}
          </div>
          <div class="missao-acoes">${botoes}</div>
        </div>`;
    }
  }

  function ligarTarefas(raiz, aoMudar) {
    const pegar = b => JSON.parse(b.getAttribute(b.hasAttribute("data-estudar") ? "data-estudar" : b.hasAttribute("data-treinar") ? "data-treinar" : b.hasAttribute("data-revisao") ? "data-revisao" : "data-feito"));
    raiz.querySelectorAll("[data-estudar]").forEach(b => (b.onclick = () => { U.som.clique(); App.ir("estudo", pegar(b)); }));
    raiz.querySelectorAll("[data-treinar]").forEach(b => (b.onclick = () => {
      U.som.clique();
      const r = pegar(b);
      Jogo.iniciarModo("unidade", { uid: r.uid, tarefa: { data: r.data, key: r.key } });
    }));
    raiz.querySelectorAll("[data-revisao]").forEach(b => (b.onclick = () => {
      U.som.clique();
      const r = pegar(b);
      Jogo.iniciarModo("revisao", { uids: r.uids, titulo: r.titulo, tarefa: { data: r.data, key: r.key } });
    }));
    raiz.querySelectorAll("[data-feito]").forEach(b => (b.onclick = () => {
      const r = pegar(b);
      const t = tarefasDo(r.data).find(x => x.key === r.key);
      if (!t) return;
      if (estaFeita(t)) { marcar(t, false); U.som.clique(); }
      else {
        const res = concluir(r);
        U.som.acerto();
        if (res && res.diaCompleto) { U.confete(60); U.toast("Tudo feito por hoje! 🎉", "✅"); }
      }
      if (aoMudar) aoMudar(); else App.render(document.body.dataset.tela, history.state?.params || {});
    }));
  }

  // Cartão "Estudo de hoje" da tela inicial.
  function cartaoHoje() {
    const l = lista();
    if (!l.length) {
      return `
        <section class="cartao-hoje vazio-hoje" data-ir="agenda">
          <div class="ch-topo"><span class="ch-tag">📅 AGENDA DE ESTUDOS</span></div>
          <p>Coloque suas provas e os dias de estudo. O app monta o <b>estudo de cada dia</b> para você! ✨</p>
          <button class="btn btn-vidro btn-bloco">Montar minha agenda ›</button>
        </section>`;
    }
    const d = hoje();
    const ts = tarefasDo(d);
    const nFeitas = ts.filter(estaFeita).length;
    const seq = sequencia();
    const prox = proximasProvas()[0];
    const linhaProva = prox ? `<p class="ch-prova">🎓 <b>${esc(prox.titulo)}</b> ${falta(prox.data)}</p>` : "";
    if (!ts.length) {
      return `
        <section class="cartao-hoje">
          <div class="ch-topo"><span class="ch-tag">📅 HOJE</span>${seq ? `<span class="ch-seq">🔥 ${seq} ${seq === 1 ? "dia" : "dias"}</span>` : ""}</div>
          <p>Nada marcado para hoje. Dia livre! 😎</p>
          ${linhaProva}
          <button class="link" data-ir="agenda">Ver agenda ›</button>
        </section>`;
    }
    return `
      <section class="cartao-hoje ${nFeitas === ts.length ? "completo" : ""}">
        <div class="ch-topo">
          <span class="ch-tag">📅 ESTUDO DE HOJE</span>
          ${seq ? `<span class="ch-seq">🔥 ${seq} ${seq === 1 ? "dia" : "dias"}</span>` : ""}
        </div>
        <div class="ch-progresso"><span style="width:${(nFeitas / ts.length) * 100}%"></span></div>
        <p class="ch-conta">${nFeitas === ts.length ? "Tudo feito por hoje! 🎉" : `${nFeitas} de ${ts.length} ${ts.length === 1 ? "missão feita" : "missões feitas"}`}</p>
        <div class="lista-missoes">${ts.map(t => tarefaHTML(t, { compacta: true })).join("")}</div>
        ${linhaProva}
        <button class="link" data-ir="agenda">Ver agenda ›</button>
      </section>`;
  }

  // ---------- TELA: AGENDA ----------
  Telas.agenda = ({ mes, dia } = {}) => {
    dia = dia || hoje();
    mes = mes || dia.slice(0, 7);
    const [ano, m] = partes(mes + "-01");
    const primeiro = `${mes}-01`;
    const nDias = new Date(ano, m, 0).getDate();
    const vazios = diaSemana(primeiro);
    const provasPorDia = {};
    lista().filter(e => e.tipo === "prova" && e.data).forEach(e => { (provasPorDia[e.data] = provasPorDia[e.data] || []).push(e); });

    let celulas = "";
    for (let i = 0; i < vazios; i++) celulas += `<span class="cal-vazio"></span>`;
    for (let n = 1; n <= nDias; n++) {
      const d = `${mes}-${String(n).padStart(2, "0")}`;
      const ts = tarefasDo(d);
      const feitas = ts.filter(estaFeita).length;
      const passado = d < hoje();
      const cls = [
        d === hoje() ? "hoje" : "",
        d === dia ? "escolhido" : "",
        ts.length && feitas === ts.length ? "completo" : "",
        ts.length && passado && feitas < ts.length ? "atrasado" : "",
        provasPorDia[d] ? "dia-prova" : ""
      ].join(" ");
      const pontos = ts.slice(0, 4).map(t => {
        const cor = t.tipo === "estudo" ? C.porId(t.uid).cor : t.tipo === "revisao" ? "#7c5cff" : "#ffc61a";
        return `<i style="background:${esc(cor)}"></i>`;
      }).join("");
      celulas += `<button class="cal-dia ${cls}" data-dia="${d}"><span>${n}</span>${provasPorDia[d] ? `<span class="cal-prova">🎓</span>` : ""}<span class="cal-pontos">${pontos}</span></button>`;
    }

    const ts = tarefasDo(dia);
    const provas = proximasProvas();
    const mesAnt = iso(Date.UTC(ano, m - 2, 1)).slice(0, 7);
    const mesProx = iso(Date.UTC(ano, m, 1)).slice(0, 7);
    const l = lista();

    App.el.innerHTML = `
      ${App.topo("📅 Agenda")}
      ${provas.length ? `
        <div class="provas-chegando">
          ${provas.slice(0, 4).map(e => `
            <button class="prova-chip" data-dia-ir="${e.data}">
              <b>🎓 ${esc(e.titulo)}</b><small>${dataCurta(e.data)} · ${falta(e.data)}</small>
            </button>`).join("")}
        </div>` : ""}

      <section class="cartao-vidro calendario">
        <div class="cal-topo">
          <button class="btn-icone" data-mes="${mesAnt}" aria-label="Mês anterior">‹</button>
          <h3>${MESES[m - 1]} ${ano}</h3>
          <button class="btn-icone" data-mes="${mesProx}" aria-label="Próximo mês">›</button>
        </div>
        <div class="cal-grade">
          ${DIAS_CURTO.map(x => `<span class="cal-sem">${x}</span>`).join("")}
          ${celulas}
        </div>
        <div class="cal-legenda"><span><i class="lg-hoje"></i> hoje</span><span><i class="lg-ok"></i> tudo feito</span><span><i class="lg-atraso"></i> ficou pendente</span><span>🎓 prova</span></div>
      </section>

      <section>
        <div class="secao-topo">
          <h3>${nomeDia(dia)}</h3>
          ${dia !== hoje() ? `<button class="link" data-dia-ir="${hoje()}">Ir para hoje</button>` : ""}
        </div>
        <div class="lista-missoes">
          ${ts.length ? ts.map(t => tarefaHTML(t)).join("") : `<div class="vazio">Nada marcado para este dia.</div>`}
        </div>
      </section>

      <section>
        <div class="secao-topo">
          <h3>Minha agenda</h3>
          <button class="btn btn-primario btn-peq" data-ir="agenda-item" data-params='${esc(JSON.stringify({ dia }))}'>➕ Adicionar</button>
        </div>
        <div class="lista-entradas">
          ${l.length ? l.slice().sort((a, b) => (a.data || "9").localeCompare(b.data || "9")).map(e => {
            const us = unidadesDe(e);
            const quando = e.tipo === "semana" ? (e.dias || []).slice().sort().map(x => DIAS_CURTO[x]).join(", ")
              : e.data ? `${dataCurta(e.data)}${e.tipo === "prova" && e.data >= hoje() ? ` · ${falta(e.data)}` : e.data < hoje() ? " · já passou" : ""}` : "";
            return `
              <div class="entrada ${e.data && e.data < hoje() && e.tipo !== "semana" ? "passada" : ""}">
                <span class="entrada-icone">${TIPOS[e.tipo].icone}</span>
                <div class="entrada-info">
                  <b>${esc(e.titulo)}</b>
                  <small>${TIPOS[e.tipo].nome} · ${quando}</small>
                  <small>${us.length ? us.map(u => `${esc(u.icone)} ${esc(u.titulo)}`).join(" · ") : esc(e.nota || "")}</small>
                </div>
                <button class="btn-icone peq" data-ir="agenda-item" data-params='${esc(JSON.stringify({ id: e.id }))}' title="Editar">✏️</button>
              </div>`;
          }).join("") : `<div class="vazio">Sua agenda está vazia. Toque em <b>➕ Adicionar</b> e coloque sua próxima prova!</div>`}
        </div>
      </section>`;
    App.ligar();
    ligarTarefas(App.el, () => App.render("agenda", { mes, dia }));
    App.el.querySelectorAll("[data-dia]").forEach(b => (b.onclick = () => { U.som.clique(); App.ir("agenda", { mes, dia: b.dataset.dia }, { substituir: true }); }));
    App.el.querySelectorAll("[data-dia-ir]").forEach(b => (b.onclick = () => { U.som.clique(); const d = b.dataset.diaIr; App.ir("agenda", { mes: d.slice(0, 7), dia: d }, { substituir: true }); }));
    App.el.querySelectorAll("[data-mes]").forEach(b => (b.onclick = () => {
      U.som.clique();
      const nm = b.dataset.mes;
      App.ir("agenda", { mes: nm, dia: nm === hoje().slice(0, 7) ? hoje() : `${nm}-01` }, { substituir: true });
    }));
  };

  // ---------- TELA: ADICIONAR / EDITAR ----------
  Telas["agenda-item"] = ({ id, dia } = {}) => {
    const orig = id ? porId(id) : null;
    const e = orig ? JSON.parse(JSON.stringify(orig)) : {
      id: U.novoId("ag"), tipo: "prova", titulo: "", data: dia && dia >= hoje() ? dia : somar(hoje(), 7),
      dias: [1, 3], unidades: [], nota: "", inicio: hoje()
    };
    const anoPerfil = P.perfil().ano;
    const todas = C.visiveis().slice().sort((a, b) => a.ano - b.ano || a.materia.localeCompare(b.materia) || a.titulo.localeCompare(b.titulo));
    const anos = [...new Set(todas.map(u => u.ano))];
    let filtro = anos.includes(anoPerfil) ? anoPerfil : "todos";
    if (e.unidades.length) {
      const anosSel = [...new Set(e.unidades.map(C.porId).filter(Boolean).map(u => u.ano))];
      if (anosSel.length !== 1 || !anos.includes(anosSel[0])) filtro = "todos"; else filtro = anosSel[0];
    }

    const lerCampos = () => {
      const r = App.el;
      e.titulo = r.querySelector("#ag-titulo").value.trim();
      const dataEl = r.querySelector("#ag-data");
      if (dataEl) e.data = dataEl.value;
      e.dias = [...r.querySelectorAll("[data-sem]:checked")].map(x => Number(x.dataset.sem));
      e.nota = r.querySelector("#ag-nota").value.trim();
    };

    const desenhar = () => {
      const grupos = {};
      todas.filter(u => filtro === "todos" || u.ano === filtro).forEach(u => {
        const k = `${nomeAno(u.ano)} · ${u.materia}`;
        (grupos[k] = grupos[k] || []).push(u);
      });
      App.el.innerHTML = `
        ${App.topo(orig ? "✏️ Editar" : "➕ Na agenda")}
        <div class="cartao-vidro form">
          <div class="rotulo">O que é?</div>
          <div class="tipos-agenda">
            ${Object.entries(TIPOS).map(([k, t]) => `
              <button class="tipo-ag ${e.tipo === k ? "ativo" : ""}" data-tipo="${k}">
                <span>${t.icone}</span><b>${t.nome}</b>
              </button>`).join("")}
          </div>
          <p class="pequeno">${TIPOS[e.tipo].desc}</p>
          <label>Nome<input id="ag-titulo" value="${esc(e.titulo)}" placeholder="${e.tipo === "prova" ? "Ex.: Prova de Inglês" : e.tipo === "semana" ? "Ex.: Treino de Inglês" : "Ex.: Estudar para o trabalho"}" maxlength="60"></label>
          ${e.tipo === "semana"
            ? `<div class="rotulo">Quais dias?</div>
               <div class="dias-semana">${DIAS_CURTO.map((x, i) => `<label class="dia-sem"><input type="checkbox" data-sem="${i}" ${e.dias.includes(i) ? "checked" : ""}><span>${x}</span></label>`).join("")}</div>`
            : `<label>${e.tipo === "prova" ? "Dia da prova" : "Dia"}<input type="date" id="ag-data" value="${esc(e.data || "")}"></label>`}
        </div>

        <div class="cartao-vidro">
          <h3>📚 Conteúdos</h3>
          <p>Marque o que vai estudar. Pode ser de qualquer ano e matéria.</p>
          <div class="filtro-anos">
            <button class="chip-filtro ${filtro === "todos" ? "ativo" : ""}" data-filtro="todos">Todos</button>
            ${anos.map(a => `<button class="chip-filtro ${filtro === a ? "ativo" : ""}" data-filtro="${a}">${nomeAno(a)}</button>`).join("")}
          </div>
          <div class="escolha-unidades">
            ${Object.entries(grupos).map(([g, us]) => `
              <div class="grupo-escolha">
                <div class="ge-titulo">${esc(g)}</div>
                ${us.map(u => `
                  <label class="ge-item" style="--cor:${esc(u.cor)}">
                    <input type="checkbox" data-uni="${esc(u.id)}" ${e.unidades.includes(u.id) ? "checked" : ""}>
                    <span class="ge-icone">${esc(u.icone)}</span>
                    <span>${esc(u.titulo)}<small>${C.qtdPerguntas(u)} perguntas · ${secoes(u).length} partes de resumo</small></span>
                  </label>`).join("")}
              </div>`).join("") || `<div class="vazio">Nenhum conteúdo deste ano ainda. Coloque pela ⚙️ Área de Conteúdo.</div>`}
          </div>
          <p class="pequeno">${e.unidades.length} ${e.unidades.length === 1 ? "conteúdo escolhido" : "conteúdos escolhidos"}. Não achou o que precisa? Adicione pela <b>⚙️ Área de Conteúdo</b> ou escreva no campo abaixo.</p>
        </div>

        <div class="cartao-vidro form">
          <label>📝 Anotação (opcional)<textarea id="ag-nota" rows="2" placeholder="Ex.: páginas 50 a 61, trazer o caderno">${esc(e.nota || "")}</textarea></label>
        </div>

        <div class="barra-salvar ${orig ? "tres" : ""}">
          ${orig ? `<button class="btn btn-perigo" id="ag-apagar">🗑️</button>` : ""}
          <button class="btn btn-vidro" id="ag-cancelar">Cancelar</button>
          <button class="btn btn-primario" id="ag-salvar">Salvar ✔</button>
        </div>`;
      App.ligar();
      App.el.querySelectorAll("[data-tipo]").forEach(b => (b.onclick = () => { lerCampos(); e.tipo = b.dataset.tipo; if (e.tipo !== "semana" && !e.data) e.data = somar(hoje(), 7); U.som.clique(); desenhar(); }));
      App.el.querySelectorAll("[data-filtro]").forEach(b => (b.onclick = () => { lerCampos(); filtro = b.dataset.filtro === "todos" ? "todos" : Number(b.dataset.filtro); desenhar(); }));
      App.el.querySelectorAll("[data-uni]").forEach(c => (c.onchange = () => {
        const s = new Set(e.unidades);
        c.checked ? s.add(c.dataset.uni) : s.delete(c.dataset.uni);
        e.unidades = [...s];
        lerCampos();
        desenhar();
      }));
      document.getElementById("ag-cancelar").onclick = () => App.voltar();
      const ap = document.getElementById("ag-apagar");
      if (ap) ap.onclick = async () => {
        if (await U.confirmar(`Tirar “${esc(orig.titulo)}” da agenda?`, "Tirar", "Cancelar", true)) {
          apagar(orig.id);
          U.toast("Tirado da agenda.", "🗑️");
          App.voltar();
        }
      };
      document.getElementById("ag-salvar").onclick = () => {
        lerCampos();
        const us = e.unidades.map(C.porId).filter(Boolean);
        if (e.tipo !== "semana" && !e.data) return U.toast("Escolha o dia.", "☝️");
        if (e.tipo === "semana" && !e.dias.length) return U.toast("Marque pelo menos um dia da semana.", "☝️");
        if (!us.length && !e.nota) return U.toast("Marque um conteúdo ou escreva uma anotação.", "☝️");
        if (e.tipo === "prova" && e.data < hoje() && !orig) return U.toast("Essa data já passou.", "☝️");
        if (!e.titulo) e.titulo = us.length === 1 ? us[0].titulo : us.length ? `${TIPOS[e.tipo].nome}: ${[...new Set(us.map(u => u.materia))].join(" e ")}` : TIPOS[e.tipo].nome;
        if (orig && orig.tipo !== e.tipo) e.inicio = hoje();
        if (!e.inicio) e.inicio = hoje();
        // Prova: o plano começa hoje (ou no dia em que foi criada, se ainda não passou).
        salvar(e);
        U.som.acerto();
        U.toast(orig ? "Agenda atualizada!" : "Colocado na agenda! 📅", "✅");
        const d = e.tipo === "semana" ? hoje() : (e.data < hoje() ? e.data : hoje());
        App.ir("agenda", { dia: d, mes: d.slice(0, 7) }, { substituir: true });
      };
    };
    desenhar();
  };

  // ---------- TELA: ESTUDO DO DIA ----------
  Telas.estudo = ({ uid, secao, data, key }) => {
    const u = C.porId(uid);
    if (!u) return App.render("agenda");
    const sec = secoes(u);
    const s = secao === -1 && u.resumo ? { texto: u.resumo, inteiro: true } : (sec[secao] || sec[0]);
    const nP = C.qtdPerguntas(u);
    const fotos = u.fotos || [];
    const t = tarefasDo(data).find(x => x.key === key);
    const feita = t && estaFeita(t);
    App.el.innerHTML = `
      ${App.topo("📖 Estudo do dia")}
      <section class="hero-unidade" style="--cor:${esc(u.cor)}">
        <div class="hu-icone">${esc(u.icone)}</div>
        <div>
          <p class="hu-meta">${esc(u.materia)} · ${nomeAno(u.ano)}</p>
          <h2>${esc(u.titulo)}</h2>
          <p class="hu-desc">${s ? (s.inteiro ? "Resumo completo" : `Parte ${sec.indexOf(s) + 1} de ${sec.length}`) : "Sem resumo"} · ${nomeDia(data)}</p>
        </div>
      </section>
      <div class="aba-corpo" style="--cor:${esc(u.cor)}">
        ${s ? `<article class="resumo">${U.md(s.texto)}</article>` : `<div class="vazio">Esta unidade ainda não tem resumo. Veja as fotos do livro ou treine direto.</div>`}
        <div class="passos-estudo">
          <p class="pequeno">1️⃣ Leia com calma · 2️⃣ ${fotos.length ? "Confira as fotos do livro · 3️⃣ " : ""}Treine com as perguntas</p>
          ${fotos.length ? `<button class="btn btn-vidro btn-bloco" id="es-fotos">📷 Fotos do livro (${fotos.length})</button>` : ""}
          ${nP
            ? `<button class="btn btn-primario btn-grande btn-bloco" id="es-treinar">🎮 Agora treine! (10 perguntas)</button>`
            : `<button class="btn btn-primario btn-grande btn-bloco" id="es-feito" ${feita ? "disabled" : ""}>${feita ? "✅ Estudado!" : "✔ Terminei de estudar"}</button>`}
          <button class="btn btn-vidro btn-bloco" data-ir="unidade" data-params='${esc(JSON.stringify({ id: u.id }))}'>Ver o resumo inteiro</button>
        </div>
        ${feita ? `<p class="missao-ok">✅ Missão de ${data === hoje() ? "hoje" : dataCurta(data)} já feita. Pode treinar de novo se quiser!</p>` : ""}
      </div>`;
    App.ligar();
    const bf = document.getElementById("es-fotos");
    if (bf) bf.onclick = () => abrirFotos(fotos, 0);
    const bt = document.getElementById("es-treinar");
    if (bt) bt.onclick = () => Jogo.iniciarModo("unidade", { uid, tarefa: { data, key } });
    const bk = document.getElementById("es-feito");
    if (bk) bk.onclick = () => {
      const r = concluir({ data, key });
      U.som.acerto();
      if (r && r.diaCompleto) { U.confete(60); U.toast("Tudo feito por hoje! 🎉", "✅"); }
      App.render("estudo", { uid, secao, data, key });
    };
  };

  return { tarefasDo, concluir, cartaoHoje, ligarTarefas, sequencia, secoes, lista, salvar, apagar };
})();
