# ADR 0203 — Bando de corvos do Norte

**Estado:** aceito. Fatia da Região Norte; fecha a pendência do ADR 0191 ("o bando"; `docs/BESTIARIO_NORTE.md`).

## O que se achou
O Corvo da Nevasca (ADR 0191) só nascia sozinho, pelo povoamento regional (um bicho por vez). O bestiário pede corvos **em bando**, como a matilha de lobos do Centro (ADR 0089).

## Decisão
1. Novo arquivo `src/actors/northFlockSpawns.ts` (`northFlockSpawns(cx, cy, seed)`), no molde da matilha: um bando por bloco de 16×16 tiles no máximo, com `NORTH_FLOCK_CHANCE = 0,12` e só em bloco do Norte.
2. O primeiro corvo cai num tile sorteado do bloco, de **tundra ou neve profunda**, livre de colisão e fora de lugar protegido. Os outros procuram (até seis tentativas) um tile livre a no máximo `FLOCK_MAX_SPREAD_TILES = 3` do primeiro, sempre no mesmo bloco e sem dois no mesmo tile.
3. Tamanho: três sempre (`FLOCK_MIN`), mais um com 40% de chance e mais outro com 15% (`flockSize`, no máximo cinco). Se uma tentativa falha, o bando fica menor (medido: 99,9% dos bandos têm 3 a 5).
4. Ids estáveis `north-flock:<semente>:<bloco>:<n>`: o derrotado só volta pelo prazo normal da simulação (ADR 0029). Nenhum relógio nem aleatório: o mundo é o mesmo para a mesma semente.
5. `src/engine/OfflineSimulation.ts` junta o novo nascimento ao povoamento. O corvo solitário do povoamento comum continua como antes.

## Efeito medido
Em 119 641 blocos do Norte (semente 842136): 5 529 bandos (4,6% dos blocos), 19 603 corvos; tamanhos 3 (2 843 bandos), 4 (2 331) e 5 (347); nunca fora do bloco nem a mais de 3 tiles do líder.

## Fora desta fatia
Voo em formação (cada corvo continua com a sua IA), os lotes L2 a L6 de monstros, cidade, cavernas, masmorra e missões do Norte.

## Verificação
`tests/regions/north-crow-flock.test.ts` (10 testes): constantes; contagem exata de bandos, corvos e tamanhos; tamanho sorteado; só `blizzard-crow` com ids únicos e estáveis e posições fixas; tundra ou neve, livre, no Norte e dentro do bloco; espalhamento máximo usado e sem empilhar; os dois biomas; nada fora do Norte nem com entradas não inteiras; ligação à simulação. Mutação à mão (22 variações em `northFlockSpawns.ts`): 22 mortas.
