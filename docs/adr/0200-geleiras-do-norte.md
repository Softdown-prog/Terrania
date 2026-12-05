# ADR 0200 — Geleiras do Norte

**Estado:** aceito. Fatia do Norte "geleiras" (visão do dono: Norte = Alasca, Polo Norte e Sibéria, com geleiras e lagos congelados; `docs/PLANO_DAS_REGIOES.md`, seção 10). Os lagos congelados **maiores** ficam para a próxima fatia.

## O que se achou
A neve profunda (cerca de dois terços do Norte) era uma planície lisa com pinheiros, pedras e lagos. Não havia nada que lembrasse um polo: nenhum bloco de gelo, nenhuma parede que obrigasse a contornar.

## Decisão
1. **Terreno.** Novo `src/world/north/glacier.ts`: o ruído `glacierNoise` (duas escalas: manchas de dezenas de tiles recortadas por uma escala pequena) é a **fonte única**; `isGlacier` é `ruído > 0,76`. Em `getTile`, o tile é geleira quando está em **neve profunda de chão de areia**, com o peso do Norte **acima de 0,6** (na borda da mistura com o Centro a neve segue livre), fora do centro e longe da capital. Isso dá **cerca de 6% da neve do polo**, em manchas.
2. **Bloqueio.** O tile de geleira tem `rock: true` (bloqueia como pedra; a colisão e o `isWalkable` não ganham regra nova), nunca tem árvore, e a estrada e a água nunca viram geleira. O `Tile` ganha o campo opcional `glacier: true`, **presente só nesses tiles**; chão, bioma e decoração são os de sempre.
3. **Arte.** Novo estilo de pedra `ice` e o pintor `drawIceBlock` (`src/render/north/rocks/iceBlock.ts`): uma **torre de gelo azul** de 32 de altura (a pedra de neve tem cerca de 20), com face esquerda em sombra fria, face direita que pega a luz, veios brancos por dentro, capa de neve na ponta, brilho na quina e bolhas de ar. Seis formatos pelo número do tile (a ponta pende para um lado nos pares e para o outro nos ímpares). Cabe na mesma folha de 64×44 da pedra, com sprite em cache próprio (`rock-ice-N`).
4. **Renderizador.** `WorldRenderer` põe `rockStyle: "ice"` nos tiles com `glacier`; os outros seguem `rockStyleFor(bioma)` como antes.

## Fora desta fatia
Lagos congelados maiores e mais numerosos; passagens e cavernas de gelo; monstros que moram nas geleiras; os lotes L2 a L6, a cidade, a masmorra e as missões do Norte.

## Verificação
`tests/regions/north-glacier.test.ts` (15 testes): arquivos no lugar; ruído puro, de 0 a 1, muda com a semente e tem três valores de referência fixos; geleira só em neve de areia com Norte forte, sempre bloqueando e sem árvore; parcela entre 3% e 12% em manchas; nada de geleira no centro, na tundra, na água e na estrada; na borda do Norte (peso 0,42 a 0,6) a neve fica livre mesmo onde o ruído pediria gelo; seis formatos estáveis e sem verde; cores de gelo (azul fundo, gelo claro azulado, branco); altura da ponta; contagem exata das peças do desenho; inclinação da ponta por paridade; renderizador e cena ligados ao estilo novo. `tests/regions/north-frost-rock.test.ts` ajustado (a pasta tem mais um arquivo; geleira usa `ice`). Mutação à mão (27 variações em `glacier.ts`, `terrain.ts` e `iceBlock.ts`): 26 mortas; a que sobrevive remove só o guarda `!cleared`, redundante (a capital fica no Centro, nunca em neve). Conferido a olho no jogo (captura em −78, −4577): mancha de torres de gelo azuis sobre a neve, com o herói parado na borda.
