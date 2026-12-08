// Perfil, XP, níveis, medalhas, recordes e caderno de erros.
const P = (() => {
  const NIVEIS = [
    "Explorador Iniciante", "Aprendiz Curioso", "Aventureiro", "Navegador", "Desbravador",
    "Cientista Mirim", "Mestre do Mapa", "Sábio da Turma", "Gênio", "Lenda", "Lenda Suprema"
  ];

  const MEDALHAS = [
    { id: "primeira", icone: "🚀", nome: "Primeira missão", desc: "Termine sua primeira partida." },
    { id: "estudioso", icone: "📖", nome: "Estudioso", desc: "Leia um resumo até o fim." },
    { id: "combo5", icone: "🔥", nome: "Em chamas", desc: "Acerte 5 seguidas." },
    { id: "combo10", icone: "☄️", nome: "Imparável", desc: "Acerte 10 seguidas." },
    { id: "estrelas3", icone: "⭐", nome: "Estrela de ouro", desc: "Ganhe 3 estrelas numa partida." },
    { id: "perfeito", icone: "💎", nome: "Perfeição", desc: "Termine uma partida sem errar nada." },
    { id: "raio10", icone: "⚡", nome: "Raio", desc: "Acerte 10 no Relâmpago." },
    { id: "raio20", icone: "🌩️", nome: "Super Raio", desc: "Acerte 20 no Relâmpago." },
    { id: "prova", icone: "🎓", nome: "Pronto pra prova", desc: "Ganhe 3 estrelas no Modo Prova." },
    { id: "caderno", icone: "🩹", nome: "Aprendi com os erros", desc: "Tire 5 perguntas do Caderno de Erros." },
    { id: "maratona", icone: "🏃", nome: "Maratonista", desc: "Jogue 10 partidas." },
    { id: "veterano", icone: "🛡️", nome: "Veterano", desc: "Jogue 50 partidas." },
    { id: "nivel5", icone: "🏅", nome: "Nível 5", desc: "Chegue ao nível 5." },
    { id: "nivel10", icone: "👑", nome: "Nível 10", desc: "Chegue ao nível 10." },
    { id: "explorador", icone: "🗺️", nome: "Explorador total", desc: "Jogue todas as unidades que estão na prova." },
    { id: "agenda1", icone: "📅", nome: "Missão cumprida", desc: "Faça todas as missões de um dia da agenda." },
    { id: "agenda5", icone: "🗓️", nome: "Disciplina", desc: "Cumpra a agenda 5 dias seguidos." }
  ];

  const AVATARES = ["🦊", "🐯", "🦁", "🐼", "🐸", "🐙", "🦖", "🐲", "🦅", "🐺", "🤖", "👾", "🧑‍🚀", "🥷", "🦸", "🧙", "⚽", "🎮", "🚀", "🌋"];

  const perfil = () => ({ nome: "Henrique", ano: 5, avatar: "🦊", ...Armazem.ler("perfil", {}) });
  const salvarPerfil = p => Armazem.gravar("perfil", p);

  const xpAcumulado = n => 120 * n * (n + 1) / 2; // XP total para chegar ao nível n+1

  function nivelInfo(xp = Armazem.ler("xp", 0)) {
    let n = 0;
    while (xp >= xpAcumulado(n + 1)) n++;
    const base = xpAcumulado(n);
    const prox = xpAcumulado(n + 1);
    return {
      nivel: n + 1,
      titulo: NIVEIS[Math.min(n, NIVEIS.length - 1)],
      xp,
      atual: xp - base,
      falta: prox - xp,
      total: prox - base,
      pct: ((xp - base) / (prox - base)) * 100
    };
  }

  const stats = () => ({ partidas: 0, respostas: 0, acertos: 0, melhorRaio: 0, cadernoLimpos: 0, unidadesJogadas: {}, ...Armazem.ler("stats", {}) });
  const medalhasGanhas = () => Armazem.ler("medalhas", {});

  function desbloquear(id) {
    const m = medalhasGanhas();
    if (m[id]) return false;
    m[id] = U.dataHoje();
    Armazem.gravar("medalhas", m);
    const def = MEDALHAS.find(x => x.id === id);
    if (def) {
      setTimeout(() => {
        U.som.medalha();
        U.toast(`<b>Medalha nova!</b> ${def.nome}`, def.icone, "medalha");
      }, 400);
    }
    return true;
  }

  const recordes = () => Armazem.ler("recordes", {});
  const estrelasSalvas = () => Armazem.ler("estrelas", {});

  // ---------- caderno de erros ----------
  const caderno = () => Armazem.ler("caderno", []);
  function adicionarAoCaderno(q) {
    if (q.tipo === "sort") return;
    const c = caderno();
    if (c.some(x => x.k === q.k)) return;
    const { opsEmb, certa, partesEmb, ...limpa } = q;
    c.push(limpa);
    Armazem.gravar("caderno", c.slice(-200));
  }
  function tirarDoCaderno(k) {
    const c = caderno();
    const novo = c.filter(x => x.k !== k);
    if (novo.length !== c.length) {
      Armazem.gravar("caderno", novo);
      return true;
    }
    return false;
  }

  // Registra o fim de uma partida e devolve o que mudou.
  function registrarPartida(r) {
    const s = stats();
    s.partidas++;
    s.respostas += r.total;
    s.acertos += r.acertos;
    if (r.modo === "relampago") s.melhorRaio = Math.max(s.melhorRaio, r.acertos);
    if (r.cadernoLimpos) s.cadernoLimpos += r.cadernoLimpos;
    (r.unidadesIds || []).forEach(id => { s.unidadesJogadas[id] = (s.unidadesJogadas[id] || 0) + 1; });
    Armazem.gravar("stats", s);

    const antes = nivelInfo();
    const xpGanho = Math.round(r.pontos / 10) + (r.estrelas || 0) * 10;
    Armazem.gravar("xp", antes.xp + xpGanho);
    const depois = nivelInfo();

    let novoRecorde = false;
    if (r.chave) {
      const rec = recordes();
      if (!rec[r.chave] || r.pontos > rec[r.chave]) {
        novoRecorde = r.pontos > 0;
        rec[r.chave] = r.pontos;
        Armazem.gravar("recordes", rec);
      }
      if (r.estrelas !== undefined) {
        const est = estrelasSalvas();
        est[r.chave] = Math.max(est[r.chave] || 0, r.estrelas);
        Armazem.gravar("estrelas", est);
      }
    }

    desbloquear("primeira");
    if (r.melhorSequencia >= 5) desbloquear("combo5");
    if (r.melhorSequencia >= 10) desbloquear("combo10");
    if (r.estrelas === 3) desbloquear("estrelas3");
    if (r.modo !== "relampago" && r.total >= 8 && r.acertos === r.total) desbloquear("perfeito");
    if (r.modo === "relampago" && r.acertos >= 10) desbloquear("raio10");
    if (r.modo === "relampago" && r.acertos >= 20) desbloquear("raio20");
    if (r.modo === "prova" && r.estrelas === 3) desbloquear("prova");
    if (s.cadernoLimpos >= 5) desbloquear("caderno");
    if (s.partidas >= 10) desbloquear("maratona");
    if (s.partidas >= 50) desbloquear("veterano");
    if (depois.nivel >= 5) desbloquear("nivel5");
    if (depois.nivel >= 10) desbloquear("nivel10");
    const naProva = C.selecionadas();
    if (naProva.length && naProva.every(u => s.unidadesJogadas[u.id])) desbloquear("explorador");

    return { xpGanho, antes, depois, subiu: depois.nivel > antes.nivel, novoRecorde };
  }

  function zerarProgresso() {
    ["xp", "stats", "medalhas", "recordes", "estrelas", "caderno"].forEach(k => localStorage.removeItem("dh:" + k));
  }

  return {
    NIVEIS, MEDALHAS, AVATARES,
    perfil, salvarPerfil, nivelInfo, stats, medalhasGanhas, desbloquear,
    recordes, estrelasSalvas, caderno, adicionarAoCaderno, tirarDoCaderno,
    registrarPartida, zerarProgresso
  };
})();
