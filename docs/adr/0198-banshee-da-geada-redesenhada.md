# ADR 0198 — Banshee da Geada redesenhada

**Estado:** aceito. Quinta fatia de "melhorar a aparência dos seis monstros antigos do Norte". Ficha (155 de vida, 37 de dano, 185 de experiência, alcance 185, gelo espectral que deixa lento por 3,5 s), saque (Ectoplasma Congelado 35 %, Fragmento de Runa 12 %) e jeito de andar (flutuar, aproximação cautelosa, cadência 1,17, vai e vem 0,35) **não mudam**; só o desenho.

## Problema
O desenho antigo era uma pilha de blobs e cristais de lado nenhum: sem rosto de verdade, sem braços, sem sensação de espectro que flutua e sem resposta ao lamento nem ao ferimento.

## Decisão
1. **Desenho novo** (`src/render/creatures/north/banshees/frostBanshee.ts`): um espectro de mulher **visto de frente**. Vestido que desce do ombro e se desfaz numa **barra rasgada de sete pontas** (transparência crescente para baixo, como névoa); **cabelo** de nove mechas ao vento; **rosto** pálido de olhos ocos com halo gelado e **coroa de cinco cristais**; dois braços de mão aberta; cinco **cacos de gelo** girando em volta.
2. **Lado**: desenhada de frente, não entra em `NATURAL_FACING` e nunca espelha.
3. **Flutuar**: paira a 7 acima do chão e balança 1,6 com o tempo (cada banshee numa fase, `hoverHeight`); nunca toca o chão. A figura inteira é reduzida a **74 %** (`BODY_SCALE`) porque a coroa chegaria a 83 de altura e esbarraria na barra de vida.
4. **Passada** (ela desliza): a barra se arrasta até 2,4 com a fase e o vestido se inclina com o relógio; o corpo inteiro acompanha 30 % da inclinação.
5. **Lamento** (o golpe de longe): a boca se abre de 1,2 a 6 de altura, os braços sobem de mão aberta, três ondas de som de cada lado se abrem 8, o brilho dos olhos acende e os cacos crescem (só acima de 2 %).
6. **Ferimento**: três rachaduras no peito a partir de 35 % de ferida; mais duas no rosto acima de 60 %. Sombra de raio 20.

## Fora desta fatia
Espírito da geada (o último dos seis antigos). Efeito de projétil do ataque de longe (tarefa à parte, hoje o motor desenha o anel de conjuração).

## Verificação
`tests/regions/north-frost-banshee.test.ts` (16 testes): ficha, saque e jeito de andar intactos; desenho de frente (fora da tabela, sem escala negativa) e registro; altura e balanço de pairar com limites; escala 74 % e deslocamento do corpo; lamento de 0 a 1; sete pontas da barra e posição exata de cada uma; inclinação com a fase; boca e halo dos olhos; braços em repouso e erguidos, cada lado no seu; ondas de som (limiar 2 %, raios 21, 27, 33); mechas, cacos e coroa (contagem e brilho); giro dos cacos no tempo; pose muda com passada, lamento, tempo e ferimento (leve não aparece); rachaduras 3 e 2; paleta; vida cheia e sombra. Contrato de arte sem baixar nenhum piso. Mutação: 32 mudanças; 30 mortas na primeira rodada, reforcei o giro dos cacos e o deslocamento do corpo e **as 32 morreram**.
