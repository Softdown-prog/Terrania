# ADRs concluídos

A lista de trabalho é [PENDENCIAS.md](PENDENCIAS.md). Este registro lista somente ADRs retirados da pasta ativa após validação. O número não pode ser reutilizado; o texto original continua acessível no histórico do Git.

## 0135

**Painel de missão do alto da tela.** O × esconde só a missão e a preferência sobrevive a recarregar. O painel reaparece pelo menu Opções, ao marcar com ★ ou quando outra missão passa a ser a acompanhada. Concluir sem outra missão não o reabre.

**Evidência:** revalidado em `f801746` no Node 24: 2 casos unitários e 8 de navegador (4 desktop, 4 Android emulado). O teste com Aela confirmou que concluir a Clareira mantém o painel escondido e aceitar A Raiz Velha o restaura. A suíte padrão está em [quest-panel-close.test.ts](../tests/quest-panel-close.test.ts) e [quest-panel-close.spec.ts](../tests/browser/quest-panel-close.spec.ts).

[ADR original no histórico](https://github.com/Softdown-prog/Terrania/blob/f801746ffeb3e300eea3b758c3dc702a477741ee/docs/adr/0135-fechar-o-painel-de-missao.md).
