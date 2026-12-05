# Transportes regionais para viajar mais fácil

**Proposta** do dono (2026-11-29). **Nada disto está feito ainda:** este documento junta o pedido, o que já existe e o que falta decidir. **Todos os números e escolhas abaixo são propostas que o dono ajusta.**

> **Atualização (2026-12-04):** o motor da **viagem rápida entre cidades** já existe ([ADR 0181](adr/0181-viagem-rapida-motor-das-estacoes.md)): estações na Vila, em Concórdia e no Poço Negro, preço de 500 a 600 moedas pela distância, baldeação pela Vila, só para estação já visitada a pé. Os condutores (NPCs) e a tela de destinos também já existem ([ADR 0182](adr/0182-condutores-da-viagem-rapida.md), [ADR 0183](adr/0183-viagem-rapida-conversa-e-tela.md)); faltam o aviso de estação nova, a animação e as outras regiões. O resto deste texto continua sendo a proposta dos transportes por região.

> **Decisão do Leste (2026-12-05):** [ADR 0185](adr/0185-leste-arquipelago-e-transporte-maritimo.md). A estrada continental termina na doca; não atravessa o oceano. Cada ilha tem doca, navio e condutor, inclusive a cidade sobre a tartaruga viva. A viagem é paga, direta entre docas, sem navegação manual. A primeira passagem marítima deve poder desbloquear uma ilha ainda não visitada a pé; a regra terrestre permanece. Preços marítimos, conexões e condições exatas ainda serão definidos. Esta decisão prevalece sobre as propostas antigas abaixo apenas para o Leste.

## O pedido
Uma forma de o jogador **viajar mais fácil** pelo mundo, com um meio de transporte **por região**:
- **Região central:** carroça.
- **Gelo (Norte):** trenó.
- **Ilhas (Leste):** barco.
- **Deserto (Sul):** tapete voador.
- **Montanhas (Oeste):** o dono ainda não tinha pensado; uma ideia: **vagonetes de mineiro** (os carrinhos sobre trilhos).

## O que já existe e ajuda
- **Viagem pelo mapa** (ADR 0099): clicar no Mapa do mundo faz o herói **andar sozinho** até lá (pode demorar nas longas distâncias).
- **Montarias** (as dez do primeiro lote, uma missão jogável por enquanto): andam mais depressa e têm fôlego.
- **Cidades e lugares de parada:** a Vila da Travessia, a capital Concórdia e o Poço Negro (Centro e Sul). Leste, Oeste e Norte ainda não têm cidades (pendências #90, #91, #99).
- **A redução do mapa** pedida hoje ([MAPA_MENOR.md](MAPA_MENOR.md)) encurta as distâncias e muda quanto o transporte é necessário.

## O modelo proposto
- **Estações** em cada cidade (e em alguns marcos), cada uma com um **condutor** (NPC): o cocheiro da carroça, o condutor do trenó, o barqueiro, o mestre dos tapetes, o chefe de estação das minas.
- **Cada região tem o seu transporte**, e ele **liga as estações da região** (a carroça liga a Vila, a capital e as cidades do Centro; o tapete, as paradas do deserto; e assim por diante).
- **Pago em moedas**, pelo trecho (mais longe, mais caro), com preço baixo perto de uma montaria.
- **Só viaja para estação já visitada** (a pé uma vez): o jogador **descobre** as estações, e o mapa as mostra.
- **O jeito de viajar:** uma **viagem curta animada** (o transporte cruza a tela com um desenho próprio, uns segundos), em vez de um corte seco; o jogador pode **pular** a animação.
- **Entre regiões:** nesta etapa **só dentro da região**; a travessia entre regiões fica para depois (por exemplo, o barco da costa levar ao Leste).

## Fatias (proposta)
1. **V1 — o motor das estações:** estação, trecho e preço, estações descobertas no save, viajar (mover o herói e o tempo de jogo), com testes. Sem desenho ainda.
2. **V2 — a primeira região pronta, o Centro:** a **carroça** entre a **Vila e a capital** (e o Poço Negro, que é o Sul, entra com o tapete); condutor, conversa, preço, a animação, a tela de escolha de destino.
3. **V3 em diante, uma região por vez, quando a região existir:** tapete voador no Sul (Poço Negro e paradas do deserto), e depois trenó, barco e vagonete conforme as cidades dessas regiões ficarem prontas.

## Perguntas que precisam da decisão do dono (com a minha sugestão)
1. **O jeito de viajar:** animação curta que o jogador pode pular, ou corte direto para o destino? (Sugestão: animação curta que se pode pular.)
2. **Só estações já visitadas?** (Sugestão: sim, e o mapa mostra as descobertas.)
3. **Quanto custa?** (Sugestão: barato e por trecho, para o transporte ser uma ajuda e não um gasto; a montaria continua de graça.)
4. **Montanhas:** vagonete de mineiro, mesmo? (Sugestão: sim, é um transporte com identidade própria; outra ideia: teleférico.)
5. **Entre regiões:** deixamos para depois? (Sugestão: sim, e só dentro de cada região por enquanto.)
6. **Quando o mapa diminuir**, mantém a ideia? (Sugestão: sim, mas com menos estações e preços menores.)
7. **O companheiro** ([COMPANHEIROS.md](COMPANHEIROS.md)) e a **montaria** viajam junto? (Sugestão: o companheiro viaja junto, sem custo extra; a montaria fica guardada e volta no destino.)

## Decidido por enquanto
Nada além do pedido. A ordem proposta: **V1**, depois **V2** (carroça, Vila e capital), depois uma região por vez conforme elas ganhem cidades.
