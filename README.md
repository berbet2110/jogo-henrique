# Desafio do Henrique

Jogo de perguntas para estudar para a prova: Transportes, Energia e Meio Ambiente.

**Jogar:** https://berbet2110.github.io/jogo-henrique/

## Como funciona

- Escolha uma unidade (ou o **Modo Prova**, que mistura todas).
- Cada partida tem 10 desafios (20 no Modo Prova): múltipla escolha, verdadeiro ou falso e rodadas de classificar.
- Cada acerto vale 100 pontos, e acertos seguidos dão bônus 🔥.
- No fim aparecem as estrelas ⭐ e a lista do que foi errado, com a resposta certa e a explicação.
- O recorde de cada unidade fica salvo no navegador.
- No computador, dá para responder com as teclas 1 a 5 e avançar com Enter.

## Arquivos

- `index.html`: a página do jogo
- `style.css`: o visual
- `js/perguntas.js`: o banco de perguntas, separado por unidade
- `js/jogo.js`: a lógica do jogo

## Como adicionar perguntas ou unidades

Edite `js/perguntas.js`. Cada unidade é uma entrada dentro de `TEMAS`, e uma unidade nova aparece sozinha na tela inicial.
Em perguntas de múltipla escolha (`mc`), a **primeira opção é sempre a correta**: o jogo embaralha a ordem.
