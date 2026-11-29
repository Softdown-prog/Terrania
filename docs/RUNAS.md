# Runas mágicas: um reforço para a arma, para chefes e hordas

**Proposta** do dono (2026-11-29). **Nada disto está feito ainda:** este documento junta o pedido, o que já existe e o que falta decidir. **Todos os números, nomes e escolhas abaixo são propostas que o dono ajusta.**

## O pedido
Uma **runa mágica** que o jogador **ativa** junto da arma para **aumentar o ataque** dela enquanto está ligada:
- **Cada runa tem 100 cargas**; cada tiro do cajado **gasta uma carga**.
- **Cada cajado tem a sua própria runa** (a runa do cajado de tal coisa só serve para ele).
- O jogador pode **ativar e desativar** a runa (para guardar as cargas), por exemplo para **chefes, masmorras, missões difíceis e hordas de monstros**.
- Vale primeiro para o **Mago** e o **Druida**, que usam cajado e bordão; **depois** o Cavaleiro e o Arqueiro (o dono chamou o Arqueiro de "paladino", e esclareceu em 2026-11-29 que **"paladino é o Arqueiro"**: não é vocação nova).

## O que já existe e ajuda
- **Os cajados do Mago e os bordões do Druida passam pelo mesmo caminho** de magia (`CASTERS`, ADR 0127): custo de mana, dano, alcance, efeito. Uma runa por arma encaixa direto nesse catálogo, com um só sistema para as duas vocações.
- **O dano das magias já aceita um bônus em porcentagem** das roupas do Mago (`gearBonus.damage`, ADR 0079), que entra na conta do golpe em `resolveSpellStrike`. A runa soma outro bônus no mesmo lugar, sem mexer na fórmula de dano.
- O **inventário** já tem painéis por espaço, ícones e mensagens por vocação; o **save** já guarda estado por vocação só quando difere do padrão (cajado, arco, bordão).
- Os **chefes** e as **missões** já existem (Ent Ancião da Gruta, Raiz-Viva, Gorrak, a Raiz Velha) e podem dar runas de recompensa.

## O modelo proposto
- **Uma runa por arma de conjurar**, cada uma no seu arquivo (regra do dono), com nome, o cajado ou bordão a que pertence, o bônus e o desenho do ícone. A tabela cobre os onze cajados e os onze bordões; entram em lotes, como as armas.
- **Cargas:** 100 por runa; **gasta 1 por magia que sai de verdade** (sem alvo, sem mana, ou com o tiro cancelado, não gasta); com 0 cargas a runa para sozinha.
- **Ativar e desativar:** um botão na ficha da runa no inventário e um atalho na tela (na linha do HUD da arma), para ligar no começo de uma luta de chefe e desligar depois. Só uma runa ligada por vez: a da arma em mãos; trocar de cajado desliga a runa (e ela volta quando o cajado volta).
- **O bônus:** **+50% de dano** da magia enquanto a runa está ligada (número proposto), somado ao bônus das roupas. O efeito do cajado (queimar, envenenar, raio) segue igual. Não muda o custo de mana.
- **O desenho:** o cajado ou bordão ganha um **brilho** (a cor da runa) enquanto ela está ligada, e a ficha mostra as cargas que restam.
- **O save** guarda, por runa, as cargas e se está ligada, só para as runas que o jogador tem.

## Fatias (proposta)
1. **R1 — motor:** o catálogo de runas (um arquivo cada, começando por algumas), a bolsa de runas com cargas, ativar e desativar, gastar uma carga por magia e somar o bônus no dano; save e testes.
2. **R2 — tela:** a ficha da runa no inventário, o botão de ativar, o atalho no HUD, o brilho na arma e o contador de cargas.
3. **R3 — como conseguir:** as runas como recompensa de chefes e missões, venda na Academia Arcana e no círculo dos druidas, e **recarga** com moedas.
4. **R4 em diante:** o resto das runas dos cajados e dos bordões; depois o Cavaleiro (runas de espada) e o Arqueiro (runas de arco: cada tiro de flecha gasta uma carga).

## Perguntas que precisam da decisão do dono (com a minha sugestão)
1. **Como o jogador consegue as runas?** Sugestão: **as primeiras como recompensa de chefes e missões** (as raras), e **as comuns à venda** na Academia Arcana (Mago) e num mestre druida (Druida), por moedas.
2. **O que acontece quando as cargas acabam?** Sugestão: a runa **fica vazia** (não some) e pode ser **recarregada com moedas** no mesmo mestre que a vende, por um preço menor que o da compra.
3. **Quanto a runa aumenta o dano?** Sugestão: **+50%**, igual para todas, com a runa mais rara (de cajado mais alto) custando mais; a diferença entre as runas fica no nível do cajado, que já tem o dano dele.
4. **A runa muda mais do que o dano?** Sugestão: **só o dano** nesta etapa. Efeitos (por exemplo, atravessar mais um monstro) podem vir depois, uma runa por vez.
5. **"Paladino":** **respondida pelo dono (2026-11-29): paladino é o Arqueiro.** Não há vocação nova; as runas de arco entram na fase do Arqueiro.

## Como isto conversa com o resto
- O **sistema de magias e atalhos (F1 a F12)** ([MAGIAS.md](MAGIAS.md)) pode ter uma posição de barra para ligar e desligar a runa.
- Os **companheiros** ([COMPANHEIROS.md](COMPANHEIROS.md)) ficam sem runa nesta etapa.

## Decidido por enquanto
O "paladino" é o Arqueiro (2026-11-29). Nada além do pedido. A ordem proposta: **R1** (motor) e **R2** (tela) com algumas runas, depois **R3**, depois das respostas acima.
