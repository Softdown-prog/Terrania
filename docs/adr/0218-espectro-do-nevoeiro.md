# ADR 0218 — Espectro do Nevoeiro (lote L4 do Norte, 2º)

**Estado:** aceito. A elite dos vales de névoa: cega de longe e atordoa de perto.

## Decisão
1. **A ficha** (`src/monsters/north/specters/mist-specter.ts`): 280 de vida, toque de 32, 260 de experiência, velocidade 48, alcance 140 px, um golpe a cada 3 s. Natureza mágica. Saque: Essência de Nevoeiro (50%) e Véu Gelado (30%).
2. **A nuvem que cega:** o disparo à distância vale 75% do golpe (24 de dano) e **cega o herói por 3,5 s** (`status: "blind"` da ficha, o mesmo efeito da tinta do polvo: a cada três golpes de espada um erra).
3. **O grito:** quando o golpe acerta com o herói a **menos de 54 px** (`MIST_SCREAM_RADIUS`, o mesmo raio do pisão do Ent Ancião), ele também **atordoa por 0,5 s** (`MIST_SCREAM_STUN`). Exatamente 54 px já está fora. Vale para o toque e para a nuvem; só o espectro grita (`special: "mist-scream"`, tratado em `RegionalMonster.strike`).
4. **Mantém a distância** de 70 px (regra geral das criaturas mágicas de alcance): por isso o grito acontece quando o herói avança para cima dele, ou o encurrala. É o motivo de o toque valer 32 e a nuvem só 24.
5. **Mora no campo de neve, na superfície** (`biomes: ["snowfield"]`, sem cavernas). Os "vales cobertos de névoa" do plano ainda não existem como bioma; ficam para quando as ruínas e vales do L4 forem feitos.
6. **O jeito de andar:** paira (`hover`), com cuidado (`cautious`), cadência .85, balanço .15, diferente das 57 espécies.
7. **A arte** (`src/render/creatures/north/specters/mistSpecter.ts`): nuvem com rosto. Corpo de sete nuvens sobrepostas que incham e murcham no próprio tempo, cauda de cinco fiapos, máscara pálida com órbitas vazias e olhos de gelo, boca larga que **se abre no preparo do disparo** (e a nuvem incha), três chifres de névoa, mangas rasgadas que sobem e anéis de névoa que giram (mais rápido no preparo). Ferido, perde até três nuvens do corpo e ganha rachaduras na máscara. Cabe sob a barra de vida (y = −66) também no grito.
8. **Registros:** `NORTH_GHOST_KINDS` (com o fantasma), `behavior.ts`, `types.ts` (especial `mist-scream`), pintor em `regionalCreatures.ts`, arte no contrato sem baixar piso. Total: 57 criaturas regionais, 58 no catálogo.

## Fora desta fatia
O bioma "vale de névoa"; o cavaleiro congelado e as ruínas (próximos do L4); o uso do saque além de vender; ver o espectro no jogo de verdade (só testes lógicos e de desenho, o navegador roda no CI).

## Verificação
- `tests/regions/north-mist-specter.test.ts` (11 testes): ficha, saque, jeito de andar, nuvem (24 de dano, cegueira 3,5 s, sem atordoar de longe), distância de 70 px e aproximação além de 140 px, grito (53 px atordoa, 54 e 60 não, duração 0,5 s, cegueira junto), defesa do herói (mínimo de 1) e que só o espectro grita, nascimento só no campo de neve do Norte (mundo de verdade), arte (nuvens, boca, rachaduras, assinaturas, contrato) e cabe sob a barra de vida.
- **Caminhada e respawn** (regra do dono): `mist-specter` entrou na amostra do mundo de verdade e na lista do respawn regular de `tests/creatures/walk-audit.test.ts` (sai do lugar quando o herói chega; só volta depois do prazo e com o herói longe); a auditoria geral de toda espécie também passa.
- Mutação à mão: 21 estragos plantados (ficha, cegueira, raio e duração do grito, biomas, cavernas, saque, jeito de andar); dois sobreviveram na primeira rodada (um era só texto de comentário, o outro a duração do atordoamento sem teste) e o segundo virou asserção nova; todos pegos.
