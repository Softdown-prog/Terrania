# ADR 0157 — A cabeça do Grifo Sombrio: cabeça de águia de perfil

**Estado:** aceito (oitava fatia de "melhorar a aparência das montarias", pedido do dono em 2026-12-03; quarta das "cabeças por espécie"). Muda só a cabeça na vista de lado (`darkGriffin.ts`); a altura do cavaleiro, o corpo, as asas (ADR 0152), a cauda e as vistas de frente e de costas (ADR 0148) não mudaram.

## Contexto
A cabeça era uma bola branca com um bico colado do lado, uma crista de cinco espetos pretos e o pescoço de penas quase todo escondido. Não lembrava uma águia: o bico não nascia do crânio e a crista parecia um pente.

## Decisão
A cabeça passa a ser desenhada de perfil, de trás para a frente:
1. **Cinco penas de crista** (a mesma pena das asas, `put`), saindo do alto da cabeça para cima e para trás, cada uma mais curta e mais deitada que a anterior, que balançam com o tempo.
2. **Crânio afilado** de uma peça só (testa, bochecha, garganta), com uma mancha escura na orelha e **doze penas pequenas em escama** recortadas na forma.
3. **Sobrancelha pesada** em arco acima do olho e **olho dourado de pupila redonda** (a ave de rapina, ao contrário do Lagarto, não tem fenda).
4. **Bico em gancho**: o de cima sai da testa, desce à frente do rosto e a ponta volta para dentro; a **cera** (pequena, alaranjada, no alto do bico) leva a **narina**; o **bico de baixo** abre e fecha com o tempo.
5. **Gola** de quatro penas maiores na garganta, para trás e para baixo.

A cera é pequena e longe do olho de propósito: a primeira versão, maior e amarela, parecia um segundo olho.

Nada novo é exportado: o contrato de arte continua igual.

## Fora desta fatia
As cabeças do Alce, da Cabra, do Cavalo, do Unicórnio e do Hipocampo, as vistas de frente e de costas do besouro e do hipocampo e as diagonais.

## Verificação
`tests/mounts/griffin-head.test.ts` (5 testes, gravador de chamadas do canvas): cinco penas de crista para cima e para trás, mais curtas e mais deitadas a cada pena, que balançam; olho de pupila redonda (não fenda) sob uma sobrancelha em arco que passa acima dele, com traço grosso; bico de cima em gancho (desce mais de 4 e a ponta volta para dentro), cera pequena, no alto do bico e a mais de 6 do olho, e narina; bico de baixo que se mexe; gola de quatro penas para baixo e para trás, cada vez mais curtas; um recorte do crânio e doze penas em escama; pelo menos 270 curvas. Contrato de arte, altura do cavaleiro e testes de montarias sem mudar piso. Teste de mutação (crista com pena a menos, de mesmo tamanho, sem queda, para baixo ou parada; íris achatada ou pupila em fenda; sobrancelha reta, fina ou curta; bico reto, sem gancho ou com ponta para fora; narina menor; cera grande ou longe do bico; boca parada; gola com pena a menos, de mesmo tamanho ou virada; sem recorte ou com escamas a menos): **todos pegos** na primeira rodada.
