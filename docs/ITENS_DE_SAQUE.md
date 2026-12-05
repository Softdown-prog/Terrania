# Itens que caem dos monstros: o que existe e para que servem

**Para que serve este documento.** O dono pediu (2026-12-04) que cada item de saque (dente de javali e os outros) tenha **uma definição**: para que serve ou onde vende, e que as missões de montaria possam pedir uma quantidade deles. Esta é a **auditoria** do que existe hoje, escrita lendo o código (`CREATURE_CATALOG`, `market.ts`, receitas de alquimia, `mountQuests.ts`), e a **proposta** de uso. Nada aqui muda o jogo: a proposta espera a decisão do dono.

## O que se achou

- Há **125 itens** de saque diferentes nas cinco regiões (24 no Centro, 54 no Sul, 25 no Norte, 12 no Leste e 12 no Oeste; as Moedas de Ouro e a Carne Fibrosa caem no Sul e no Oeste), contando o `gel`.
- **Só 11 têm algum uso além de vender** (e duas raridades do Sul, que o Bazar compra bem). Os usos que existem hoje: o **gel** (poções, material); três materiais do **Centro** que também se **colhem nas cavernas** (Esporos de Cogumelo, Seiva Viva, Raiz Retorcida); a **alquimia do Sul** (Erva do Pântano, Glândula de Veneno, Flor do Deserto, Polpa de Cacto Hidratante); a **missão do poço** (Gosma Tóxica); e as **missões de montaria** que pedem Carne de Caça, Núcleo de Brasa e Polpa de Cacto (todas ainda não jogáveis, menos a do Cavalo de Batalha).
- **Os outros mais de cem só servem para vender**, e **só há um comprador**: o **Ossuário**, no Poço Negro (Sul), e as raridades no **Bazar**, também no Sul. Quem caça no Centro, no Norte, no Leste ou no Oeste **não tem onde vender** o que cai sem ir até a cidade do Sul.
- O preço do Ossuário vem da chance de queda (o que cai quase sempre vale 1 ou 2 moedas), então a venda rende muito pouco.
- Nenhum item é pedido por roupa, arma ou receita fora da alquimia do Sul; as roupas e armas vêm pelo **nível**, não pelo saque.

## A tabela do que existe

### Centro (24 itens)

| Item | Cai de | Chance | Vale (Ossuário) | Serve para |
| --- | --- | --- | --- | --- |
| gel | Slime | 100% | 1 (Ossuário) | moeda de troca e materiais do herói |
| Rabo de Rato Gigante | Rato Gigante | 55% | 1 (Ossuário) | só vender |
| Dente de Roedor | Rato Gigante | 30% | 2 (Ossuário) | só vender |
| Asa de Morcego | Morcego de Caverna | 50% | 1 (Ossuário) | só vender |
| Guano Seco | Morcego de Caverna | 25% | 2 (Ossuário) | só vender |
| Fio de Teia | Aranha das Raízes | 50% | 1 (Ossuário) | só vender |
| Presa de Aranha | Aranha das Raízes | 25% | 2 (Ossuário) | só vender |
| Gel Esverdeado | Slime de Musgo | 60% | 1 (Ossuário) | só vender |
| Musgo Úmido | Slime de Musgo | 30% | 2 (Ossuário) | só vender |
| Pele de Cipó | Cobra-Cipó | 50% | 1 (Ossuário) | só vender |
| Presa de Cobra-Cipó | Cobra-Cipó | 25% | 2 (Ossuário) | só vender |
| Carapaça de Raiz | Besouro de Raiz | 50% | 1 (Ossuário) | só vender |
| Seiva Escura | Besouro de Raiz | 20% | 3 (Ossuário) | só vender |
| Presa de Javali | Javali Selvagem | 50% | 1 (Ossuário) | só vender |
| Couro Grosso | Javali Selvagem | 35% | 2 (Ossuário) | só vender |
| Carne de Javali | Javali Selvagem | 30% | 2 (Ossuário) | só vender |
| Pele de Lobo | Lobo Cinzento | 50% | 1 (Ossuário) | só vender |
| Presa de Lobo | Lobo Cinzento | 30% | 2 (Ossuário) | só vender |
| Esporos de Cogumelo | Cogumelo Andante | 60% | 1 (Ossuário) | coleta nas cavernas do Centro |
| Chapéu de Cogumelo | Cogumelo Andante | 30% | 2 (Ossuário) | só vender |
| Seiva Viva | Raiz-Viva, Ent Ancião da Gruta | 60% | 1 (Ossuário) | coleta nas cavernas do Centro |
| Raiz Retorcida | Raiz-Viva | 40% | 1 (Ossuário) | coleta nas cavernas do Centro |
| Coração de Madeira | Ent Ancião da Gruta | 70% | 1 (Ossuário) | só vender |
| Madeira Antiga | Ent Ancião da Gruta | 90% | 1 (Ossuário) | só vender |

