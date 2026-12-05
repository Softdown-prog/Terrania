# ADR 0189 — Lebre da Neve, o primeiro monstro novo do Norte

**Estado:** aceito. Quarta fatia da Região Norte (`docs/PLANO_DAS_REGIOES.md`, seção 10) e primeira do lote L1 do bestiário (`docs/BESTIARIO_NORTE.md`).

## O que se achou
O Norte tinha só seis monstros, todos fortes (140 a 450 de vida). Quem chegava lá com pouco nível não encontrava nenhuma presa fraca para começar, e a neve parecia vazia fora das lutas. O plano pede 26 criaturas; esta fatia entra com **uma** e prova o caminho completo (ficha, jeito de andar, desenho, saque e nascimento) antes de repetir para as outras.

## Decisão
1. **Ficha** (`src/monsters/north/hares/snow-hare.ts`): Lebre da Neve, 30 de vida, golpe de 5, 12 de experiência, rápida (112), sem ataque especial. Mora na **tundra e no campo de neve**, nunca em caverna (`caveThemes` vazio, como o javali e o lobo do Centro). Saque: **Pelo Branco** (60 %) e **Carne de Lebre** (45 %).
2. **Jeito de andar**: saltos (`hop`), perseguição cautelosa e **fuga com 60 % da vida ou menos** (`retreatAt: .6`) — a lebre só se defende e foge cedo.
3. **Desenho** (`src/render/creatures/north/hares/snowHare.ts`), com o kit de anatomia: dorso alto de quem vive pronto para saltar, patas de trás compridas, pelagem branca de inverno com sombra azulada, rabo de bolinha, orelhas longas de ponta preta que se deitam quando ela corre, olho grande, nariz rosado e bigodes; arranhões a partir de 35 % de ferida. Olha para a esquerda e é espelhada, como as outras de perfil.
4. **Lista nova** `NORTH_COMMON_KINDS` em `src/monsters/catalog.ts`, para o povo comum do Norte que vem nos próximos lotes; o catálogo passa de 42 para 43 espécies.
5. **Nascimento**: nenhum sistema novo. O povoamento regional que já existe (`regionalSurfaceSpawns`) escolhe os bichos pela região e pelo bioma da ficha, então a lebre aparece sozinha na neve do Norte e em nenhum outro lugar.
6. **Regra de teste**: a porta de entrada do Norte pode ser mais fraca (25–250 de vida, 4–25 de golpe) que os primeiros bichos da segunda onda (35 e 6); a lista `NORTH_COMMON_KINDS` carrega essa exceção.

## Fora desta fatia
Raposa ártica, corvo da nevasca, morsa e foca (o resto do lote L1); melhorar a aparência dos seis monstros que já existem; usar a escada de dificuldade (ADR 0185) para decidir quais criaturas nascem a que distância; o uso da Carne de Lebre como comida crua (pendência de carne crua).

## Verificação
`tests/regions/north-snow-hare.test.ts` (12 testes): a ficha e a lista; o saque sorteado de forma estável; a fuga com 60 % (exatamente 60, 63 e morta); ferida, ela foge do herói e inteira, se aproxima; nasce só na tundra e no campo de neve do Norte (varredura de blocos); o lado do desenho e o registro; passada, mordida e ferimento mudam o desenho (e o ferimento leve não aparece); a ponta da orelha fica mais alta parada que correndo; respira com o tempo; pelagem clara com sombra azulada e rosa; dorso alto e patas de trás maiores; a arte mora na pasta do Norte e não importa a de outra região. Testes de contagem (42 → 43 espécies) e o contrato de arte (`tests/helpers/artAssets.ts`, dois desenhos novos) atualizados, sem baixar nenhum piso. Mutação à mão: ficha, comportamento e saque, 11 de 11 mortas; desenho, 6 de 14 mortas — as que sobrevivem são enfeites (piscar, respiração, rabo, ordem das patas), conferidos a olho em quatro poses.
