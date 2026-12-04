# ADR 0151 — Pernas numa peça só, cascos e patas novos

**Estado:** aceito (segunda fatia de "melhorar a aparência das montarias", pedido do dono em 2026-12-03). Muda o desenho da perna do kit de anatomia do [ADR 0091](0091-kit-de-anatomia-das-montarias.md); a cinemática (onde ficam o joelho e o pé em cada ponto da passada) não mudou.

## Contexto
A perna era desenhada em pedaços: o osso de cima com o seu contorno reto, uma bola no joelho, o osso de baixo com outro contorno e o pé. De perto, isso parecia perna de robô: as emendas apareciam no joelho, e o contorno do osso de cima começava no quadril, **riscando a barriga e o flanco** do animal com linhas escuras. As patas eram um disco achatado com listras brancas. O mesmo kit desenha as pernas das sete montarias de quatro patas, do Lagarto das Areias e do lobo, do javali e do rato do Centro.

## Decisão
1. **Silhueta numa peça só** (`legOutline` em `limbs.ts`): os dois lados da perna vão do quadril ao joelho e do joelho ao tornozelo como curvas suaves, passando pelas larguras de cada junta, com a coxa e a canela um pouco cheias no meio. A perna é preenchida de uma vez, com um degradê só; não há mais a bola do joelho nem emenda entre os ossos (o brilho do joelho e o boleto continuam).
2. **O contorno some dentro do tronco**: o traço das laterais é um degradê que começa transparente no quadril e fica firme a partir de `LEG_OUTLINE_FADE` (45 %) da coxa, onde a perna sai do corpo. A barriga e o flanco ficam limpos.
3. **Casco** com a parede reta atrás e a **pinça arredondada na frente**, a sola escura no chão, o brilho da parede e a **coroa de pelo** clara onde a perna encontra o casco. O casco fendido (cabra, alce, javali) tem as duas unhas.
4. **Pata** de felino, urso, grifo, lobo e rato: calcanhar atrás, **três dedos redondos** apoiados no chão, as divisões entre eles e **garras curtas** cor de marfim (na sombra, do lado distante).

A pata de inseto (`claw`) não mudou.

## Fora desta fatia
A asa de lado do Grifo Sombrio, o Besouro de Carga e as cabeças por espécie. As pernas das vistas de frente e de costas (`drawAxialLeg`, ADR 0144) são outra peça e não mudaram.

## Verificação
`tests/mounts/legs.test.ts` (5 testes): a silhueta passa pelo quadril, joelho e tornozelo com a largura de cada um em toda a passada, com a coxa cheia; nenhum traço escuro dentro do tronco e o degradê do contorno começa no quadril e termina no meio da coxa; a perna é preenchida uma vez, sem bola no joelho; o casco aponta para a frente e tem a coroa (e duas unhas no fendido); a pata tem três dedos com três garras, na sombra do lado distante. Os testes de anatomia das montarias e das criaturas do Centro e o contrato de arte continuam passando sem mudar piso. Teste de mutação (contorno sem sumiço, sumiço zerado ou invertido, coxa sem volume, casco virado para trás, sem coroa, dois dedos, garras sem sombra, bola do joelho de volta, tornozelo, larguras, uma unha só, um lado só do contorno): **todos pegos**.
