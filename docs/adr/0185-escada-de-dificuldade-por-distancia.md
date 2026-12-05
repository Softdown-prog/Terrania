# ADR 0185 — A escada de dificuldade por distância (parte 1: a conta)

**Estado:** aceito. A tabela é a proposta de `docs/PLANO_DAS_REGIOES.md` (seção 1), aprovada pelo dono ao pedir que o Claude decidisse (`docs/DECISOES_TOMADAS.md`).

## O que se achou
O jogo já sabia "de que região é este ponto" (`getWorldRegion`) e dava a cada região um número de perigo (`REGIONS[...].difficulty`, de 1 a 5), mas **não havia um nível sugerido por lugar**: nada dizia que a 10 000 tiles da Vila o jogador deveria estar perto do nível 80. Sem essa conta, cada região nova (Norte, Leste, Oeste, extremos) teria de inventar os seus níveis.

## Decisão
1. `src/world/levelBand.ts` (novo, só `world`, sem criaturas): cinco faixas coladas, medidas pela distância à Vila (a maior entre |x| e |y|, em tiles, a mesma medida das regiões): **Travessia** até 1 900 (níveis 1 a 20, "baixo"), **Fronteira** de 1 900 a 4 850 (20 a 40, "médio"), **Coração da região** de 4 850 a 9 000 (40 a 70, "alto"), **Interior profundo** de 9 000 a 12 500 (70 a 90, "muito alto") e **Extremos** de 12 500 à borda de 15 625 (90 a 100, "extremo").
2. `levelBandAt(tx, ty)` devolve a faixa (a de baixo é inclusiva, a de cima não; além da borda vale a última; número inválido vale a Vila). `suggestedLevelAt(tx, ty)` sobe em linha reta dentro da faixa e continua de onde a anterior parou, de 1 a 100.
3. Os limites 1 900 e 4 850 **vêm de `mapSize.ts`** (são os mesmos da mistura das regiões); 9 000 e 12 500 são as duas constantes novas, ajustáveis num só lugar.

## Fora desta fatia
Nenhuma criatura muda: as fichas de monstro, o povoamento e as masmorras passarão a usar o nível sugerido em fatias futuras (Norte primeiro). Também fica para depois mostrar "perigo: baixo, médio, alto, muito alto, extremo" no mapa e no diário. O plano falava em quatro rótulos; ficaram **cinco**, um por faixa.

## Verificação
`tests/regions/level-band.test.ts` (5 testes): a tabela inteira com as bordas exatas e sem buraco entre faixas; a distância (maior eixo, inválido vira 0); a faixa em cada ponto, nas duas bordas de cada faixa; o nível sugerido nos pontos médios e nas pontas, sempre subindo e entre 1 e 100; e o Poço Negro (7 756 tiles) no coração da região, como o plano diz. Mutação à mão no arquivo (10 variações): todas mortas.
