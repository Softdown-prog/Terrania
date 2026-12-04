# ADR 0161 — A cabeça do Hipocampo das Marés: focinho de cavalo com nadadeiras

**Estado:** aceito (décima segunda fatia de "melhorar a aparência das montarias", pedido do dono em 2026-12-03; oitava das "cabeças por espécie"). Muda só a cabeça na vista de lado (`tidalHippocampus.ts`); o pescoço, a crina, as guelras da base do pescoço, o corpo escamado, as nadadeiras do dorso e do peito, a cauda enrolada, a sela e as bolhas não mudaram, nem a altura do cavaleiro.

## Contexto
A cabeça era uma gota de cavalo com cinco espinhos soltos na testa, sem orelha nem nadadeira, sem narinas de verdade e sem nada que dissesse "criatura do mar": o resto do corpo tinha escamas, guelras e nadadeiras, e a cabeça parecia de outro bicho.

## Decisão
A cabeça passa a ser desenhada em quatro partes, de trás para a frente (`finEars`, `crest`, e o rosto em `head`):
1. **Duas nadadeiras-orelha**: folhas de membrana com quatro raios cada, saindo da nuca para trás; a de trás menor (85%) e mais escura; ondulam devagar.
2. **Crista de nadadeira**: cinco raios ligados por membrana de borda recortada, pontas em duas alturas alternadas, com um fio de brilho por raio, balançando com o tempo — no lugar da franja de espinhos soltos.
3. **Rosto**: focinho comprido de **ponta arredondada**, recortado num só contorno; **oito escamas** em duas fileiras na bochecha; **opérculo** (a tampa da guelra) em duas curvas atrás do olho; **duas narinas** (a da frente maior); **boca fina** da bochecha à ponta; **dois bigodes** de cores diferentes que balançam sob o queixo (o de trás mais comprido).
4. **Olho** grande com contorno escuro, íris, pupila alta, **sobrancelha** acima e **pálpebra** arqueada.

Nada novo é exportado: o contrato de arte continua igual.

## Fora desta fatia
A cabeça do Cavalo de Batalha (e, com ela, a parte compartilhada de `equineHead.ts`), as vistas de frente e de costas do besouro e do hipocampo e as diagonais.

## Verificação
`tests/mounts/hippocampus-head.test.ts` (6 testes, gravador de chamadas do canvas com pilha de `translate`): testa que sobe e focinho que termina à frente em curva, um recorte, oito escamas em duas fileiras espaçadas por 3,2; crista de cinco curvas seguidas com pontas no alto e em alturas alternadas, borda entre as pontas, cinco raios saindo da base e indo até cada ponta, e que balança; duas nadadeiras-orelha (85% e 100%, cores diferentes, saindo da nuca, uma atrás da outra, quatro raios cada) que ondulam; duas curvas de opérculo que terminam atrás do olho; duas narinas, boca da bochecha à ponta, dois bigodes de cores diferentes que pendem abaixo do queixo e balançam; olho de três camadas com pupila alta, sobrancelha acima e pálpebra arqueada. Contrato de arte, altura do cavaleiro e testes de montarias sem mudar piso. Teste de mutação (43 mutações: testa chata, focinho curto ou pontudo, sem recorte, escamas a menos, juntas ou grandes, crista com raio a menos, parada, de uma só altura ou invertida, borda sem recorte, raios grossos ou fora do lugar, orelhas do mesmo tamanho, da mesma cor, trocadas, fora da nuca ou paradas, opérculo duplicado, deslocado ou comprido, narinas pequenas ou fora do lugar, boca grossa ou curta, bigodes a menos, parados, da mesma cor ou curtos, sobrancelha grossa ou baixa, olho de cor errada, pupila baixa, pálpebra reta ou grossa): **todas pegas**; uma sobreviveu na primeira rodada (a base dos raios da crista) e ganhou a posição exata de cada raio.
