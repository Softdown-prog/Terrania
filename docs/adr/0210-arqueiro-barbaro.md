# ADR 0210 — Arqueiro Bárbaro

**Estado:** aceito. Quinta e última fatia do lote L2 do Norte (esquimós e bárbaros; `docs/BESTIARIO_NORTE.md`): o **atirador dos povos do gelo**.

## Decisão
1. **Ficha** (`src/monsters/north/barbarians/snow-archer.ts`): Arqueiro Bárbaro, 105 de vida, golpe de 24, 95 de experiência, velocidade 64, alcance 224 px (**7 tiles**), recarga 1,8 s. Ataque novo `ice-arrow` (tipo `SpecialAttack`): a flecha acerta de longe com 75% do golpe (18) e deixa o herói **lento por 3 s** (status `slow` já existente: anda a 58%). A parede segura a flecha, como em todo ataque à distância. Mora na neve profunda; nunca em caverna. Saque: **Flecha de Gelo** (60%), **Pele de Foca** (35%) e **Corda de Tendão** (15%).
2. **Jeito de andar**: com cautela (`cautious`), mantém a distância para atirar (o motor já faz isso para ataques à distância; `ice-arrow` entrou na lista de quem mantém distância) e **recua com 35% da vida ou menos**.
3. **Desenho** (`src/render/creatures/north/barbarians/snowArcher.ts`): de frente, esguio, capuz de pele com orelhas, colete de couro cru amarrado, pintura azul no rosto e nos braços, perneiras de pele, aljava de flechas de gelo atrás do ombro e arco longo de madeira e osso. Parado, a flecha de gelo já está encaixada; no preparo do tiro a mão da corda sobe até o queixo e o arco se curva. Ferido, mostra cortes. Cabe sob a barra de vida em repouso.
4. `NORTH_FOLK_KINDS` ganha o arqueiro; o catálogo passa de 52 para 53 entradas (52 espécies regionais). O lote L2 do Norte está completo; faltam os acampamentos de gelo.

## Caminhar e nascimento (regra do dono, ADR 0205)
Passa pela auditoria geral (`tests/creatures/walk-audit.test.ts`): anda para o herói e olha para onde anda, faz ronda, contorna obstáculo, não fica empacado no mundo de verdade e o respawn é regular. Entrou nas amostras do mundo real e do respawn.

**Conserto do teste de respawn:** incluir uma espécie nova mudou o primeiro nascimento do Esquimó Caçador para um lugar com árvore ou pedra ao lado, e o motor tirou o herói de lá; o teste media outro lugar e reprovou "nasceu perto do herói". O teste agora escolhe o primeiro nascimento com chão livre ao lado do herói (`spawnWithRoomForHero`) em vez de supor que o primeiro serve.

## Fora desta fatia
Os acampamentos de gelo (onde esquimós e bárbaros moram juntos) e os lotes L3 a L6.

## Verificação
`tests/regions/north-snow-archer.test.ts` (15 testes): ficha completa; saque (800 sorteios); jeito de andar e recuo exato (34,3% recua, 35,2% não); mantém a distância e foge ferido; flecha com 18 de dano, lentidão de 3 s, fora dos 7 tiles não acerta e a parede segura; nasce só na neve profunda; desenho de frente e registro; passada e puxada vêm do movimento; o desenho muda com passada, puxada gradual e ferimento; contagens exatas de operações; hálito com pouco movimento e piscada; assinaturas fixas; ferimento pela vida da ficha (68 de 105); paleta e limite sob a barra de vida; arte na pasta certa. Contadores de espécies e contrato de arte atualizados, sem baixar nenhum piso. Mutação à mão: ficha e comportamento 16 de 16 mortas; ligação ao motor 1 de 1; desenho 20 de 21 (a que sobrevive muda só o raio da sombra, que a gravação não mede). Conferido a olho em quatro poses, parado, andando e puxando a corda.
