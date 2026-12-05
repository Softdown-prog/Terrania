# Decisões tomadas pelo Claude (a pedido do dono, 2026-12-04)

O dono é a única pessoa humana do projeto e pediu que as dúvidas de refino fossem decididas pelo Claude, para o jogo não esperar meses por respostas. **Regra daqui em diante:** o Claude escolhe a opção que sugeriu nos documentos, registra aqui o que escolheu e por quê, e segue. **O dono pode trocar qualquer decisão a qualquer momento**: é só dizer o número; o que já foi feito é ajustado numa fatia pequena.

## Itens de saque (`ITENS_DE_SAQUE.md`)
1. **Cada cidade tem o seu comprador? Sim.** Vila, Concórdia e Poço Negro compram saque, cada uma com o gosto da sua região (o Poço Negro paga mais pelo que vem do deserto, e assim por diante). Evita que o jogador carregue tudo até um lugar só.
2. **As montarias pedem saque? Sim.** Cada missão de montaria pede uma quantidade de um item do monstro da região (entre 3 e 12, crescendo com a dificuldade). Dá motivo para caçar de verdade.
3. **Roupas e armas pedem saque, além do nível? Sim, mas só as peças de conjunto a partir do segundo conjunto de cada vocação** (a primeira peça de cada vocação continua só por nível/moeda, para o jogador novo não travar).

## Plano das regiões (`PLANO_DAS_REGIOES.md`, seção 9)
1. **Tabela de dificuldade:** aprovada como está (≤1900 tiles nível 1–20; 1900–4850 nível 20–40; 4850–9000 nível 40–70; 9000–12500 nível 70–90; 12500+ nível 90–100). Se o teste com o robô nível 100 mostrar faixa fácil ou difícil demais, ajusta-se o número, não a ideia.
2. **Extremos:** aprovados (Abismo de Fogo, Coroa de Gelo, Mar Sem Fim, Trono dos Gigantes e os quatro cantos misturando).
3. **Leste:** as quatro ilhas aprovadas; o barco como transporte e a ilha da Tartaruga como cidade.
4. **Oeste:** a cidade dos gigantes Pico-Alto e as três torres aprovadas.
5. **Item da missão de montaria também pode ser comprado (mais caro): sim**, para a missão nunca travar.
6. **Primeira região depois da escada de dificuldade: Norte.**

## Comida (`ALIMENTOS.md`)
1. **As 1 a 2 horas contam em tempo de jogo** (o relógio da aventura). Hoje 1 h 30 para todas as árvores.
2. **Frutas por região:** Centro maçã e pera; Sul tâmara; Leste banana e coco; Norte frutas silvestres; Oeste a definir.
3. **Carne crua não se come:** precisa assar (com a Lina ou com os caçadores).
4. **Cura:** fruta cura pouco (5 a 10); pão e carne assada curam muito (como hoje); preço da cabana igual ao da Lina.
5. **Cabanas ficam em zona segura:** um círculo pequeno em volta onde monstros não entram.

## Monstros em 3D pré-renderizado (`CRIATURAS_3D.md`, ADR 0225) — decisão do dono, 2026-12-05
O dono achou o jogo com "cara de Paint", aprovou o piloto 3D do Gigante de Gelo (e o vídeo dele no jogo) e decidiu pessoalmente:
1. **Só os monstros ficam em 3D pré-renderizado**, feitos no Blender como no City Horizon. "O restante deixa como tá": herói, montarias, cenário, construções e NPCs continuam desenhados por código.
2. **Um monstro por vez, em lotes por região, cada lote aprovado pelo dono numa prévia lado a lado:** Norte (as 24 espécies já feitas; as de L6 já nascem em 3D), depois Centro, Sul, Oeste e Leste.
3. **O desenho por código continua de reserva** (folha ainda carregando, falha de rede e testes) e dentro dos pisos do contrato de arte.
4. **Limites aceitos por enquanto** (podem ser revistos): três vistas (frente, costas, lado), sem variantes de ferimento (ficam a barra de vida e o clarão), luz assada, até 12 MB de folhas no total.
5. **Fora do que o dono decidiu:** o City Horizon. Só entra se ele pedir de novo.

## Como continuar
Ordem de trabalho a partir daqui, uma fatia por vez, cada uma com documento, testes e verificação: (1) degrau de dificuldade por distância (`levelBandAt`); (2) Norte (cidade, cavernas, monstros e missões); (3) missões de montaria jogáveis, com saque; (4) outras frutas e carne crua; (5) vilarejos do Centro; (6) Oeste; (7) Leste; (8) extremos.
