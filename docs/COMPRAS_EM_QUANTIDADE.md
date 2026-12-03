# Comprar, vender e trocar em quantidade

**Proposta** do dono (2026-11-29). **Fatia 1 feita (ADR 0137): Lina, alimentos e gel → poção em quantidade.** **Fatia 2 feita (ADR 0138): "Vender tudo" no Bazar e no Ossuário, com o total à vista e confirmação.** O Bazar e o Ossuário também têm seletor por material. Orlan e Ixtal também oferecem quantidade. O resto do texto abaixo é a proposta original: este documento junta o relato, o que o código faz hoje e o que falta decidir. **Todos os números e escolhas abaixo são propostas que o dono ajusta.**

## O relato do dono
- Na hora de **comprar**, parece que só dá para comprar **2 ou 3** maçãs ou carnes assadas por vez.
- Na hora de **trocar slime (gel por poção)** também só dá 2 ou 3 vezes, e depois é preciso **fechar a janela e abrir de novo**.
- **Pedido:** o sistema deveria **olhar o que o jogador tem e já sugerir por quanto dá para trocar**, e nos alimentos (maçã e outros) deixar **comprar a quantidade que o jogador quiser**.

## O que o código faz hoje (lido em 2026-11-29)
- **Comprar alimento** (`buyFood`, a Lina): **uma unidade por clique**; cada clique é uma compra de 1. Não há quantidade. O botão só desliga quando faltam moedas ou a pilha chegou a 99.
- **Trocar gel por poção** (`tradeGelForPotion`): **uma poção por clique** (por exemplo, 3 de gel por 1 poção). Também não há quantidade.
- **Vender material** (o Bazar das Raridades e o Ossuário): já existem **"Vender 1" e "Vender todos"** por material, mas não há um "vender tudo de uma vez".
- **Não existe, no código, um limite de 2 ou 3.** O que o dono sentiu é provavelmente a **conta de um em um**: a cada clique entra só uma unidade, e quem quer 10 clica 10 vezes. O **"fechar e abrir de novo"** não tem explicação à vista no código (pode ser um defeito da janela: foco, texto que não atualiza ou o botão que desliga cedo demais). **Precisa ser reproduzido no jogo antes de consertar:** a fatia começa por aí.

## O que seria feito (proposta)
1. **Reproduzir o "fechar e abrir de novo"** no navegador (em qual NPC, depois de quantos cliques, em qual aparelho) e consertar a causa, com teste.
2. **Comprar em quantidade** (Lina, e as outras lojas de consumíveis): ao lado de cada alimento, um seletor **− / número / +** e um botão **"máx"**. O número já vem **sugerido pelo máximo possível**: o que as moedas pagam e o que ainda cabe na pilha (99). O botão mostra o total: "Comprar 12 Maçãs · 72 moedas".
3. **Trocar gel por poção em quantidade:** a janela mostra "**Você tem 14 de gel: dá para trocar por 4 poções (12 de gel)**" e um botão **"Trocar tudo (4 poções)"**, com o mesmo seletor para trocar menos. A sugestão se atualiza sozinha com o que o jogador tem.
4. **Vender em quantidade:** o seletor também em "Vender" (já há "Vender 1" e "Vender todos"), e um botão **"Vender tudo"** que vende **todos os materiais de uma vez** ("Vender tudo: 23 itens por 4 moedas de prata e 20 de cobre"), com a conta mostrada antes.
5. **No Android:** os botões **− / +** e **máx** grandes o bastante para o toque; o resto da janela como está.

O motor passa a aceitar **uma quantidade** nessas ações (`comprar N`, `trocar N`), com a regra de sempre: compra o que der, até o limite da pilha e das moedas, e diz **quanto** comprou. As mensagens passam a contar a quantidade ("Lina entregou 12 Maçãs").

## Perguntas que precisam da decisão do dono (com a minha sugestão)
1. **Onde o "fecha e abre" acontece?** Preciso saber: qual NPC (Lina, o Bazar, o Ossuário…), em computador ou no Android, e o que aparece depois dos 2 ou 3 cliques (botão desligado? texto parado? janela que não responde?). Sem isso eu reproduzo pelo código e pode escapar.
2. **O seletor de quantidade**, no estilo "− número +" com "máx", agrada? (Sugestão: sim, com o número já vindo no máximo possível.)
3. **"Vender tudo"** vende **todos os materiais** de uma vez, sem perguntar de cada um? (Sugestão: sim, mas **mostrando o total antes de confirmar**, para não vender sem querer um material guardado para missão.)
4. **Outras lojas** de consumíveis (poções de alquimia da Casa de Venenos, flechas do mestre arqueiro) também ganham a quantidade? (Sugestão: sim, no mesmo molde, em lotes: primeiro a Lina e a troca de gel, depois as outras.)

## Decidido por enquanto
Nada além do pedido. A ordem proposta: **reproduzir o defeito**, depois **a Lina e a troca de gel em quantidade**, depois **vender em quantidade e "vender tudo"**, depois as outras lojas.

## Andamento (2026-11-30, ADR 0137)
- **Feito:** seletor − / número / + / máx para comprar alimento da Lina; sugestão "dá para trocar por N poções" e botão "Trocar tudo"; cada clique mostra quanto veio e quanto o herói tem; o motor aceita a quantidade (`buyFoods`, `tradeGelForPotions`).
- **O "fecha e abre" não foi reproduzido** (8 trocas e 6 compras seguidas funcionaram, desktop e Android). A mensagem idêntica a cada clique escondia o resultado; agora ela muda. **Se o defeito continuar, preciso saber: qual NPC, qual aparelho e o que aparece.**
- **Decisão tomada:** o número do seletor começa em 1 (não no máximo), para um clique distraído não comprar 99 maçãs; o "máx" vai ao limite. Se o dono preferir começar no máximo, é uma linha.
- **Falta:** o seletor − / número / + ao vender um material (hoje há "Vender 1" e "Vender todos"), Casa de Venenos e flechas.
- **Fatia 2 feita (2026-11-30, ADR 0138):** "Vender tudo" no Bazar e no Ossuário: mostra "N itens por X", pede confirmação (estes materiais também são ingredientes dos elixires do Ixtal) e vende de uma vez tudo o que a banca compra.

## Venda por material no Bazar e no Ossuário

O seletor começa em uma unidade e vai até a quantidade desse material na bolsa. O botão mostra o total em moedas antes de vender. A confirmação de “Vender tudo” continua disponível para vender os vários materiais da banca juntos.

## Flechas da Irmandade

Orlan começa oferecendo um pacote. Quando há espaço e moedas para mais, o seletor escolhe quantos pacotes comprar. O botão mostra quantas flechas entram e o custo total. Cada pacote segue o ADR 0117, inclusive o último, que pode trazer só o que falta para encher a aljava.

## Casa de Venenos

Ao conversar com Ixtal, cada receita começa em um frasco. O máximo considera moedas, cada ingrediente e o espaço livre na pilha do elixir. A janela mostra o custo total e os ingredientes necessários para a quantidade selecionada antes de preparar.
