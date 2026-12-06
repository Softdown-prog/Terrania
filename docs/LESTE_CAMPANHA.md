# Leste — campanha de missões, exploração e masmorras

**Escopo:** lógica e narrativa de gameplay em TypeScript; não modifica sprites, modelos, tiles nem renderização. Este plano divide propostas de funcionalidades **jogáveis** na branch de trabalho e conteúdo **a fazer**, sem anunciar portos, ilhas com NPCs ou travessias de barco que ainda não existem.

Referências: [plano das regiões](PLANO_DAS_REGIOES.md), [bestiário do Leste](BESTIARIO_LESTE.md), [viagem regional](VIAGEM_REGIONAL.md) e [montarias](MOUNTS.md).

## Regiões de exploração e ordem sugerida

1. **Costa e Faróis Abandonados:** biomas `beach` e `island`, marco real `coast-beacon`, cavernas `coastal`. Introduz a expedição, criaturas de recife e o mapa costeiro. Sem NPCs locais por enquanto.
2. **Ilha da Tartaruga:** futura vila segura de pescadores e porto, base para missões de entrega, comércio e Hipocampo. **A fazer:** geografia/porto fixos, NPCs, proteção e transporte.
3. **Ilha dos Piratas:** futura zona hostil, acampamento e navio encalhado (2 andares). **A fazer:** terreno, piratas, saque e chefe específicos.
4. **Ilha dos Fantasmas:** futura costa enevoada e Naufrágio (3 andares). **A fazer:** povoamento espectral e Capitão Fantasma.
5. **Mar Profundo / Extremo Leste:** futuras ilhas remotas e masmorras finais. **A fazer:** navegação ou entrada segura específica, espécies aquáticas e Leviatã. Não permitir que o personagem atravesse água hoje bloqueada por colisão.

As faixas propostas (40–50 na cidade, 50–75 nas ilhas hostis, 90–100 no extremo) precisam de balanceamento conforme a escada de dificuldade já definida em `world/levelBand.ts`.

## Missões propostas, por lote

| Lote | Missão | Gatilho | Objetivos | Recompensa / estado |
| --- | --- | --- | --- | --- |
| L1 | **O Eco das Marés** | Entrar em uma **Gruta das Marés** real | Descer ao 3º andar, Olho da Tempestade, e derrotar a Serpente Abissal como chefe | **Integrado nesta branch:** progresso salvo, diário e combate existente oferecem experiência e saque, sem pagamento adicional |
| L1 | **A Luz dos Três Faróis** | Aproximar-se de um `coast-beacon` real e alcançável | Registrar três faróis diferentes na Costa das Ilhas (progresso salvo e diário) | **Integrado nesta branch:** sem NPC ou asset novo, sem pagamento extra; falta homologação em gameplay |
| L1 | **Carapaças dos Recifes** | Acesso ao litoral (NPC futuro ou evento de exploração) | Derrotar caranguejos de coral e obter Fragmentos de Coral | **A fazer:** aceitação, contagem de saque e entrega segura; materiais existentes |
| L2 | **Tinta nas Correntes** | Após O Eco das Marés | Caçar polvos abissais e recuperar Bolsas de Tinta Abissal nas praias e grutas | **A fazer:** objetivo de coleta, consumo atômico e recompensa ao entregar |
| L2 | **Cartas Entre Ilhas** | Chegar ao futuro porto da Ilha da Tartaruga | Descobrir estações e entregar cartas por uma rota de barco | **A fazer:** porto/condutor, descoberta, viagem e NPCs; sem teleporte para coordenadas inexistentes |
| L3 | **Mapa do Contrabandista** | Ilha dos Piratas | Recuperar mapa no navio encalhado, abrir baú, vencer o capitão pirata | **A fazer:** criaturas, masmorra e saque do mapa |
| L4 | **Vozes do Naufrágio** | Ilha dos Fantasmas | Investigar destroços, sobreviver aos 3 andares e vencer Capitão Fantasma | **A fazer:** criatura, dungeon e progresso do NPC/resgate |
| L5 | **O Chamado do Hipocampo** | Porto da Ilha da Tartaruga e nível adequado | Encontrar o pescador, recolher Tentáculos Frescos dos polvos e concluir a missão da montaria | **A fazer:** cidade, NPC e desbloqueio real do Hipocampo; não antecipar posse |
| L6 | **O Leviatã das Tempestades** | Completar a campanha costeira e alcançar a zona profunda | Explorar a masmorra final, superar o Leviatã e abrir o baú final | **A fazer:** criatura, masmorra, perigo e recompensa; não usar Serpente Abissal como substituto do Leviatã |

