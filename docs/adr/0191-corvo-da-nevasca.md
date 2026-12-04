# ADR 0191 — Corvo da Nevasca

**Estado:** aceito. Sexta fatia da Região Norte e terceira do lote L1 do bestiário (`docs/BESTIARIO_NORTE.md`); o primeiro bicho **voador** do Norte.

## Decisão
1. **Ficha** (`src/monsters/north/crows/blizzard-crow.ts`): Corvo da Nevasca, 35 de vida, golpe de 8, 16 de experiência e a velocidade mais alta do povo comum (126, mais que a raposa: ele voa). Mora na **tundra e no campo de neve**, nunca em caverna. Saque: **Pena Negra** (65 %) e **Olho de Corvo** (10 %, o raro).
2. **Jeito de andar**: bate asas (`flap`), **mergulha direto** (`rush`, sem contornar) e **foge com 30 % da vida ou menos**.
3. **Desenho** (`src/render/creatures/north/crows/blizzardCrow.ts`): ave negra de brilho azulado, bico grosso de ponta curva, olho claro de pupila escura, penas do pescoço eriçadas e cauda de quatro penas em leque. **Parado**, apoia-se nas duas patas com as asas dobradas; **voando**, as asas batem em leque de seis penas primárias mais a cobertura e as **patas se recolhem para trás** (`crowLeg`). A batida (`wingBeat`) é proporcional ao quanto ele anda e o ângulo da asa (`wingAngle`) vai de dobrada para trás até quase vertical. A mandíbula gira na bicada; arranhões no peito a partir de 35 % de ferida. Olha para a esquerda e é espelhado, como as outras de perfil.
4. Entra em `NORTH_COMMON_KINDS`; o catálogo passa de 44 para 45 espécies. O nascimento é o do povoamento regional que já existe.

## Fora desta fatia
**O bando**: o bestiário pede corvos em bando, mas hoje o povoamento regional sorteia um bicho por vez. Um nascimento próprio do Norte (como o da matilha de lobos do Centro) entra quando houver mais espécies de grupo (morsas, lobos). A morsa e a foca (resto do L1); melhorar os seis monstros antigos; usar a escada de dificuldade para a distância de nascimento; mergulho como ataque especial separado do golpe de contato.

## Verificação
`tests/regions/north-blizzard-crow.test.ts` (13 testes): ficha e lista, e que é mais veloz que a raposa; saque estável e com as chances certas (800 sorteios); fuga com 30 % (exatamente 30 e 31); ferido foge, inteiro mergulha bem mais perto e mais rápido; nasce só na tundra e no campo de neve do Norte; lado do desenho e registro; batida de asa (zero parado, faixa de −1 a 1, proporcional ao movimento) e arco da asa; pose muda com batida, bicada e ferimento; patas sobem e vão para trás voando, e o pé é pintado onde a conta manda; as duas asas pintadas parado ou voando; plumagem negra de brilho azulado e olho claro; espelhamento; a arte mora na pasta do Norte. Contadores de espécies (44 → 45) e o contrato de arte atualizados, sem baixar nenhum piso. Mutação à mão: ficha e comportamento, 12 de 12 mortas; desenho, 10 de 13 mortas — sobrevivem a respiração, o piscar e o quanto a asa dobrada encurta o alcance (enfeites, conferidos a olho em quatro poses).
