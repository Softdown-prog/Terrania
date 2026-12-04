# ADR 0184 — Macieiras na floresta do Centro (F2, primeira fatia)

**Estado:** aceito (pedido do dono em 2026-12-04: "comestíveis no mapa: árvores de frutas que voltam a dar fruta em 1 a 2 horas"; `docs/ALIMENTOS.md`, fatia F2).

## O que se achou
Maçã só se comprava (a Lina, 6 moedas). O mapa tinha árvores, mas todas eram só enfeite. Nenhum alimento aparecia fora de NPC.

## Decisão
1. **Não há objeto novo:** 30% das árvores de **folha larga** (decoração até 0,9; acima disso é pinheiro) da mata do **Centro** passam a ser macieiras. O sorteio é fixo pela semente (`fruitTreeAt`, `src/world/center/fruitTrees.ts`), então o mundo é igual em todo computador e o save só precisa guardar o que foi colhido. Id da árvore: `fruit:<tx>:<ty>`.
2. **Colher é chegar perto:** a cada vez que o herói muda de tile, o motor olha os 8 tiles em volta (o tronco bloqueia, então ele nunca está em cima). Cada macieira com fruta dá **uma maçã** na bolsa (`harvestFruitAt`, `src/engine/gathering/fruitHarvest.ts`). Pilha cheia (99) não gasta a árvore: a fruta fica lá.
3. **Volta em 1 h 30 (5400 s de jogo):** a macieira entra na mesma lista dos "derrotados" (`defeated` + `respawnAt`) que os baús e os pontos de coleta das cavernas usam, com a regra nova em `respawnSecondsForId`. Vale também para o save, o limite de 2 h e o relógio que só anda jogando. Quando o prazo passa, a macieira sai da lista (sem refazer o povoamento de criaturas).
4. **Aviso e desenho:** a tela diz "Você colheu uma maçã." (ou "N maçãs"). Enquanto a árvore tem fruta, ela é desenhada com cinco maçãs vermelhas na copa (`drawApples`, ao lado da árvore, sem mexer nos sprites já guardados); colhida, volta a ser árvore comum. As prévias do site (sem jogo) mostram as macieiras sempre com fruta.
5. **Código:** `OfflineSimulation` ganhou `fruitTaken(id)` e `drainApples()`; `Inventory` ganhou `hasRoomForFood` e `addFood` (alimento achado, não comprado).

## Fora desta fatia
Outras frutas (pera, tâmara, banana, coco, frutas silvestres), macieiras fora do Centro, o tempo diferente por árvore (hoje 1 h 30 para todas, dentro do que o dono pediu, de 1 a 2 h), cogumelos comestíveis no mapa, carne crua e cabanas (fatias F1, F3 e F4 de `docs/ALIMENTOS.md`).

## Verificação
`tests/food/fruit-trees.test.ts` (11 testes): há macieiras, só em folha larga na mata do Centro, na fatia combinada; pinheiro nunca; sorteio fixo e dependente da semente; alcance nas oito direções e não a dois tiles; uma maçã por árvore, uma vez; pilha cheia não gasta a árvore; no jogo (dar, avisar uma vez, não repetir, voltar em 5400 s, sair da lista do prazo); save; aviso. Mutação à mão nos quatro arquivos (20 variações): sobraram só duas equivalentes (a condição `ground === "forest"` é implícita, porque no Centro toda árvore é de mata; e o atalho "só olhar ao mudar de tile" só economiza trabalho).
