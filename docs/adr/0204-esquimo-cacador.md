# ADR 0204 — Esquimó Caçador

**Estado:** aceito. Primeira fatia do lote L2 do Norte (esquimós e bárbaros; `docs/BESTIARIO_NORTE.md`): o primeiro dos **povos do gelo**.

## Decisão
1. **Ficha** (`src/monsters/north/eskimos/eskimo-hunter.ts`): Esquimó Caçador, 110 de vida, golpe de 20, 80 de experiência, velocidade 66. Ataque novo `bone-spear` (lança de osso, ADR desta fatia no tipo `SpecialAttack`): alcance de **192 px (6 tiles)**, recarga de 1,7 s, e como todo ataque à distância sai com **75% do golpe** (15) depois do preparo e **só com a mira livre**. Mora na **neve profunda** (`snowfield`); nunca em caverna. Saque: **Lança de Osso** (55%), **Pele de Foca** (40%) e **Anzol de Osso** (12%, o raro).
2. **Jeito de andar**: caminha com cautela (`cautious`) e, como o pequenino do Sul, **mantém a distância** para arremessar (o motor já tratava `sling`; `bone-spear` entra na mesma regra) e **recua com 40% da vida ou menos**.
3. **Desenho** (`src/render/creatures/north/eskimos/eskimoHunter.ts`): de frente, parca de couro com degradê, pregas e costura, remendos azuis bordados, barra forrado de pele branca, cinto de corda com amuletos de osso, botas de pele que se alternam na passada, luvas, capuz com aro de pelo cheio, rosto curtido com olhos em fenda, sobrancelhas grossas, nariz vermelho e bigode, geada no pelo e hálito quando anda. A **lança de osso** (haste com tiras de nervo, ponta lascada e pena) é segurada pela mão e **inclina-se para trás** no preparo do arremesso (`throwWind`); ferido, mostra cortes na parca e no rosto. Cabe sob a barra de vida.
4. Novo grupo `NORTH_FOLK_KINDS` no catálogo (os povos do Norte); o catálogo passa de 48 para 49 espécies. O nascimento é o do povoamento regional que já existe.

## Fora desta fatia
Os outros quatro do lote (Xamã, Bárbaro da Neve, Berserker, Arqueiro Bárbaro) e os **acampamentos de gelo**: hoje o caçador anda sozinho pela neve profunda. Projétil visível da lança (o ataque à distância ainda é só o anel de preparo), e usar a escada de dificuldade para a distância de nascimento.

## Verificação
`tests/regions/north-eskimo-hunter.test.ts` (13 testes): ficha completa e listas; saque estável e com as chances certas (800 sorteios); jeito de andar e recuo (exatamente 40% e 40,9%); mantém distância e foge ferido; arremesso de 15 de dano, nada além de seis tiles e nada através de parede; nasce só na neve profunda do Norte; desenho de frente e registro; passada e preparo vindos do movimento; o desenho muda com passada, arremesso, ferimento e tempo (e o ferimento leve não aparece); contagens exatas de operações; assinaturas fixas de quatro poses; paleta; arte na pasta certa. Contadores de espécies (48 → 49) e o contrato de arte atualizados, sem baixar nenhum piso. Mutação à mão: ficha e comportamento, 18 de 18 mortas; desenho, 30 de 32 mortas (as duas que sobrevivem mexem só nas coordenadas de degradês, que a gravação de chamadas não registra). Conferido a olho em quatro poses.
