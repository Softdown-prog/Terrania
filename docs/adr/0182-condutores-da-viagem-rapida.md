# ADR 0182 — Viagem rápida, parte 2a: os condutores nas três cidades

**Estado:** aceito. Continua o [ADR 0181](0181-viagem-rapida-motor-das-estacoes.md) (o motor das estações).

## Decisão
1. **Três condutores** (NPCs de passagem, `src/npcs/travel/conductors.ts`): Tobias, o Carroceiro (Vila da Travessia, na rua do mercado); Aurélio, Mestre das Estradas (Concórdia, ao lado da chegada, na rua da praça); Zafira, Condutora dos Ermos (Poço Negro, na praça). Os nomes são de trabalho; só mudam estas linhas.
2. Cada um fica a menos de 62 px do ponto de chegada da sua estação e é o NPC mais próximo de quem chega, para a conversa abrir sem procurar.
3. **A estação da Vila saiu do ponto de renascimento** (ao lado do quadro de avisos, que roubaria a conversa) para a rua do mercado, em (624, 64); o condutor fica em (656, 64).
4. `conductorStation(npcId)` (no motor, `src/engine/travel/fastTravel/conductors.ts`) diz a estação de cada condutor. O mapa vive no motor porque a regra de camadas não deixa `npcs/` importar o motor (ADR 0016).
5. Cada condutor tem aparência própria (túnica, adereço e largura) e três falas que apresentam o serviço e o preço (500 a 600). A lista de destinos e o botão de viajar vêm na parte 2b.
6. Os testes de contagem de conversas do bot de QA (Vila e Poço Negro) subiram em um cada, pelo condutor novo.

## Fora desta fatia
A oferta `travel` na conversa, a tela com os destinos (botões, preço, "conhecido ou não"), a ação que cobra e leva o herói, as mensagens de recusa, a animação curta e o aviso de estação nova (parte 2b).

## Verificação
`tests/travel/conductors.test.ts` (4 testes): ids únicos e presentes no catálogo, em lugar onde se anda; posições fixas; cada condutor é o mais próximo de quem chega à sua estação e ao alcance da conversa; todas as estações têm condutor; aparência e falas próprias (e a conversa as encontra). Mutação automática em `conductors.ts` (npcs e motor): nenhuma variação sobreviveu. Também ajustados `tests/npc-regions.test.ts`, `tests/qa-bot.test.ts` e `tests/south-city.test.ts` (contagens).
