# ADR 0219 — Cavaleiro Congelado (lote L4 do Norte, 3º)

**Estado:** aceito. A elite de armadura do Norte: lenta, dura e protegida de frente. Quem a rodeia vence.

## Decisão
1. **A ficha** (`src/monsters/north/knights/frozen-knight.ts`): 400 de vida, toque de 35, 300 de experiência, velocidade 40, alcance 34 px (corpo a corpo), um golpe a cada 1,9 s. Natureza física. Saque: Elmo Congelado (50%), Escudo de Gelo Rachado (25%) e Lâmina Gélida (15%).
2. **O escudo:** golpes que vêm **de frente** (do lado para onde ele olha) passam só pela metade (`KNIGHT_SHIELD_FACTOR = .5`, arredondado, no mínimo 1); **pelas costas o dano é inteiro**. A conta é `knightShield(dano, olhar, xDele, xDoGolpe)`, aplicada em `RegionalMonster.takeHit` só para `frozen-knight`. Mesmo x conta como de frente; dano que não é positivo passa como está. Vale para espada, magia e flecha (todo golpe com origem).
3. **Imune a lentidão** (`Slime.freezeImmune`, o mesmo do Elemental de Gelo): a lentidão das magias de cajado e a da espada de gelo não pegam.
4. **O jeito de andar:** passo de armadura (`stride`), direto (`direct`), cadência .8, balanço .05: firme, sem zigue-zague.
5. **Mora no campo de neve, na superfície** (sem cavernas). As ruínas geladas, onde ele faz guarda, vêm nos ADR 0220 (cenário) e 0221 (guardas).
6. **A arte** (`src/render/creatures/north/knights/frozenKnight.ts`): elmo de viseira com fenda azul que brilha e penacho de cristais, ombreiras, peitoral com rachadura de gelo, espada longa de gelo, escudo redondo com brasão rachado, pernas de placas que andam com a passada, capa rasgada e geada. Ferido, a armadura racha mais e perde geada. Cabe sob a barra de vida (y = −66). O piso do contrato de arte (30 curvas) foi cumprido enriquecendo o desenho (rebites, cotoveleiras, faces, fios de geada, aro do escudo), sem baixar o piso.
7. **Registros:** `NORTH_KNIGHT_KINDS`, `behavior.ts`, `types.ts` (especial `frost-blade`), pintor em `regionalCreatures.ts`. Total: 58 criaturas regionais, 59 no catálogo.

## Fora desta fatia
As ruínas geladas; o uso do saque além de vender; ver o cavaleiro no jogo de verdade (só testes lógicos e de desenho, o navegador roda no CI); ajuste fino do escudo (50%) com jogo real.

## Verificação
- `tests/regions/north-frozen-knight.test.ts` (12 testes): ficha e saque, jeito de andar, escudo (frente e costas dos dois lados, mesmo x, arredondamento, mínimo 1 inclusive em dano fracionário, dano não positivo/NaN/infinito), integração em `takeHit` (de frente a metade, pelas costas inteiro, outras espécies sem escudo), imunidade a lentidão, nascimento só no campo de neve do Norte, arte (assinaturas, rachaduras, contrato) e cabe sob a barra de vida.
- **Caminhada e respawn** (regra do dono): `frozen-knight` entrou na amostra do mundo de verdade e na lista do respawn regular de `tests/creatures/walk-audit.test.ts` (anda de frente, sai do lugar, volta só depois do prazo e com o herói longe).
- Mutação à mão: ~25 estragos (ficha, saque, jeito de andar, fator, lados, arredondamento, gancho do `takeHit`, imunidade); dois sobreviveram na primeira rodada: a checagem de "finito" era redundante (removida) e o "mínimo 1" não tinha teste de dano fracionário (virou asserção); todos pegos.
