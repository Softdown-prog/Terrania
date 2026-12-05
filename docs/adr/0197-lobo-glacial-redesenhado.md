# ADR 0197 — Lobo de Cristal Glacial redesenhado

**Estado:** aceito. Quarta fatia de "melhorar a aparência dos seis monstros antigos do Norte". Ficha (140 de vida, 25 de dano, 110 de experiência, mordida de geada), saque (Presa Afiada, Couro Ártico) e jeito de andar (galope, investida, cadência 1,92, vai e vem 0,12) **não mudam**; só o desenho.

## Problema
O desenho antigo era uma mancha azul com cristais colados: patas de elipse e cauda de traço, sem tronco de verdade, sem gola, sem pelo e com a boca só indicada.

## Decisão
1. **Desenho novo** (`src/render/creatures/north/wolves/glacialWolf.ts`), montado com o kit de anatomia (`quadrupedLegs`, `drawLeg`, `drawTorso`, `furFlow`, `furAlong`) no molde do Lobo Cinzento do Centro (ADR 0093), mas **maior e mais pesado** (tronco de 44, ante 42), de pelagem azul-aço e peito branco, gola de pelo comprido e cauda de foice.
2. **Cristais de gelo**: oito lascas no dorso, uma na ponta da cauda e uma em cada orelha (onze). Cada lasca brilha numa fase própria (o relógio e a posição dela); o olho é quase branco e tem um halo que pulsa.
3. **Lado**: continua **olhando para a direita** (`NATURAL_FACING = 1`, sem mudar a tabela). O painter não espelha ao desenhar, e há teste que garante que nunca espelha.
4. **Passada**: patas em diagonais (as de trás empurram, as da frente alcançam); a cauda se ergue 1 ponto correndo e balança 4 com a fase da passada e 1,1 com o relógio; o peito respira.
5. **Golpe**: a mandíbula gira 0,5, as presas crescem, a língua aparece e um **sopro de geada** de sete nuvens sai do focinho, que crescem com o golpe (só acima de 2 %).
6. **Ferimento**: três arranhões a partir de 35 % de ferida; mais dois acima de 60 %. Sombra de raio 23.
7. O antigo `drawWolf` deixou de existir; os testes que o usavam como amostra passaram a usar o desenho novo.

## Fora desta fatia
Banshee e espírito da geada (os outros dois antigos). A matilha (vários lobos em bando) continua a ser tarefa do lote L2.

## Verificação
`tests/regions/north-glacial-wolf.test.ts` (14 testes): ficha, saque e jeito de andar intactos; lado (direita, sem espelhar) e registro; corpo de lobo grande; sopro de 0 a 1 com limites; onze lascas; brilho das lascas e halo do olho; pose muda com passada, golpe e ferimento (leve não aparece); mandíbula 0,5, presa e língua; sopro de sete nuvens, só acima de 2 %, que crescem; ponta da cauda exata (subida, fase e relógio); respiração e brilho de cada lasca; cicatrizes 3 e 5; paleta; vida cheia e sombra. Contrato de arte sem baixar nenhum piso. Mutação: 23 mudanças; 20 mortas na primeira rodada, reforcei os testes (cauda, brilho das lascas, respiração) e **as 23 morreram**.
