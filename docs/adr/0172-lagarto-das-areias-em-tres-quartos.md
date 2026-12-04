# ADR 0172 — O Lagarto das Areias em três quartos

**Estado:** aceito (oitava diagonal; o dono pediu em 2026-12-04 para fazer todas as que faltam, em ordem). Primeiro réptil: usa o molde comum do [ADR 0166](0166-leao-do-fogo-em-tres-quartos.md) para o corpo e as quatro patas dobradas, e peças próprias para a cabeça, a crista e a cauda grossa.

## Decisão
1. **Medidas do lagarto** (`sandBasiliskDiagonal.ts`, `BASILISK_QUARTER`): tronco comprido e baixo (dorso 21×7,6 a −25 inclinado 0,3, garupa e peito mais finos que os de um mamífero, linha do dorso em −33/−34,4/−34,6, barriga em −21), pernas curtas e abertas de garra (quadril em −19, osso de 9, abertura de 5 na da frente e 6 na de trás). Levanta a pata 4,2, alcance 16, abertura 5,6.
2. **Cabeça de lagarto** (leque da nuca, pescoço de escamas, papo e mandíbula que abre e fecha) é a do desenho de lado, girada e encurtada em volta da base do pescoço: de frente o focinho vem para quem olha (preso em (12, −27), giro 0,42, escala 0,84×0,94); de costas fica menor e atrás do tronco (preso em (13, −31), giro −0,42, escala 0,78×0,86). Para isso `drawSandBasiliskHead` passou a ser exportada em `sandBasilisk.ts`; o desenho de lado não mudou.
3. **Cauda grossa:** seis anéis que afinam (5,4 menos 0,7 a cada um), saem do alto da garupa para trás e balançam mais na ponta; alternam o tom do pelo e o escuro, cada um com contorno fino. Fica atrás do tronco de frente e perto de quem olha de costas.
4. **Crista:** nove espinhos sobre a linha do dorso, da garupa ao ombro, mais altos no meio, ouro de três em três e verde-claro nos outros; vêm antes da sela. **Sela** estreitada a 0,8; a altura do cavaleiro continua 29.
5. **Registro:** `AXIAL_MOUNTS["sand-basilisk"].quarter`. Agora oito montarias têm as diagonais; as outras duas (Besouro e Hipocampo) seguem de lado nelas.

## Fora desta fatia
As diagonais do Besouro e do Hipocampo (peças próprias) e a cabeça em três quartos de verdade: a do lagarto é a de lado girada, e de costas ainda aparece o rosto de perfil. As escamas do tronco e a poeira que o lagarto levanta no desenho de lado ficaram de fora desta vista.

## Verificação
`tests/mounts/sand-basilisk-diagonal.test.ts` (14 testes): os mesmos do molde (chão e cor das patas, quadril, joelho de cada pata, levantar em diagonal, ordem, tronco, degradê do dorso, pescoço, sela, relógio sem passo, registro, `renderMount` com cavaleiro em 29) e dois novos: os seis anéis da cauda (posição, tamanho, tom, contorno) e os nove espinhos da crista (posição na linha do dorso, altura, cor, ordem entre o tronco, a sela e as patas de perto). Os desenhistas novos estão em `tests/helpers/artAssets.ts` como criatura; nenhum piso do contrato de arte foi baixado. Teste de mutação automático (110 variações): só sobreviveram as equivalentes (o campo `lower` que o molde não usa, o tipo dos parâmetros `s` e `s > .1` no lugar de `s > 0`, já que `s` só vale 1 ou −1).
