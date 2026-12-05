# Criaturas em 3D pré-renderizado

Decisão do dono em 2026-12-05 ([ADR 0225](adr/0225-monstros-em-3d-pre-renderizado.md); piloto no [ADR 0224](adr/0224-piloto-3d-gigante-de-gelo.md)): **só os monstros** passam a ser sprites renderizados em 3D no Blender. O resto do jogo (herói, montarias, cenário, construções, NPCs) continua desenhado por código. Este documento é o guia de quem for converter uma criatura: o plano, o passo a passo, o que conferir e as regras que valem para qualquer IA ou pessoa.

## 1. O que é e por quê
O desenho por código tem um teto de qualidade (sem volume, sem luz de verdade; o dono achou que tinha "cara de Paint"). Cada monstro é modelado por código no Blender, renderizado com câmera e luz fixas e guardado numa **folha PNG**; o jogo só escolhe o quadro certo. O desenho por código **continua existindo** de reserva (folha carregando, falha de rede, testes em Node) e continua dentro de todos os pisos do contrato de arte.

## 2. O formato (igual para todas as criaturas)
Folha `public/creatures/<espécie>.png`, **8 colunas × 3 linhas** de células quadradas (hoje 128 px):

| | col 0–5 | col 6 | col 7 |
| --- | --- | --- | --- |
| **linha 0** de frente (descendo) | caminhada, quadro `n` = fase `n/6` do ciclo | preparo do golpe a meio caminho | preparo no auge |
| **linha 1** de costas (subindo) | idem | idem | idem |
| **linha 2** de lado, olhando para a **direita** (a esquerda é o espelho) | idem | idem | idem |

- Câmera ortográfica a 28° de elevação, luz fixa (a mesma nos 24 quadros); os pés ficam sempre no mesmo ponto da célula (`footX`, `footY`).
- Regra pura que escolhe o quadro: `src/render/sprites/spriteCell.ts`. A vista vem de `RegionalMonster.vertical` (-1 costas, 0 lado, 1 frente; `src/actors/heading.ts`); o lado, de `facing`.
- Registro: `CREATURE_SPRITES` em `src/render/creatures/shared/creatureSprites.ts` (arquivo, `cell`, `pxPerUnit`, `footX/footY`, `shadowRadius`, `barY`). O painter da espécie tem **uma linha**: `if (renderSpriteCreature(ctx, actor, CREATURE_PALETTE, sx, sy, time)) return;` antes do desenho por código (exemplo: `iceGiant.ts`).
- **Escala:** 1 px da célula = 1 unidade do mundo (`pxPerUnit: 1`); o herói tem ~37 unidades de altura. O tamanho de cada monstro vem do modelo (gigante ~75, lobo ~25, rato ~10…). A barra de vida (`barY`) fica acima da cabeça do sprite.

## 3. Como converter uma criatura (checklist)
1. **Modelo e quadros** no Blender por código (`scripts/sprites3d/ice_giant.py` é o exemplo; kit compartilhado a partir do segundo modelo): `pip install bpy==5.3.0 pillow`, depois `python scripts/sprites3d/<espécie>.py -- <pasta> 256 64 all` e `python scripts/sprites3d/build_atlas.py <pasta> public/creatures/<espécie>.png`. Os quadros saem como `front_N`, `back_N`, `side_N` (N de 0 a 7).
2. **Registro:** uma linha em `CREATURE_SPRITES` e a linha de `renderSpriteCreature` no painter. **Não** acrescente arquivos à lista `PRERENDERED_SPRITE_FILES`.
3. **Prévia para o dono ANTES de seguir:** a folha lado a lado com o desenho atual e uma captura **do jogo** ao lado do herói (um erro de escala só aparece assim; o primeiro gigante saiu do tamanho do herói).
4. **Vídeo no jogo (duas etapas, testadas com o gigante):** (a) `npx tsx scripts/sprites3d/find-spawn.mts <espécie> [yMin] [yMax]` acha onde a espécie nasce na superfície com caminho livre (limites em tiles; imprime as coordenadas do herói); (b) com `npm run dev` rodando, `node scripts/sprites3d/record-fight.mjs '<nome na lista de batalha>' <heroX> <heroY> knight <pasta>` grava ~17 s do herói (nível 40) contra a criatura e salva capturas `a` a `d`; depois `ffmpeg` converte para MP4 (o script imprime o segundo em que o jogo aparece). Espécie que só nasce em caverna não tem esse caminho: tirar a captura pelo painter (`renderRegionalCreature`). O Chromium de teste não tem placa de vídeo; o vídeo pode parecer mais travado que o jogo real.
5. **Testes:** `tests/creatures/sprite-registry.test.ts` já confere folha, dimensões, peso (até 250 KB cada, 12 MB no total) e coerência do registro para toda espécie nova. **Regra do dono (caminhada e respawn):** a espécie deve estar em `tests/creatures/walk-audit.test.ts` (amostra e lista do respawn); confirmar que anda de frente, sai do lugar e volta no prazo, e dizer isso no relatório. Mutação à mão nas partes novas.
6. **Entrega de sempre:** ADR, docs, `npm run architecture:index`, `npm test`, `npm run build`, `npm run bundle:check`, `npm run architecture:check`. O desenho por código **não** é apagado nem enfraquecido.

## 4. Ordem de conversão (um lote por vez, cada um aprovado pelo dono)
1. **Norte:** as 24 espécies já feitas, começando pelas que mais aparecem (Lebre da Neve, Raposa Ártica, Corvo da Nevasca), depois as vistosas (Yeti, Mamute, Urso Polar, Lobo Glacial); o **L6** (Gigante Ancião, Dragão Boreal) já nasce em 3D.
2. **Centro, Sul, Oeste e Leste**, nessa ordem.
3. **Kit compartilhado do Blender** (gelo, pelo, osso, couro, olhos brilhantes, câmera, luz, ciclo de caminhada por tipo de corpo: bípede, quadrúpede, voador, serpente, blob): extraído quando houver dois modelos para generalizar.
Feito até agora: **Gigante de Gelo** (piloto, ADR 0224).

## 5. Custos e limites (medidos)
- Folha do gigante: 177 KB (24 quadros). Para as ~60 criaturas regionais, algo como 10 MB; teto travado em 12 MB. Passou de ~4 MB: carregar por região (só quando o jogador chega lá).
- Renderização: ~3 s por quadro, ~1 minuto por criatura numa CPU de 4 núcleos; o modelo é o trabalho caro.
- **O que se perde:** ferimento no corpo (a barra de vida e o clarão continuam), diagonais, luz de dia e noite (a luz é assada).
- O gelo do gigante ainda parece massinha e as pernas ficaram curtas: melhorar o kit de materiais nos primeiros lotes.
- O número de quadros de caminhada (6) é regravado em 8 passos pelo estado visual do jogo; dois quadros duram um passo a mais (imperceptível).

## 6. Regras de quem mexe
- **Só os monstros.** Montarias, herói, cenário e construções seguem por código, salvo decisão nova do dono.
- Nunca baixar os pisos do contrato de arte nem apagar o desenho por código.
- Nenhuma criatura nova entra sem **prévia aprovada pelo dono** e sem a captura do jogo.
- O Blender fixado pelo City Horizon é o 4.2.3; aqui usamos o `bpy` 5.3 (a imagem pode diferir levemente). Sprites já gerados não são regerados sem motivo.
