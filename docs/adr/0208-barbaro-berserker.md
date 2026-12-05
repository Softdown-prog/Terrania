# ADR 0208 — Bárbaro Berserker

**Estado:** aceito. Quarta fatia do lote L2 do Norte (esquimós e bárbaros; `docs/BESTIARIO_NORTE.md`): o **guerreiro que a fúria toma**.

## Decisão
1. **Ficha** (`src/monsters/north/barbarians/snow-berserker.ts`): Bárbaro Berserker, 150 de vida, golpe de 28, 115 de experiência, velocidade 74, corpo a corpo (alcance 30, recarga 1,2 s). Ataque novo `berserk` (tipo `SpecialAttack`). Mora na neve profunda; nunca em caverna. Saque: **Colar de Dentes** (40%), **Pele de Foca** (30%) e **Carne Gorda** (25%).
2. **A fúria**: com **50% da vida ou menos (inclusive)** e ainda vivo, o golpe sobe **50%** (28 → 42), a corrida **30%** e a **defesa cai de 5 para 0**. De vida cheia a couraça de couro e peles segura (defesa 5, só dele); enfurecido, qualquer golpe do herói entra inteiro. As regras (`berserkRaging`, `berserkDefense` e as constantes) moram no arquivo da espécie; o motor só as chama (`RegionalMonster`: defesa, passo da perseguição e golpe).
3. **Jeito de andar**: pesado (`stomp`), corre direto e de lado a lado (`direct`, balanço grande), **sem recuo**.
4. **Desenho** (`src/render/creatures/north/barbarians/snowBerserker.ts`): de frente, magro e nervoso, peito nu com costelas e riscos de tinta vermelha, colar de dentes, saiote de peles, pernas enfaixadas, cabelo e barba selvagens e **dois machadinhos de osso** (o da frente sobe no preparo do golpe). **A fúria aparece no desenho** (a partir do mesmo ponto da ficha: ferimento ≥ 0,5): os olhos ardem em vermelho e não piscam mais, a boca se abre num grito com dentes, as veias saltam no peito, a cabeça treme, o peito arfa rápido e sai vapor. Antes disso, cortes aparecem a partir de 35% de ferimento. Cabe sob a barra de vida em repouso.
5. `NORTH_FOLK_KINDS` ganha o berserker; o catálogo passa de 51 para 52 entradas (51 espécies regionais).

## Caminhar (regra do dono, ADR 0205)
Passa pela auditoria geral (`tests/creatures/walk-audit.test.ts`): anda para o herói dos dois lados e olha para onde anda, faz ronda, dá a volta em obstáculo, **não fica empacado no mundo de verdade** e o respawn é regular. Entrou nas amostras do mundo real e do respawn.

## Fora desta fatia
O Arqueiro Bárbaro (o último do lote) e os **acampamentos de gelo**; um aviso sonoro ou na tela da fúria.

## Verificação
`tests/regions/north-snow-berserker.test.ts` (16 testes): ficha completa; saque (800 sorteios); jeito de andar e ausência de recuo; fúria (exatamente 50%, 50,7% não, morto não, defesa 5 e 0, só o berserker tem a couraça); golpe de 28 calmo e 42 enfurecido, corrida 1,3 vez maior; nasce só na neve profunda; desenho de frente e registro; o ponto da fúria do desenho é o da ficha; o desenho muda com passada, preparo, ferimento, fúria e tempo; contagens exatas de operações (parado, andando, ferido, 0,49 sem fúria, 0,5 com fúria); assinaturas fixas; paleta; ferimento e fúria pela vida da ficha (97 e 75); piscada só calmo; arte na pasta certa. Contadores de espécies e contrato de arte atualizados, sem baixar nenhum piso. Mutação à mão: ficha e comportamento 20 de 20 mortas; ligação ao motor 3 de 3; desenho 22 de 23 (a que sobrevive muda só o raio da sombra, que a gravação não mede). Conferido a olho em quatro poses, calmo e enfurecido.
