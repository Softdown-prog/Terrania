# Auditoria: quem vende o quê, para cada vocação

**Pedido** do dono (2026-11-29): conferir se há **NPCs compatíveis com o que o jogador precisa comprar** (o Arqueiro precisa de flechas, e de arco, e de tudo mais). **Esta é a auditoria feita lendo o código** (`npcOffer`, em `src/game/interactions.ts`, e os catálogos); as lacunas e propostas abaixo ainda **não estão feitas**.

## O que cada NPC vende hoje
| NPC (onde) | Para quem | O que oferece |
| --- | --- | --- |
| **Lina** (Vila da Travessia) | todos | Troca gel por poção de cura; vende **Maçã, Pão e Carne assada** (uma unidade por clique) |
| **Toren**, o ferreiro (Vila) | **só o Cavaleiro** | A **Espada de Ferro** (as outras espadas liberam sozinhas pelo nível) |
| **Mestra da Academia Arcana** (capital) | **só o Mago** | O **Cajado da Brisa** (30 Terrania Gold; os outros cajados liberam pelo nível) |
| **Mestre Orlan**, Irmandade dos Arqueiros (capital) | **só o Arqueiro** | **Flechas** em pacotes de 10: de **junco** e de **ferro** |
| **Eron** (estábulo da Vila) | todos | Cercado, treino de Cavalaria e a missão do Garrano |
| **Rukh** (Poço Negro) | todos | As montarias do deserto |
| **Zinha** (Bazar) e **Marn** (Ossuário) (Poço Negro) | todos | **Compram** o saque raro e o comum |
| **Ixtal** (Casa de Venenos, Poço Negro) | todos | **Elixires** feitos com o saque do Sul |
| **Hospedeiras** (Vila, capital, Poço Negro) | todos | Descanso por moedas |
| **Banqueiro** e **Sacerdotisa** (capital) | todos | Banco; ponto de renascimento |

## O que cada vocação precisa e o que acha
- **Cavaleiro:** espada (Toren vende só a de Ferro; as outras vêm do nível), **roupa** (kit inicial: sem vendedor; aparece pelo nível). **Falta:** quem venda ou conserte armadura.
- **Mago:** cajado (a Academia vende só o da Brisa), **roupa mágica** (sem vendedor; vem pelo nível), mana (comida da Lina devolve). Está bem servido.
- **Arqueiro:** **flechas** (só o Orlan, na capital, **só de junco e de ferro**), **arco** (**ninguém vende**; liberam pelo nível), roupa de couro (sem vendedor). **Falta:** flechas melhores para os arcos de nível alto, e um lugar para **comprar arco** ou arco melhor.
- **Druida:** **nenhum NPC próprio.** Bordões liberam pelo nível; roupa de pele sem vendedor; só a Lina serve (alimento e poção). **Falta:** um **mestre druida** (um "Círculo dos Druidas" na capital, no molde da Academia Arcana e da Irmandade).
- **Todos:** **roupas e armaduras de nenhuma vocação têm vendedor**: tudo vem pelo nível. As regiões Leste, Oeste e Norte ainda não têm cidades com comércio.

## Proposta (o dono ajusta)
1. **Círculo dos Druidas** na capital, com um mestre druida (porta, interior e NPC), no mesmo molde da Academia e da Irmandade: vende o que faz sentido ao Druida (o primeiro bordão do lote, sementes e poções naturais, a definir) **e entrega o companheiro Druida** (o recrutamento do C1c, ADR 0140, hoje só tem as guildas de Cavaleiros, Mago e Arqueiro; o **Comandante Aldren** da Ordem dos Cavaleiros já foi criado nessa fatia).
2. **Mais tipos de flecha** à venda na Irmandade, em degraus (junco, ferro e as de nível alto), e **arcos à venda** (o primeiro de cada lote, como o Cajado da Brisa), mantendo os demais pelo nível.
3. **Um ferreiro de armaduras e uma alfaiataria/curtume** (ou um mercador de roupas) que **vendam e melhorem** as roupas e armaduras de cada vocação; as peças atuais continuam vindo pelo nível, e o mercador vende as de conjuntos mais altos (junto com as roupas como recompensa de missão, pendência #88).
4. **Cada cidade nova** (Leste, Oeste, Norte) nasce **com os NPCs certos** para as quatro vocações (um mestre por vocação e as lojas básicas): essa regra entra na lista de pendências de cada cidade.

## Perguntas para o dono (com a minha sugestão)
1. O **Círculo dos Druidas** na capital, no molde das outras guildas, é isso? (Sugestão: sim, na Alameda das Guildas.)
2. Quanto **roupa** deve ser comprada e quanto vem pelo nível? (Sugestão: o nível continua liberando, e o mercador vende as de conjuntos de nível alto e as melhorias.)
3. **Arco à venda**: o Arqueiro compra um arco melhor ou continua só por nível? (Sugestão: o primeiro de cada lote à venda, como o Cajado da Brisa.)

## Decidido por enquanto
Nada além do pedido. A auditoria acima é o ponto de partida.