### Sul (54 itens)

| Item | Cai de | Chance | Vale (Ossuário) | Serve para |
| --- | --- | --- | --- | --- |
| Gosma Tóxica | Hidra de Lodo | 70% | 1 (Ossuário) | missão do poço (Ixtal) |
| Erva do Pântano | Hidra de Lodo | 40% | 1 (Ossuário) | alquimia (Ixtal): Antídoto |
| Antídoto Natural | Hidra de Lodo | 20% | 3 (Ossuário) | só vender |
| Ferrão Quitinoso | Escorpião das Dunas | 55% | 1 (Ossuário) | só vender |
| Veneno Destilado | Escorpião das Dunas | 25% | 2 (Ossuário) | só vender |
| Carapaça Seca | Escorpião das Dunas, Besouro da Areia | 50% | 1 (Ossuário) | só vender |
| Ferrão de Cristal Rubro | Escorpião das Dunas | 3% | 135 (Bazar) | raridade do Sul (Bazar) |
| Poeira Dourada | Escaravelho Solar | 100% | 1 (Ossuário) | só vender |
| Madeira Encharcada | Ent Apodrecido do Pântano | 80% | 1 (Ossuário) | só vender |
| Cogumelo Luminoso | Ent Apodrecido do Pântano | 50% | 1 (Ossuário) | só vender |
| Seiva Tóxica | Ent Apodrecido do Pântano | 30% | 2 (Ossuário) | só vender |
| Glândula de Veneno | Sapo Batedor Venenoso | 60% | 1 (Ossuário) | alquimia (Ixtal): Antídoto |
| Perna de Rã | Sapo Batedor Venenoso | 65% | 1 (Ossuário) | só vender |
| Mucosa Pantanosa | Sapo Batedor Venenoso | 40% | 1 (Ossuário) | só vender |
| Placa Quitinosa | Verme da Areia Carniceiro | 60% | 1 (Ossuário) | só vender |
| Dente de Verme | Verme da Areia Carniceiro | 35% | 2 (Ossuário) | só vender |
| Quartzo Bruto | Verme da Areia Carniceiro | 25% | 2 (Ossuário) | só vender |
| Pérola do Ventre do Verme | Verme da Areia Carniceiro | 1% | 335 (Bazar) | só vender |
| Élitro Prismático | Besouro da Areia | 4% | 115 (Bazar) | raridade do Sul (Bazar) |
| Rabo de Rato | Rato das Dunas | 50% | 1 (Ossuário) | só vender |
| Carne Magra | Rato das Dunas | 40% | 1 (Ossuário) | só vender |
| Queijo Seco | Rato das Dunas | 10% | 6 (Ossuário) | só vender |
| Dente Dourado de Roedor | Rato das Dunas | 4% | 115 (Bazar) | só vender |
| Moedas de Cobre | Goblin Saqueador da Areia | 85% | 1 (Ossuário) | só vender |
| Adaga Enferrujada | Goblin Saqueador da Areia | 15% | 4 (Ossuário) | só vender |
| Retalho de Pano | Goblin Saqueador da Areia | 60% | 1 (Ossuário) | só vender |
| Mapa Rasgado do Tesouro Perdido | Goblin Saqueador da Areia | 3% | 160 (Bazar) | só vender |
| Osso Talhado | Orc Nômade do Deserto | 55% | 1 (Ossuário) | só vender |
| Bracelete de Couro | Orc Nômade do Deserto | 25% | 2 (Ossuário) | só vender |
| Carne Seca | Orc Nômade do Deserto | 50% | 1 (Ossuário) | só vender |
| Moedas de Ouro | Orc Nômade do Deserto | 40% | 1 (Ossuário) | só vender |
| Tacape Rachado do Chefe de Clã | Orc Nômade do Deserto | 3% | 160 (Bazar) | só vender |
| Argila Ressecada | Troll de Barro Seco | 75% | 1 (Ossuário) | só vender |
| Tora de Madeira Seca | Troll de Barro Seco | 45% | 1 (Ossuário) | só vender |
| Pedra Bruta | Troll de Barro Seco | 60% | 1 (Ossuário) | só vender |
| Coração de Argila Rachada | Troll de Barro Seco | 2% | 220 (Bazar) | só vender |
| Bolsa de Sementes | Pequenino Batedor das Dunas | 50% | 1 (Ossuário) | só vender |
| Pedra Polida | Pequenino Batedor das Dunas | 65% | 1 (Ossuário) | só vender |
| Pão de Viagem | Pequenino Batedor das Dunas | 35% | 2 (Ossuário) | só vender |
| Moedas de Prata | Pequenino Batedor das Dunas | 50% | 1 (Ossuário) | só vender |
| Tecido de Linho Fino | Elfo Patrulheiro do Oásis | 50% | 1 (Ossuário) | só vender |
| Tâmara do Oásis | Elfo Patrulheiro do Oásis | 60% | 1 (Ossuário) | só vender |
| Ponta de Lança Élfica | Elfo Patrulheiro do Oásis | 18% | 3 (Ossuário) | só vender |
| Flecha de Prata do Oásis | Elfo Patrulheiro do Oásis | 3% | 160 (Bazar) | só vender |
| Pó Cintilante | Diabrete de Miragem | 45% | 1 (Ossuário) | só vender |
| Lágrima de Miragem | Diabrete de Miragem | 3% | 160 (Bazar) | só vender |
| Presa Pequena | Víbora-de-Chifre Comum | 50% | 1 (Ossuário) | só vender |
| Couro de Cobra | Víbora-de-Chifre Comum | 40% | 1 (Ossuário) | só vender |
| Chifre de Víbora Polido | Víbora-de-Chifre Comum | 4% | 115 (Bazar) | só vender |
| Pena Escura | Abutre Carniceiro do Sul | 70% | 1 (Ossuário) | só vender |
| Carne Fibrosa | Abutre Carniceiro do Sul | 30% | 2 (Ossuário) | só vender |
| Flor do Deserto | Brotinho de Cacto Animado | 40% | 1 (Ossuário) | alquimia (Ixtal): Poção Maior |
| Polpa de Cacto Hidratante | Brotinho de Cacto Animado | 65% | 1 (Ossuário) | alquimia (Ixtal); missão do Lagarto das Areias (ainda não jogável) |
| Espinho Verde | Brotinho de Cacto Animado | 55% | 1 (Ossuário) | só vender |

