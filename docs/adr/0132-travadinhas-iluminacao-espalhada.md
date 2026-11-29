# ADR 0132 — Travadinhas com muitos monstros: a iluminação das criaturas passa a se espalhar entre os quadros

**Estado:** entregue em 2026-11-29, direto na `main`, a pedido do dono ("o jogo tá dando umas travadinhas leves quando tem muito monstro na tela"). Primeiro **medir**, depois consertar o que dava para consertar sem mexer na arte (regra do ADR 0054: arte não se corta; ADR 0046: otimizar sem perder visual).

## O que foi medido
**O motor não é o problema.** `OfflineSimulation.update` com 10, 40, 100 e 300 monstros em volta do herói custa de 0,03 a 0,05 ms por quadro (máximo de 2,6 ms num único quadro, com 40). O custo está no **desenho**.

**O desenho de criaturas** (Chromium de verdade, tela 1280×720, zoom 1,5, criaturas andando, 6 s a 60 quadros por segundo; sem placa de vídeo, o pior caso, bom para comparar antes e depois). A ferramenta ficou no projeto: `npm run perf:creatures` (`scripts/perf-creatures.mjs`).

Duas causas, achadas lendo o cache da luz comum (ADR 0090) e confirmadas na medição:
1. **Trancos de seis em seis quadros.** A chave do quadro iluminado leva o tempo em degraus de 0,1 s, e o tempo é o mesmo para todas as criaturas: todas trocavam de quadro **no mesmo instante** e as iluminações novas vinham juntas, ficando só com o limite de 8 por quadro de tela. Com 10 criaturas, o quadro ia de 4 ms para 15 a 19 ms (4 a 8% dos quadros acima de 16,7 ms).
2. **O cache de 64 quadros era pequeno.** Passando de 64 criaturas na tela, o cache se esvaziava a cada degrau e o quadro chegava a **~150 ms**.

## O que mudou
- **Atraso do degrau por indivíduo** (`stepStagger` em `visualKey.ts`, usado em `renderRegionalCreature`): de 0 a 99 ms em passos de 1 ms, calculado do nome da espécie e do id (sempre o mesmo para o mesmo indivíduo, sem sorteio). Cada criatura passa a trocar de quadro em um instante diferente, e as iluminações novas se espalham entre os quadros. O ritmo é o mesmo (10 quadros por segundo) e o desenho de cada degrau também; só o compasso muda, em menos de um quadro "de cinema".
- **O cache comporta uma multidão:** `FRAME_CACHE_MAX` de 64 para 192 quadros. O teto de **pixels** (10 milhões, cerca de 40 MB) continua mandando em memória; em telas de alta densidade ele é que limita (cerca de 70 a 100 quadros), então o ganho dos 192 aparece plenamente em telas comuns.

## Resultado (três rodadas, antes e depois, no mesmo Chromium sem placa de vídeo)
| Criaturas | Antes | Depois |
| ---: | --- | --- |
| 10 | p95 15 a 19 ms; 4 a 8% dos quadros acima de 16,7 ms; máximo de 20 a 29 ms | p95 8 a 9 ms; **0%** acima de 16,7 ms; máximo de 11 a 18 ms |
| 20 | p95 16 a 20 ms; 3 a 19% acima de 16,7 ms | p95 14 a 19 ms; 1 a 17% acima (parecido; o ruído da máquina é grande) |
| 40 | p95 17 a 25 ms; 5 a 47% acima | p95 21 a 22 ms; 19 a 41% acima (**sem ganho claro**) |
| 80 | **média de 150 a 158 ms** por quadro | **média de 16 a 17 ms** (10 vezes mais rápido) |

## O que não melhorou, e por quê
Com 20 a 40 criaturas o trabalho total é o mesmo: cada iluminação nova custa cerca de 2 ms por software e o limite de 8 por quadro já estava no teto. O ganho ali é só em suavidade, e não apareceu de forma clara nas medidas. **O maior grupo de monstros que o mapa gera** (3×3 chunks, 768 px de lado) tem **24**, então a faixa de 20 a 40 é a que importa no jogo, e é a que ainda pode dar uma travadinha em aparelho fraco. O remédio de verdade seria diminuir o **custo de cada iluminação** (ou o ritmo, 10 quadros por segundo) sem mudar a arte; fica como próxima fatia, a combinar com o dono, porque mexe no visual da luz comum.

## O que não foi medido
- Um aparelho real (celular de 2018, o aparelho-alvo do ADR 0054): o Chromium daqui desenha por software e ajuda só a comparar antes e depois.
- A lista de batalha da tela (Angular) com muitos monstros: ela só se atualiza quando uma linha muda, mas não foi cronometrada.
- A caverna: usa a mesma luz comum, mas não foi medida à parte.

## Testes
`tests/lighting.test.ts` (13, três novos): o atraso (de 0 a 99 ms, sempre o mesmo para o mesmo indivíduo, espalhado entre indivíduos); **as iluminações novas se espalham** (60 criaturas paradas, 120 quadros: nenhum quadro de tela refaz mais de um terço da multidão, e sem o atraso seriam as 60 de uma vez); **o cache comporta uma multidão** (cem criaturas pedidas duas vezes no mesmo instante, iluminadas uma vez só; com o teto antigo refazia 36). Ajustados os testes do teto de quadros e da ligação do `renderRegionalCreature`. **Mutações:** 8 tentadas (sem atraso, atraso largo demais ou curto demais, atraso que ignora o id, atraso fora do desenho, teto de 64 e de 96 quadros), todas pegas.

## O que vem depois
Companheiros (C1), conforme a ordem combinada, depois de decidir com o dono as perguntas de [COMPANHEIROS.md](../COMPANHEIROS.md). Se as travadinhas continuarem em aparelho real, a fatia de reduzir o custo de cada iluminação.
