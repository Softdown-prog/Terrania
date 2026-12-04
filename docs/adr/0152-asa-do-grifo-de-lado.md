# ADR 0152 — A asa do Grifo Sombrio de lado, com penas de verdade

**Estado:** aceito (terceira fatia de "melhorar a aparência das montarias", pedido do dono em 2026-12-03). Muda só o desenho da asa na vista de lado (`darkGriffin.ts`); a altura do cavaleiro, o corpo e as vistas de frente e de costas (ADR 0148) não mudaram.

## Contexto
Na vista de lado, a asa eram nove tiras retas e quase paralelas saindo do pulso, com a mesma largura, e uma pilha de elipses claras por cima que parecia uma espinha dorsal. O resultado lembrava uma persiana, não uma asa de ave de rapina.

## Decisão
A asa (`wing`) passa a ter três camadas de penas, como numa ave de verdade, todas com a mesma pena (`feather`: haste clara no meio, vexilo mais largo em cima, degradê da base à ponta arredondada) posta por `put`:
1. **Secundárias** (6), do antebraço para trás, cada vez mais curtas e mais baixas.
2. **Primárias** (7), da mão, em **leque** (abertura de cerca de 0,7 rad), as de fora para cima e mais longas (32 contra 24).
3. **Coberteiras** (11, em duas fileiras: 6 e 5), redondas e sobrepostas por cima da base das penas de voo; a fileira de cima é menor e mais alta.
4. **Álula** (3 penas pequenas) no pulso, apontando para a frente, e o braço mais fino com um brilho.

As penas são mais largas que o espaço entre elas, então a asa é cheia, com a borda de trás recortada em penas e sem frestas. A asa distante é a mesma asa, mais escura e deslocada. A batida continua: as penas de voo giram um pouco com o tempo e o pulso sobe e desce.

## Fora desta fatia
O Besouro de Carga e as cabeças por espécie. As asas de frente e de costas (`darkGriffinAxial.ts`) mantêm o desenho em tiras, que de frente quase não aparece (as asas sobem abertas para os lados do cavaleiro).

## Verificação
`tests/mounts/griffin-wing.test.ts` (7 testes), que grava posição, ângulo, comprimento e largura de cada pena: 27 penas por asa (6 + 7 + 11 + 3); o leque das primárias (cada uma mais caída que a anterior, abertura entre 0,5 e 1,1 rad, a de fora a mais longa, todas para trás e para cima); secundárias mais curtas que as primárias e mais baixas a cada uma; pontas vizinhas mais perto que a largura da pena (a asa não tem frestas), nas primárias, nas secundárias e nas coberteiras; coberteiras em duas fileiras, a de cima menor e mais alta, ambas curtas diante das primárias; álula para a frente; asa distante igual à próxima, deslocada (−9, −4); a batida move o pulso só em y e gira as penas de voo, não a álula nem as coberteiras. Contrato de arte e testes de montarias sem mudar piso. Teste de mutação (leque fechado ou aberto demais, penas finas, comprimento invertido ou crescente, secundária ou álula a menos, álula virada para trás, coberteiras sem tamanho, largura ou altura de fileira, batida zerada, deslocamento da asa distante): **todos pegos**; um mutante (largura das coberteiras) sobreviveu na primeira rodada e o teste passou a medir a sobreposição delas.