### Norte (25 itens)

| Item | Cai de | Chance | Vale (Ossuário) | Serve para |
| --- | --- | --- | --- | --- |
| Pelagem Espessa | Yeti Boreal | 65% | 1 (Ossuário) | só vender |
| Carne Congelada | Yeti Boreal | 75% | 1 (Ossuário) | só vender |
| Clava de Osso | Yeti Boreal | 10% | 6 (Ossuário) | só vender |
| Presa Afiada | Lobo de Cristal Glacial | 60% | 1 (Ossuário) | só vender |
| Couro Ártico | Lobo de Cristal Glacial | 45% | 1 (Ossuário) | só vender |
| Essência de Gelo | Espírito da Geada | 50% | 1 (Ossuário) | só vender |
| Cristal Boreal | Espírito da Geada | 20% | 3 (Ossuário) | só vender |
| Marfim Glacial | Mamute Blindado da Tundra | 30% | 2 (Ossuário) | só vender |
| Couro Pesado | Mamute Blindado da Tundra | 85% | 1 (Ossuário) | só vender |
| Carne Nobre | Mamute Blindado da Tundra | 90% | 1 (Ossuário) | só vender |
| Ectoplasma Congelado | Banshee da Geada | 35% | 2 (Ossuário) | só vender |
| Fragmento de Runa | Banshee da Geada | 12% | 5 (Ossuário) | só vender |
| Pelo Branco | Lebre da Neve | 60% | 1 (Ossuário) | só vender |
| Carne de Lebre | Lebre da Neve | 45% | 1 (Ossuário) | só vender (comida crua: ver pendência de carne crua) |
| Pele de Raposa | Raposa Ártica | 55% | 1 (Ossuário) | só vender |
| Cauda Felpuda | Raposa Ártica | 20% | 2 (Ossuário) | só vender |
| Pena Negra | Corvo da Nevasca | 65% | 1 (Ossuário) | só vender |
| Olho de Corvo | Corvo da Nevasca | 10% | 3 (Ossuário) | só vender |
| Presa de Morsa | Morsa Brutal | 50% | 3 (Ossuário) | só vender |
| Gordura de Morsa | Morsa Brutal | 70% | 1 (Ossuário) | só vender |
| Pele Manchada | Foca-Leopardo | 60% | 2 (Ossuário) | só vender |
| Dente de Foca | Foca-Leopardo | 25% | 3 (Ossuário) | só vender |
| Lança de Osso | Esquimó Caçador | 55% | 2 (Ossuário) | só vender |
| Pele de Foca | Esquimó Caçador | 40% | 1 (Ossuário) | só vender |
| Anzol de Osso | Esquimó Caçador | 12% | 3 (Ossuário) | só vender |
| Totem de Osso | Esquimó Xamã | 50% | 2 (Ossuário) | só vender |
| Pele de Foca | Esquimó Xamã | 30% | 1 (Ossuário) | só vender |
| Cristal de Geada | Esquimó Xamã | 10% | 3 (Ossuário) | só vender |
| Machado de Gelo | Bárbaro da Neve | 45% | 3 (Ossuário) | só vender |
| Pele de Foca | Bárbaro da Neve | 35% | 1 (Ossuário) | só vender |
| Carne Gorda | Bárbaro da Neve | 30% | 1 (Ossuário) | só vender |
| Colar de Dentes | Bárbaro Berserker | 40% | 2 (Ossuário) | só vender |
| Pele de Foca | Bárbaro Berserker | 30% | 1 (Ossuário) | só vender |
| Carne Gorda | Bárbaro Berserker | 25% | 1 (Ossuário) | só vender |
| Flecha de Gelo | Arqueiro Bárbaro | 60% | 2 (Ossuário) | só vender |
| Pele de Foca | Arqueiro Bárbaro | 35% | 1 (Ossuário) | só vender |
| Corda de Tendão | Arqueiro Bárbaro | 15% | 3 (Ossuário) | só vender |
| Núcleo de Neve | Golem de Neve | 50% | 1 (Ossuário) | só vender |
| Neve Compactada | Golem de Neve | 60% | 1 (Ossuário) | só vender |
| Dente Gelado | Troll do Gelo | 55% | 1 (Ossuário) | só vender |
| Pele Gelada de Troll | Troll do Gelo | 40% | 2 (Ossuário) | só vender |
| Cacete de Gelo | Troll do Gelo | 25% | 2 (Ossuário) | só vender |
| Cristal Elemental | Elemental de Gelo | 45% | 1 (Ossuário) | só vender |
| Estilhaço Eterno | Elemental de Gelo | 70% | 1 (Ossuário) | só vender |
| Névoa Engarrafada | Fantasma da Montanha | 50% | 1 (Ossuário) | só vender |
| Lençol Gelado | Fantasma da Montanha | 30% | 1 (Ossuário) | só vender |
| Essência de Nevoeiro | Espectro do Nevoeiro | 50% | 1 (Ossuário) | só vender |
| Véu Gelado | Espectro do Nevoeiro | 30% | 1 (Ossuário) | só vender |
| Elmo Congelado | Cavaleiro Congelado | 50% | 1 (Ossuário) | só vender |
| Escudo de Gelo Rachado | Cavaleiro Congelado | 25% | 1 (Ossuário) | só vender |
| Lâmina Gélida | Cavaleiro Congelado | 15% | 2 (Ossuário) | só vender |
| Bloco de Gelo Eterno | Gigante de Gelo | 50% | 2 (Ossuário) | só vender |
| Colar de Presas Geladas | Gigante de Gelo | 25% | 2 (Ossuário) | só vender |
| Lasca de Gelo Azul | Gigante de Gelo | 65% | 1 (Ossuário) | só vender |
| Escama de Gelo | Dragão de Gelo Jovem | 60% | 2 (Ossuário) | só vender |
| Presa de Dragão Jovem | Dragão de Gelo Jovem | 25% | 3 (Ossuário) | só vender |
| Coração Gélido | Dragão de Gelo Jovem | 8% | 5 (Ossuário) | só vender |
| Pelagem Branca Real | Urso Polar Rúnico | 60% | 1 (Ossuário) | só vender |
| Garra de Cristal | Urso Polar Rúnico | 40% | 1 (Ossuário) | só vender |
| Carne Gorda | Urso Polar Rúnico | 75% | 1 (Ossuário) | só vender |

