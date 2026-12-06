# A vocação Arqueiro

**Proposta** do dono (2026-11-26), no mesmo molde das outras vocações. **Todos os números, nomes e escolhas abaixo são propostas que o dono ajusta.** **Andamento:** o Arqueiro nasce vestido com o conjunto Couro Cru ([ADR 0123](adr/0123-arqueiro-a6a-roupas-couro-cru.md), A6a); o Arqueiro troca de arco por nível e já tem os onze arcos, do de Caça ao Estelar ([ADR 0120](adr/0120-arqueiro-a4a-arcos-e-troca.md), A4a, [ADR 0121](adr/0121-arqueiro-a4b-arcos-brasa-espinheiro-boreal.md), A4b, e [ADR 0122](adr/0122-arqueiro-a4c-arcos-finais.md), A4c); o Arqueiro já é jogável na tela de escolha ([ADR 0119](adr/0119-arqueiro-liberado.md)) e a Irmandade dos Arqueiros vende as flechas ([ADR 0118](adr/0118-arqueiro-a3b-irmandade-dos-arqueiros.md), A3b); as regras da Flecha de Ferro, da compra por pacotes e da escolha da flecha já existem no motor ([ADR 0117 concluído](ADRS_CONCLUIDOS.md#0117), A3a); o Arqueiro segura o arco e atira com a pose completa ([ADR 0116](adr/0116-arqueiro-a2b-arco-e-pose.md), A2b); o corpo do Arqueiro já está desenhado ([ADR 0114](adr/0114-arqueiro-a2a-corpo.md), A2a); o inventário do Arqueiro já mostra o arco e a aljava ([ADR 0113](adr/0113-arqueiro-a1c-inventario.md), A1c-3); a flecha voa até o alvo e mostra o impacto e o dano ([ADR 0112](adr/0112-arqueiro-a1c-a-flecha-que-voa.md), A1c-2); o tiro (gasta a flecha, fere o alvo escolhido a até 7 tiles, avisa "Sem flechas") já funciona no motor ([ADR 0111](adr/0111-arqueiro-a1c-o-tiro.md), A1c-1); o Arco de Caça, a flecha de junco e a aljava já existem no motor ([ADR 0110](adr/0110-arqueiro-a1b-arco-e-flechas.md), A1b); a ficha do Arqueiro (vida de 85%, 10% mais ágil, sem mana, espaços do inventário) já existe e a tela de escolha o mostrou bloqueado até a liberação ([ADR 0109](adr/0109-arqueiro-a1a-vocacao.md), lote A1a). O resto abaixo ainda não está feito; este documento define o que será feito e em que ordem. O dono pediu: os arcos, as flechas que ele lança, as roupas e os itens, no mesmo padrão do Mago, e o uso do inventário.

O [piloto visual V3](adr/0245-piloto-visual-arqueiro-v3.md) está em branch de revisão e usa as folhas originais para o visual do kit inicial, com reserva procedural.

## Onde estamos hoje
- (Histórico, antes do ADR 0119:) existiam duas vocações jogáveis, o **Cavaleiro** e o **Mago**. O Arqueiro só aparece como a **Irmandade dos Arqueiros**, um prédio da capital, e como o espaço **Flechas** do inventário do Cavaleiro (hoje só enfeite: "Flechas de junco", sem efeito).
- O caminho está pronto: ficha da vocação, inventário com espaços e nomes próprios, equipamento por vocação com nível mínimo, aparência por vocação, tela de escolha, combate à distância com alvo (o do Mago).

## O papel
Atirador **sem mana**: dano alto à distância (**7 tiles**), mas **gasta munição**. Mais ágil que o Cavaleiro e mais frágil.
- **Vida:** 85% da do Cavaleiro no mesmo nível.
- **Sem mana.** As habilidades têm **recarga** (segundos), não custo.
- **Velocidade:** +10% ao andar.

## Os arcos
**Onze arcos, um por espada** (nível, dano e ritmo da espada correspondente; o disparo sai depois de um preparo, como a magia do Mago). Cada arco no seu arquivo, com o seu desenho:

| Nível | Arco | Material |
| ---: | --- | --- |
| 1 | Arco de Caça | madeira de freixo |
| 10 | Arco de Chifre | chifre curvo |
| 15 | Arco Longo de Teixo | teixo |
| 20 | Arco de Osso | osso polido |
| 30 | Arco de Brasa | madeira queimada com brasas |
| 45 | Arco de Espinheiro | galhos vivos com espinhos |
| 60 | Arco Boreal | madeira branca e cordas de gelo |
| 70 | Arco Solar | latão e feixe de luz |
| 80 | Arco da Lua Negra | madeira escura e corda de sombra |
| 90 | Arco da Tempestade | cobre e corda que faísca |
| 100 | Arco Estelar | liga de estrelas |

## As flechas (a munição)
Tipos de flecha, cada um no seu arquivo: **Junco** (comum, barata), **Ferro**, **Pena de Corvo** (mais precisa), **Fogo** (queima), **Veneno** (acumula), **Gelo** (reduz a velocidade), **Raio** (salta entre alvos) e **Estelar** (atravessa). Cada tiro gasta **uma flecha**; o espaço Flechas mostra a quantidade (máximo 99 por tipo) e o tipo em uso. Compram-se na **Irmandade dos Arqueiros** (a capital) por Terrania Gold; as raras saem de monstros e missões. Sem flecha não há disparo.

## As habilidades (recarga em segundos)
| Nível | Habilidade | O que faz |
| ---: | --- | --- |
| 10 | **Disparo Duplo** | duas flechas seguidas (12 s) |
| 25 | **Chuva de Flechas** | área de 3 tiles por 3 s (30 s) |
| 40 | **Armadilha** | prende o monstro que pisar (25 s) |
| 60 | **Passo Leve** | salto curto para trás (15 s) |
| 80 | **Tiro Certeiro** | dano triplo no alvo parado (40 s) |

## As roupas
Mesma regra do Mago: **onze conjuntos** de **couro e tecido leve**, **sete espaços** (capuz, gibão, calça, botas, luvas no lugar do livro, anel e colar) com o **aljava às costas** como parte do desenho, defesa média-baixa, bônus de **precisão e dano à distância** no lugar de mana. Cada peça no seu arquivo e cada conjunto com ficha de cor: Couro Cru (1), Couro Curtido, Pelica, Escamas, Couro de Basilisco, Folhagem, Gelo, Seda de Sol, Sombra, Cobre e Estelar.

## O desenho do personagem
Aparência própria: rosto anguloso, **cabelo curto preso** por uma faixa, **capuz** nos conjuntos altos, **aljava e arco às costas** quando não atira. Postura de arco: o braço da frente estica, o outro puxa a corda no preparo.

## O inventário
Espaços do Arqueiro: capuz, colar, anel, gibão, **arco**, **luvas** no lugar do escudo, calça, botas e **flechas**. Sem mochila (hoje enfeite). A tela de escolha do herói ganha o Arqueiro.

## Os lotes (proposta)
1. **A1:** a vocação (ficha, vida, escolha do herói, inventário, save), o **primeiro arco** e as flechas de junco, com o disparo à distância na superfície e na caverna. Em fatias: **A1a (feita, ADR 0109)** ficha, vida, agilidade e cartão bloqueado; **A1b (feita, ADR 0110)** Arco de Caça, flecha de junco e aljava (30 flechas) no motor, e o perfil de combate à distância; **A1c** disparo, projétil e inventário, e a liberação na tela de escolha, em três: **A1c-1 (feita, ADR 0111)** o tiro no motor, na superfície e na caverna, com o aviso "Sem flechas"; **A1c-2 (feita, ADR 0112)** a flecha que voa e o impacto (a pose de atirar fica no A2, com o corpo); **A1c-3 (feita, ADR 0113)** o inventário do Arqueiro (arco, aljava e lojas); a liberação na tela de escolha passou para depois do A2, porque sem o corpo e a pose dele o herói ainda pareceria o Cavaleiro.
2. **A2:** o desenho do personagem e a animação de atirar. Em duas: **A2a (feita, ADR 0114)** o corpo (cabeça, gibão, aljava); **A2b (feita, ADR 0116)** o arco nas mãos e a pose de atirar; a liberação na tela de escolha passou para depois do A3, porque só com as 30 flechas iniciais e sem como comprar mais o Arqueiro ficaria sem munição.
3. **A3:** os tipos de flecha, a compra na Irmandade dos Arqueiros e a munição no inventário. Em duas: **A3a (feita, ADR 0117)** a flecha de ferro (+3 de dano, 3 de ouro; a de junco, 1 de ouro), a compra por pacotes de 10 e a escolha da flecha, no motor; **A3b (feita, ADR 0118)** a Irmandade na capital (porta, interior, Mestre Orlan e a tela de compra); **liberação (feita, ADR 0119):** o Arqueiro já aparece jogável na tela de escolha.
4. **A4:** os dez arcos restantes, em lotes de três. **A4a (feita, ADR 0120):** a troca de arco por nível (motor, save, inventário) e o Arco de Chifre, o Longo de Teixo e o de Osso; **A4b (feita, ADR 0121):** o Arco de Brasa, o de Espinheiro e o Boreal; **A4c (feita, ADR 0122):** o Arco Solar, o da Lua Negra, o da Tempestade e o Estelar; os **onze arcos** estão completos.
5. **A5:** as habilidades, uma ou duas por lote.
6. **A6:** os onze conjuntos de roupa, três por lote. **A6a (feita, ADR 0123):** o conjunto Couro Cru (sete peças) vestido ao nascer, a regra de vocação nos dois sentidos, os ícones e o save; falta o bônus de dano das flechas e o desenho no corpo, com o Couro Curtido (A6b).

## Decidido por enquanto (as opções recomendadas)
Sem mana, 85% de vida, 7 tiles, munição por tiro, compra na Irmandade dos Arqueiros, onze arcos espelhando as espadas. O dono ajusta quando quiser.
