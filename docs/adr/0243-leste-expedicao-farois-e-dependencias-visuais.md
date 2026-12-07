# ADR 0243 — Leste: expedição, faróis e conteúdo futuro sem assets

**Estado:** lógica implementada na branch de trabalho `work/chatgpt-terrania-20261206`; validação CI e aceite de jogabilidade pendentes. Não mesclado/publicado. Decisão do dono em 2026-12-06: é permitido projetar missões e áreas ambiciosas mesmo sem seus assets, desde que o ADR diferencie explicitamente lógica, arte, cenário, NPCs e integração. **Não criar placeholder visual só para a tarefa parecer pronta.**

## Contexto e estratégia

As quatro regiões têm dados e terreno próprios, mas o Leste só tinha quatro espécies costeiras e nenhuma cidade, porto ou NPC regional. O mundo já gera faróis abandonados acessíveis e grutas de tema `coastal`. Em vez de bloquear toda a exploração até a arte futura, usaremos essas entidades reais para a primeira experiência jogável; as etapas posteriores terão contratos de evento e seus requisitos documentados antes de adicionar código ao jogo.

## Implementado em TypeScript (sem novo asset)

| Componente | Lógica integrada | Arte necessária |
| --- | --- | --- |
| **O Eco das Marés** | Entrar em caverna `coastal` escolhida como **Gruta das Marés**; progresso de três andares e vitória sobre o chefe correto; entrada no diário e save | Nenhuma nova; usa escada/terreno/pintores e 4 criaturas já existentes |
| **Gruta das Marés** | Três andares com encontros e Serpente Abissal como chefe; escolha determinística de 60% das cavernas costeiras elegíveis, restantes seguem simples | Nenhum asset novo para esta fatia |
| **A Luz dos Três Faróis** | Aproximação real de **três faróis distintos**, sem contar visita repetida, progresso 0–100% no diário e persistência do save | Nenhum novo: usa `coast-beacon` e a colisão atuais |

As duas missões são independentes: podem ser concluídas em qualquer ordem; não existem moedas nem montarias concedidas automaticamente. A localização dos faróis é derivada da seed e das coordenadas; não cadastramos posições artificiais.

**Fronteiras:** `src/world/east/nearBeacon.ts` detecta apenas marcos reais e próximos, depois de caminhar. `src/engine/quests/east/` guarda estado e regras sem DOM, Angular, Phaser ou rede. `OfflineSimulation` registra progresso no movimento, `Game` integra a entrada e os andares da gruta, `CaveRewards` reconhece o chefe real. `src/engine/quests/journal/` transforma o estado em texto; o save normaliza campos opcionais. Nenhuma mudança em `src/render`, PNGs, Blender ou arte procedural.

## Autorizados para criação futura — **não implementados**

Cada linha pode receber lógica antes da arte, **mas deve permanecer desabilitada no jogo** até existirem origem, acesso alcançável e validação. Adicionar a ficha de uma missão não equivale a colocá-la em produção.

| Núcleo futuro | Proposta de jogabilidade | Código que falta | Assets e mundo que faltam |
| --- | --- | --- | --- |
| **Sinos da Tartaruga** | Encontrar a vila construída sobre uma tartaruga colossal, investigar três sinos portuários e obter o favor dos pescadores | NPCs, descoberta da cidade, diálogos, etapas, save, zona de paz | Ilha da Tartaruga acessível, modelo colossal, casas/cais/sinos, NPCs |
| **O Mapa do Corsário** | Decifrar três pedaços de mapa, vasculhar covis piratas e invadir navio encalhado de 2 andares | Piratas, drop de mapa, abertura de baú idempotente, dungeon e boss | Ilha pirata, embarcação, piratas e capitão, ícones de mapa |
| **Vozes do Naufrágio** | Seguir sinais de tripulantes mortos, atravessar nevoeiro e enfrentar Capitão Fantasma em 3 andares | Eventos de pistas, andares temáticos, IA espectral, recompensa | Ilha dos Fantasmas, casco naufragado, nevoeiro, boss e NPC resgatado |
| **O Chamado do Hipocampo** | Coletar Tentáculos Frescos já existentes, preparar iscas e negociar uma montaria marinha | Etapas de entrega, validação/consumo de loot, estábulo regional, desbloqueio real | Pescador/porto, embarcação ou travessia, Hipocampo homologado em gameplay |
| **Cartas que Cruzam as Marés** | Entregar correspondência entre três ilhas, fazendo baldeação por barcos conhecidos | Estações e preços, descoberta, inventário de cartas, estado por destino | Portos navegáveis, barqueiros, embarcação/animação |
| **O Olho do Leviatã** | Investigar correntes profundas, reunir selos, abrir masmorra final e vencer chefe multietapas | Serpentes/kraken/Leviatã próprios, mecânica de selos, boss, recompensa única | Extremo Leste transitável, gruta profunda, ataques do Leviatã, arte das criaturas |

### Regras de admissão

1. **Acesso real antes de ativar:** jogador consegue alcançar local e interagir com NPC/objeto existente; não apontar o diário para coordenadas inventadas.
2. **Eventos e progresso serializável:** entrada, andar, visita, abate, saque, entrega, boss; normalização defensiva de saves, progresso monotônico, sem concluir por morte de qualquer monstro.
3. **Recompensa atômica:** em missão com entrega, validar material, capacidade da bolsa, moedas e desbloqueios antes de consumir; idempotência/sem duplicação.
4. **Arte com aprovação qualitativa própria:** a lógica pode anteceder arte, mas itens do quadro acima não serão declarados jogáveis até possuir assets, colisões, direção, escala e inspeção em desktop/Android. Não alterar `PRERENDERED_SPRITE_FILES` nem reduzir qualidade para passar orçamento.
5. **Ordem de implementação:** estabilizar expedição e faróis; depois porto seguro, barcos, piratas/naufrágio, Hipocampo, Leviatã. Microtarefas independentes e uma ficha por arquivo.

## Validação necessária

- Testes unitários de estado, normalização, três faróis distintos, detecção a pé e rejeição de boss incorreto.
- Regressão de cavernas costeiras **que não viram masmorra** e saves antigos. `npm run architecture:check`, `npm run typecheck`, `npm test`, `npm run build`, `npm run bundle:check`.
- Playwright: percorrer a Gruta das Marés e faróis em desktop e Android emulado, capturas reais do resultado. Não afirmar experiência visual ou qualidade até ver capturas.
- A documentação e índices gerados devem passar por `npm run architecture:index` no checkout antes de fechar.
- **Sem merge, deploy ou mudança na VPS** antes de homologação.
