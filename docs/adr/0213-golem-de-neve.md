# ADR 0213 — Golem de Neve (lote L3 do Norte, 1º)

**Estado:** aceito. Primeiro monstro do lote L3 do Norte (golem de neve, troll do gelo e elemental de gelo). É também a **primeira criatura fraca a um elemento**: o fogo pesa mais sobre ele.

## Decisão
1. **A ficha** (`src/monsters/north/golems/snow-golem.ts`): 210 de vida, golpe de 22, 110 de experiência, velocidade 46 (lento: só o mamute, o yeti e o troll do gelo são mais lentos), alcance 32 e um soco a cada 1,9 s. Mora na **tundra**. Saque: Núcleo de Neve (50%) e Neve Compactada (60%).
2. **O jeito de andar** (`snowGolemBehavior`): passo de pedra (`lumber`), sempre direto para o herói, sem desvio nem fuga, cadência .6.
3. **O soco empurra** o herói 30 px para trás (`SNOW_FIST_PUSH`): mais que o machado do bárbaro (22) e perto do máximo que o motor aceita (32 px por empurrão).
4. **Corpo de gelo compacto:** defesa 10 (`SNOW_GOLEM_DEFENSE`, regra de `Slime.defense`: tira 10 de cada golpe, no mínimo 1).
5. **Fraco a fogo:** `Slime.fireWeakness` vale 1,5 (`FIRE_WEAKNESS`) só no golem e 1 em todos os outros. Multiplica o dano **de fogo**: o golpe das espadas de fogo (`SwordCombat`), o das magias de cajado de elemento fogo (`SpellCombat`) e o dano por segundo da queimadura (a da espada e a da magia). Veneno e os outros elementos não mudam. O arredondamento é antes da defesa.
6. **A arte** (`src/render/creatures/north/golems/snowGolem.ts`): três bolas de neve empilhadas, cristais de gelo, pedras presas, núcleo azul que pulsa e órbitas dos olhos escuras. O braço direito sobe ao golpear. Com mais de 30% de ferida aparecem rachaduras (até 4 linhas). Fica abaixo da barra de vida (y = −66).
7. **Registros:** lista `NORTH_BRUTE_KINDS` (ao lado do bárbaro berserker etc.), `behavior.ts`, `types.ts` (especial `snow-fist`), pintor em `regionalCreatures.ts`, arte no contrato (`tests/helpers/artAssets.ts`) sem baixar nenhum piso. Total: 53 criaturas regionais, 54 no catálogo.

## Fora desta fatia
Troll do Gelo e Elemental de Gelo (resto do L3), onde o golem aparece em grupo (acampamentos, ruínas) e o saque servir para alguma coisa além de vender.

## Verificação
- `tests/regions/north-snow-golem.test.ts` (18 testes): ficha, saque, caminhada lenta e direta, soco que empurra (e não passa de 32 px), defesa, fraqueza a fogo na espada, na magia e na queimadura (e que não afeta outros alvos nem outros elementos), arte (sem estourar a barra de vida, rachaduras com a ferida), ligações no motor e no catálogo.
- **Caminhada e respawn** (regra do dono): `snow-golem` entrou nas amostras de `tests/creatures/walk-audit.test.ts` (anda para o herói desde o começo, olha para onde anda, não empaca) e na lista de respawn (volta no prazo, longe do herói, no mesmo lugar).
- Mutação à mão: 30 estragos plantados (ficha, defesa, empurrão, fraqueza na espada, na magia e na queimadura, o veneno que não pode multiplicar) — todos pegos pelos testes.
