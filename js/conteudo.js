// Conteúdo: unidades (base + importadas/criadas), seleção "Na prova",
// e as telas da Área de Conteúdo (importar, criar, editar, backup).
const C = (() => {
  let unidades = [];

  async function carregar() {
    const extras = await Armazem.listarUnidades();
    const mapa = new Map(CONTEUDO_BASE.unidades.map(u => [u.id, { ...u, origem: "base" }]));
    for (const u of extras) {
      const ehBase = mapa.has(u.id) && CONTEUDO_BASE.unidades.some(b => b.id === u.id);
      mapa.set(u.id, { ...u, origem: ehBase ? "base-editada" : (u.origem === "importada" ? "importada" : "criada") });
    }
    unidades = [...mapa.values()];
    return unidades;
  }

  const todas = () => unidades;
  const porId = id => unidades.find(u => u.id === id);
  const ocultas = () => Armazem.ler("ocultas", []);
  const visiveis = () => unidades.filter(u => !ocultas().includes(u.id));

  function alternarOculta(id) {
    const o = new Set(ocultas());
    o.has(id) ? o.delete(id) : o.add(id);
    Armazem.gravar("ocultas", [...o]);
  }

  function idsSelecionados() {
    const s = Armazem.ler("selecionadas", null);
    if (s) return s;
    const ano = P.perfil().ano;
    return unidades.filter(u => u.ano === ano).map(u => u.id);
  }
  const selecionadas = () => { const ids = idsSelecionados(); return visiveis().filter(u => ids.includes(u.id)); };
  const estaSelecionada = id => idsSelecionados().includes(id);
  const definirSelecao = ids => Armazem.gravar("selecionadas", ids);
  function alternarSelecao(id, valor) {
    const s = new Set(idsSelecionados());
    const ligar = valor === undefined ? !s.has(id) : valor;
    ligar ? s.add(id) : s.delete(id);
    definirSelecao([...s]);
  }

  const anos = () => [...new Set(visiveis().map(u => u.ano))].sort((a, b) => a - b);

  // Perguntas da unidade; se não tiver nenhuma, gera a partir do resumo.
  const listaPerguntas = u => ((u.perguntas && u.perguntas.length) ? u.perguntas : Gerador.gerar(u.resumo));
  const qtdPerguntas = u => listaPerguntas(u).length;
  const perguntasAutomaticas = u => !(u.perguntas && u.perguntas.length) && qtdPerguntas(u) > 0;

  function perguntasDe(u) {
    return listaPerguntas(u).map(q => ({
      ...q, uid: u.id, unidade: u.titulo, cor: u.cor, icone: u.icone,
      k: U.hash(u.id + "|" + q.p)
    }));
  }

  return {
    carregar, todas, porId, ocultas, visiveis, alternarOculta,
    selecionadas, estaSelecionada, definirSelecao, alternarSelecao, anos, perguntasDe,
    qtdPerguntas, perguntasAutomaticas
  };
})();

// ---------- validação de pacotes ----------
const CORES = ["#7c5cff", "#00d4ff", "#2bd46b", "#ffc61a", "#ff8a1f", "#ff5c7a", "#ff7ad9", "#4f8bff", "#14b8a6", "#a3e635"];
const ICONES = ["📘", "🌎", "🧪", "🔬", "📜", "🏛️", "➗", "📐", "✏️", "📚", "🗺️", "🌋", "🦠", "🧬", "🪐", "🌱", "⚡", "🚚", "🌳", "💧", "🎨", "🎵", "🇬🇧", "⚽"];
const MATERIAS = ["Geografia", "História", "Ciências", "Português", "Matemática", "Inglês", "Artes", "Educação Física", "Ensino Religioso", "Espanhol"];

function perguntaValida(q) {
  if (!q || typeof q.p !== "string" || !q.p.trim()) return false;
  if (q.tipo === "mc") return Array.isArray(q.ops) && q.ops.filter(o => String(o).trim()).length >= 2;
  if (q.tipo === "vf") return typeof q.v === "boolean";
  if (q.tipo === "ordem") return Array.isArray(q.partes) && q.partes.filter(o => String(o).trim()).length >= 2;
  if (q.tipo === "sort") {
    return Array.isArray(q.cats) && q.cats.length >= 2 && Array.isArray(q.itens) &&
      q.itens.filter(i => Array.isArray(i) && i[1] >= 0 && i[1] < q.cats.length).length >= 2;
  }
  return false;
}

