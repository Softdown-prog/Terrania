# ADR 0183 — Viagem rápida, parte 2b: a conversa e a tela de destinos

**Estado:** aceito. Continua os ADRs [0181](0181-viagem-rapida-motor-das-estacoes.md) (motor) e [0182](0182-condutores-da-viagem-rapida.md) (condutores).

## Decisão
1. **Oferta na conversa:** `npcOffer(id)` devolve `{ item: "travel", price: 0, station }` para cada condutor (a estação sai de `conductorStation`). Vale para qualquer vocação.
2. **A ação** (`src/game/actions/travelActions.ts`, `rideWithConductor`): com a conversa aberta, ao lado do condutor e fora de prédios, leva o herói da estação do condutor até `to` pelo motor (`OfflineSimulation.rideTo`). Herói caído: "Agora não é possível viajar." As recusas do motor viram falas simples (`src/game/messages/travel.ts`): lugar desconhecido, sem ligação direta (troque de condutor numa cidade do caminho) e falta de moedas. Só a viagem feita muda o jogo (e salva).
3. **A tela** (`game-page.html`, `HudService`, `GameUi`): a conversa com o condutor lista os destinos da estação (`hud.travelOptions`), cada um com o preço e o botão desligado se o lugar ainda não é conhecido ("ainda não conhecido") ou se faltam moedas. O HUD recebe as estações conhecidas a cada atualização.
4. **No jogo** (`Game.ts`): ao chegar, a rota automática e a caminhada antigas são paradas (o combate fica como está) e a viagem pelo mapa em andamento é desligada.

## Fora desta fatia
- **O aviso de "estação nova"** quando o herói chega a uma cidade pela primeira vez (hoje a estação fica conhecida em silêncio).
- **A animação curta** da viagem (a chegada é imediata).
- **A montaria** continua montada no destino; falta decidir se fica guardada.
- Teste no navegador (Playwright) da conversa de viagem.
- O equilíbrio do preço (500 a 600 é alto perto dos demais preços; pedido do dono).

## Verificação
`tests/travel/ride-with-conductor.test.ts` (5 testes): a oferta de cada condutor (e de mais ninguém), as recusas sem mudar nada (longe, conversa fechada, prédio, herói caído), as falas das recusas do motor, a viagem feita (cobra, leva, avisa com nome e preço, volta pelo outro condutor, baldeação do Poço Negro até a capital em duas passagens) e a ligação com o HTML, o HUD e o jogo. Mutação automática em `travelActions.ts` e `messages/travel.ts`: nenhuma variação sobreviveu.
