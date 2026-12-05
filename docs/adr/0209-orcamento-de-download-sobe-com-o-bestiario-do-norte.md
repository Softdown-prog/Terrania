# ADR 0209 — O orçamento de tamanho do download sobe com o bestiário do Norte

**Estado:** entregue em 2026-12-04. Segue o [ADR 0126](0126-orcamento-de-download-sobe-com-as-vocacoes.md) e o [ADR 0046](0046-orcamentos-de-custo.md): estourar o orçamento "não é erro de código: é a hora de decidir se o peso novo vale a pena e, se valer, subir o limite com o motivo no ADR".

## O que aconteceu
O CI do commit `0f36280` falhou no passo **`bundle:check`**: **JS total 2.764 KB** para um limite de 2.750 KB (comprimido 791 de 800 KB; maior pedaço 1.517 de 1.700 KB). O `npm run build && npm run bundle:check` local deu os mesmos números; os 2.824 testes e o build passaram.

## De onde vem o peso
Desde o ADR 0126 (2.501 KB) entraram os monstros do Norte: lebre, raposa, corvo, morsa, foca-leopardo, os seis monstros antigos redesenhados, o Esquimó Caçador, o Xamã, o Bárbaro da Neve e o Berserker. Cada espécie traz uma ficha, um comportamento e um pintor procedural de ~9 a 13 KB de código, ao todo **+263 KB (+10%)** sobre a medida do ADR 0126, quase tudo arte e conteúdo pedidos pelo dono. O Phaser (~1.168 KB) não mudou.

## Decisão
Subir o orçamento, porque o peso novo é conteúdo pedido e nada nele é desperdício achado: **bruto 3.000 KB** e **comprimido 850 KB** (cerca de 8% de folga sobre o medido); o maior pedaço continua em **1.700 KB** (usa 1.517).

## O gatilho do carregamento sob demanda
O Norte ainda tem várias levas pela frente (Arqueiro Bárbaro, golem/troll/elemental, fantasmas e cavaleiro, gigante e dragão, masmorra e Dragão Boreal), e depois vêm Oeste, Leste e Sul. Esta folga dura, a olho, só mais umas duas levas. A decisão do ADR 0126 de carregar por região (ou por vocação) continua adiada, mas deixa de ser opcional: quando o limite precisar subir de novo, o passo seguinte é separar os pintores de cada região em pedaços carregados sob demanda, e não subir o número outra vez.

## Testes
`tests/bundle-budget.test.ts` ganhou os limites combinados (3.000, 850 e 1.700) e continua medindo a folga de 5% a 35% sobre os números do ADR 0126. O `npm run bundle:check` passa com o build local.
