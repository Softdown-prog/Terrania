# ADR 0162 — O arreio e o rosto do Cavalo de Batalha

**Estado:** aceito (décima terceira fatia de "melhorar a aparência das montarias", pedido do dono em 2026-12-03; última das "cabeças por espécie"). Muda só a cabeça de cavalo compartilhada (`equineHead.ts`), na vista de lado: o arreio do Cavalo de Batalha e dois detalhes do rosto que valem também para o Unicórnio de Prata (ADR 0160). O corpo, as pernas, a crina, a cauda, a sela e as vistas de frente e de costas (ADR 0144) não mudaram, nem a altura do cavaleiro.

## Contexto
A cabeça do Cavalo já era boa, com crânio, focinho, orelhas e olho bem feitos. O defeito era o arreio: uma única correia grossa ia da nuca até o canto da boca **passando por cima do olho**, e uma bolinha dourada no meio da bochecha não prendia nada. Parecia uma faixa colada no rosto.

## Decisão
O arreio é refeito como couro de verdade, cada correia desenhada em duas passadas (contorno escuro e couro por cima):
1. **Cabeçada:** desce da nuca por **trás do olho** e vai até a argola do freio no canto da boca (um teste amostra a curva inteira e confere que nenhum ponto cai sobre o olho).
2. **Testeira:** cruza a testa em arco, acima do olho.
3. **Focinheira:** dá a volta no focinho, da ponte do nariz ao queixo.
4. **Argola do freio** dourada, com contorno, e **duas fivelas douradas** com brilho (na junção da testeira com a cabeçada e na bochecha).

O rosto, para o Cavalo e o Unicórnio, ganha um **osso da mandíbula** (traço fino e redondo da bochecha ao queixo) e uma **asa da narina**. O olho, as orelhas e o resto não mudaram (os cílios do Unicórnio dependem da pálpebra, que ficou onde estava). O Unicórnio **não leva arreio**: um teste garante que ele não ganhou nenhuma correia, argola ou fivela.

Nada novo é exportado: o contrato de arte continua igual.

## Fora desta fatia
As vistas de frente e de costas do Besouro de Carga e do Hipocampo e as diagonais. Com esta fatia fecham-se as cabeças das dez espécies.

## Verificação
`tests/mounts/warhorse-head.test.ts` (6 testes, gravador de chamadas do canvas com pilha de `translate`): a cabeçada nunca passa sobre o olho (40 pontos da curva contra a elipse do olho com folga) e, na altura do olho, fica inteira atrás dele, terminando na argola; testeira arqueada que acaba acima do olho; focinheira de cima a baixo perto da ponta; as três larguras e as duas passadas de cada correia; argola dourada com contorno e duas fivelas com brilho; Unicórnio sem nenhuma peça de arreio; osso da mandíbula e asa da narina nos dois, em traço fino. Contrato de arte, altura do cavaleiro e testes de montarias (inclusive os do Unicórnio) sem mudar piso. Teste de mutação (28 mutações: cabeçada de volta sobre o olho, que termina longe do freio ou que sobe mais, correias grossas, finas ou fora do lugar, testeira reta ou baixa, contorno fino, couro da cor do contorno, argola maior, deslocada ou sem ouro, fivelas pequenas ou fora do lugar, brilho deslocado, arreio no Unicórnio ou sumido do Cavalo, mandíbula curta, deslocada ou grossa, asa da narina para baixo ou comprida): **todas pegas**.