function normalizarUnidade(u) {
  if (!u || typeof u !== "object") return null;
  const titulo = String(u.titulo || u.nome || "").trim();
  if (!titulo) return null;
  return {
    id: String(u.id || U.novoId("u")).slice(0, 80),
    ano: Number(u.ano) || P.perfil().ano,
    materia: String(u.materia || "Geral").trim(),
    titulo,
    icone: String(u.icone || "📘").slice(0, 8),
    cor: /^#[0-9a-f]{3,8}$/i.test(u.cor || "") ? u.cor : CORES[Math.floor(Math.random() * CORES.length)],
    descricao: String(u.descricao || ""),
    resumo: String(u.resumo || ""),
    fotos: (Array.isArray(u.fotos) ? u.fotos : [])
      .map(f => (typeof f === "string" ? { src: f, legenda: "" } : f))
      .filter(f => f && typeof f.src === "string" && f.src)
      .map(f => ({ src: f.src, legenda: String(f.legenda || "") })),
    perguntas: (Array.isArray(u.perguntas) ? u.perguntas : []).filter(perguntaValida).map(q => {
      const base = { tipo: q.tipo, p: q.p.trim(), exp: String(q.exp || "") };
      if (q.tipo === "mc") return { ...base, ops: q.ops.map(String).filter(o => o.trim()) };
      if (q.tipo === "vf") return { ...base, v: q.v };
      if (q.tipo === "ordem") return { ...base, partes: q.partes.map(o => String(o).trim()).filter(Boolean), fim: String(q.fim || "") };
      return { ...base, cats: q.cats.map(String), itens: q.itens.filter(i => Array.isArray(i)).map(i => [String(i[0]), Number(i[1]), String(i[2] || "")]) };
    })
  };
}

function lerPacote(texto) {
  let obj;
  try { obj = JSON.parse(texto); } catch { throw new Error("O arquivo não é um pacote válido (.json)."); }
  if (obj && obj.tipo === "backup-desafio-henrique") return { backup: obj };
  const lista = Array.isArray(obj) ? obj : Array.isArray(obj.unidades) ? obj.unidades : [obj];
  const unidades = lista.map(normalizarUnidade).filter(Boolean);
  if (!unidades.length) throw new Error("Não encontrei nenhuma unidade nesse arquivo.");
  return { unidades };
}

