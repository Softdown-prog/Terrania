# ADR 0168 — O Unicórnio de Prata em três quartos

**Estado:** aceito (quarta diagonal; o dono mandou seguir a ordem em 2026-12-04, depois do Alce, [ADR 0167](0167-alce-imperial-em-tres-quartos.md)). Feito só com o molde comum do [ADR 0166](0166-leao-do-fogo-em-tres-quartos.md): uma `QuarterSpec` e três peças pequenas.

## Decisão
1. **Medidas do unicórnio** (`silverUnicornDiagonal.ts`, `UNICORN_QUARTER`): esguio como o cavalo, um pouco menor (quadril em −28,5, patas de casco com osso de 14,5 e 15, dorso 18×10,6 a −33,5 inclinado 0,3, garupa e peito mais enxutos que os do cavalo, linha do dorso em −44,4/−46,2/−43,6 e barriga em −29,5). Levanta a pata 5,2, alcance 14, abertura 4,8.
2. **Pescoço, cabeça, chifre e crina de seda** são os do desenho de lado (`drawSilverUnicornBehind`: pescoço, cabeça sem freio, chifre espiralado com aro e brilho, cílios e crina clara), girados e encurtados em volta da base do pescoço. De frente o focinho vem para quem olha (preso em (9, −36), giro 0,4, escala 0,86×0,95); de costas ficam menores e atrás do tronco (preso em (11, −41), giro −0,45, escala 0,8×0,86). O chifre vai junto, então continua saindo da testa.
3. **Cauda de seda** de dez mechas claras e prateadas, presas ao alto da garupa e balançando (como a do Cavalo, mas com o balanço e as cores do desenho de lado do unicórnio). **Sela** estreitada a 0,78. A altura do cavaleiro continua 39.
4. **Registro:** `AXIAL_MOUNTS["silver-unicorn"].quarter`. Agora quatro montarias têm as diagonais (Cavalo, Leão, Alce e Unicórnio); as outras seis seguem de lado nelas.

## Fora desta fatia
- As diagonais das outras seis (Cabra e Urso são do mesmo molde; Grifo, Lagarto, Besouro e Hipocampo precisam de peças próprias).
- A cabeça em três quartos de verdade: a do unicórnio é a de lado girada, e de costas ainda aparece o rosto de perfil.
- Os brilhos de luz que flutuam em volta do unicórnio no desenho de lado não entram nas diagonais (assim como já não estavam na vista de frente e de costas).

## Verificação
`tests/mounts/silver-unicorn-diagonal.test.ts` (13 testes): pontos do chão e cor das patas, quadril, levantar em diagonal, ordem de desenho, tronco (dorso, garupa, peito, músculos, linha do dorso, barriga e sombra), pescoço (posição, giro logo depois do ponto de preso, escala, ordem), as dez mechas da cauda (posição exata, balanço, comprimento, contorno e cor), sela, relógio sem passo, registro e `renderMount` (imagem própria, espelho, caixa da luz comum, cavaleiro em 39). Os desenhistas novos estão em `tests/helpers/artAssets.ts` como criatura; nenhum piso do contrato de arte foi baixado. Teste de mutação (44 trocas: medidas, escalas, pontos de preso, giro, ordem, cauda e sela): **todas pegas**. Os testes de registro do Cavalo, do Leão e do Alce passaram a listar também o Unicórnio.
