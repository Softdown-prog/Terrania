# ADR 0155 — A cabeça do Leão de Fogo: rosto de perfil e juba de chamas curvas

**Estado:** aceito (sexta fatia de "melhorar a aparência das montarias", pedido do dono em 2026-12-03; segunda das "cabeças por espécie"). Muda só a cabeça e a juba na vista de lado (`fireLion.ts`); a altura do cavaleiro, o corpo, a cauda e as vistas de frente e de costas (ADR 0148) não mudaram.

## Contexto
O rosto era um círculo visto **de frente** (dois olhos lado a lado, duas orelhas em cima) colado num corpo visto **de lado**, com o focinho como uma elipse por cima. A juba eram dois anéis de triângulos simétricos, que lembravam papel recortado.

## Decisão
1. **Rosto de perfil**, olhando para a frente: duas orelhas redondas (a de trás mais escura, com miolo alaranjado), testa, focinho que desce até um **nariz escuro** na ponta, boca fechada com **uma presa** à mostra, três bigodes em leque, pintas dos bigodes, rugas na testa e brilho no osso do nariz.
2. **Um só olho** de brasa (íris dourada, pupila em fenda, brilho) inclinado para o nariz, sob uma **sobrancelha brava** que desce em direção a ele.
3. **Seis tufos de fogo** na bochecha e no queixo, de tamanhos diferentes, que balançam com o tempo.
4. **Juba**: as 44 chamas (2 camadas de 22) passam a ter **ponta curva** que se mexe (cada uma com a sua curva), e um **miolo escuro** preenche o espaço atrás da cabeça, sem buraco.

Nada novo é exportado: o contrato de arte continua igual.

## Fora desta fatia
As cabeças das outras espécies (Urso das Cavernas, Grifo, Alce, Cabra, Hipocampo), as vistas de frente e de costas do besouro e do hipocampo e as diagonais.

## Verificação
`tests/mounts/fire-lion-head.test.ts` (5 testes, gravador de chamadas do canvas): um olho (íris e pupila em fenda) e duas orelhas redondas no alto da nuca; contorno que cresce da testa à ponta do focinho; nariz, presa e três bigodes em leque; sobrancelha que desce e olho abaixo dela, inclinado; seis tufos que balançam e têm comprimentos variados; 44 chamas com curvas diferentes que mexem com o tempo; miolo pintado; pelo menos 120 curvas. Contrato de arte, altura do cavaleiro e testes de montarias sem mudar piso. Teste de mutação (orelha pequena ou a menos ou a mais, olho achatado ou de pupila redonda, olho sem inclinação ou fora do lugar, sobrancelha sem descida, presa para cima, bigodes sem leque ou a menos, tufos a menos, parados ou do mesmo tamanho, chamas retas, sem curva própria ou a menos, miolo sem pintura ou sem tamanho, nariz fora do lugar, focinho recolhido): **todos pegos**; na primeira rodada sobreviveram o comprimento variado dos tufos, o miolo pintado e o contorno do focinho, e os testes passaram a medir os três.