// ---------- ÁREA DE CONTEÚDO ----------
Telas.conteudo = () => {
  const lista = C.todas().slice().sort((a, b) => a.ano - b.ano || a.materia.localeCompare(b.materia) || a.titulo.localeCompare(b.titulo));
  const ocultas = C.ocultas();
  const origemTxt = { base: "Veio com o jogo", "base-editada": "Editada", importada: "Importada", criada: "Criada por você" };
  const porAno = {};
  lista.forEach(u => (porAno[u.ano] = porAno[u.ano] || []).push(u));

  App.el.innerHTML = `
    ${App.topo("⚙️ Área de Conteúdo")}
    ${Armazem.idbFunciona ? "" : `<div class="alerta">⚠️ Este navegador não está guardando o conteúdo de forma permanente. Faça um <b>backup</b> depois de importar ou criar.</div>`}
    <section class="cartao-vidro como-usar">
      <h3>📸 Como colocar conteúdo novo</h3>
      <ol>
        <li>Tire fotos das páginas do livro que vão cair na prova.</li>
        <li>Mande as fotos para o Claude e peça: <i>“cria um pacote de conteúdo para o Desafio do Henrique”</i>. Ele faz o <b>resumo</b>, as <b>perguntas</b> e junta as <b>fotos</b> num arquivo <b>.json</b>.</li>
        <li>Toque em <b>Importar pacote</b>, escolha o arquivo e marque o que quer colocar.</li>
      </ol>
      <p class="pequeno">Também dá para criar uma unidade do zero, com suas fotos, resumo e perguntas.</p>
    </section>
    <div class="grade-botoes">
      <button class="btn btn-primario" id="ct-importar">📥 Importar pacote</button>
      <button class="btn btn-vidro" id="ct-criar">➕ Criar unidade</button>
      <button class="btn btn-vidro" id="ct-backup">💾 Fazer backup</button>
      <button class="btn btn-vidro" id="ct-restaurar">♻️ Restaurar backup</button>
    </div>
    <p class="pequeno centro">Faça um backup de vez em quando e guarde o arquivo (no Drive, por exemplo). Ele salva o conteúdo <b>e</b> o progresso.</p>
    ${Object.keys(porAno).map(a => `
      <section class="grupo-materia">
        <h3 class="titulo-materia">${nomeAno(a)}</h3>
        ${porAno[a].map(u => `
          <div class="linha-conteudo ${ocultas.includes(u.id) ? "oculta" : ""}" style="--cor:${esc(u.cor)}">
            <span class="lc-icone">${esc(u.icone)}</span>
            <div class="lc-info">
              <b>${esc(u.titulo)}</b>
              <small>${esc(u.materia)} · 📝 ${C.qtdPerguntas(u)}${C.perguntasAutomaticas(u) ? " ✨auto" : ""} · 📷 ${(u.fotos || []).length} · ${u.resumo ? "📖 resumo" : "sem resumo"}</small>
              <small class="selo-origem">${origemTxt[u.origem] || ""}${ocultas.includes(u.id) ? " · escondida" : ""}</small>
            </div>
            <div class="lc-acoes">
              <button class="btn-icone" data-acao="editar" data-id="${esc(u.id)}" title="Editar">✏️</button>
              <button class="btn-icone" data-acao="exportar" data-id="${esc(u.id)}" title="Exportar">📤</button>
              <button class="btn-icone" data-acao="ocultar" data-id="${esc(u.id)}" title="${ocultas.includes(u.id) ? "Mostrar" : "Esconder"}">${ocultas.includes(u.id) ? "🙈" : "👁️"}</button>
              ${u.origem === "base" ? "" : u.origem === "base-editada"
                ? `<button class="btn-icone" data-acao="original" data-id="${esc(u.id)}" title="Voltar ao original">↩️</button>`
                : `<button class="btn-icone" data-acao="apagar" data-id="${esc(u.id)}" title="Apagar">🗑️</button>`}
            </div>
          </div>`).join("")}
      </section>`).join("")}`;
  App.ligar();

  document.getElementById("ct-importar").onclick = importarPacote;
  document.getElementById("ct-criar").onclick = () => App.ir("editor", {});
  document.getElementById("ct-backup").onclick = fazerBackup;
  document.getElementById("ct-restaurar").onclick = restaurarBackup;

  App.el.querySelectorAll("[data-acao]").forEach(b => (b.onclick = async () => {
    const u = C.porId(b.dataset.id);
    if (!u) return;
    const acao = b.dataset.acao;
    if (acao === "editar") App.ir("editor", { id: u.id });
    if (acao === "exportar") exportarUnidade(u);
    if (acao === "ocultar") { C.alternarOculta(u.id); App.render("conteudo"); }
    if (acao === "original" && await U.confirmar(`Desfazer suas mudanças em “${esc(u.titulo)}” e voltar ao original?`, "Voltar ao original")) {
      await Armazem.apagarUnidade(u.id);
      await C.carregar();
      App.render("conteudo");
    }
    if (acao === "apagar" && await U.confirmar(`Apagar a unidade “${esc(u.titulo)}”? As fotos e perguntas dela somem do jogo.`, "Apagar", "Cancelar", true)) {
      await Armazem.apagarUnidade(u.id);
      C.alternarSelecao(u.id, false);
      await C.carregar();
      U.toast("Unidade apagada.", "🗑️");
      App.render("conteudo");
    }
  }));
};

