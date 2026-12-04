# ADR 0174 — O Hipocampo das Marés em três quartos

**Estado:** aceito (décima e última diagonal; o dono pediu em 2026-12-04 para fazer todas as que faltam, em ordem). O hipocampo **não tem pernas**, então não usa o molde `quarter.ts`: é o desenho de lado dividido em camadas, e cada camada é virada na hora de pintar (`tidalHippocampusDiagonal.ts`). Com ele, **as dez montarias têm as diagonais**.

## Decisão
1. **Camadas:** `tidalHippocampus.ts` ganhou `drawTidalHippocampusLayers(ctx, paleta, tempo, around)`, que pinta o bicho na ordem de sempre (cauda, pescoço, corpo, cabeça, crina, nadadeiras, sela, bolhas), cada camada por dentro de `around(camada, pintar)`. O desenho de lado (`drawTidalHippocampus`) passou a chamar a mesma função com um `around` que só pinta, então **não mudou**; as bolhas viraram uma função (antes eram um laço solto).
2. **Corpo:** todas as camadas menos as bolhas são inclinadas ±0,17 (positivo de frente, negativo de costas) e encurtadas a 0,9 em volta do centro (0, −26).
3. **Pescoço, cabeça e crina** giram e encurtam em volta da base do pescoço (15, −30): de frente 0,3 e 0,92×0,95 (o focinho vem para quem olha); de costas −0,34 e 0,84×0,9 (se afastam, menores).
4. **Sela** estreitada a 0,82; a altura do cavaleiro continua 19. As bolhas ficam fora das camadas inclinadas (sem girar). O lombo sobe e desce com o passo (`mountBob`).
5. **Registro:** `AXIAL_MOUNTS["tidal-hippocampus"].quarter`. Agora **todas as dez** têm diagonais. A regra de "a montaria sem diagonais fica de lado" continua valendo no código (para montarias futuras); o teste dela agora tira a entrada do Hipocampo por um instante.

## Fora desta fatia
Refinamentos que valem para as dez: a cabeça em três quartos de verdade (hoje é a de lado girada, e de costas ainda aparece o rosto de perfil), a pose do cavaleiro (hoje a de lado) e, neste bicho, a nadadeira peitoral de longe, que não aparece.

## Verificação
`tests/mounts/tidal-hippocampus-diagonal.test.ts` (7 testes): as camadas na ordem, só pintadas quando `paint` é chamado, e o desenho de lado igual ao de antes; a inclinação e o encurtamento de sete camadas e quais giram o pescoço ou estreitam a sela; os números do giro do pescoço de cada vista; a sela a 0,82 e as dez bolhas; o lombo com o passo; o registro com as dez montarias; e `renderMount` com cavaleiro em 19 dentro da caixa da luz comum. `tests/mounts/warhorse-diagonal.test.ts` foi reescrito onde usava o Hipocampo como "montaria sem diagonais". A função nova está em `tests/helpers/artAssets.ts` como criatura, junto com as duas diagonais; nenhum piso do contrato de arte foi baixado. Teste de mutação automático (24 variações): só sobreviveram as equivalentes (o tipo dos parâmetros `s` e `s > .1` no lugar de `s > 0`).
