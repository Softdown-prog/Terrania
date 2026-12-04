# ADR 0181 — Viagem rápida entre cidades, parte 1: o motor das estações

**Estado:** aceito (pedido do dono em 2026-12-04: viajar entre cidades por NPCs, 3 destinos por NPC, preço de 500 a 600 moedas conforme a distância, com baldeações). Complementa `docs/VIAGEM_REGIONAL.md`.

## Decisão
1. **Estações** (`src/engine/travel/fastTravel/stations.ts`): uma por cidade (hoje a Vila da Travessia, a capital Concórdia e o Poço Negro). Cada uma tem o ponto de chegada (`at`) e as **ligações diretas** (`links`, no máximo `MAX_LINKS = 3`, nos dois sentidos). A Vila liga à capital e ao Poço Negro; os dois não se ligam entre si.
2. **Baldeação:** entre estações sem ligação direta o herói viaja até a do meio e pega outro condutor (Concórdia → Poço Negro passa pela Vila). Não há itinerário de vários trechos numa compra só: cada trecho é uma viagem, paga à parte.
3. **Preço** (`fare.ts`): de 500 a 600 Terrania Gold, em passos de 10, crescendo com a distância em linha reta (`FARE_FULL_DISTANCE_TILES = 8000` cobra o máximo). Vila ↔ Concórdia custa 510; Vila ↔ Poço Negro, 600.
4. **Estações conhecidas** (`discovery.ts`): só se viaja a uma estação que o herói já conhece. A Vila é conhecida desde o começo; as outras ficam conhecidas quando o herói chega a 480 px delas **a pé** (`discoverNear`, chamado a cada quadro de `OfflineSimulation.update`). Vão no save (`stations`, só quando há mais que a Vila), normalizadas (lixo vira só a Vila; outro mundo não herda).
5. **A viagem** (`travel.ts`, `OfflineSimulation.rideTo`): recusa sem mudar nada se o herói está caído (`unavailable`), se não há ligação direta (`not-linked`), se não conhece o destino (`undiscovered`) ou se faltam moedas (`insufficient-coins`); senão cobra o trecho, põe o herói na estação de destino, anota a estação e traz o companheiro junto.

## Fora desta fatia (próximas)
- **V2:** os condutores (NPCs) nas três cidades, a conversa e a tela de escolha de destino (3 botões), o aviso de "estação nova", a animação curta da viagem e os textos de recusa. Interior/caverna/viagem automática em andamento também precisam ser tratados na ligação com o jogo.
- Montaria: nesta fatia ela fica como está (o herói continua montado no destino); falta decidir se guarda a montaria na viagem.
- As estações de Leste, Oeste, Norte e dos extremos entram quando as cidades existirem.
- O preço de 500 a 600 é **alto** perto dos outros preços do jogo (a espada inicial custa dezenas de moedas); o dono pediu assim, mas vale rever o equilíbrio.

## Verificação
`tests/travel/fast-travel.test.ts` (8 testes): estações (três, ligações simétricas, no máximo três destinos, chegada onde o herói anda, coordenadas fixas), preço (limites, passos de 10, nunca mais barato ao crescer a distância, valores exatos), destinos do condutor, normalização e save, descoberta a pé (borda exata de 480 px), todas as recusas e a viagem, a ligação real na simulação (descobrir, viajar, companheiro junto) e o ciclo de save. Mutação automática nos quatro arquivos novos: nenhuma variação sobreviveu.