async function importarPacote() {
  const [arq] = await U.escolherArquivos(".json,application/json");
  if (!arq) return;
  let pacote;
  try {
    pacote = lerPacote(await U.lerTexto(arq));
  } catch (e) {
    return U.avisar("Ops!", esc(e.message));
  }
  if (pacote.backup) {
    if (await U.confirmar("Esse arquivo é um <b>backup completo</b>. Quer restaurá-lo? Isso substitui o conteúdo criado/importado e o progresso atuais.", "Restaurar")) {
      await aplicarBackup(pacote.backup);
    }
    return;
  }

  const html = `
    <p>Marque o que você quer colocar no jogo:</p>
    <div class="lista-import">
      ${pacote.unidades.map((u, i) => {
        const existe = C.porId(u.id);
        const nS = u.perguntas.filter(q => q.tipo === "sort").length;
        return `
        <div class="item-import" style="--cor:${esc(u.cor)}">
          <label class="ii-cabeca">
            <input type="checkbox" data-u="${i}" checked>
            <span class="ii-icone">${esc(u.icone)}</span>
            <span><b>${esc(u.titulo)}</b><small>${esc(u.materia)} · ${nomeAno(u.ano)}${existe ? " · <em>vai atualizar a que já existe</em>" : ""}</small></span>
          </label>
          <div class="ii-partes">
            <label><input type="checkbox" data-parte="resumo" data-i="${i}" ${u.resumo ? "checked" : "disabled"}> 📖 Resumo</label>
            <label><input type="checkbox" data-parte="fotos" data-i="${i}" ${u.fotos.length ? "checked" : "disabled"}> 📷 Fotos (${u.fotos.length})</label>
            <label><input type="checkbox" data-parte="perguntas" data-i="${i}" ${u.perguntas.length ? "checked" : "disabled"}> 📝 Perguntas (${u.perguntas.length}${nS ? `, ${nS} de classificar` : ""})</label>
            ${u.perguntas.length ? "" : `<small class="ii-aviso">${Gerador.gerar(u.resumo).length ? `✨ Sem perguntas no pacote: o jogo vai gerar ${Gerador.gerar(u.resumo).length} a partir do resumo.` : "⚠️ Sem perguntas e sem resumo para gerar."}</small>`}
          </div>
          ${u.fotos.length ? `<div class="ii-fotos">${u.fotos.map((f, j) => `
            <label class="ii-foto" title="${esc(f.legenda)}">
              <input type="checkbox" data-foto="${j}" data-i="${i}" checked>
              <img src="${esc(f.src)}" alt="">
            </label>`).join("")}</div>` : ""}
        </div>`;
      }).join("")}
    </div>
    <label class="linha-check"><input type="checkbox" id="imp-prova" checked> 🎓 Colocar na prova agora</label>`;

  const escolha = await U.modal({
    titulo: "📥 Importar pacote",
    html,
    larga: true,
    botoes: [
      { texto: "Cancelar", valor: null },
      {
        texto: "Importar ✔", classe: "btn-primario", valor: raiz => {
          const out = [];
          pacote.unidades.forEach((u, i) => {
            if (!raiz.querySelector(`[data-u="${i}"]`).checked) return;
            const parte = p => { const c = raiz.querySelector(`[data-parte="${p}"][data-i="${i}"]`); return c && c.checked; };
            const fotosOk = [...raiz.querySelectorAll(`[data-foto][data-i="${i}"]`)].filter(c => c.checked).map(c => Number(c.dataset.foto));
            out.push({
              ...u,
              resumo: parte("resumo") ? u.resumo : "",
              fotos: parte("fotos") ? u.fotos.filter((_, j) => fotosOk.includes(j)) : [],
              perguntas: parte("perguntas") ? u.perguntas : []
            });
          });
          if (!out.length) { U.toast("Marque pelo menos uma unidade.", "☝️"); return undefined; }
          return { unidades: out, naProva: raiz.querySelector("#imp-prova").checked };
        }
      }
    ],
    aoAbrir: raiz => {
      raiz.querySelectorAll('[data-parte="fotos"]').forEach(c => c.addEventListener("change", () => {
        raiz.querySelectorAll(`[data-foto][data-i="${c.dataset.i}"]`).forEach(f => { f.disabled = !c.checked; });
      }));
    }
  });
  if (!escolha) return;

  for (const u of escolha.unidades) {
    const existente = C.porId(u.id);
    const ehBase = CONTEUDO_BASE.unidades.some(b => b.id === u.id);
    await Armazem.salvarUnidade({ ...u, origem: ehBase ? "base-editada" : "importada", importadoEm: U.dataHoje() });
    if (escolha.naProva) C.alternarSelecao(u.id, true);
    if (existente && C.ocultas().includes(u.id)) C.alternarOculta(u.id);
  }
  await C.carregar();
  U.som.medalha();
  U.confete(60);
  U.toast(`${escolha.unidades.length} ${escolha.unidades.length === 1 ? "unidade importada" : "unidades importadas"}!`, "📥");
  App.render("conteudo");
}

async function exportarUnidade(u) {
  U.toast("Preparando o arquivo…", "⏳");
  const fotos = [];
  for (const f of u.fotos || []) fotos.push({ ...f, src: await U.fotoParaDataURL(f.src) });
  const { origem, ...limpa } = u;
  const pacote = { tipo: "pacote-desafio-henrique", versao: 1, criadoEm: U.dataHoje(), unidades: [{ ...limpa, fotos }] };
  const nome = `pacote-${u.ano}ano-${u.materia}-${u.titulo}`.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-");
  U.baixar(nome + ".json", JSON.stringify(pacote));
}

async function fazerBackup() {
  const backup = {
    tipo: "backup-desafio-henrique",
    versao: 1,
    criadoEm: new Date().toISOString(),
    unidades: await Armazem.listarUnidades(),
    dados: Armazem.todasChaves()
  };
  U.baixar(`backup-desafio-henrique-${U.dataHoje()}.json`, JSON.stringify(backup));
  U.toast("Backup baixado! Guarde esse arquivo num lugar seguro.", "💾");
}

