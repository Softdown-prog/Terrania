# ADR 0214 — Troll do Gelo (lote L3 do Norte, 2º)

**Estado:** aceito. Segundo monstro do lote L3 do Norte. É a **primeira criatura do Norte que se cura sozinha**; o Sul já tem o Troll de Barro Seco, que regenera devagar e só longe do herói.

## Decisão
1. **A ficha** (`src/monsters/north/trolls/ice-troll.ts`): 200 de vida, golpe de 27, 125 de experiência, velocidade 42 (entre o yeti, 34, e o golem, 46), alcance 34 e um cacete a cada 1,6 s. Mora no **campo de neve** e nas **cavernas de gelo** (`glacial`). Saque: Dente Gelado (55%), Pele Gelada de Troll (40%) e Cacete de Gelo (25%).
2. **O cacete atordoa:** o golpe tem o status `stun` de 0,5 s da ficha (o herói não ataca nem lança magia nesse tempo). Não empurra, ao contrário do golem.
3. **O jeito de andar** (`iceTrollBehavior`): passo pesado (`lumber`), direto para o herói, cadência .72 e um leve balanço de .12; não foge nunca.
4. **A cura no frio** (`iceTrollRegeneration`): depois de **mais de 3 segundos** sem sofrer dano, cura **3 de vida por segundo** (1 ponto a cada terço de segundo) até a vida máxima. Qualquer golpe zera a espera. O relógio é acumulado pelo motor (`RegionalMonster.update`), sem timers nem relógio real, igual ao troll do Sul. Diferente dele, **não depende da distância do herói**: quem fica fora do alcance, atirando de longe, também o vê fechar as feridas.
5. **O fogo estanca a cura:** enquanto a criatura estiver queimando (`Slime.burning`: queimadura da espada de fogo ou da magia de brasa) a cura para e o relógio zera; passada a queimadura, a cura volta (a espera de 3 s conta só os golpes, não o fogo). Veneno e gelo não estancam.
6. **A arte** (`src/render/creatures/north/trolls/iceTroll.ts`): troll corcunda de pele azul-acinzentada com placas de geada, ombros enormes, cabeça pequena e baixa, sobrancelhas pesadas, olhos azuis fundos, duas presas e barba de pingentes, espinhos de gelo nas costas e tanga de pele branca; um cacete de tronco com cabeça de gelo no punho direito, apoiado ao lado e erguido ao preparar o golpe. Ferido, ganha hematomas (acima de 20% de ferida) e a pele racha (acima de 55%). Fica abaixo da barra de vida (y = −66).
7. **Registros:** lista `NORTH_BRUTE_KINDS` (junto do golem), `behavior.ts`, `types.ts` (especial `ice-club`), pintor em `regionalCreatures.ts`, arte no contrato sem baixar nenhum piso. Total: 54 criaturas regionais, 55 no catálogo.

## Correção
O ADR 0213 dizia que o golem é "o mais lento do Norte"; não é (mamute 32, yeti 34, troll 42, golem 46). O texto foi corrigido.

## Fora desta fatia
Elemental de Gelo (resto do L3); o troll em grupo nas ruínas e nas cavernas do Norte; o uso do saque além de vender.

## Verificação
- `tests/regions/north-ice-troll.test.ts` (19 testes): ficha, saque, jeito de andar, cacete (dano, atordoamento, sem empurrão), caminhada, a função da cura (atraso, ritmo, teto, fogo, morto), a cura no jogo (3 s de espera, ritmo, golpe que zera, fogo da espada e da magia, só o troll se cura), onde nasce, e a arte (frente, passada, cacete, ferimento, contagem de traços e assinaturas fixas, cabe sob a barra de vida).
- **Caminhada e respawn** (regra do dono): `ice-troll` entrou nas amostras de `tests/creatures/walk-audit.test.ts` (anda para o herói desde o começo, olha para onde anda, não empaca) e na lista de respawn.
- Mutação à mão: 32 estragos plantados (ficha, atraso, ritmo, teto, fogo, relógio, ligação no motor); todos pegos, exceto 2 equivalentes (um trecho de comentário e `hp <= maxHp`, que dá o mesmo resultado).