### Leste (12 itens)

| Item | Cai de | Chance | Vale (Ossuário) | Serve para |
| --- | --- | --- | --- | --- |
| Carne de Siri | Caranguejo de Coral Gigante | 80% | 1 (Ossuário) | só vender |
| Fragmento de Coral | Caranguejo de Coral Gigante | 50% | 1 (Ossuário) | só vender |
| Pérola Marinha | Caranguejo de Coral Gigante | 8% | 8 (Ossuário) | só vender |
| Escama Condutora | Serpente Abissal da Tempestade | 40% | 1 (Ossuário) | só vender |
| Orbe da Tempestade | Serpente Abissal da Tempestade | 12% | 5 (Ossuário) | só vender |
| Espada de Coral Rara | Serpente Abissal da Tempestade | 3% | 20 (Ossuário) | só vender |
| Tentáculo Fresco | Polvo Abissal dos Recifes | 70% | 1 (Ossuário) | só vender |
| Bolsa de Tinta Abissal | Polvo Abissal dos Recifes | 50% | 1 (Ossuário) | só vender |
| Moedas Antigas | Polvo Abissal dos Recifes | 45% | 1 (Ossuário) | só vender |
| Escama Azulada | Tritão Caçador das Marés | 65% | 1 (Ossuário) | só vender |
| Coral Energizado | Tritão Caçador das Marés | 30% | 2 (Ossuário) | só vender |
| Tridente das Marés | Tritão Caçador das Marés | 4% | 15 (Ossuário) | só vender |

