# ADR 0196 — Urso Polar Rúnico redesenhado

**Estado:** aceito. Terceira fatia de "melhorar a aparência dos seis monstros antigos do Norte". Ficha (340 de vida, 34 de dano, 260 de experiência, mordida rúnica que congela), saque e jeito de andar (galope, investida, cadência 1,33) **não mudam**; só o desenho.

## Problema
O desenho antigo era feito de blobs soltos: sem pernas que pisam, sem boca que abre, sem runas que reagem ao golpe e sem ferimento visível.

## Decisão
1. **Desenho novo** (`src/render/creatures/north/bears/runicPolarBear.ts`), montado com o kit de anatomia (`quadrupedLegs`, `drawLeg`, `drawTorso`, `furFlow`, `furAlong`): corpo de ombros altos e dorso em declive (`withers -41`, garupa mais baixa), pelo denso com mechas, peito claro e dorso sombreado de azul, **quatro patas largas** (as de trás um pouco mais grossas) com **pé de pata** (não garra), orelhas redondas e cabeça de focinho curto e fundo.
2. **Lado**: continua **olhando para a direita** (`NATURAL_FACING = 1`, sem mudar a tabela). O painter não espelha ao desenhar, e há teste que garante que nunca espelha.
3. **Runas**: quatro (ombro, flanco, anca e testa), cada uma um traço angular num halo azul-gelo. O brilho (`runeGlow`) **pulsa devagar** com o tempo (cada urso numa fase) e, no golpe, **acende até o máximo**: o halo cresce e o traço fica mais forte.
4. **Mordida** (o golpe): a cabeça avança 1,4, a mandíbula gira 0,55, os dentes crescem e a língua aparece.
5. **Passada**: as patas andam em diagonais e a cabeça sobe e desce junto, meio ponto da fase; parado, só o balanço da respiração.
6. **Ferimento**: três riscos a partir de 35 % de ferida; mais dois acima de 60 %. Sombra de raio 28 sob o corpo pesado.

## Fora desta fatia
Lobo glacial, banshee e espírito da geada (os outros três antigos); a cabeça ainda lembra um pouco um focinho de rato em zoom máximo (refinamento futuro).

## Verificação
`tests/regions/north-runic-polar-bear.test.ts` (13 testes): ficha e jeito de andar intactos; lado (direita, sem espelhar) e registro; corpo pesado (tronco peludo, ombro alto, pata); fórmula do brilho (0,38 base, pulso ±0,12, golpe +0,5, limites, fase por indivíduo); pose muda com passada, golpe, tempo e ferimento (leve não aparece); cabeça, mandíbula e brilho no golpe; posição e tamanho do halo das quatro runas; transparência do traço e do halo; balanço da cabeça com a passada; dentes e língua; cicatrizes 3 e 5; paleta; vida cheia e sombra iguais ao esperado. Contrato de arte sem baixar nenhum piso. Mutação: 19 mudanças, 8 mortas na primeira rodada; reforcei os testes (runas, halo, transparência, passada, dentes, língua, sombra) e **as 19 morreram**.
