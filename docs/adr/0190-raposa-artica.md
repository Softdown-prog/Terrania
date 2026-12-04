# ADR 0190 — Raposa Ártica

**Estado:** aceito. Quinta fatia da Região Norte e segunda do lote L1 do bestiário (`docs/BESTIARIO_NORTE.md`); repete o caminho provado pela Lebre da Neve (ADR 0189).

## Decisão
1. **Ficha** (`src/monsters/north/foxes/arctic-fox.ts`): Raposa Ártica, 45 de vida, golpe de 9, 20 de experiência, rápida (116). Mora na **tundra e no campo de neve**, nunca em caverna. Saque: **Pele de Raposa** (55 %) e **Cauda Felpuda** (20 %).
2. **Jeito de andar**: galope, perseguição pelos lados (`flank`, ela contorna o herói para morder) e **fuga com 35 % da vida ou menos**. A lebre foge cedo (60 %); a raposa briga mais antes de fugir.
3. **Desenho** (`src/render/creatures/north/foxes/arcticFox.ts`), com o kit de anatomia: corpo esguio e baixo, patas finas, pelagem branca de inverno com sombra azulada, focinho pontudo de nariz preto, orelhas triangulares de dentro escuro, olho âmbar de pupila estreita e mandíbula que gira no golpe mostrando os dentes. A marca da espécie é a **cauda enorme e felpuda**, de ponta clara: um corpo curvo só (`foxTailOutline`, largura que cresce até o meio e fecha em ponta) que pende parada e se estica para trás correndo. Arranhões a partir de 35 % de ferida. Olha para a esquerda e é espelhada, como as outras de perfil.
4. Entra em `NORTH_COMMON_KINDS`; o catálogo passa de 43 para 44 espécies. O nascimento é o do povoamento regional que já existe (região e bioma da ficha).

## Aprendizado de arte
A primeira cauda saiu como um leque achatado: o contorno por afastamento da linha central **se dobra sobre si mesmo** quando a largura é grande perto de uma curva fechada. A solução foi uma linha central quase reta, de curva suave, e uma largura que cresce devagar; o teste `a cauda é a marca da espécie` garante que as duas bordas nunca se cruzam.

## Fora desta fatia
Corvo da nevasca, morsa e foca (o resto do L1); melhorar os seis monstros antigos; usar a escada de dificuldade para a distância de nascimento; usar Pele de Raposa e Cauda Felpuda em receitas ou missões.

## Verificação
`tests/regions/north-arctic-fox.test.ts` (11 testes): ficha e lista, e que é mais forte que a lebre; saque sorteado de forma estável e com as chances certas (600 sorteios); fuga com 35 % (exatamente 35 e 36); ferida foge, inteira avança; nasce só na tundra e no campo de neve do Norte; lado do desenho e registro; passada, mordida e ferimento mudam o desenho; a cauda (largura, bordas sem cruzar, estica correndo); pelagem clara, nariz escuro, corpo esguio; espelhamento; a arte mora na pasta do Norte. Contadores de espécies (43 → 44) e o contrato de arte atualizados, sem baixar nenhum piso. Mutação à mão: ficha e comportamento, 11 de 11 mortas; desenho, as que sobrevivem são enfeites (respiração, balanço da cauda, orelha de trás, segundo grupo de arranhões).
