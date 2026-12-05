# ADR 0215 — Elemental de Gelo (lote L3 do Norte, 3º e último)

**Estado:** aceito. Fecha o lote L3 do Norte (golem, troll e elemental). É a **elite** do gelo: a criatura mais forte do Norte até aqui.

## Decisão
1. **A ficha** (`src/monsters/north/elementals/ice-elemental.ts`): 330 de vida, golpe de 33, 270 de experiência, velocidade 50, alcance 150 px e um disparo a cada 2,8 s. Natureza mágica. Saque: Cristal Elemental (45%) e Estilhaço Eterno (70%).
2. **Só mora nas cavernas de gelo** (`caveThemes: ["glacial"]`, `biomes: []`): não nasce na superfície, como a Raiz-Viva do Centro. A caverna escolhe entre as criaturas do tema e agora tem 8 espécies.
3. **O jeito de andar** (`iceElementalBehavior`): flutua (`float`), com cuidado (`cautious`), cadência .9; **mantém 70 px de distância** do herói (regra geral das criaturas mágicas de alcance) e dá a volta em obstáculos como as outras.
4. **Os estilhaços:** o disparo à distância vale 75% do golpe (25 de dano) e deixa o herói **lento por 2,5 s** (`status: "slow"` da ficha), a até 150 px e com o caminho livre.
5. **Estilhaça-se ao morrer:** `RegionalMonster.deathBurst` ganhou o estouro do elemental: 22 de dano (`ICE_SHATTER_DAMAGE`, antes da defesa, no mínimo 1) a quem está a **menos de 80 px** (`ICE_SHATTER_RADIUS`) e sem parede no meio. Vale na superfície e nas cavernas e não vale dentro da zona protegida da vila.
6. **Imune a congelamento:** `Slime.freezeImmune` (só o elemental). A lentidão das magias de cajado (`applySpellSlow`) e a do golpe da espada de gelo (`applySwordStatus("ice")`) são ignoradas. Fogo e veneno funcionam normalmente; o dano de gelo é o normal.
7. **A arte** (`src/render/creatures/north/elementals/iceElemental.ts`): espírito de cristal que flutua, com tronco facetado, núcleo azul que pulsa dentro de um anel de faíscas, cabeça de losango com olhos de fenda, ombros de esfera de gelo, braços de lâmina, cauda de cristais sobre névoa de geada, brilhos que acendem e apagam, grãos de neve que sobem e seis estilhaços em órbita. Ao preparar o disparo os braços sobem e o núcleo cresce; ferido, perde estilhaços em órbita (um a cada 25%, no mínimo 3) e racha o tronco (acima de 30%). Cabe sob a barra de vida (y = −66) em qualquer momento da flutuação. Para passar no contrato de arte (mínimo de cores e de curvas) levou névoa, brilhos, esferas e grãos, o que também deu mais vida ao cristal.
8. **Registros:** `NORTH_BRUTE_KINDS` (junto de golem e troll), `behavior.ts`, `types.ts` (especial `shard-burst`), pintor em `regionalCreatures.ts`, arte no contrato sem baixar nenhum piso. Total: 55 criaturas regionais, 56 no catálogo. O teste geral de fichas ganhou a exceção explícita "sem bioma de superfície" para o elemental.

## Fora desta fatia
Elemental no andar de uma masmorra do Norte (L6); o uso do saque além de vender; estilhaços que atinjam o companheiro do herói na morte.

## Verificação
- `tests/regions/north-ice-elemental.test.ts` (19 testes): ficha, saque, jeito de andar, disparo (dano, lentidão, distância), imunidade (magia, espada, e o que **não** é imune), estouro da morte (raio, defesa, mínimo, parede, só o elemental, zona protegida), nunca nasce na superfície, **caverna de gelo de verdade** (persegue e atira dentro de `CaveRoom`), respawn na caverna, desvio de pedra e a arte (estilhaços em órbita, contagem de traços e assinaturas fixas, cabe sob a barra de vida em quatro momentos).
- **Caminhada e respawn** (regra do dono): como o elemental só vive nas cavernas, a verificação da superfície do mundo de verdade não o enxerga; ficam valendo as verificações gerais que passam por **toda** espécie do catálogo em `tests/creatures/walk-audit.test.ts` (ronda sem ficar parado nem andar de lado, e dar a volta em obstáculo), mais o teste dentro da caverna acima. O respawn na caverna é o geral e tem teste próprio (prazo de 465 s; volta no mesmo lugar, com a vida cheia, só com o herói a mais de 170 px).
- Mutação à mão: 26 estragos plantados (ficha, imunidade, raio e dano do estouro, parede, defesa); todos pegos.
