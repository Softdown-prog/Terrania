# ADRs concluídos

A lista de trabalho é [PENDENCIAS.md](PENDENCIAS.md). Este registro lista somente ADRs retirados da pasta ativa após validação. O número não pode ser reutilizado; o texto original continua acessível no histórico do Git.

## 0105

**Pontos de coleta da Masmorra das Raízes.** Cada andar tem três pontos alcançáveis, a pelo menos 150 px da entrada, 110 px da escada e 120 px entre si. Os cogumelos rendem Esporos de Cogumelo. As raízes rendem Raiz Retorcida nos dois primeiros andares e Seiva Viva a partir do terceiro. A coleta ocorre a menos de 28 px se a pilha comportar o material, até 99 unidades, e registra o ponto no save. Ele brota no mesmo lugar após 300 segundos de jogo quando o herói está a pelo menos 140 px. O brilho dos tufos pulsa e seu desenho entra na fila ordenada por profundidade com baús, moedas e criaturas. As outras cavernas ficam fora desta decisão.

**Evidência.** Na base `11f8b7ab67ed7133cf1ad5691a4b8cd677e40938`, passaram [12 unitários de coleta](../tests/cave-gathering.test.ts) e 2 casos direcionados de Playwright. Desktop e Android emulado colheram esporos, conferiram a bolsa e voltaram ao ponto após recarregar sem duplicação. No Android emulado, a entrada foi por toque e a caminhada por teclado. A renovação e as raízes foram confirmadas no motor. Os dois desenhos passaram no [contrato de arte](../tests/art-contract.test.ts) como peças `prop`. A ligação dos tufos à fila de profundidade foi conferida no teste de coleta e no renderer.

