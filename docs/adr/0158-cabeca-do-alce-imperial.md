# ADR 0158 — A cabeça do Alce Imperial: rosto de cervo de perfil

**Estado:** aceito (nona fatia de "melhorar a aparência das montarias", pedido do dono em 2026-12-03; quinta das "cabeças por espécie"). Muda só a cabeça e a galhada na vista de lado (`imperialElk.ts`); o pescoço, o papo de pelo, o corpo, as pernas, a cauda e as vistas de frente e de costas (ADR 0146) não mudaram, nem a altura do cavaleiro.

## Contexto
A cabeça era uma gota lisa com um olho e um nariz redondo, uma única orelha e uma galhada de duas hastes finas com três pontas soltas. Parecia um cavalo magro com chifres colados: sem testa, sem focinho, sem boca e sem o ar de cervo.

## Decisão
A cabeça é desenhada em três peças, de trás para a frente (`antlers`, `ear`, `head`, funções locais do mesmo arquivo):
1. **Galhada** de dois lados (o de trás mais escuro): haste curva com **quatro pontas** (a da testa aponta para a frente e fica baixa; as outras sobem, e a de cima vira para trás) e uma **coroa de duas pontas** no alto; as **doze pontas** ganham uma tampa clara e a haste tem um fio de brilho de veludo.
2. **Duas orelhas** de folha longa e pontuda: a de trás mais escura, a da frente mais comprida, com forro dourado e pelos claros. A da frente **treme de vez em quando** (e a de trás acompanha mais pouco).
3. **Rosto** de uma peça só: testa abaulada que desce num focinho comprido, recortado por um **degradê claro** que escurece na ponta; **focinheira escura inclinada** com brilho, **boca fina** que não sobe nas pontas (a primeira versão sorria); **sobrancelha** fina, **olho** com contorno, íris dourada, pupila alta e pálpebra arqueada; **glândula escura** sob o olho; e **quatro tufos** de pelo na bochecha, cada um mais baixo que o anterior, que balançam.

A sobrancelha da primeira versão era grossa e deixava o alce bravo; ficou fina.

Nada novo é exportado: o contrato de arte continua igual.

## Fora desta fatia
As cabeças da Cabra da Montanha, do Cavalo de Batalha, do Unicórnio e do Hipocampo, as vistas de frente e de costas do besouro e do hipocampo e as diagonais.

## Verificação
`tests/mounts/imperial-elk-head.test.ts` (9 testes, gravador de chamadas do canvas com pilha de `translate`): duas hastes curvas com quatro pontas cada (a da testa para a frente e baixa, as outras mais altas a cada uma, a de cima para trás); coroa de duas pontas e doze tampas claras; lado de trás mais escuro e fio de brilho fino; duas orelhas (a de trás mais escura e mais curta, forro interno, pelos claros); tremor das orelhas só na hora certa (0,16 e 1,4 vezes isso; paradas fora dela); testa que sobe, focinho até a frente, um recorte e o degradê do focinho; focinheira na ponta, inclinada, com brilho; boca fina que não sobe e vai até debaixo do olho; olho de três camadas (contorno escuro, íris dourada, pupila alta e escura), sobrancelha acima, pálpebra e glândula; quatro tufos que descem e balançam, com cores alternadas. Contrato de arte, altura do cavaleiro e testes de montarias sem mudar piso. Teste de mutação (49 mutações: hastes retas ou curtas, ponta da testa para trás, pontas mais baixas, coroa curta, tampas trocadas, lado de trás igual ao da frente, brilho grosso, orelhas iguais, sem tremor, tremor igual nas duas, focinho curto, sem recorte, focinheira pequena, reta ou fora do lugar, boca grossa, curva ou curta, sobrancelha grossa ou para baixo, olho de cor errada, pupila baixa, pálpebra e glândula curtas, tufos a menos, parados, de mesmo tamanho ou da mesma cor): **todas pegas**; duas sobreviveram na primeira rodada (a cor do contorno e da íris do olho), e ganharam uma verificação das três camadas.
