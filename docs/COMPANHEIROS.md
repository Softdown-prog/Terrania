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

## Decisões do dono (2026-11-29)
O dono aprovou **todas** as sugestões:
1. **Recrutamento:** em missões e nas guildas das cidades.
2. **Quantidade:** começar com 1 e chegar a 2 ao mesmo tempo.
3. **Nível e equipamento:** sobem junto com o herói, com equipamento simples e automático (a melhor arma do catálogo da vocação para o nível).
4. **Se um morrer:** cai e volta no Templo, sem perda permanente.
5. **Magias:** usam as mesmas do sistema de F1 a F12, mas só depois que esse sistema existir ([MAGIAS.md](MAGIAS.md)).
O comportamento fino do companheiro (as características dele) o dono vai definindo aos poucos, depois que ele já existir no jogo.

## Fatias do C1 (proposta)
- **C1a (motor):** o companheiro como personagem da simulação: segue o herói, escolhe um alvo e ataca no estilo da vocação dele (a arma vem do catálogo da vocação para o nível do herói, com 60% do dano do herói), no save, com recrutar e dispensar. Ainda **não leva dano** (morrer e voltar no Templo vêm no C2, junto com as decisões e a cura do Druida).
- **C1b (feito, ADR 0139):** o desenho do companheiro na tela, na superfície: o mesmo desenho do herói com a arma da vocação na mão, mais uma marca verde-água (anel no chão e seta sobre a cabeça) para não confundir. Faltam as cavernas (C1d). Achou e corrigiu um defeito do C1a: o save do companheiro era descartado ao carregar.
- **C1c (feito, ADR 0140):** recrutar nas guildas da capital: cada guilda entrega o companheiro da sua vocação por 200 Terrania Gold (pago uma vez); o NPC novo Comandante Aldren (Ordem dos Cavaleiros); a linha dele na tela; dispensar de graça na conversa com uma guilda. **O Druida ainda não tem guilda** (fica para o Círculo dos Druidas).
- **C1d (feito, ADR 0141):** o companheiro dentro das cavernas: entra com o herói, troca de andar junto, luta com os monstros de lá (o que derruba rende saque e experiência ao herói), é desenhado com a marca e volta à superfície junto com ele.

## Andamento
- **C2a (feito, ADR 0142):** a ordem **Esperar/Seguir** pelo botão ao lado da linha do companheiro: esperando, ele fica onde está (não segue, não reaparece junto do herói) e só luta contra o que chega ao alcance da arma dele; a ordem acompanha o herói pelas escadas e não vai para o save.
- **C2b (feito, ADR 0143):** o companheiro **tem vida** (70% da do herói), leva o golpe de contato dos monstros, se recupera devagar, **cai** (some da tela) e volta inteiro quando o herói renasce ou fica 5 s em zona segura; a linha da tela mostra a vida e há uma barrinha sobre ele quando falta vida.

As travadinhas foram medidas e consertadas em parte ([ADR 0132](adr/0132-travadinhas-iluminacao-espalhada.md)). O C1 está em andamento: C1a (motor), C1b (desenho), C1c (recrutar nas guildas) e C1d (cavernas) feitos; do C2, a ordem Esperar/Seguir (C2a) e a vida, queda e volta (C2b).
