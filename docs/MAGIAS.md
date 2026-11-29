# Magias e atalhos para as quatro vocações

**Proposta** do dono (2026-11-29). **Nada disto está feito ainda:** este documento junta o pedido, o que já existe e o que falta decidir, e define em que ordem fazer. **Todos os números, nomes e escolhas abaixo são propostas que o dono ajusta.**

## O pedido
Magias para **as quatro vocações** (Cavaleiro, Mago, Arqueiro e Druida), de três tipos:
1. **Cura:** recupera vida do herói.
2. **Ataque direto:** acerta o monstro escolhido, com os **elementos** do Mago (vento, terra, água, fogo, natureza, gelo, luz, sombra, raio e astral) e do Druida (a natureza: veneno, lentidão, raízes).
3. **Magia de área** (o dono chamou de "diária"): ataca **todos os monstros em volta** do herói.

E um jeito de **soltar a magia sem esforço**: no **computador**, **atalhos configuráveis de F1 a F12**; no **Android**, algo parecido, ainda a desenhar.

## O que já existe (e que esta proposta aproveita)
- **O ataque básico de cada vocação** já é uma "magia" para o Mago e o Druida (mana, alcance, preparo, efeito do cajado ou do bordão, tiro e estouro coloridos pela mesma tabela, `CASTERS`).
- **Habilidades já planejadas por vocação**, cada uma com nível e tempo de recarga: o **Arqueiro** ([ARQUEIRO.md](ARQUEIRO.md), A5: Disparo Duplo, Chuva de Flechas, Armadilha, Passo Leve, Tiro Certeiro), o **Druida** ([DRUIDA.md](DRUIDA.md), D4: Folhas Curativas, Raízes Prensas, Enxame, formas de lobo e de urso, Chamado da Floresta, Tempestade Natural) e o **Mago** (pendência "magias especiais", ainda sem lista). O **Cavaleiro** não tem nenhuma.
- **Teclas do jogo hoje:** WASD ou setas andam, Espaço ou J atacam, E conversa, Esc cancela o alvo. As teclas de função (F1 a F12) estão livres.
- **Não existe ainda:** nenhuma barra de atalhos, nenhum tempo de recarga de habilidade, nenhum livro de magias, nenhuma magia de cura nem de área.

A ideia é **um só sistema** para tudo isso, em vez de quatro. As listas que já estão nos planos do Arqueiro, do Druida e do Mago passam a ser **as magias de cada vocação dentro dele**.

## O modelo proposto
- **Uma magia é um item** (um arquivo cada, como tudo): nome, vocação, nível que a libera, **tipo** (cura, ataque direto ou área), **custo** (mana ou só tempo de espera), **recarga**, alcance ou raio, efeito e o desenho do efeito.
- **Livro de magias** (uma tela): lista as magias da vocação, as bloqueadas pelo nível aparecem com o nível.
- **Barra de atalhos:** até 12 posições. O jogador **põe cada magia na posição que quiser** e pode trocar depois. A barra e as posições entram no save.
- **No computador:** F1 a F12 soltam as 12 posições. Tocar na posição com o mouse também solta.
- **No Android:** uma **barra de botões de magia** perto do botão de ataque (por exemplo, quatro botões visíveis, com a troca de página para as outras oito). Tocar solta; o mesmo **livro de magias** serve para escolher o que vai em cada botão (tocar na magia e depois na posição). Segurar o botão abre a troca.
- **A recarga aparece na própria posição** (um relógio que enche) e a mana, quando existe, na barra de mana de sempre.

## Perguntas que precisam da decisão do dono (com a minha sugestão)
1. **O Cavaleiro e o Arqueiro não têm mana.** De onde sai o custo das magias deles? **Sugestão:** só **tempo de espera** (recarga) para eles, e mana apenas para o Mago e o Druida, como já é; no caso deles as magias podem se chamar **habilidades** (por exemplo, para o Cavaleiro: golpe giratório e um fôlego que cura). Assim ninguém ganha mana por obrigação e cada vocação mantém a identidade.
2. **O elemento do ataque direto vem de onde?** **Sugestão:** da **arma em mãos** (o elemento do cajado ou do bordão), como já acontece com o ataque básico: a magia de ataque direto é uma versão mais forte, com recarga, do tiro do cajado. Aprender "uma magia de fogo" sem ter um cajado de fogo fica de fora, porque quebraria a ligação com os itens.
3. **"Magia diária":** entendi como a **magia de área** que atinge os monstros em volta, com recarga **longa** (dezenas de segundos). Se você quis dizer **uma vez por dia**, com um tempo de verdade ou do jogo, me avise.
4. **Como se aprendem?** **Sugestão:** pelo **nível**, como nas tabelas dos planos (sem comprar nem achar).
5. **F1 a F12 no navegador:** F5 recarrega a página, F11 é tela cheia e F12 abre as ferramentas; F1 e F3 também têm função própria. O jogo pode segurar a maioria delas (menos o F11 em alguns navegadores). **Sugestão:** F1 a F12 como padrão e a opção de **trocar qualquer posição por outra tecla** na tela de configuração.

## Os lotes (proposta)
1. **M1 (motor):** a magia como item, recarga, custo e a barra com posições no save; uma magia de cada tipo (cura, ataque direto e área) para o **Mago**, para provar o caminho.
2. **M2 (computador):** a barra na tela, o livro de magias e os atalhos F1 a F12 configuráveis.
3. **M3 (Android):** a barra de botões e a escolha das posições pelo livro de magias.
4. **M4 em diante, uma vocação por vez:** o **Druida** (as sete magias do plano), o **Arqueiro** (as cinco habilidades), o **Mago** (a lista a definir com o dono) e o **Cavaleiro** (a lista a definir).

## Decidido por enquanto
Nada além do pedido. A ordem do trabalho: terminar o **conjunto de pele do Druida e a liberação dele** (D2b) e então começar pelo **M1**, depois das respostas às perguntas acima.
