# Masmorras do Terrania

Uma **masmorra** é uma caverna de vários andares. Aqui ficam só os **dados**: o nome de cada andar, quem mora nele e o chefe. A planta do andar mora em [`src/world/caveFloor.ts`](../world/caveFloor.ts) e quem povoa e atualiza o andar é [`src/engine/rooms/CaveRoom.ts`](../engine/rooms/CaveRoom.ts).

**Regra de organização:** uma pasta por região e **um arquivo por masmorra**. Nada de duas masmorras no mesmo arquivo.

| Região | Pasta | Masmorras |
| --- | --- | --- |
| Sul | [`south/`](./south/index.ts) | Cripta das Dunas (3 andares, ou 2 na versão curta), Masmorra do Brejo (2 andares) |
| Centro | [`center/`](./center/index.ts) | Masmorra das Raízes (5 andares, ou 3 na versão curta; **toda** gruta verde, menos a de treinamento, com tocas laterais, baús, pontos de coleta e atalhos que crescem com o andar; ADR 0094, 0101, 0102, 0103 e 0105) |
| Leste | [`east/`](./east/index.ts) | Gruta das Marés (3 andares em 60% das cavernas costeiras elegíveis; chefe: Serpente Abissal). Veja [campanha do Leste](../../docs/LESTE_CAMPANHA.md). |
| Norte, Oeste | _(ainda sem masmorras de vários andares)_ | |

## Nova masmorra

1. Crie `src/dungeons/<região>/<id>.ts` com `satisfies DungeonDefinition` ([`types.ts`](./types.ts)).
2. Inclua-a em `<região>/index.ts` (crie a pasta e o `index.ts` na primeira masmorra da região) e em [`index.ts`](./index.ts).
3. As espécies de cada andar precisam morar no tema da caverna (`caveThemes` da ficha em `src/monsters`); `tests/dungeons.test.ts` confere.
4. Só o último andar tem `boss`. Escadas, andares e chefe são tratados pelo motor sem código novo.

**`share` (opcional):** sem ele, toda caverna do tema usa a masmorra; com ele (0 a 1), só a fração sorteada pela posição da entrada (`usesDungeon`), e o resto segue como caverna comum. A caverna de treinamento (`isStarterCave`) nunca é masmorra.

Limites: cavernas sem masmorra têm um andar só e o comportamento de sempre. A arte da escada para baixo está em `src/render/caveStairsDownArt.ts`.

**Torres (ADR 0020):** cada torre do Sul tem a sua masmorra em `south/torre-*.ts`, ligada à ficha da torre pelo campo `tower`. A porta da torre vira um `CaveEntrance` (`world/towers/entrance.ts`) e os andares usam o mesmo motor das cavernas; `dungeonFor` escolhe pela torre e, para caverna comum, ignora as masmorras de torre.
