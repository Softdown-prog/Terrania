# Companheiros controlados pelo jogo

**Proposta** do dono (2026-11-29). **Nada disto está feito ainda:** este documento junta o pedido, o que já existe e o que falta decidir. **Todos os números, nomes e escolhas abaixo são propostas que o dono ajusta.**

## O pedido
O mundo é grande e o jogo é solitário, e o multiplayer ainda não tem data. O dono propôs **bots que agem como um jogador normal**, com uma **IA pequena** (intenções e decisões), para fazer **equipe** com o herói em missões mais complexas, sem depender de pessoas reais, no estilo dos aliados de *Assassin's Creed Brotherhood*. Junto veio o relato de que o jogo **dá umas travadinhas leves quando há muito monstro na tela**.

## O que são, na prática
Não é inteligência artificial de verdade: são **regras simples de decisão**, como as que os monstros já têm, só que do lado do herói. Cada companheiro olha a situação (onde está o herói, qual é o alvo, quanta vida tem cada um) e escolhe uma intenção: seguir, atacar, recuar, curar, esperar. O mundo é determinístico, então as regras do companheiro também serão (sem sorteio fora da semente do mundo), o que mantém os testes e o save confiáveis.

## O que já existe e ajuda
- As quatro vocações, cada uma com o seu jeito de lutar (espada de perto, arco e magia de longe, bordão e cura).
- A simulação sem tela (`OfflineSimulation`) e a caverna (`CaveRoom`), onde um companheiro seria mais um personagem com vida, ataque e posição.
- A lógica dos monstros (perseguir, atacar, fugir), que serve de molde.
- As guildas da capital (Irmandade dos Arqueiros, Academia Arcana, Ordem dos Cavaleiros), onde recrutar faria sentido.

## As etapas (proposta)
1. **C1:** um companheiro que segue o herói e ajuda a lutar, no estilo da vocação dele (Cavaleiro na frente, Arqueiro de longe, Mago com magia, Druida curando); no motor e no save, com o desenho dele.
2. **C2:** decisões: recua quando está fraco, cura o herói, espera quando o herói fica longe; ordens simples do jogador (seguir, esperar, atacar o alvo).
3. **C3:** equipe de até 2 ou 3, com papéis diferentes e a prioridade de cada um.
4. **C4:** **companheiros de história**, personagens com nome e personalidade, recrutados em missões nas cidades, que crescem junto com o herói.

O multiplayer, quando vier, reaproveita o mesmo "personagem aliado": um jogador real ocuparia o lugar de um companheiro.

## Antes de começar: as travadinhas
Companheiros são mais personagens se mexendo na tela, então somam com os monstros. **Primeiro uma fatia só para medir** onde o quadro demora com muitos monstros (a conta por monstro, o desenho, a busca de alvo) e consertar o que for fácil, apoiada nos orçamentos de custo que o jogo já tem (ADR do custo do chunk). Só depois entram os companheiros.

## Perguntas que precisam da decisão do dono (com a minha sugestão)
1. **Como se recruta?** Sugestão: em missões e nas guildas das cidades (as guildas da capital já existem).
2. **Quantos ao mesmo tempo?** Sugestão: começar com 1 e chegar a 2.
3. **Sobem de nível e vestem equipamento?** Sugestão: sobem junto com o herói, com equipamento simples e automático.
4. **E se um morrer?** Sugestão: cai e volta no Templo, sem perda permanente.
5. **Usam as mesmas magias do sistema de F1 a F12?** Sugestão: sim, mas só depois do sistema de magias ([MAGIAS.md](MAGIAS.md)).

## Decidido por enquanto
Nada além do pedido. A ordem proposta: terminar o Druida em andamento (D3), **medir e consertar as travadinhas**, depois o primeiro companheiro (C1), depois as respostas às perguntas acima.
