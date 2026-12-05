# ADR 0222 — Gigante de Gelo (lote L5 do Norte, 1º)

**Estado:** aceito. A maior elite do Norte até aqui: lenta, enorme, arremessa blocos de longe e o pisão atordoa de perto.

## Decisão
1. **A ficha** (`src/monsters/north/giants/ice-giant.ts`): 470 de vida, toque de 42, 360 de experiência, velocidade 44, alcance 192 px (6 tiles), um golpe a cada 2,6 s. Natureza física. Saque: Bloco de Gelo Eterno (50%), Colar de Presas Geladas (25%) e Lasca de Gelo Azul (65%).
2. **O bloco:** de longe (a mais de 36 px, até 192 px) o golpe é o bloco arremessado, com 75% do toque (32 de dano, a defesa do herói abate, no mínimo 1). É a regra comum dos monstros de alcance do motor; só o dado novo é o especial `boulder-stomp` (`types.ts`).
3. **O pisão:** em todo golpe, quem está a **menos de 64 px** do gigante (`GIANT_STOMP_RADIUS`) fica **atordoado por 0,5 s** (`GIANT_STOMP_STUN`). Vale para o toque de perto e para o bloco que cai perto; exatamente 64 px já está fora; o bloco que cai longe só machuca. Aplicado em `RegionalMonster.strike`, só para `boulder-stomp`.
4. **O jeito de andar:** passo de pedra (`lumber`), direto (`direct`), cadência .5, balanço .04: mais lento e mais espaçado que o do golem e do troll. Não foge e não se cura.
5. **Mora no campo de neve e nas cavernas de gelo** (`caveThemes: ["glacial"]`, `biomes: ["snowfield"]`). Os "vales" do plano ainda não existem como bioma. A mistura das cavernas de gelo passou de 8 para 9 espécies.
6. **A arte** (`src/render/creatures/north/giants/iceGiant.ts`): cabeça de testa saliente com olhos que brilham, barba de pingentes, coroa de dois chifres de gelo, peito largo com rachadura, saia de pele rasgada, cinto de ossos com caveira, braços enormes de punhos com espinhos de gelo e pernas grossas de bota de pele que andam com a passada. No preparo do arremesso (`bite`) o braço esquerdo ergue um bloco de gelo que cresce. Ferido, racha mais e perde pingentes da barba e espinhos dos punhos. Cabe sob a barra de vida (y = −66) mesmo com o bloco erguido (conferido em 30 combinações de passo e preparo). O contrato de arte (30 curvas) foi cumprido enriquecendo o desenho, sem baixar o piso. Conferido num desenho de teste em quatro poses (parado, andando, arremessando, ferido).
7. **Registros:** `NORTH_GIANT_KINDS`, `behavior.ts`, `types.ts`, pintor em `regionalCreatures.ts`, atlas de arte. Total: 59 criaturas regionais, 60 no catálogo. O teto de vida/dano do teste do bestiário ganhou uma faixa própria para os gigantes (400–520 de vida, 35–48 de dano), porque a elite passa do teto geral (450/40).

## Fora desta fatia
O Dragão de Gelo Jovem (ADR 0223); o Gigante Ancião (L6); o uso do saque além de vender; ver o gigante no jogo de verdade (só testes lógicos e de desenho, o navegador roda no CI); ajuste fino do pisão e do bloco com jogo real.

## Verificação
- `tests/regions/north-ice-giant.test.ts` (10 testes): ficha e saque, jeito de andar (diferente do golem e do troll), pisão (raio exato de 64 px, 0,5 s, bloco longe não atordoa, outras espécies não pisam), bloco de 32 de dano com defesa e mínimo 1, caminhada até o herói, nascimento só no campo de neve do Norte, arte (passada, pingentes, espinhos, bloco, rachaduras, o ferimento vindo da vida, contrato) e cabe sob a barra de vida.
- **Caminhada e respawn** (regra do dono): `ice-giant` entrou na amostra do mundo de verdade e na lista do respawn regular de `tests/creatures/walk-audit.test.ts` (anda de frente, sai do lugar, volta só depois do prazo e com o herói longe). Nas cavernas vale a auditoria geral de todas as espécies.
- Mutação à mão: ~35 estragos (ficha, saque, jeito de andar, raio e tempo do pisão, gancho no `strike`, contas da arte); sete sobreviveram na primeira rodada (vida máxima do desenho, limiares das rachaduras, geada que rareia, início do bloco) e viraram asserções; todos pegos.
