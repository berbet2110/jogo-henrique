// Ferramentas usadas em todo o app.
const U = (() => {
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function embaralhar(lista) {
    const a = lista.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function hash(str) {
    let h = 5381;
    for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36);
  }

  function novoId(prefixo = "u") {
    return prefixo + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  // Mini formatação dos resumos:
  // "# Título", "## Subtítulo", "- item", "> dica", **negrito**, ==marca-texto==
  function md(texto) {
    const inline = s => s
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/==(.+?)==/g, "<mark>$1</mark>");
    let html = "", lista = false;
    for (const linha of esc(texto).split(/\r?\n/)) {
      const t = linha.trim();
      if (/^[-•]\s/.test(t)) {
        if (!lista) { html += "<ul>"; lista = true; }
        html += `<li>${inline(t.replace(/^[-•]\s+/, ""))}</li>`;
        continue;
      }
      if (lista) { html += "</ul>"; lista = false; }
      if (!t) continue;
      if (t.startsWith("## ")) html += `<h3>${inline(t.slice(3))}</h3>`;
      else if (t.startsWith("# ")) html += `<h2>${inline(t.slice(2))}</h2>`;
      else if (t.startsWith("&gt; ")) html += `<div class="callout">💡 ${inline(t.slice(5))}</div>`;
      else html += `<p>${inline(t)}</p>`;
    }
    if (lista) html += "</ul>";
    return html;
  }

  // ---------- sons ----------
  let ctx = null;
  const somLigado = () => localStorage.getItem("dh:som") !== "off";
  function tocar(notas, volume = 0.16) {
    if (!somLigado()) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume();
      let t = ctx.currentTime;
      for (const [freq, dur, tipo] of notas) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = tipo || "sine";
        o.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(volume, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g).connect(ctx.destination);
        o.start(t);
        o.stop(t + dur + 0.02);
        t += dur * 0.75;
      }
    } catch { /* sem som */ }
  }
  const som = {
    clique: () => tocar([[520, 0.05, "triangle"]], 0.08),
    acerto: () => tocar([[660, 0.1, "triangle"], [990, 0.18, "triangle"]]),
    combo: () => tocar([[660, 0.08, "square"], [880, 0.08, "square"], [1320, 0.16, "square"]], 0.08),
    erro: () => tocar([[240, 0.14, "sawtooth"], [180, 0.22, "sawtooth"]], 0.09),
    fim: () => tocar([[523, 0.14], [659, 0.14], [784, 0.14], [1047, 0.4]]),
    nivel: () => tocar([[392, 0.12, "square"], [523, 0.12, "square"], [659, 0.12, "square"], [784, 0.12, "square"], [1047, 0.5, "triangle"]], 0.08),
    tique: () => tocar([[1200, 0.04, "square"]], 0.05),
    medalha: () => tocar([[880, 0.1, "triangle"], [1175, 0.1, "triangle"], [1568, 0.3, "triangle"]])
  };

  // ---------- avisos (toast) ----------
  function toast(msg, icone = "✨", tipo = "") {
    let box = document.getElementById("toasts");
    const t = document.createElement("div");
    t.className = `toast ${tipo}`;
    t.innerHTML = `<span class="toast-icone">${icone}</span><span>${msg}</span>`;
    box.appendChild(t);
    setTimeout(() => t.classList.add("sair"), 3200);
    setTimeout(() => t.remove(), 3700);
  }

  // ---------- janelas (modal) ----------
  function modal({ titulo = "", html = "", botoes = [{ texto: "OK", valor: true, classe: "btn-primario" }], aoAbrir, larga = false } = {}) {
    return new Promise(resolve => {
      const fundo = document.createElement("div");
      fundo.className = "modal-fundo";
      fundo.innerHTML = `
        <div class="modal ${larga ? "larga" : ""}" role="dialog" aria-modal="true">
          ${titulo ? `<h2 class="modal-titulo">${titulo}</h2>` : ""}
          <div class="modal-corpo">${html}</div>
          <div class="modal-botoes">
            ${botoes.map((b, i) => `<button class="btn ${b.classe || "btn-vidro"}" data-i="${i}">${b.texto}</button>`).join("")}
          </div>
        </div>`;
      document.body.appendChild(fundo);
      const fechar = valor => {
        fundo.classList.add("sair");
        setTimeout(() => fundo.remove(), 200);
        document.removeEventListener("keydown", tecla);
        resolve(valor);
      };
      const tecla = e => { if (e.key === "Escape") fechar(null); };
      document.addEventListener("keydown", tecla);
      fundo.addEventListener("click", e => { if (e.target === fundo) fechar(null); });
      fundo.querySelectorAll(".modal-botoes .btn").forEach(b => {
        b.onclick = () => {
          const def = botoes[Number(b.dataset.i)];
          const valor = typeof def.valor === "function" ? def.valor(fundo) : def.valor;
          if (valor === undefined) return; // validação falhou: não fecha
          fechar(valor);
        };
      });
      if (aoAbrir) aoAbrir(fundo);
      const foco = fundo.querySelector("input, textarea, select") || fundo.querySelector(".modal-botoes .btn:last-child");
      if (foco) setTimeout(() => foco.focus(), 50);
    });
  }

  const confirmar = (msg, sim = "Sim", nao = "Cancelar", perigo = false) => modal({
    titulo: "Tem certeza?",
    html: `<p>${msg}</p>`,
    botoes: [{ texto: nao, valor: false }, { texto: sim, valor: true, classe: perigo ? "btn-perigo" : "btn-primario" }]
  });

  const avisar = (titulo, msg) => modal({ titulo, html: `<p>${msg}</p>` });

  // ---------- efeitos ----------
  function particulas(x, y, cores = ["#22e584", "#7cf7ff", "#ffe066", "#ff7ad9"], qtd = 18) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (let i = 0; i < qtd; i++) {
      const p = document.createElement("span");
      p.className = "particula";
      const ang = (Math.PI * 2 * i) / qtd + Math.random() * 0.4;
      const dist = 60 + Math.random() * 90;
      p.style.left = x + "px";
      p.style.top = y + "px";
      p.style.background = cores[i % cores.length];
      p.style.setProperty("--dx", Math.cos(ang) * dist + "px");
      p.style.setProperty("--dy", Math.sin(ang) * dist + "px");
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 900);
    }
  }

  function confete(qtd = 120) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cores = ["#7c5cff", "#00d4ff", "#22e584", "#ffe066", "#ff7ad9", "#ff8a1f"];
    for (let i = 0; i < qtd; i++) {
      const c = document.createElement("span");
      c.className = "confete";
      c.style.left = Math.random() * 100 + "vw";
      c.style.background = cores[i % cores.length];
      c.style.animationDelay = Math.random() * 0.9 + "s";
      c.style.animationDuration = 2.2 + Math.random() * 2 + "s";
      c.style.setProperty("--giro", (Math.random() > 0.5 ? 1 : -1) * (360 + Math.random() * 720) + "deg");
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 5500);
    }
  }

  // ---------- arquivos ----------
  function baixar(nome, conteudo, tipo = "application/json") {
    const blob = new Blob([conteudo], { type: tipo });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = nome;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  function escolherArquivos(accept, multiplo = false) {
    return new Promise(resolve => {
      const inp = document.createElement("input");
      inp.type = "file";
      inp.accept = accept;
      inp.multiple = multiplo;
      inp.onchange = () => resolve([...inp.files]);
      inp.click();
    });
  }

  const lerTexto = arquivo => new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = () => rej(r.error);
    r.readAsText(arquivo);
  });

  const lerDataURL = arquivo => new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = () => rej(r.error);
    r.readAsDataURL(arquivo);
  });

  function carregarImagem(src) {
    return new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = rej;
      img.src = src;
    });
  }

  // Diminui a foto para caber bem no aparelho (máx. 1600 px, JPEG).
  async function comprimirImagem(arquivo, max = 1600, qualidade = 0.75) {
    const img = await carregarImagem(await lerDataURL(arquivo));
    const escala = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * escala);
    c.height = Math.round(img.height * escala);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", qualidade);
  }

  // Gira uma foto 90° para a direita.
  async function girarImagem(src) {
    const img = await carregarImagem(src);
    const c = document.createElement("canvas");
    c.width = img.height;
    c.height = img.width;
    const g = c.getContext("2d");
    g.translate(c.width / 2, c.height / 2);
    g.rotate(Math.PI / 2);
    g.drawImage(img, -img.width / 2, -img.height / 2);
    return c.toDataURL("image/jpeg", 0.8);
  }

  // Converte o caminho de uma foto em texto (data URL) para exportar.
  async function fotoParaDataURL(src) {
    if (src.startsWith("data:")) return src;
    try {
      const r = await fetch(src);
      const blob = await r.blob();
      return await lerDataURL(blob);
    } catch {
      return src;
    }
  }

  function dataHoje() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  return {
    esc, embaralhar, hash, novoId, md, som, somLigado, toast, modal, confirmar, avisar,
    particulas, confete, baixar, escolherArquivos, lerTexto, comprimirImagem, girarImagem,
    fotoParaDataURL, dataHoje
  };
})();
