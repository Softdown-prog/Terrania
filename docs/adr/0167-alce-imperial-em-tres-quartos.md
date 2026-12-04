# ADR 0167 — O Alce Imperial em três quartos

**Estado:** aceito (terceira diagonal; o dono confirmou em 2026-12-03 seguir a ordem: Cavalo, Leão, Alce). Primeira montaria feita só com o molde comum do [ADR 0166](0166-leao-do-fogo-em-tres-quartos.md): uma `QuarterSpec` e três peças pequenas.

## Decisão
1. **Medidas do alce** (`imperialElkDiagonal.ts`, `ELK_QUARTER`): pernas longas e finas (quadril em −33, pé fendido, osso de 17 e 17,5), dorso alto e esguio (centro em −40, 18,5×8,4, inclinado 0,3), garupa e peito mais estreitos que os do cavalo, linha do dorso em −49/−50,5/−51 e barriga em −36. Levanta a pata 6, alcance 14, abertura 4,6.
2. **Pescoço, cabeça e galhada** são os do desenho de lado (`drawImperialElkBehind`), girados e encurtados em volta da base do pescoço. De frente o focinho vem para baixo e para a direita (preso em (10, −40), giro 0,3, escala 0,85×0,94); de costas ficam menores e atrás do tronco (preso em (11, −46), giro −0,3, escala 0,8×0,85). A altura da galhada obrigou a encolher um pouco as escalas e baixar o ponto de preso de costas para caber na caixa de 112 de altura.
3. **Rabo curto** do desenho de lado (`drawImperialElk`) preso à garupa; **sela** do alce estreitada a 0,78. A altura do cavaleiro continua 45.
4. **Registro:** `AXIAL_MOUNTS["imperial-elk"].quarter`. Agora três montarias têm as diagonais (Cavalo, Leão e Alce); as outras sete seguem de lado nelas.

## Fora desta fatia
As diagonais das outras sete (Unicórnio, Cabra e Urso são do mesmo molde; Grifo, Lagarto, Besouro e Hipocampo precisam de peças próprias) e a cabeça em três quartos de verdade: a do alce é a de lado girada, e de costas ainda aparece o rosto de perfil.

## Verificação
`tests/mounts/imperial-elk-diagonal.test.ts` (11 testes): pontos do chão e cor das patas, quadril, levantar em diagonal, ordem de desenho, tronco (dorso, garupa, peito, músculos, linha do dorso, barriga e sombra), pescoço (posição, giro logo depois do ponto de preso, escala, ordem), rabo, sela (estreitada e recentrada logo em seguida), relógio sem passo, registro e `renderMount` (imagem própria, espelho, caixa comum, cavaleiro em 45). Os desenhistas novos estão em `tests/helpers/artAssets.ts` como criatura; nenhum piso do contrato de arte foi baixado. Teste de mutação (36 trocas: medidas, escalas, pontos de preso, giro, ordem, rabo e sela): **todas pegas**, depois de apertar os testes do giro do pescoço e da posição da sela.