### Oeste (12 itens)

| Item | Cai de | Chance | Vale (Ossuário) | Serve para |
| --- | --- | --- | --- | --- |
| Minério de Ferro Bruto | Golem de Basalto | 60% | 1 (Ossuário) | só vender |
| Núcleo de Rocha | Golem de Basalto | 20% | 3 (Ossuário) | só vender |
| Moedas de Ouro | Golem de Basalto | 80% | 1 (Ossuário) | só vender |
| Escama Vulcânica | Draconato das Escarpas | 45% | 1 (Ossuário) | só vender |
| Carne Fibrosa | Draconato das Escarpas | 50% | 2 (Ossuário) | só vender |
| Glândula de Brasa | Draconato das Escarpas | 15% | 4 (Ossuário) | só vender |
| Pena Cinzenta Rara | Grifo das Cumeadas | 65% | 1 (Ossuário) | só vender |
| Garra Afiada | Grifo das Cumeadas | 45% | 1 (Ossuário) | só vender |
| Carne de Caça | Grifo das Cumeadas | 70% | 1 (Ossuário) | missão do Grifo Sombrio (montaria; ainda não jogável) |
| Escama Incandescente | Salamandra de Magma | 55% | 1 (Ossuário) | só vender |
| Carvão Mineral | Salamandra de Magma | 75% | 1 (Ossuário) | só vender |
| Núcleo de Brasa | Salamandra de Magma | 18% | 3 (Ossuário) | missão do Leão do Fogo (montaria; ainda não jogável) |


## Proposta (a decidir pelo dono)

1. **Um comprador por região.** Cada cidade (Concórdia, Leste, Oeste, Norte) ganha o seu comprador de saque da região, com preços próprios, para o caçador não ter de ir ao Sul. O Ossuário continua sendo o do Sul.
2. **Famílias de item** (para escrever as missões sem decorar 115 nomes): *couros e peles*, *presas e garras*, *carnes*, *carapaças e escamas*, *essências e núcleos*, *plantas e cogumelos*, *raridades*. Cada família passa a ter um uso principal:
   - **couros e peles** → roupas por conjunto (cada conjunto de roupa pede N peças de couro da própria região);
   - **presas, garras e escamas** → arma e acessório (o "ferreiro" da cidade da região troca N presas por uma peça);
   - **carnes** → comida (assar no fogo das cabanas, ver `ALIMENTOS.md`);
   - **essências e núcleos** → magia (runas, `RUNAS.md`) e poções;
   - **plantas e cogumelos** → alquimia (Ixtal no Sul; um alquimista também em cada região).
3. **Montarias pedem saque.** Em cada missão de montaria, além das etapas de história, o domador exige uma **quantidade de materiais da região** da montaria (por exemplo, 20 Presas de Lobo para o Alce, 10 Carnes de Caça para o Grifo): o jogador caça, junta e **troca pela montaria**. A quantidade sobe com o nível mínimo da montaria.
4. **Missões de entrega.** Cada NPC das cidades pode ter uma missão repetível "traga N de tal item" por moedas, o que dá uso ao saque comum.
5. **Reserva de valor:** nenhum item novo é criado nesta proposta; só se dá destino aos 115 que já caem.

Perguntas para o dono: (a) cada cidade deve ter o seu comprador? (b) as montarias pedem saque (e quantos de cada)? (c) roupas por conjunto devem pedir saque, além do nível?
