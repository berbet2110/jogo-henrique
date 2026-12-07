// Gera perguntas automaticamente a partir do resumo de uma unidade.
// Funciona sem internet. Usa:
//  - pares "termo = significado" (também "termo – significado" ou "termo: significado"),
//    ótimo para vocabulário de inglês: "- dog = cachorro";
//  - palavras em **negrito** ou ==marca-texto== para criar "complete a frase"
//    e "verdadeiro ou falso".
const Gerador = (() => {
  const memoria = new Map();
  const IGNORAR_ESQUERDA = ["dica", "curiosidade", "exemplo", "exemplos", "obs", "observação", "atenção", "importante", "lembre", "resumo"];

  const tirarMarcas = s => s.replace(/\*\*(.+?)\*\*/g, "$1").replace(/==(.+?)==/g, "$1");
  const limparLinha = l => l.replace(/^>\s*/, "").replace(/^[-•*]\s+/, "").replace(/^\d+[.)]\s+/, "").trim();
  const minusc = s => s.toLocaleLowerCase("pt-BR");

  function termosDe(linha) {
    const out = [];
    for (const m of linha.matchAll(/\*\*(.+?)\*\*|==(.+?)==/g)) {
      const t = tirarMarcas(m[1] || m[2]).replace(/[.,;:!?]+$/, "").trim();
      if (t && t.length <= 60 && !out.some(x => minusc(x) === minusc(t))) out.push(t);
    }
    return out;
  }

  function parDe(linha) {
    const t = tirarMarcas(limparLinha(linha));
    const m = t.match(/\s[=–—]\s|\s-\s|\s?=\s?|:\s/);
    if (!m) return null;
    const a = t.slice(0, m.index).trim().replace(/^[^\p{L}\p{N}"“(]+/u, "").trim();
    const b = t.slice(m.index + m[0].length).trim().replace(/\.$/, "");
    if (!a || !b || a.length > 40 || b.length > 140) return null;
    if (a.split(/\s+/).length > 5) return null;
    if (IGNORAR_ESQUERDA.includes(minusc(a))) return null;
    return { a, b };
  }

  function distratores(certa, pool, n = 3) {
    const vistos = new Set([minusc(certa)]);
    const out = [];
    for (const x of U.embaralhar(pool)) {
      const k = minusc(x);
      if (vistos.has(k)) continue;
      vistos.add(k);
      out.push(x);
      if (out.length === n) break;
    }
    return out;
  }

  function trocarPrimeira(texto, termo, por) {
    const i = minusc(texto).indexOf(minusc(termo));
    if (i < 0) return null;
    return texto.slice(0, i) + por + texto.slice(i + termo.length);
  }

  function gerar(resumo) {
    resumo = String(resumo || "");
    if (memoria.has(resumo)) return memoria.get(resumo);

    const linhas = resumo.split(/\r?\n/).map(l => l.trim()).filter(l => l && !l.startsWith("#"));
    const pares = [];
    const frases = [];
    for (const l of linhas) {
      const p = parDe(l);
      if (p) { pares.push(p); continue; }
      const ts = termosDe(l);
      const txt = tirarMarcas(limparLinha(l));
      if (ts.length && txt.split(/\s+/).length >= 4) frases.push({ txt, ts });
    }

    const qs = [];
    // 1) pares termo = significado (vocabulário, definições)
    if (pares.length >= 2) {
      const As = pares.map(p => p.a);
      const Bs = pares.map(p => p.b);
      for (const p of pares) {
        const dB = distratores(p.b, Bs);
        if (dB.length) qs.push({ tipo: "mc", p: `Qual destas combina com “${p.a}”?`, ops: [p.b, ...dB], exp: `${p.a} → ${p.b}` });
        const dA = distratores(p.a, As);
        if (dA.length) qs.push({ tipo: "mc", p: `Qual destas combina com “${p.b}”?`, ops: [p.a, ...dA], exp: `${p.b} → ${p.a}` });
      }
    }

    // 2) complete a frase e verdadeiro/falso com as palavras destacadas
    const todos = [];
    [...frases.flatMap(f => f.ts), ...pares.map(p => p.a)].forEach(t => {
      if (!todos.some(x => minusc(x) === minusc(t))) todos.push(t);
    });
    if (todos.length >= 2) {
      frases.forEach((f, idx) => {
        const fora = todos.filter(x => !minusc(f.txt).includes(minusc(x)));
        for (const t of f.ts.slice(0, 2)) {
          const lacuna = trocarPrimeira(f.txt, t, "_____");
          const ds = distratores(t, fora);
          if (lacuna && ds.length) qs.push({ tipo: "mc", p: `Complete: “${lacuna}”`, ops: [t, ...ds], exp: f.txt });
        }
        if (todos.length >= 3) {
          if (idx % 2 === 0 || !fora.length) {
            qs.push({ tipo: "vf", p: f.txt, v: true, exp: `Verdadeiro! ${f.txt}` });
          } else {
            const falsa = trocarPrimeira(f.txt, f.ts[0], fora[Math.floor(Math.random() * fora.length)]);
            if (falsa) qs.push({ tipo: "vf", p: falsa, v: false, exp: `Falso! O certo é: ${f.txt}` });
          }
        }
      });
    }

    const vistos = new Set();
    const final = qs.filter(q => !vistos.has(q.p) && vistos.add(q.p)).slice(0, 60).map(q => ({ ...q, auto: true }));
    memoria.set(resumo, final);
    return final;
  }

  return { gerar };
})();
