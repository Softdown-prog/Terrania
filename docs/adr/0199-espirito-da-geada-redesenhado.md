# ADR 0199 — Espírito da Geada redesenhado

**Estado:** aceito. Sexta e última fatia de "melhorar a aparência dos seis monstros antigos do Norte". Ficha (160 de vida, 32 de dano, 150 de experiência, alcance 185, cacos de gelo que reduzem o ataque por 3 s), saque (Essência de Gelo 50 %, Cristal Boreal 20 %) e jeito de andar (flutuar, flanquear, cadência 1,13, vai e vem 0,27) **não mudam**; só o desenho.

## Problema
O desenho antigo era uma figura de manto com cara de máscara e uma coroa de cacos — parecia uma segunda banshee. O Norte precisava de um espírito de natureza diferente: não um fantasma de mulher, mas **um espírito do vento e do gelo**.

## Decisão
1. **Desenho novo** (`src/render/creatures/north/spirits/frostSpirit.ts`), visto de frente: um **redemoinho** estreito embaixo e largo em cima, feito de **seis anéis de neve** que giram cada um no seu ritmo (um trecho claro corre pela borda de cada anel) e riscos de vento em espiral; fiapos curtos de névoa na base.
2. **Coração de cristal**: um diamante grande no meio, com halo que pulsa e um reflexo de aurora (`coreGlow`: base 0,5, pulso ±0,18, ataque +0,32).
3. **Máscara**: oval pálido de olhos em fenda que brilham com o coração, sem boca, e **dois chifres de gelo** curvos.
4. **Oito cacos de gelo** giram em volta: os de trás passam atrás do corpo e os da frente à frente (dá profundidade).
5. **Lado**: desenhado de frente, não entra em `NATURAL_FACING` e nunca espelha.
6. **Flutuar**: paira a 5 do chão com balanço de 1,4 (`hoverHeight`); o redemoinho se inclina com a fase da passada e com o relógio (mais no topo; a base fica).
7. **Ataque** (chuva de gelo de longe): o coração acende, os cacos giram 2,5 vezes mais depressa, se erguem 9 e se aproximam 5, e **oito lanças de gelo** irradiam do coração (só acima de 2 %).
8. **Ferimento**: três rachaduras no corpo a partir de 35 % de ferida; mais duas na máscara acima de 60 %. Sombra de raio 18.
9. **Contrato de arte**: o primeiro desenho ficou abaixo dos pisos (6 cores, 24 curvas, sem tom escuro). Em vez de baixar os pisos, ganhou contorno escuro nos cristais, na máscara e nos chifres, riscos de vento, fiapos de névoa e um reflexo de aurora no coração.

## Fora desta fatia
A chuva de cacos como projétil visível (hoje o motor desenha só o anel de conjuração). Agora os seis monstros antigos do Norte estão refeitos; seguem as geleiras e lagos maiores e os lotes L2 a L6.

## Verificação
`tests/regions/north-frost-spirit.test.ts` (14 testes): ficha, saque e jeito de andar intactos; desenho de frente e registro; altura e balanço de pairar e deslocamento do corpo; ataque de 0 a 1 e fórmula do brilho do coração; seis anéis (largura, altura, trecho claro de cada um girando no seu ritmo); inclinação do topo e base parada; coração (halo e pontas do diamante); máscara (olhos que brilham e chifres); órbita dos oito cacos (posição exata, atrás e à frente, mais rápida no ataque) e brilho; oito lanças (limiar 2 %, posição exata, crescem com o golpe); pose muda com passada, ataque, tempo e ferimento (leve não aparece); rachaduras 3 e 2; paleta; vida cheia e sombra. Contrato de arte sem baixar nenhum piso. Mutação: 35 mudanças; 29 mortas na primeira rodada (duas eram erros de digitação da minha lista), reforcei os testes (diamante, brilho dos cacos, deslocamento) e **as 35 morreram**.
