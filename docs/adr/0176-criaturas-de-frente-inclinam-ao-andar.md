# ADR 0176 — As criaturas desenhadas de frente inclinam o corpo para o lado em que andam

**Estado:** aceito (segunda fatia dos refinamentos das áreas; o dono pediu em 2026-12-04 para ajeitar "principalmente os passos de caminhada e a direção dos movimentos").

## O que se achou
Desenhei as 17 criaturas do Sul lado a lado, sem espelhar. Só o **Rato das Dunas**, a **Víbora de Chifres** e o **Abutre** são desenhados de perfil (e já viram o corpo, `NATURAL_FACING`, ADR 0114). **Todas as outras** — goblin, orc, troll, batedor, elfo, diabrete, cacto, besouro, escorpião, escaravelho, sapo, verme, hidra e ent — são desenhadas **de frente**. Espelhá-las não muda nada (e trocaria a mão da arma), então o corpo delas **não mostrava para onde andam**: só subiam e desciam no passo.

## Decisão
`monsterPose` (`src/render/monsterMotion.ts`) passou a receber `facing` e, para as espécies **fora** de `NATURAL_FACING` (menos a que vive enterrada, o Verme da Areia), soma ao passo: inclinação de `FRONT_LEAN = 0,06` rad (cerca de 3,5°) e deslocamento de `FRONT_SHIFT = 1,4` px para o lado em que a criatura olha, na proporção de `moving` (parada, nada muda). Isso vale para as 24 espécies desenhadas de frente das cinco regiões. Como a pose é aplicada **fora** do quadro iluminado em cache, a luz comum e o cache não mudam.

## Fora desta fatia
Perseguição com mais variedade (flanquear de verdade, recuar e voltar, desviar de obstáculos) e ataques com mais de um jeito, criatura por criatura do Sul; ver na tela o efeito da inclinação com o jogo rodando (só conferi por testes de números); e medir no bot de QA nível 100.

## Verificação
`tests/monsters/front-lean.test.ts` (4 testes): inclinação e deslocamento **exatos** para os dois lados em todas as espécies de frente, sem mexer em altura nem em esticada; proporcional ao quanto anda e nula parada; sem efeito nas espécies de perfil, no Verme da Areia e com `facing` inválido; resultados finitos e reproduzíveis. Teste de mutação automático (54 variações no arquivo): nenhuma das linhas novas sobreviveu (as que sobreviveram são números do passo do Verme, anteriores a esta fatia e fora do escopo).
