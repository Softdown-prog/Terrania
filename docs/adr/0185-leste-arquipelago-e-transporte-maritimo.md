# ADR 0185 — Leste: arquipélago e transporte marítimo por NPC

**Estado:** direção aceita pelo dono em 2026-12-05; implementação pendente. Escopo: Leste, branch `feat/east-region`, sem merge ou deploy até autorização. Complementa [ADR 0181](0181-viagem-rapida-motor-das-estacoes.md), [ADR 0182](0182-condutores-da-viagem-rapida.md) e [ADR 0183](0183-viagem-rapida-conversa-e-tela.md).

## Decisão do dono

- O Leste é um arquipélago sem estradas terrestres atravessando o oceano. A estrada que vem do Centro termina em uma doca continental.
- Toda ilha jogável tem doca, navio e NPC condutor marítimo (pirata ou marinheiro). Aparências e nomes podem variar; a função é a mesma.
- O jogador conversa, escolhe destino, paga em Terrania Gold e é transportado diretamente à doca de chegada. Não precisa embarcar manualmente, controlar navio ou navegar.
- As docas permitem viajar entre ilhas e retornar ao continente. Cada ilha tem conteúdo próprio: criaturas, missões, masmorras, recompensas, comércio e montarias conforme o local.
- A cidade principal fica sobre uma tartaruga viva gigante, que funciona como ilha habitável e destino marítimo.

## Projeto técnico proposto

Reutilizar o motor de estações, transações e diálogo já existente, sem duplicar lógica de viagem. Manter descoberta a pé para estações terrestres; a primeira passagem marítima precisa poder liberar uma ilha ainda não visitada, por condições de desbloqueio a definir. Registrar a chegada no save. Prever retorno e recuperação para não prender jogadores sem moedas. O grafo, tarifas marítimas e regras de desbloqueio ainda serão definidos; não alterar tarifas terrestres. Pode-se manter o limite de três destinos por estação com ligações bidirecionais e baldeações. Proposta inicial: tartaruga em posição determinística, animação de criatura viva sem deslocar a malha de colisão; movimento geográfico real fica para uma evolução separada.

| Local | Papel proposto | Conteúdo |
| --- | --- | --- |
| Doca continental | Entrada e retorno | Estrada do Centro, navio, condutor |
| Ilha da Tartaruga | Cidade segura | Pescadores, comércio, hospedaria, estábulo, Hipocampo das Marés |
| Ilha dos Piratas | Exploração hostil | Piratas, fortaleza, tesouro, navio encalhado, masmorra |
| Ilha dos Fantasmas | Exploração avançada | Espectros, névoa, cemitério, naufrágio, chefe |
| Ilha dos Recifes | Exploração costeira | Criaturas marinhas, Gruta das Marés, coleta e missões |
| Extremo Leste | Conteúdo final | Mar Sem Fim, Kraken, ilhas distantes e chefes |

Nomes, níveis, preços, coordenadas, quantidade de andares e chefes continuam propostas até definição. Harmonizar o bestiário e o plano de regiões (Leviatã, Rainha Tritão e capitães) antes de cadastrar chefes. A missão do Unicórnio de Prata também está prevista no Leste no plano regional, com detalhes em aberto.

## Ordem de trabalho do Leste

1. Diagnóstico do terreno (registrado; confirmação integral com colisão pendente).
2. QA nível 100 regional: testar amostras determinísticas, movimento real, acesso e retorno de cavernas, água bloqueada e combate controlado das criaturas existentes; QA normal para rotas simples. Não mascarar derrotas.
3. Aperfeiçoar as quatro criaturas existentes; testes de motor e evidência visual real.
4. Fundação costeira e marítima: planta determinística de ilhas e docas, estrada até doca continental, colisão, rede mínima funcional de transporte, recuperação de saves. Dividir em microtarefas. Remover estradas marítimas somente com alternativa funcional de travessia e recuperação dos jogadores antigos.
5. Praias, recifes e vegetação; sete criaturas comuns; Ilha da Tartaruga, NPCs e serviços; expandir transporte conforme as ilhas entrarem.
6. Ilhas dos Piratas, Fantasmas e Recifes; masmorras, chefes, missões, recompensas, montarias e Extremo Leste, em fatias pequenas.

## Critérios de aceitação futuros

- Mesma seed produz as mesmas ilhas, docas e entradas; doca continental alcançável a pé pela estrada; chegada de cada doca em chão válido com caminho local aos serviços; nenhuma estrada atravessa mar aberto.
- Água continua bloqueando caminhada. Preservar outras regiões, limite do mapa e contratos de colisão. Saves sobre antigas estradas oceânicas devem ser recuperados deterministicamente em chão seguro ou doca, inclusive sem chão próximo, preservando XP, bolsa e missões.
- Primeira viagem sem dependência circular de descoberta. Cobrar uma única vez; recusa, destino inválido e saldo insuficiente não mudam posição, saldo ou progresso. Retorno e baldeação possíveis. Tratar companheiro, montaria, combate, rotas e save explicitamente.
- Testar terreno, colisão, grafo, tarifas, transações e migração; QA normal e nível 100; Playwright desktop e Android emulado. Arte procedural original e capturas reais para validação.
- Substituir apenas o contrato de estrada cardinal contínua no trecho marítimo do Leste em `tests/regions.test.ts` por regressões da estrada até doca, água bloqueada e travessia funcional. Preservar os demais eixos.

## Verificação desta entrega

Somente documentação; nenhum código de gameplay, save ou teste alterado. Os critérios são requisitos futuros, não resultados de testes.
