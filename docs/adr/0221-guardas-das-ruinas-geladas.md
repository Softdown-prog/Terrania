# ADR 0221 — Guardas das ruínas geladas (fatia 2: quem guarda)

**Estado:** aceito. Fecha o lote L4 do Norte: as ruínas do ADR 0220 deixam de ser só cenário. Os fantasmas, o espectro e os cavaleiros congelados passam a guardá-las.

## Decisão
1. **Três guardas por ruína**, nascendo em volta das peças (`src/actors/northRuinSpawns.ts`, no molde dos moradores dos acampamentos, ADR 0212). A guarda vem da planta:
   - **Capela Quebrada:** Fantasma da Montanha, Fantasma da Montanha, Espectro do Nevoeiro.
   - **Pátio dos Cavaleiros:** Cavaleiro Congelado, Cavaleiro Congelado, Fantasma da Montanha.
   - **Torre Caída:** Cavaleiro Congelado, Espectro do Nevoeiro, Fantasma da Montanha.
2. **O lugar:** de 2 a 6 tiles do centro da ruína, em chão livre, nunca sobre uma peça sólida (a colisão é a mesma da arte) e nunca colado em outro guarda (dois guardas nunca no mesmo tile nem em tiles vizinhos); 20 tentativas por guarda, sorteadas só da ruína, da semente e do número do guarda. Sem relógio.
3. **Ids estáveis** `ice-ruin-guard:<semente>:<célula>:<n>`: o derrotado só volta pelo prazo normal da simulação (ADR 0029): depois do prazo e com o herói a mais de 700 px, no mesmo lugar e com a vida cheia.
4. **Ligação ao jogo:** `OfflineSimulation` povoa por bloco, junto dos moradores de acampamento (`...northRuinSpawns(cx,cy,this.seed)`).
5. **Espécies que já existem:** os três guardas continuam nascendo também soltos no campo de neve (ADR 0217, 0218, 0219); a ruína só concentra três deles num lugar e dá o motivo. Nada de ficha nova.

## Fora desta fatia
Um chefe ou um baú na ruína; interior e masmorra de gelo (o L6 do plano); a missão que leva o herói até elas; ruínas em outros biomas; ver tudo no jogo de verdade (só testes lógicos, o navegador roda no CI) e o equilíbrio de três elites juntas (3 × ~300 de vida e golpe de ~30), que precisa de jogo real: se for pesado demais, o primeiro ajuste é trocar o terceiro guarda por uma criatura comum.

## Verificação
- `tests/regions/north-ruin-guards.test.ts` (11 testes): guarda fixa por planta e só com espécies conhecidas; contagem exata numa faixa do Norte (semente 842136): **111 ruínas, 333 guardas, três em cada** (100 cavaleiros, 154 fantasmas, 79 espectros); ordem e id estável; ids únicos e mesmo mundo para a mesma semente (outra semente muda); 2 a 6 tiles, chão livre, fora de vila e fora das peças; distância que varia; dois guardas nunca colados; sem ruína ou entrada inválida ninguém nasce; ligação no motor; no jogo de verdade os três aparecem ao chegar perto e o derrotado não volta na hora.
- **Caminhada e respawn** (regra do dono) em `tests/creatures/walk-audit.test.ts`: os guardas (cercados de muros, colunas e estátuas) saem do lugar quando o herói chega (todos os três tipos testados, nenhum parado) e, para cada tipo, o derrotado só volta depois do prazo e com o herói longe, no lugar de nascimento.
- Mutação à mão: 15 estragos (guarda, raios, tentativas, espaçamento, entrada inválida, chão livre, borda do bloco); quatro sobreviventes equivalentes (sal do sorteio, borda do bloco, que as ruínas nunca tocam, e uma variante mais rígida do espaçamento que ainda cumpre a regra).
