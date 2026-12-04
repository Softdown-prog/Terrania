# ADR 0169 — A Cabra da Montanha em três quartos

**Estado:** aceito (quinta diagonal; o dono pediu em 2026-12-04 para fazer todas as que faltam, em ordem). Feita só com o molde comum do [ADR 0166](0166-leao-do-fogo-em-tres-quartos.md): uma `QuarterSpec` e três peças pequenas.

## Decisão
1. **Medidas da cabra** (`mountainGoatDiagonal.ts`, `GOAT_QUARTER`): baixa, compacta e peluda (quadril em −23, patas curtas de casco fendido com osso de 10 e 10,5, dorso 17×8,6 a −28 inclinado 0,3, garupa e peito redondos, linha do dorso em −38/−38,6/−38,4 e barriga em −24,5). Levanta a pata 4,2, alcance 13, abertura 5.
2. **Pescoço, cabeça, chifres de anéis e pelo do pescoço** são os do desenho de lado (`drawMountainGoatBehind`), girados e encurtados em volta da base do pescoço. De frente o focinho vem para quem olha (preso em (10, −28), giro 0,35, escala 0,86×0,95); de costas ficam menores e atrás do tronco (preso em (11, −33), giro −0,4, escala 0,8×0,86). Os chifres e a barbicha vão junto.
3. **Rabinho curto** do desenho de lado (`drawMountainGoat`) preso à garupa; **sela** da cabra estreitada a 0,78. A altura do cavaleiro continua 32.
4. **Registro:** `AXIAL_MOUNTS["mountain-goat"].quarter`. Agora cinco montarias têm as diagonais (Cavalo, Leão, Alce, Unicórnio e Cabra); as outras cinco seguem de lado nelas.

## Fora desta fatia
As diagonais das outras cinco (Urso é do mesmo molde; Grifo, Lagarto, Besouro e Hipocampo precisam de peças próprias) e a cabeça em três quartos de verdade: a da cabra é a de lado girada, e de costas ainda aparece o rosto de perfil.

## Verificação
`tests/mounts/mountain-goat-diagonal.test.ts` (14 testes): pontos do chão e cor das patas, quadril, **joelho de cada pata** (a um osso do quadril, menos o que levanta, e na largura do osso; novo nesta fatia), levantar em diagonal, ordem de desenho, tronco (dorso, garupa, peito, músculos, linha do dorso, barriga, sombra e o escurecimento do degradê do dorso, também novo), pescoço (posição, giro logo depois do ponto de preso, escala, ordem), rabo, sela, relógio sem passo, registro e `renderMount` (imagem própria, espelho, caixa da luz comum, cavaleiro em 32). Os desenhistas novos estão em `tests/helpers/artAssets.ts` como criatura; nenhum piso do contrato de arte foi baixado. Teste de mutação (76 trocas automáticas em cada número do arquivo: medidas, escalas, pontos de preso, giro, rabo e sela): **todas pegas**, exceto as que não mudam o desenho (o comprimento `lower` não é usado pelo kit de pernas, e `s > 0` trocado por `s > 0,1` dá o mesmo, pois `s` só vale 1 ou −1).
