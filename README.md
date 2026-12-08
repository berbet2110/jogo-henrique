# Desafio do Henrique

App de estudos em forma de jogo: resumos, fotos do livro, perguntas, níveis, medalhas e Caderno de Erros.
Feito para durar vários anos: o conteúdo é organizado por **ano** e **matéria**, e novas unidades entram por **pacotes de conteúdo**.

## Como abrir

- **Jeito mais fácil:** abra o arquivo `desafio-do-henrique.html` no navegador (Chrome recomendado). Tudo, inclusive as fotos, já está dentro dele.
- **Versão em pastas (para editar o código):** abra `index.html`. As fotos ficam na pasta `fotos/`.

O progresso e o conteúdo importado ficam guardados **no navegador do aparelho**. Use sempre o mesmo aparelho e o mesmo navegador, e faça **backup** de vez em quando (⚙️ Área de Conteúdo → Fazer backup).

## O que tem no jogo

- **Modo Prova:** mistura as unidades marcadas como “Na prova”.
- **Relâmpago:** quantas perguntas você acerta em 60 segundos (cada erro tira 3 s).
- **Caderno de Erros:** guarda as perguntas erradas para treinar de novo; quando você acerta, ela sai do caderno.
- **📅 Agenda de estudos:** coloque provas (o app divide o conteúdo até o dia e faz revisão geral na véspera), uma rotina semanal (um conteúdo por dia, revezando) ou um dia marcado. Todo dia aparece o **Estudo de hoje** na tela inicial: uma parte do resumo para ler + 10 perguntas para treinar. Vale para qualquer ano (1º ao 9º e 1º ao 3º do Ensino Médio) e qualquer matéria.
- **Biblioteca:** unidades por ano e matéria, cada uma com resumo, fotos do livro e jogo.
- **Conteúdo que já vem:** 5º ano de Geografia (3 unidades) e de Inglês (Units 5, 6, 7, 9, 10 e 11, com as questões dos exercícios do livro).
- **Tipos de pergunta:** múltipla escolha, verdadeiro ou falso, classificar e **coloque em ordem** (toca nas palavras para montar a frase).
- **Progresso:** XP, níveis, 15 medalhas, recordes e estrelas por unidade.
- **Perfil:** nome, ano escolar e avatar. Ao trocar de ano, o app oferece colocar na prova as unidades do novo ano.

## Como colocar conteúdo novo (todo ano, toda prova)

1. Tire fotos das páginas do livro.
2. Mande as fotos para o Claude junto com o texto do arquivo `como-pedir-conteudo-novo.txt`.
3. O Claude devolve um arquivo `.json` (o pacote).
4. No jogo: ⚙️ Área de Conteúdo → **Importar pacote** → escolha o arquivo e marque o que entra (resumo, quais fotos, perguntas).

Também dá para **criar** e **editar** unidades direto no app (➕ Criar unidade / ✏️).

**Perguntas automáticas:** se uma unidade não tiver perguntas, o app gera a partir do resumo. Escreva linhas como `- dog = cachorro` (ótimo para vocabulário) e destaque palavras com `**negrito**` ou `==marca-texto==`. No editor, o botão **✨ Gerar do resumo** cria as perguntas para você revisar. Fotos sozinhas não viram perguntas: para isso, mande as fotos para o Claude.

## Formato do pacote de conteúdo (.json)

```json
{
  "tipo": "pacote-desafio-henrique",
  "versao": 1,
  "unidades": [
    {
      "id": "cie6-sistema-solar",
      "ano": 6,
      "materia": "Ciências",
      "titulo": "Sistema Solar",
      "icone": "🪐",
      "cor": "#7c5cff",
      "descricao": "Planetas, Sol e movimentos da Terra",
      "resumo": "# Sistema Solar\n## O Sol\n- É uma **estrela**.\n- ==Fonte de luz e calor==.\n> Dica: ...",
      "fotos": [{ "src": "data:image/jpeg;base64,...", "legenda": "p. 40" }],
      "perguntas": [
        { "tipo": "mc", "p": "Pergunta?", "ops": ["CERTA (sempre a primeira)", "errada", "errada", "errada"], "exp": "Explicação curta." },
        { "tipo": "vf", "p": "Frase para julgar.", "v": true, "exp": "Explicação." },
        { "tipo": "sort", "p": "Classifique!", "cats": ["Categoria A", "Categoria B"],
          "itens": [["🌞 Item", 0, "dica"], ["🌑 Item", 1, "dica"]], "exp": "Explicação." },
        { "tipo": "ordem", "p": "Monte a pergunta:", "partes": ["what", "are", "the meerkats", "doing"], "fim": "?", "exp": "What are the meerkats doing?" }
      ]
    }
  ]
}
```

Regras:
- `id` único e estável (ex.: `materia+ano-tema`). Importar de novo um pacote com o mesmo `id` **atualiza** a unidade.
- `ano`: 1 a 9 = ensino fundamental; 10, 11 e 12 = 1º, 2º e 3º ano do ensino médio.
- Resumo: `# Título`, `## Subtítulo`, `- tópico`, `**negrito**`, `==marca-texto==`, `> dica`.
- Em `mc`, a **primeira opção é a correta** (o jogo embaralha). Em `sort`, o número de cada item é a posição da categoria (começando em 0), com até 5 categorias.
- Em `ordem`, `partes` vem na **ordem certa** (o jogo embaralha) e `fim` é a pontuação que fica fixa no final.
- Fotos: `src` como imagem em texto (`data:image/jpeg;base64,...`), de preferência com no máximo 1600 px.
- Um arquivo de **backup** também pode ser restaurado pela Área de Conteúdo.

## Arquivos

- `index.html`: a página
- `css/estilo.css`: o visual
- `js/util.js`: ferramentas (sons, janelas, efeitos, fotos)
- `js/armazenamento.js`: salvar no aparelho (localStorage + IndexedDB)
- `js/progresso.js`: perfil, XP, níveis, medalhas, recordes e Caderno de Erros
- `js/dados-base.js`: o conteúdo que já vem no jogo (5º ano, Geografia)
- `js/dados-ingles.js`: o conteúdo de Inglês que já vem no jogo (5º ano)
- `js/app.js`: navegação e telas principais
- `js/conteudo.js`: Área de Conteúdo (importar, criar, editar, backup)
- `js/gerador.js`: cria perguntas automáticas a partir do resumo
- `js/agenda.js`: agenda de estudos, estudo do dia e calendário
- `js/jogo.js`: o jogo (partida, Modo Prova, Relâmpago, Caderno de Erros)
- `js/fotos-base.js` e `fotos/`: fotos do livro usadas no conteúdo base. **Não vão para o GitHub** (são de um livro didático); ficam só no zip e no arquivo único. Sem eles, o jogo funciona normalmente, só sem as fotos do conteúdo base.
