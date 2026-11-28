# ADR 0126 — O orçamento de tamanho do download sobe, e o gatilho do carregamento sob demanda aparece

**Estado:** entregue em 2026-11-28. Segue o [ADR 0046](0046-orcamentos-de-custo.md), que fixou o orçamento de tamanho e disse que estourá-lo "não é erro de código: é a hora de decidir se o peso novo vale a pena (ou se precisa carregar sob demanda) e, se valer, subir o limite com o motivo no ADR".

## O que aconteceu
O CI do commit do Druida D1a (execução 46175454928) falhou no passo **"Conferir orçamento de tamanho do download"**, antes dos testes de navegador: **JS total 2.501 KB** para um limite de 2.500 KB (comprimido 725 de 740 KB; maior pedaço 1.472 de 1.700 KB). O número é o mesmo no `npm run build` local. O commit anterior (A6a) tinha passado por menos de 1 KB, então o Druida só empurrou o que já estava no limite.

## De onde vem o peso
Em 2026-11-12 o total era 2.079 KB (605 KB comprimidos). Desde então entraram o Mago completo (onze cajados e dois conjuntos de roupa), o Arqueiro (onze arcos, flechas, o conjunto Couro Cru, a Irmandade na capital), o Druida (a ficha), a capital com os moradores e muito acabamento gráfico: **+422 KB (+20%)**, quase tudo conteúdo do jogo que o dono pediu (arte procedural, ícones em SVG, fichas e textos). O Phaser (biblioteca, ~1.168 KB) não mudou. O pedaço que tem o conteúdo (o que traz "Arco de Chifre" e "Cajado da Brisa") tem 705 KB brutos e 179 KB comprimidos.

## Decisão
Subir o orçamento, porque o peso novo é conteúdo pedido e nada nele é desperdício achado: **bruto 2.750 KB** e **comprimido 800 KB** (cerca de 10% de folga sobre o medido); o maior pedaço continua em **1.700 KB** (usa 1.472). A regra de "folga de 5% a 35%" do teste do orçamento passa a medir sobre os números de hoje.

## O gatilho do carregamento sob demanda
O ADR 0046 (decisão 5) descartou carregar uma região por vez "por ora" e mandou **revisitar quando o código do jogo passasse de ~600 KB**. Com o conteúdo em um pedaço de 705 KB brutos, esse ponto foi atingido (a medida de 203 KB de então era só do código, sem o conteúdo que veio depois). Não foi resolvido aqui, e fica registrado em `PENDENCIAS.md`: carregar por vocação (o Cavaleiro não precisa dos arcos nem dos bordões) ou por região poupa a primeira carga, mas custa complexidade (o desenho dos chunks é síncrono, os ícones moram no componente da tela) e o Phaser, o maior peso, não se divide. As próximas vocações (o Druida tem onze bordões, magias e onze conjuntos pela frente) vão pesar mais; o orçamento novo dura, a olho, mais umas duas ou três entregas grandes.

## Testes
`tests/bundle-budget.test.ts` ganhou os limites combinados (2.750, 800 e 1.700) e mede a folga sobre os números de hoje. O `npm run bundle:check` passa com o build local (2.501 de 2.750 KB; 725 de 800 KB).
