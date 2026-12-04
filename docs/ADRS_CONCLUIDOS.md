# ADRs concluídos

A lista de trabalho é [PENDENCIAS.md](PENDENCIAS.md). Este registro lista somente ADRs retirados da pasta ativa após validação. O número não pode ser reutilizado; o texto original continua acessível no histórico do Git.

## 0135

**Painel de missão do alto da tela.** O × esconde só a missão e a preferência sobrevive a recarregar. O painel reaparece pelo menu Opções, ao marcar com ★ ou quando outra missão passa a ser a acompanhada. Concluir sem outra missão não o reabre.

**Evidência:** revalidado em `f801746` no Node 24: 2 casos unitários e 8 de navegador (4 desktop, 4 Android emulado). O teste com Aela confirmou que concluir a Clareira mantém o painel escondido e aceitar A Raiz Velha o restaura. A suíte padrão está em [quest-panel-close.test.ts](../tests/quest-panel-close.test.ts) e [quest-panel-close.spec.ts](../tests/browser/quest-panel-close.spec.ts).

[ADR original no histórico](https://github.com/Softdown-prog/Terrania/blob/f801746ffeb3e300eea3b758c3dc702a477741ee/docs/adr/0135-fechar-o-painel-de-missao.md).

## 0179

**A montaria espera na entrada de cavernas e torres.** Ao entrar, o herói desmonta; sair vivo devolve a montaria e a energia anterior, mesmo após trocar de andar. Em caso de derrota, o herói renasce a pé, mas continua dono da montaria e da sela. A espera não é salva ao fechar o jogo, não se desenha uma montaria estacionada e a regra não se estende a casas ou lojas.

**Evidência:** revalidado em `9d5bfb3` no Node 24: [6 testes unitários](../tests/mounts/mount-park.test.ts) e 6 cenários Playwright de verificação (3 desktop, 3 Android emulado), sem repetição. O navegador confirmou a cavalgada retomada após descer e subir um andar, a saída viva de uma torre e o renascimento a pé após derrota dentro da caverna.

[ADR original no histórico](https://github.com/Softdown-prog/Terrania/blob/9d5bfb3869ee23bbc3d69df315ab2289baa6ca03/docs/adr/0179-montaria-espera-na-entrada-da-caverna.md).
