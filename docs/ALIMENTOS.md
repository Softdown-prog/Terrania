# Comida além do NPC: frutas, caça e cabanas na floresta

**Proposta** do dono (2026-11-29). **Nada disto está feito ainda:** este documento junta o pedido, o que já existe e o que falta decidir. **Todos os números, nomes e escolhas abaixo são propostas que o dono ajusta.**

## O pedido
Hoje o jogador só consegue comida **comprando de um NPC** (a Lina troca por moedas). O dono pediu outras formas:
1. **Árvores de frutas** (maçã, banana, outras) que o jogador **colhe** e que **nascem de novo** depois de 1 ou 2 horas.
2. **Carne dos animais:** os animais podem deixar **carne crua**, que se **troca por carne assada**.
3. **Cabanas no meio da floresta** com NPCs **caçadores** ou **agricultores** que **vendem alimento**.

## O que já existe e ajuda
- **Os alimentos** (`src/engine/character/foods/`, um arquivo cada): **Maçã** (8 de vida aos poucos, 6 moedas), **Pão** e **Carne assada** (30 de vida, 18 moedas). Comer cura aos poucos e devolve mana a quem usa mana. Pilhas de até 99 (`FoodId`, `FoodCounts`, save e HUD já tratam).
- **A compra** de alimento (`buyFood`, a Lina, perto da hospedaria da vila) e o preço em moedas.
- **Pontos de coleta que brotam de novo** (`CaveGathering`, ADR 0105): o herói chega perto, colhe, o ponto fica anotado como colhido no save e **volta depois de um tempo, com o herói longe**. É o mesmo mecanismo que serve para as árvores (na superfície o jogo já guarda o "derrotado e volta" por id e relógio: `defeated` e `respawnAt`, ADR 0029).
- **Os saques das criaturas** (`rollCreatureLoot`, `loot.ts`) e a troca de material por moedas.
- **Prédios e NPCs por região** (cadastro de cenário por região, ADR 0048; capital e Poço Negro como modelo de prédio com porta, interior e NPC).

## O que seria feito, em fatias (proposta)
1. **F1 — mais alimentos e a carne crua.** Frutas novas, cada uma no seu arquivo (por exemplo banana, laranja, pera, tâmara, coco, frutas silvestres), com cura e mana próprias e preço; a **carne crua** como item (não se come: precisa assar). Troca **crua por assada** com a Lina por uma taxa pequena em moedas (e depois com os caçadores das cabanas).
2. **F2 — árvores frutíferas.** Colocadas de forma determinística pelo mapa (a mesma semente dá sempre as mesmas árvores), por região e clima: maçã e pera no Centro, tâmara no deserto do Sul, banana e coco nas ilhas do Leste, frutas silvestres no Norte. O tronco bloqueia o caminho (colisão). Colher chegando perto, **só com lugar na bolsa**; a árvore fica **sem frutas** (desenho próprio) e **volta a dar frutas depois de 1 a 2 horas de jogo** (varia de árvore para árvore, sempre igual para a mesma árvore); entra no save pelo mesmo registro de "colhido e volta". **Feito (0184, primeira fatia):** macieiras no Centro (30% das árvores de folha larga da mata), maçã ao chegar perto, volta em 1 h 30, cinco maçãs desenhadas na copa; sem colisão nova (o tronco já bloqueava). Faltam as outras frutas e regiões.
3. **F3 — carne dos animais.** Os animais de caça (javali, lobo, rato, cobra e parecidos) passam a deixar **carne crua** de vez em quando (chance e quantidade por espécie); monstros que não são bicho (golem, espírito, morto-vivo) não deixam.
4. **F4 — cabanas na floresta.** Cabanas pequenas espalhadas nas matas de cada região, cada uma com um **NPC** (caçador ou agricultor) que **vende alimento do que cultiva ou caça** e, nos caçadores, **assa a carne crua**. Entram na planta do mapa e na colisão como os outros prédios, e na conversa/loja que já existe.

## Perguntas que precisam da decisão do dono (com a minha sugestão)
1. **As "1 ou 2 horas" contam de que tempo?** Sugestão: **tempo de jogo** (o relógio da aventura, que só anda enquanto se joga), como os pontos de coleta e os monstros que voltam. Contar o tempo real (com o jogo fechado) exigiria ler a hora do aparelho, que o motor do jogo evita de propósito para continuar determinístico.
2. **Quais frutas em cada região?** Sugestão: a lista acima (Centro: maçã e pera; Sul: tâmara; Leste: banana e coco; Norte: frutas silvestres; Oeste: a definir quando a região ganhar vida). Quantas árvores por mata é número a calibrar.
3. **A carne crua pode ser comida?** Sugestão: **não**; precisa assar (com um NPC, por uma taxa pequena, ou em uma **fogueira** nas cabanas, numa fatia futura).
4. **Quanto cura cada coisa?** Sugestão: frutas curam **pouco** (como a maçã de hoje, de 5 a 10), a carne assada e o pão curam **muito** (como hoje), para a fruta ajudar a viagem sem substituir o pão e a carne; o preço da cabana é igual ao da Lina.
5. **As cabanas ficam em zona segura?** Sugestão: **sim, um pequeno círculo seguro em volta** (monstros não entram), para o jogador poder parar, comprar e assar sem lutar.

## Decidido por enquanto
Nada além do pedido. A ordem proposta: **F1** (alimentos e carne crua), **F2** (árvores), **F3** (carne dos animais), **F4** (cabanas), depois das respostas acima.
