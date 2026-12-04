# ADR 0171 — O Grifo Sombrio em três quartos

**Estado:** aceito (sétima diagonal; o dono pediu em 2026-12-04 para fazer todas as que faltam, em ordem). Primeira montaria com asas: usa o molde comum do [ADR 0166](0166-leao-do-fogo-em-tres-quartos.md) para o corpo de leão e as quatro patas, e peças próprias para as asas.

## Decisão
1. **Medidas do grifo** (`darkGriffinDiagonal.ts`, `GRIFFIN_QUARTER`): corpo de leão alto no peito (quadril em −26, patas de garra com osso de 12, dorso 18×9,6 a −31 inclinado 0,3, garupa e peito musculosos, linha do dorso em −42,4/−44/−43,4, barriga em −27). Levanta a pata 4,8, alcance 14, abertura 5,4.
2. **As duas asas** são as do desenho de lado (a de longe primeiro, mais escura), giradas e encurtadas, e ficam **sempre atrás do tronco**. O molde desenha a cauda primeiro de frente e a cabeça antes do tronco de costas, então as asas vão nesses lugares: de frente dentro da peça da cauda (giro −0,12, escala 0,9×1, a partir de (−2, −4)); de costas dentro da peça da cabeça, antes dela (giro 0,12, escala 0,84×0,96, a partir de (1, −3)).
3. **Pescoço de penas e cabeça de águia** são os do desenho de lado, girados e encurtados em volta da base do pescoço: de frente o bico vem para quem olha (preso em (10, −34), giro 0,35, escala 0,86×0,95); de costas ficam menores e atrás do tronco (preso em (11, −39), giro −0,45, escala 0,8×0,86). **Cauda felina com o leque de penas** do desenho de lado presa ao alto da garupa (deslocada 16, −9 de frente e 16, −1 de costas). **Sela** estreitada a 0,78; a altura do cavaleiro continua 35.
4. **Refatoração sem mudar o desenho:** em `darkGriffin.ts`, `drawDarkGriffinBehind` agora chama duas funções exportadas, `drawDarkGriffinWings` (as asas) e `drawDarkGriffinHead` (pescoço e cabeça), na mesma ordem de antes. O desenho de lado fica idêntico; as diagonais usam cada metade na hora certa.
5. **Registro:** `AXIAL_MOUNTS["dark-griffin"].quarter`. Agora sete montarias têm as diagonais; as outras três seguem de lado nelas.

## Fora desta fatia
As diagonais do Lagarto, do Besouro e do Hipocampo (peças próprias) e a cabeça em três quartos de verdade: a de águia é a de lado girada, e de costas ainda aparece o rosto de perfil. As asas são as de lado só giradas e encurtadas, sem refazer a perspectiva das penas.

## Verificação
`tests/mounts/dark-griffin-diagonal.test.ts` (14 testes): os mesmos do molde (chão e cor das patas, quadril, joelho de cada pata, levantar em diagonal, ordem, tronco, degradê do dorso, pescoço, cauda, sela, relógio sem passo, registro, `renderMount` com cavaleiro em 35) e um novo para as asas (giro e escala de cada vista, posição na ordem de desenho: antes das patas e do tronco de frente, depois das patas de longe e antes do tronco e da cabeça de costas, dois braços e dois pulsos desenhados). Os desenhistas novos estão em `tests/helpers/artAssets.ts` como criatura; nenhum piso do contrato de arte foi baixado. Teste de mutação (91 trocas automáticas em cada número do arquivo): **todas pegas**, exceto as que não mudam o desenho (o comprimento `lower` da pata da frente não é usado pelo kit de pernas; `s > 0,1` e os tipos `1,1 | −1` não mudam nada).