async function restaurarBackup() {
  const [arq] = await U.escolherArquivos(".json,application/json");
  if (!arq) return;
  let obj;
  try { obj = JSON.parse(await U.lerTexto(arq)); } catch { obj = null; }
  if (!obj || obj.tipo !== "backup-desafio-henrique") {
    return U.avisar("Ops!", "Esse arquivo não é um backup do Desafio. Para pacotes de conteúdo, use <b>Importar pacote</b>.");
  }
  if (await U.confirmar("Restaurar este backup? O conteúdo criado/importado e o progresso atuais serão substituídos.", "Restaurar")) {
    await aplicarBackup(obj);
  }
}

async function aplicarBackup(obj) {
  await Armazem.apagarTodasUnidades();
  for (const u of obj.unidades || []) await Armazem.salvarUnidade(u);
  Armazem.restaurarChaves(obj.dados || {});
  await C.carregar();
  U.toast("Backup restaurado!", "♻️");
  App.ir("inicio", {}, { substituir: true });
}

// ---------- EDITOR DE UNIDADE ----------
let rascunho = null;

Telas.editor = ({ id }) => {
  if (!rascunho || rascunho._para !== (id || "nova")) {
    const u = id ? C.porId(id) : null;
    rascunho = u
      ? JSON.parse(JSON.stringify({ ...u, _para: id }))
      : { _para: "nova", id: U.novoId("u"), ano: P.perfil().ano, materia: "", titulo: "", icone: "📘", cor: CORES[0], descricao: "", resumo: "", fotos: [], perguntas: [] };
  }
  const r = rascunho;
  const tipoNome = { mc: "Múltipla escolha", vf: "Verdadeiro ou falso", sort: "Classificar", ordem: "Ordem" };

  App.el.innerHTML = `
    ${App.topo(id ? "✏️ Editar unidade" : "➕ Nova unidade")}
    <div class="cartao-vidro form">
      <label>Título da unidade<input id="ed-titulo" maxlength="80" value="${esc(r.titulo)}" placeholder="Ex.: Sistema Solar"></label>
      <div class="duas-colunas">
        <label>Matéria<input id="ed-materia" list="ed-materias" value="${esc(r.materia)}" placeholder="Ex.: Ciências"></label>
        <label>Ano<select id="ed-ano">${Array.from({ length: 12 }, (_, i) => i + 1).map(a => `<option value="${a}" ${a === Number(r.ano) ? "selected" : ""}>${nomeAno(a)}</option>`).join("")}</select></label>
      </div>
      <datalist id="ed-materias">${MATERIAS.map(m => `<option value="${m}">`).join("")}</datalist>
      <label>Descrição curta<input id="ed-desc" maxlength="140" value="${esc(r.descricao)}" placeholder="Do que trata a unidade"></label>
      <div class="rotulo">Ícone</div>
      <div class="grade-icones">
        ${ICONES.map(i => `<button class="av ${i === r.icone ? "ativo" : ""}" data-icone="${i}">${i}</button>`).join("")}
        <input id="ed-icone" class="input-icone" maxlength="4" value="${esc(r.icone)}" aria-label="Outro emoji">
      </div>
      <div class="rotulo">Cor</div>
      <div class="grade-cores">${CORES.map(c => `<button class="cor ${c === r.cor ? "ativo" : ""}" data-cor="${c}" style="--c:${c}" aria-label="Cor ${c}"></button>`).join("")}</div>
    </div>

    <div class="cartao-vidro form">
      <div class="secao-topo"><h3>📖 Resumo</h3><button class="link" id="ed-previa">Ver prévia</button></div>
      <textarea id="ed-resumo" rows="10" placeholder="# Título&#10;## Subtítulo&#10;- tópico&#10;**negrito** e ==marca-texto==&#10;> dica">${esc(r.resumo)}</textarea>
      <p class="pequeno">Use <code># Título</code>, <code>## Subtítulo</code>, <code>- tópico</code>, <code>**negrito**</code>, <code>==marca-texto==</code> e <code>&gt; dica</code>.</p>
      <div id="ed-previa-box" class="resumo previa" hidden></div>
    </div>

    <div class="cartao-vidro form">
      <div class="secao-topo"><h3>📷 Fotos (${r.fotos.length})</h3><button class="btn btn-vidro btn-peq" id="ed-add-foto">+ Adicionar fotos</button></div>
      <div class="lista-fotos-ed">
        ${r.fotos.map((f, i) => `
          <div class="foto-ed">
            <img src="${esc(f.src)}" alt="">
            <input data-legenda="${i}" value="${esc(f.legenda)}" placeholder="Legenda (ex.: p. 25)">
            <div class="foto-ed-acoes">
              <button class="btn-icone peq" data-fa="girar" data-i="${i}" title="Girar">⟳</button>
              <button class="btn-icone peq" data-fa="subir" data-i="${i}" title="Subir" ${i === 0 ? "disabled" : ""}>↑</button>
              <button class="btn-icone peq" data-fa="descer" data-i="${i}" title="Descer" ${i === r.fotos.length - 1 ? "disabled" : ""}>↓</button>
              <button class="btn-icone peq" data-fa="apagar" data-i="${i}" title="Apagar">🗑️</button>
            </div>
          </div>`).join("") || `<p class="pequeno">Nenhuma foto ainda.</p>`}
      </div>
    </div>

    <div class="cartao-vidro form">
      <div class="secao-topo"><h3>📝 Perguntas (${r.perguntas.length})</h3><button class="btn btn-vidro btn-peq" id="ed-gerar">✨ Gerar do resumo</button></div>
      <p class="pequeno">O botão ✨ cria perguntas a partir do resumo: use <code>palavra = significado</code> (ótimo para vocabulário) e destaque palavras com <code>**negrito**</code> ou <code>==marca-texto==</code>. Depois é só revisar.</p>
      <div class="lista-perguntas-ed">
        ${r.perguntas.map((q, i) => `
          <div class="pergunta-ed">
            <span class="tipo-q t-${q.tipo}">${tipoNome[q.tipo]}${q.auto ? " ✨" : ""}</span>
            <p>${esc(q.p)}</p>
            <div class="pe-acoes">
              <button class="btn-icone peq" data-pq="editar" data-i="${i}" title="Editar">✏️</button>
              <button class="btn-icone peq" data-pq="apagar" data-i="${i}" title="Apagar">🗑️</button>
            </div>
          </div>`).join("") || `<p class="pequeno">Nenhuma pergunta ainda.</p>`}
      </div>
      <div class="grade-botoes">
        <button class="btn btn-vidro btn-peq" data-nova="mc">+ Múltipla escolha</button>
        <button class="btn btn-vidro btn-peq" data-nova="vf">+ Verdadeiro/falso</button>
        <button class="btn btn-vidro btn-peq" data-nova="sort">+ Classificar</button>
        <button class="btn btn-vidro btn-peq" data-nova="ordem">+ Coloque em ordem</button>
      </div>
    </div>

    <div class="barra-salvar">
      <button class="btn btn-vidro" id="ed-cancelar">Cancelar</button>
      <button class="btn btn-primario" id="ed-salvar">💾 Salvar unidade</button>
    </div>`;
  App.ligar();

  const lerCampos = () => {
    r.titulo = document.getElementById("ed-titulo").value.trim();
    r.materia = document.getElementById("ed-materia").value.trim();
    r.ano = Number(document.getElementById("ed-ano").value);
    r.descricao = document.getElementById("ed-desc").value.trim();
    r.resumo = document.getElementById("ed-resumo").value;
    r.icone = document.getElementById("ed-icone").value.trim() || "📘";
    App.el.querySelectorAll("[data-legenda]").forEach(inp => { r.fotos[Number(inp.dataset.legenda)].legenda = inp.value; });
  };
  const redesenhar = () => { lerCampos(); const y = window.scrollY; App.render("editor", { id }); window.scrollTo(0, y); };

  App.el.querySelectorAll("[data-icone]").forEach(b => (b.onclick = () => {
    document.getElementById("ed-icone").value = b.dataset.icone;
    App.el.querySelectorAll("[data-icone]").forEach(x => x.classList.toggle("ativo", x === b));
  }));
  App.el.querySelectorAll("[data-cor]").forEach(b => (b.onclick = () => {
    r.cor = b.dataset.cor;
    App.el.querySelectorAll("[data-cor]").forEach(x => x.classList.toggle("ativo", x === b));
  }));
  document.getElementById("ed-previa").onclick = () => {
    const box = document.getElementById("ed-previa-box");
    box.hidden = !box.hidden;
    box.innerHTML = U.md(document.getElementById("ed-resumo").value) || "<p>(vazio)</p>";
  };
  document.getElementById("ed-add-foto").onclick = async () => {
    const arquivos = await U.escolherArquivos("image/*", true);
    if (!arquivos.length) return;
    U.toast(`Preparando ${arquivos.length} foto(s)…`, "⏳");
    lerCampos();
    for (const a of arquivos) {
      try { r.fotos.push({ src: await U.comprimirImagem(a), legenda: "" }); } catch { U.toast("Não deu para abrir uma das fotos.", "⚠️"); }
    }
    redesenhar();
  };
  App.el.querySelectorAll("[data-fa]").forEach(b => (b.onclick = async () => {
    lerCampos();
    const i = Number(b.dataset.i);
    const acao = b.dataset.fa;
    if (acao === "girar") {
      try { r.fotos[i].src = await U.girarImagem(r.fotos[i].src); } catch { U.toast("Essa foto não pode ser girada aqui.", "⚠️"); }
    }
    if (acao === "subir" && i > 0) [r.fotos[i - 1], r.fotos[i]] = [r.fotos[i], r.fotos[i - 1]];
    if (acao === "descer" && i < r.fotos.length - 1) [r.fotos[i + 1], r.fotos[i]] = [r.fotos[i], r.fotos[i + 1]];
    if (acao === "apagar") r.fotos.splice(i, 1);
    redesenhar();
  }));
  App.el.querySelectorAll("[data-nova]").forEach(b => (b.onclick = async () => {
    lerCampos();
    const q = await editarPergunta({ tipo: b.dataset.nova });
    if (q) { r.perguntas.push(q); redesenhar(); }
  }));
  App.el.querySelectorAll("[data-pq]").forEach(b => (b.onclick = async () => {
    lerCampos();
    const i = Number(b.dataset.i);
    if (b.dataset.pq === "apagar") {
      if (await U.confirmar("Apagar esta pergunta?", "Apagar", "Cancelar", true)) { r.perguntas.splice(i, 1); redesenhar(); }
    } else {
      const q = await editarPergunta(r.perguntas[i]);
      if (q) { r.perguntas[i] = q; redesenhar(); }
    }
  }));
  document.getElementById("ed-gerar").onclick = () => {
    lerCampos();
    const novas = Gerador.gerar(r.resumo).filter(q => !r.perguntas.some(x => x.p === q.p));
    if (!novas.length) {
      return U.avisar("✨ Nada para gerar", r.perguntas.length && Gerador.gerar(r.resumo).length
        ? "As perguntas do resumo já estão na lista."
        : "Escreva no resumo linhas como <code>dog = cachorro</code> ou destaque palavras com <code>**negrito**</code> ou <code>==marca-texto==</code>. Exemplo:<br><br><code>- **apple** = maçã</code><br><code>- O Sol é uma **estrela**.</code>");
    }
    r.perguntas.push(...novas.map(q => ({ ...q })));
    U.som.acerto();
    U.toast(`${novas.length} perguntas criadas! Revise e apague as que não gostar.`, "✨");
    redesenhar();
  };
  document.getElementById("ed-cancelar").onclick = async () => {
    if (await U.confirmar("Sair sem salvar as mudanças?", "Sair", "Continuar editando")) {
      rascunho = null;
      App.voltar();
    }
  };
  document.getElementById("ed-salvar").onclick = async () => {
    lerCampos();
    if (!r.titulo) return U.toast("Dê um título para a unidade.", "☝️");
    if (!r.materia) r.materia = "Geral";
    if (!r.perguntas.length) {
      const geradas = Gerador.gerar(r.resumo);
      if (geradas.length) {
        r.perguntas = geradas.map(q => ({ ...q }));
        U.toast(`Criei ${geradas.length} perguntas a partir do resumo. ✨`, "✨");
      } else if (!await U.confirmar("Esta unidade está <b>sem perguntas</b>, então ainda não dá para jogar com ela. Salvar mesmo assim?<br><br>Dica: escreva um resumo com <code>palavra = significado</code> ou palavras em <code>**negrito**</code> e toque em ✨ Gerar do resumo.", "Salvar assim", "Voltar")) {
        return;
      }
    }
    const { _para, origem, ...dados } = r;
    const ehBase = CONTEUDO_BASE.unidades.some(b => b.id === dados.id);
    await Armazem.salvarUnidade({ ...dados, origem: ehBase ? "base-editada" : (origem === "importada" ? "importada" : "criada") });
    if (_para === "nova") C.alternarSelecao(dados.id, true);
    await C.carregar();
    rascunho = null;
    U.som.acerto();
    U.toast("Unidade salva!", "💾");
    App.voltar();
  };
};

