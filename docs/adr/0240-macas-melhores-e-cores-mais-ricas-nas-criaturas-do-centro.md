# ADR 0240 — Maçãs melhores nas macieiras e cores mais ricas nas criaturas 3D do Centro

**Estado:** implementado; mostrado ao dono antes de mesclar (pedido do dono em 2026-12-06: "melhorar também as cores nas criaturas do centro e melhorar aquelas maçãs nas árvores").

## Maçãs (ajuste do ADR 0184)
**O que se achou:** as cinco maçãs eram pontos vermelhos de 3 px em posições fixas; várias ficavam soltas fora da copa e todas as árvores tinham o mesmo desenho.
**Decisão:** `src/render/props/appleFruit.ts` desenha seis maçãs de uns 9 px, dentro da copa: sombra na folhagem, contorno escuro, vermelho em dois tons, brilho, cabinho e folhinha. O espalhamento é sorteado pelas coordenadas da árvore (`appleSpots`): cada árvore tem o seu, sempre igual. `CanvasScene.ts` só chama a função nova. O sorteio das macieiras, a colheita e a volta em 1 h 30 não mudam.

## Cores das criaturas do Centro
**O que se achou:** nas sete folhas 3D (Javali, Lobo Cinzento, Rato Gigante, Morcego, Aranha, Cobra-Cipó, Besouro) as cores estavam em tons claros demais e com pouco contraste: as receitas guardam as cores em espaço linear, e um cinza "0,5" aparece como cinza-claro na tela. O lobo parecia quase branco; o rato e o morcego, desbotados.
**Decisão:** só as cores das receitas mudaram (pelo, couro, carapaça, membrana, folhas e musgo), com tons mais escuros e saturados e a mesma gama de cores de cada bicho (lobo cinza-azulado, javali ruivo-escuro, rato marrom-rosado, morcego roxo com orelhas rosadas, aranha e besouro ferrugem, cobra verde viva). Modelo, pose, escala e registro (`CREATURE_SPRITES`) ficam iguais; as sete folhas foram renderizadas de novo, passaram em `check_sheet.py` e ficam entre 61 e 179 KB.
**Fora desta fatia:** as quatro criaturas do Centro que ainda não são 3D (slime de musgo, cogumelo andante, raiz-viva e ent ancião) entram no lote 3 já com as cores novas.

## Verificação
`tests/apple-fruit.test.ts` (seis maçãs por árvore, sempre as mesmas, dentro da copa, espalhamento diferente por árvore) e a suíte existente de registro de sprites.
