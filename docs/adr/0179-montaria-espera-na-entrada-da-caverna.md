# ADR 0179 — A montaria espera na entrada da caverna e o herói volta montado

**Estado:** aceito (relato do dono em 2026-12-04: "as montarias não entram em torres e cavernas, mas se você entra em uma caverna a montaria desaparece; o ideal seria descer antes e a montaria esperar lá fora até o herói voltar").

## O que se achou
Ao entrar numa caverna ou torre, `Game.enterCave` chamava `mounts.dismount()`: o herói descia da montaria sem aviso e a montaria só podia ser montada de novo **perto de um estábulo** (`MountStable.mount` exige a distância). Ao sair da caverna, longe do estábulo, o herói ficava a pé e a montaria "tinha sumido".

## Decisão
1. `MountStable.park()` desmonta e devolve quem era e com quanta energia (`ParkedMount`); `MountStable.unpark()` monta de novo **onde quer que o herói esteja**, com a energia de antes (entre 1 e o máximo da montaria), só se a montaria ainda é dele, tem sela e não há outra montada.
2. `Game.enterCave` estaciona a montaria e a mensagem passa a dizer "Você desmontou: sua montaria espera aqui fora."; `Game.leaveCave` monta de novo se o herói **saiu vivo** e avisa "Sua montaria esperava: você montou de novo."; quem morre na caverna volta a pé (renasce pelo caminho de sempre). Trocar de andar não mexe nisso (a montaria continua esperando).
3. A montaria estacionada não é desenhada na entrada enquanto o herói está dentro (a superfície não é pintada na caverna); ao sair, ele já aparece montado.

## Fora desta fatia
Mostrar a montaria parada ao lado da entrada quando o herói chega a pé de longe; o mesmo para interiores de prédios (casas e lojas, hoje o herói não entra montado); e guardar a montaria estacionada no save (se o jogo for fechado dentro da caverna, ao voltar o herói fica a pé, como antes).

## Verificação
`tests/mounts/mount-park.test.ts` (6 testes): estacionar desmonta e guarda quem era e a energia; sem montaria montada não há o que estacionar; montar de novo devolve montaria e energia sem precisar do estábulo; a energia fica entre 1 e o máximo mesmo com número estranho (0, negativo, acima do máximo, NaN, infinito); não monta se já há outra montada, se a montaria não é do herói ou sem sela; e a ligação do jogo (entrar estaciona e avisa, sair vivo remonta e avisa, a descida automática sem volta acabou). Teste de mutação automático no arquivo (57 variações): nenhuma das linhas novas sobreviveu.
