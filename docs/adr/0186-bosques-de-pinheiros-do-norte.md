# ADR 0186 — Bosques de pinheiros do Norte

**Estado:** aceito. Primeira fatia da Região Norte, a partir da visão de biomas do dono (Alasca, Polo Norte e Sibéria, com florestas de pinheiros, geleiras e lagos congelados; `docs/PLANO_DAS_REGIOES.md`, seção 10).

## O que se achou
A tundra do Norte tinha só 1,3% de grama com árvore (os tiles com `detail` acima de 0,987). Era uma planície quase pelada: nada lembrava a floresta de pinheiros da visão do dono. A arte já desenha como **pinheiro** toda árvore com `decoration` acima de 0,9, então o desenho certo já existia; faltava o terreno pôr as árvores.

## Decisão
1. Em `src/world/terrain.ts`, onde o ruído de mata (o mesmo que decide a floresta do Centro) passa de `PINE_GROVE_NOISE` (0,56), a grama da tundra ganha árvore quando `detail` passa de `PINE_GROVE_DETAIL` (0,9), cerca de 10% dos tiles. Fora desses bosques a tundra fica rala como antes (0,987).
2. Como `detail > 0,9` já é a faixa do pinheiro, **toda árvore da tundra é pinheiro**, sem mexer na arte.
3. Medido na semente 842136 (amostra do Norte inteiro): a fatia de árvores na grama da tundra sobe de 1,3% para cerca de 4,9%; no bosque mais denso que achamos (tile 340, −6640) passa de 7%.
4. Nada muda fora da tundra: a regra `biome === 'tundra'` continua, as estradas principais e a Vila ficam como estavam, e a floresta do Centro mantém seus 20%.

## Fora desta fatia
Geleiras e lagos congelados maiores, os 26 monstros do Norte (`docs/BESTIARIO_NORTE.md`), a cidade, a masmorra e as missões. Mudar o terreno muda o mapa de quem já tem o mundo salvo só nos tiles do Norte (a 5 000 tiles ou mais da Vila); o resto do mundo gera igual.

## Verificação
`tests/regions/north-pine-groves.test.ts` (7 testes): as duas constantes fixas; fatia de 3% a 8% na tundra e todas as árvores com cara de pinheiro; um bosque conhecido bem mais denso que o entorno; fora do bosque a tundra segue rala (só acima de 0,987); grama fora da tundra nunca ganha árvore solta; Centro com a mesma floresta; estradas norte e leste livres. Mutação à mão (6 variações em `terrain.ts`): todas mortas. Conferido a olho no jogo (captura da tundra em 340, −6640): bosque denso de pinheiros, herói andando entre eles.
