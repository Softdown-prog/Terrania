# ADR 0207 — Bárbaro da Neve

**Estado:** aceito. Terceira fatia do lote L2 do Norte (esquimós e bárbaros; `docs/BESTIARIO_NORTE.md`): o **guerreiro dos povos do gelo**.

## Decisão
1. **Ficha** (`src/monsters/north/barbarians/snow-barbarian.ts`, pasta nova `barbarians`): Bárbaro da Neve, 170 de vida, golpe de 24, 100 de experiência, velocidade 70, corpo a corpo (alcance 30, recarga 1,3 s). Ataque novo `ice-axe` (tipo `SpecialAttack`). Mora na neve profunda; nunca em caverna. Saque: **Machado de Gelo** (45%), **Pele de Foca** (35%) e **Carne Gorda** (30%).
2. **Investida e empurrão**: acima de **70 px** do herói ele corre **30% mais** (`snowBarbarianCharge`, só para `ice-axe`); de perto anda no passo normal. Cada machadada que acerta **empurra o herói 22 px** para trás (`pushFrom`, que respeita parede). Os números e a regra moram no arquivo da espécie; o motor só os chama (`RegionalMonster`).
3. **Jeito de andar**: pesado (`stomp`) e de investida (`rush`), **sem recuo**: luta até a morte.
4. **Desenho** (`src/render/creatures/north/barbarians/snowBarbarian.ts`): de frente, largo e musculoso, peito e braços nus pintados de azul, colete e capa de pele de urso, calça de couro, botas de pele, cinto largo com fivela de osso, capacete de couro com **dois chifres de osso**, tranças, barba cheia e **machado de gelo** (cabo com tiras, lâmina de gelo azul com brilho, gancho de osso). Na machadada o machado sobe acima da cabeça; ferido, mostra cortes no peito e no rosto. Cabe sob a barra de vida em repouso.
5. `NORTH_FOLK_KINDS` ganha o bárbaro; o catálogo passa de 50 para 51 entradas (50 espécies regionais).

## Caminhar (regra do dono, ADR 0205)
Passa pela auditoria geral (`tests/creatures/walk-audit.test.ts`): anda para o herói dos dois lados e olha para onde anda, faz ronda, dá a volta em obstáculo, **não fica empacado no mundo de verdade** e o respawn é regular. Entrou nas amostras do mundo real e do respawn.

## Fora desta fatia
Berserker e Arqueiro Bárbaro (os dois últimos do lote) e os **acampamentos de gelo**; a lista de trabalho do dono sobre arma de gelo como item do herói. O empurrão ainda não tem animação do herói.

## Verificação
`tests/regions/north-snow-barbarian.test.ts` (15 testes): ficha completa; saque (800 sorteios); jeito de andar e ausência de recuo; investida (limiar exato de 70 px e passo maior que o de perto, no jogo); machadada de 24 de dano com empurrão maior que o tranco comum e barrado por parede; nasce só na neve profunda; desenho de frente e registro; passada e preparo; o desenho muda com passada, preparo, ferimento e tempo; contagens exatas de operações; assinaturas fixas; paleta; ferimento pela vida da ficha; piscada; arte na pasta certa. Contadores de espécies (50 → 51 entradas) e contrato de arte atualizados, sem baixar nenhum piso. Mutação à mão: ficha, comportamento e investida 17 de 17 mortas; ligação ao motor 3 de 3; desenho 16 de 17 (a que sobrevive muda só o raio da sombra, que a gravação não mede). Conferido a olho em quatro poses.