[ADR original no histórico](https://github.com/Softdown-prog/Terrania/blob/11f8b7ab67ed7133cf1ad5691a4b8cd677e40938/docs/adr/0105-pontos-de-coleta.md).

## 0117

**Flechas do Arqueiro, compra e escolha.** Junco custa 1 Terrania Gold por flecha e Ferro custa 3 e soma 3 ao dano do arco. A aljava guarda até 99 de cada tipo. Orlan vende pacotes de 10, com preço por flecha. Só o último pacote pode ser parcial, quando completa a aljava. Sem saldo para o pacote, a operação deixa carteira e aljava intactas. Só o Arqueiro vivo compra. O jogador pode escolher um tipo disponível. Quando o tipo em uso acaba, a aljava passa ao outro se houver munição. A compra em aljava vazia e a normalização do save também selecionam um tipo disponível.

**Evidência.** Na base `4756f775eddf226e17fbb87e4bf904257bdce478`, passaram [8 unitários](../tests/archer-arrows.test.ts), incluindo dano, aljava com os dois tipos, escolha manual, troca automática, persistência de tipo e contagens, compra e mensagens. Passaram 14 casos de Playwright em desktop e Android emulado, oito oficiais e seis complementares. A matriz do motor conferiu 8.000 combinações de saldo, espaço e pedido. No Orlan, 3 flechas de Ferro completaram a pilha de 96 por 9 Terrania Gold, e com 8 a compra ficou bloqueada. Android físico ficou fora da validação.

[ADR original no histórico](https://github.com/Softdown-prog/Terrania/blob/4756f775eddf226e17fbb87e4bf904257bdce478/docs/adr/0117-arqueiro-a3a-flechas-e-compra.md).

## 0134

**Velocidade de caminhada por nível.** A velocidade base da vocação é multiplicada por `1 + 0,001 × (nível − 1)`, com nível efetivo entre 1 e 100. O bônus vai de 0 a 9,9% e vale na superfície e na caverna. A escala é derivada do nível na criação, no carregamento, no renascimento e na subida de nível, sem campo adicional no save. A montaria multiplica a velocidade resultante. A exibição do bônus na ficha e mudanças na velocidade dos monstros ficam fora desta decisão.

**Evidência.** Na base `fe25a773c06a90aafdf751646cf80e5302fffa91` passaram 27 unitários focados em Node 24, incluindo os [testes da caminhada](../tests/walk-speed.test.ts), e 8 percursos no navegador em desktop e Android emulado. O motor confirmou +9,9% no nível 100 e o multiplicador de 1,40× do Garrano. O pico observado no trecho curto da caverna desktop foi +8,09%. Esse valor descreve a amostra de movimento com aceleração e cadência variável. Android físico ficou fora da validação.

[ADR original no histórico](https://github.com/Softdown-prog/Terrania/blob/fe25a773c06a90aafdf751646cf80e5302fffa91/docs/adr/0134-velocidade-por-nivel.md).

## 0135

**Painel de missão do alto da tela.** O × esconde só a missão e a preferência sobrevive a recarregar. O painel reaparece pelo menu Opções, ao marcar com ★ ou quando outra missão passa a ser a acompanhada. Concluir sem outra missão não o reabre.

**Evidência:** revalidado em `f801746` no Node 24: 2 casos unitários e 8 de navegador (4 desktop, 4 Android emulado). O teste com Aela confirmou que concluir a Clareira mantém o painel escondido e aceitar A Raiz Velha o restaura. A suíte padrão está em [quest-panel-close.test.ts](../tests/quest-panel-close.test.ts) e [quest-panel-close.spec.ts](../tests/browser/quest-panel-close.spec.ts).

[ADR original no histórico](https://github.com/Softdown-prog/Terrania/blob/f801746ffeb3e300eea3b758c3dc702a477741ee/docs/adr/0135-fechar-o-painel-de-missao.md).

## 0136

**Guia do Garrano do Eron.** As marcas de cascos ficam a três tiles a oeste do estábulo e o Garrano a seis, ambos dentro da vila. Os textos usam essas posições. Na superfície, o painel informa direção e distância a partir do herói para a etapa com lugar fixo (marcas, Garrano ou Eron). O Atlas mostra a legenda e o ponto laranja quando o destino cabe na vista. Essa orientação também serve às outras missões com lugar fixo. A seta desenhada no próprio mundo segue como ideia a decidir.

**Evidência.** Na base `e48fdb2ffd7f2c852a56a913a3f6611c6a989658`, passaram [5 unitários](../tests/warhorse-guide.test.ts) em Node 24 e [4 casos oficiais de Playwright](../tests/browser/warhorse-guide.spec.ts), dois em desktop e dois em Android emulado. Os casos de navegador confirmaram o painel nas duas etapas e o Atlas na etapa das marcas. A prova complementar confirmou a legenda e os pixels laranja do marcador do Garrano em Arredores nos dois perfis. Em Mundo inteiro a prova não encontrou pixels da cor exata, limitação compatível com a sobreposição do destino e do herói nessa escala.

[ADR original no histórico](https://github.com/Softdown-prog/Terrania/blob/e48fdb2ffd7f2c852a56a913a3f6611c6a989658/docs/adr/0136-garrano-achavel.md).

## 0137

**Compras e trocas em quantidade com Lina.** O seletor começa em 1 e o máximo considera moedas ou gel e o espaço na pilha de 99. A janela exibe o custo antes da operação, sugere quantas poções cabem na troca e oferece **Trocar tudo**. O retorno informa o que foi entregue e o saldo resultante. O [registro de compras em quantidade](COMPRAS_EM_QUANTIDADE.md) mantém o contexto das outras lojas.

**Evidência.** Na base `4e0592c0360acd74b6e9871aee7574b0815a0684`, passaram 35 unitários, [6 casos oficiais de Playwright](../tests/browser/bulk-trade.spec.ts) e 2 complementares, em desktop e Android emulado. A prova complementar confirmou duas compras e duas trocas em lote na mesma janela, com saldo e itens conferidos no save. A primeira tentativa esperava um campo explícito para saldo zero. A prova passou ao considerar que o save omite esse campo quando o saldo é zero. Android físico ficou fora da validação. O relato antigo de precisar fechar e reabrir a janela não foi reproduzido e sua causa segue sem comprovação.

[ADR original no histórico](https://github.com/Softdown-prog/Terrania/blob/4e0592c0360acd74b6e9871aee7574b0815a0684/docs/adr/0137-compras-em-quantidade.md).

## 0138

**Vender tudo no Bazar e no Ossuário.** A prévia soma quantidades e preços apenas dos materiais aceitos pela banca. A confirmação alerta sobre ingredientes de elixires. Cancelar preserva a bolsa e a carteira. Confirmar paga o total e retira apenas os materiais aceitos. Se o total não cabe na carteira, a operação é recusada integralmente. A venda por quantidade de um único material é tratada separadamente em [Compras em quantidade](COMPRAS_EM_QUANTIDADE.md).

**Evidência.** Na base `4174f315e16c10a178281e0778f8fc358793f7a6`, passaram 14 unitários e 14 casos de Playwright, sem falhas nem pulos. Em desktop e Android emulado, os [testes de venda](../tests/browser/sell-all.spec.ts) e a prova complementar conferiram prévia, cancelamento e confirmação nas duas bancas. Com 123 Terrania Gold iniciais, o Bazar pagou 565 por 3 itens raros, deixando 4 Rabos de Rato. O Ossuário pagou 10 por 7 itens comuns, deixando 2 Dentes Dourados de Roedor. Android físico ficou fora da validação.

[ADR original no histórico](https://github.com/Softdown-prog/Terrania/blob/4174f315e16c10a178281e0778f8fc358793f7a6/docs/adr/0138-vender-tudo.md).

## 0178

**Retorno visual do combate na caverna.** O alvo selecionado recebe o anel dourado aos pés. A caverna usa os mesmos efeitos da superfície para faíscas, números de dano do monstro e do herói, manchas de gel e magia. O golpe que fere o monstro solicita tremor de 0,25 e o dano recebido pelo herói solicita 0,65. Os efeitos são reiniciados ao entrar e sair.

**Evidência.** Na base `bbf90f56426f52f12fb7eef62beb5392a5b42c5b`, os [seis testes unitários](../tests/monsters/cave-feedback.test.ts) passaram em Node 24. No desktop e no Android emulado, a seleção pela lista de batalha mostrou o anel no slime e o combate desenhou partículas e os números −8 no alvo e −9 no herói. A instrumentação confirmou as chamadas de tremor com as duas forças. A intensidade visual do tremor ficou sem medição pixel a pixel. O Android passou na repetição isolada após um `ECONNRESET` local no carregamento de um bundle.

[ADR original no histórico](https://github.com/Softdown-prog/Terrania/blob/bbf90f56426f52f12fb7eef62beb5392a5b42c5b/docs/adr/0178-caverna-com-o-mesmo-retorno-da-superficie.md).

## 0179

**A montaria espera na entrada de cavernas e torres.** Ao entrar, o herói desmonta; sair vivo devolve a montaria e a energia anterior, mesmo após trocar de andar. Em caso de derrota, o herói renasce a pé, mas continua dono da montaria e da sela. A espera não é salva ao fechar o jogo, não se desenha uma montaria estacionada e a regra não se estende a casas ou lojas.

**Evidência:** revalidado em `9d5bfb3` no Node 24: [6 testes unitários](../tests/mounts/mount-park.test.ts) e 6 cenários Playwright de verificação (3 desktop, 3 Android emulado), sem repetição. O navegador confirmou a cavalgada retomada após descer e subir um andar, a saída viva de uma torre e o renascimento a pé após derrota dentro da caverna.

[ADR original no histórico](https://github.com/Softdown-prog/Terrania/blob/9d5bfb3869ee23bbc3d69df315ab2289baa6ca03/docs/adr/0179-montaria-espera-na-entrada-da-caverna.md).

## 0180

**Aviso dos pontos de coleta nas cavernas.** Ao entrar ou trocar para um andar com pontos, o jogo explica que basta chegar perto dos cogumelos e raízes para colher, que os materiais podem ser vendidos e que brotam novamente. A chegada à gruta de treinamento, que não tem pontos, omite o aviso de coleta.

**Evidência.** Validação em `477b005a3ffd3f711ed02dc36c28ed244f686b46` com Node 24. Os [12 testes unitários](../tests/cave-gathering.test.ts) passaram e confirmaram coleta por proximidade, espaço na bolsa, persistência sem duplicação e renovação após cinco minutos de jogo, longe do herói. Os 4 testes direcionados de Playwright passaram (2 desktop, 2 Android emulado). Em ambos os perfis, o aviso apareceu na entrada da Masmorra das Raízes e na descida ao segundo andar, e ficou ausente na entrada da gruta de treinamento.

[ADR original no histórico](https://github.com/Softdown-prog/Terrania/blob/477b005a3ffd3f711ed02dc36c28ed244f686b46/docs/adr/0180-aviso-dos-pontos-de-coleta-da-caverna.md).