// Janela para criar/editar uma pergunta.
function editarPergunta(q) {
  const t = q.tipo;
  let html = `<label>Pergunta${t === "vf" ? " (uma frase)" : ""}<textarea id="pq-p" rows="2">${esc(q.p || "")}</textarea></label>`;
  if (t === "mc") {
    const ops = q.ops || [];
    html += `
      <label>✅ Resposta certa<input id="pq-o0" value="${esc(ops[0] || "")}"></label>
      <label>❌ Errada 1<input id="pq-o1" value="${esc(ops[1] || "")}"></label>
      <label>❌ Errada 2 (opcional)<input id="pq-o2" value="${esc(ops[2] || "")}"></label>
      <label>❌ Errada 3 (opcional)<input id="pq-o3" value="${esc(ops[3] || "")}"></label>`;
  } else if (t === "vf") {
    html += `
      <div class="rotulo">A frase é…</div>
      <div class="grade-botoes">
        <label class="radio-btn"><input type="radio" name="pq-v" value="1" ${q.v !== false ? "checked" : ""}> ✅ Verdadeira</label>
        <label class="radio-btn"><input type="radio" name="pq-v" value="0" ${q.v === false ? "checked" : ""}> ❌ Falsa</label>
      </div>`;
  } else if (t === "ordem") {
    const frase = (q.partes || []).join(" / ") + (q.fim ? " / " + q.fim : "");
    html += `
      <label>Frase certa, separando os pedaços com <code>/</code><textarea id="pq-partes" rows="2" placeholder="What / are / the meerkats / doing / ?">${esc(frase)}</textarea></label>
      <p class="pequeno">O jogo embaralha os pedaços. Se o último pedaço for só a pontuação (<code>?</code>, <code>.</code> ou <code>!</code>), ele fica fixo no fim.</p>`;
  } else {
    const cats = q.cats || [];
    const itens = (q.itens || []).map(i => `${i[0]} = ${cats[i[1]] || ""}${i[2] ? " = " + i[2] : ""}`).join("\n");
    html += `
      <label>Categorias (uma por linha, de 2 a 5)<textarea id="pq-cats" rows="3" placeholder="Renovável&#10;Não renovável">${esc(cats.join("\n"))}</textarea></label>
      <label>Itens (um por linha: <code>item = categoria = dica</code>)<textarea id="pq-itens" rows="6" placeholder="Sol = Renovável = É inesgotável&#10;Petróleo = Não renovável">${esc(itens)}</textarea></label>`;
  }
  html += `<label>💡 Explicação (aparece depois de responder)<textarea id="pq-exp" rows="2">${esc(q.exp || "")}</textarea></label>`;

  return U.modal({
    titulo: { mc: "Múltipla escolha", vf: "Verdadeiro ou falso", sort: "Classificar", ordem: "Coloque em ordem" }[t],
    html: `<div class="form">${html}</div>`,
    larga: true,
    botoes: [
      { texto: "Cancelar", valor: null },
      {
        texto: "Salvar", classe: "btn-primario", valor: raiz => {
          const v = s => (raiz.querySelector(s)?.value || "").trim();
          const p = v("#pq-p");
          const exp = v("#pq-exp");
          if (!p) { U.toast("Escreva a pergunta.", "☝️"); return undefined; }
          if (t === "mc") {
            const ops = ["#pq-o0", "#pq-o1", "#pq-o2", "#pq-o3"].map(v).filter(Boolean);
            if (!v("#pq-o0") || ops.length < 2) { U.toast("Preencha a resposta certa e pelo menos uma errada.", "☝️"); return undefined; }
            return { tipo: "mc", p, ops, exp };
          }
          if (t === "vf") return { tipo: "vf", p, v: raiz.querySelector('[name="pq-v"]:checked').value === "1", exp };
          if (t === "ordem") {
            const partes = v("#pq-partes").split("/").map(s => s.trim()).filter(Boolean);
            const fim = partes.length && /^[?.!]+$/.test(partes[partes.length - 1]) ? partes.pop() : "";
            if (partes.length < 2) { U.toast("Separe a frase em pelo menos 2 pedaços com /.", "☝️"); return undefined; }
            return { tipo: "ordem", p, partes, fim, exp };
          }
          const cats = v("#pq-cats").split("\n").map(s => s.trim()).filter(Boolean).slice(0, 5);
          if (cats.length < 2) { U.toast("Coloque pelo menos 2 categorias.", "☝️"); return undefined; }
          const norm = s => s.toLowerCase().trim();
          const itens = [];
          for (const linha of v("#pq-itens").split("\n").map(s => s.trim()).filter(Boolean)) {
            const [item, cat, dica] = linha.split("=").map(s => (s || "").trim());
            const idx = cats.findIndex(c => norm(c) === norm(cat || ""));
            if (!item || idx < 0) { U.toast(`Confira a linha: “${esc(linha)}”. A categoria precisa ser igual a uma da lista.`, "☝️"); return undefined; }
            itens.push([item, idx, dica || ""]);
          }
          if (itens.length < 2) { U.toast("Coloque pelo menos 2 itens.", "☝️"); return undefined; }
          return { tipo: "sort", p, cats, itens, exp };
        }
      }
    ]
  });
}
