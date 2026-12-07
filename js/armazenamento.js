// Guarda os dados no próprio aparelho.
// - Configurações e progresso: localStorage (prefixo "dh:")
// - Unidades criadas/importadas (com fotos): IndexedDB
const Armazem = (() => {
  const PREFIXO = "dh:";
  let idbFunciona = true;
  const memoria = new Map();
  let promessaDb = null;

  function ler(chave, padrao) {
    try {
      const v = localStorage.getItem(PREFIXO + chave);
      return v === null ? padrao : JSON.parse(v);
    } catch {
      return padrao;
    }
  }

  function gravar(chave, valor) {
    try {
      localStorage.setItem(PREFIXO + chave, JSON.stringify(valor));
    } catch (e) {
      console.warn("Não deu para salvar", chave, e);
    }
  }

  function todasChaves() {
    const out = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PREFIXO)) out[k.slice(PREFIXO.length)] = localStorage.getItem(k);
    }
    return out;
  }

  function restaurarChaves(obj) {
    Object.keys(todasChaves()).forEach(k => localStorage.removeItem(PREFIXO + k));
    Object.entries(obj || {}).forEach(([k, v]) => localStorage.setItem(PREFIXO + k, v));
  }

  function abrir() {
    if (promessaDb) return promessaDb;
    promessaDb = new Promise((res, rej) => {
      if (!window.indexedDB) return rej(new Error("sem IndexedDB"));
      const r = indexedDB.open("desafio-henrique", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("unidades", { keyPath: "id" });
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    return promessaDb;
  }

  async function operacao(modo, fn) {
    const db = await abrir();
    return new Promise((res, rej) => {
      const t = db.transaction("unidades", modo);
      const req = fn(t.objectStore("unidades"));
      t.oncomplete = () => res(req ? req.result : undefined);
      t.onerror = () => rej(t.error);
      t.onabort = () => rej(t.error);
    });
  }

  async function listarUnidades() {
    try {
      return (await operacao("readonly", s => s.getAll())) || [];
    } catch {
      idbFunciona = false;
      return [...memoria.values()];
    }
  }

  async function salvarUnidade(u) {
    memoria.set(u.id, u);
    try {
      await operacao("readwrite", s => s.put(u));
    } catch {
      idbFunciona = false;
    }
  }

  async function apagarUnidade(id) {
    memoria.delete(id);
    try {
      await operacao("readwrite", s => s.delete(id));
    } catch {
      idbFunciona = false;
    }
  }

  async function apagarTodasUnidades() {
    memoria.clear();
    try {
      await operacao("readwrite", s => s.clear());
    } catch {
      idbFunciona = false;
    }
  }

  async function pedirArmazenamentoPersistente() {
    try {
      if (navigator.storage && navigator.storage.persist) await navigator.storage.persist();
    } catch { /* tudo bem */ }
  }

  return {
    ler, gravar, todasChaves, restaurarChaves,
    listarUnidades, salvarUnidade, apagarUnidade, apagarTodasUnidades,
    pedirArmazenamentoPersistente,
    get idbFunciona() { return idbFunciona; }
  };
})();