**Regras para quests:** eventos objetivos do motor (entrada, andar, abate, coleta e entrega), estado serializável e normalizado, avanço idempotente, recompensa no máximo uma vez, e progresso regional não confundido com abates de superfície. Nenhuma etapa depende de um NPC não colocado no mapa. Toda nova missão terá arquivo e testes próprios.

## Masmorras e conteúdo real

- **Gruta das Marés (L1, implementada nesta branch):** 3 andares, usando as 4 espécies costeiras registradas. Recifes Submersos (caranguejo, polvo), Galerias da Correnteza (polvo, tritão, caranguejo), Olho da Tempestade (chefe: **Serpente Abissal**, já implementada). A seleção determinística ocupa **60%** das cavernas costeiras elegíveis; as demais continuam de um andar. Não muda geografia nem colisões.
- **Navio Encalhado (L3, futuro):** 2 andares, piratas e capitão ainda não implementados.
- **Naufrágio Fantasma (L4, futuro):** 3 andares, inimigos espectrais ainda não implementados.
- **Fenda do Leviatã (L5/L6, futuro):** masmorra final de pelo menos 3 andares; sem criar boss placeholder.

## Contrato técnico da primeira entrega

- `src/dungeons/east/gruta-das-mares.ts`: ficha da masmorra com os dados atuais, agregada em `DUNGEONS`. O motor existente cria escadas, andares, encontros e chefe.
- `src/engine/quests/east/expedition/`: estado, normalização e regras puras da expedição. Começa **somente quando o jogador entra numa caverna que realmente sorteou esta masmorra**; só marca o chefe ao receber a morte da instância `:boss` da mesma gruta.
- `src/engine/quests/journal/east.ts` e `eastBeacons.ts`: as etapas de duas missões visíveis no diário; sem guia para coordenadas falsas.
- `src/world/east/nearBeacon.ts` e `src/engine/quests/east/beacons/`: reconhecimento de marcos reais na superfície, estado e normalização dos três faróis.
- [ADR 0243](adr/0243-leste-expedicao-farois-e-dependencias-visuais.md): contratos e **inventário explícito de lógica futura, mundo/NPC/asset ainda inexistentes**.
- `OfflineSimulation`, `localSave`, `Game` e `CaveRewards`: integração do progresso na exploração e com o save. O saque e XP são os existentes; **não há prêmio monetário adicional**.

## Validação antes de mesclar

1. `npm run architecture:index` (se precisar regenerar índices), `npm run architecture:check`, `npm run typecheck`, `npm test`, `npm run build` e `npm run bundle:check`.
2. Playwright desktop e Android emulado: entrar em **caverna costeira elegível**, percorrer os três andares, vencer o chefe, consultar diário e salvar/recarregar.
3. Testar também cavernas costeiras que **não** viraram masmorra, derrota/respawn, inventário cheio e save antigo. A arte e a geografia da região permanecem inalteradas.
4. Nada de merge/deploy sem aprovação e CI verde.

**Limite atual:** o acesso de edição via GitHub não executa o checkout/Playwright no nosso ambiente; o aceite depende de CI e validação real no navegador, não apenas da existência do código.
