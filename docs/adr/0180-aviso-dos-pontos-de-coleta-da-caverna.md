# ADR 0180 — A caverna explica os cogumelos e as raízes que se colhem

**Estado:** aceito (pedido do dono em 2026-12-04: "explicar os cogumelos e itens coletáveis das cavernas").

## O que se achou
As cavernas de tema verdejante (a Masmorra das Raízes, ADR 0105) têm três pontos de coleta por andar: tufos de cogumelo (Esporos de Cogumelo) e de raiz (Raiz Retorcida nos dois andares de cima, Seiva Viva dali para baixo). O herói colhe ao chegar perto e o jogo avisa "Você colheu: …" **depois**, mas **nada diz antes** o que são os tufos brilhando no chão, que dá para colher nem que o material vale dinheiro e volta a brotar.

## Decisão
1. `CaveGathering.hasPoints` diz se o andar tem algum ponto (colhido ou não); `gatherHint(room)` devolve o trecho do aviso (`GATHER_HINT`) ou vazio.
2. `Game.enterCave` e `Game.changeCaveFloor` acrescentam o trecho à mensagem de chegada: "Há cogumelos e raízes brilhando no chão: chegue perto para colher. São materiais que dá para vender, e brotam de novo depois de um tempo." Andares sem pontos não dizem nada.

## Fora desta fatia
Dar usos novos a esses materiais (hoje só se vendem, ver `docs/ITENS_DE_SAQUE.md`) e criar pontos de coleta em outros temas de caverna: dependem das respostas do dono sobre itens de saque.

## Verificação
`tests/cave-gathering.test.ts` (teste novo): o aviso aparece quando há pontos, continua quando todos foram colhidos, some nas cavernas de outros temas, a caverna vazia não tem pontos, e o jogo usa `gatherHint` nos dois lugares. Mutação automática no arquivo: só sobreviveram variações equivalentes (módulo 3 com índices de 0 a 2, limite fracionário num contador inteiro, `splice` com fração).
