# ADR 0160 — O chifre e os cílios do Unicórnio de Prata

**Estado:** aceito (décima primeira fatia de "melhorar a aparência das montarias", pedido do dono em 2026-12-03; sétima das "cabeças por espécie"). Muda só o chifre e acrescenta cílios na vista de lado (`silverUnicorn.ts`). A cabeça de cavalo em si (crânio, focinho, orelhas, olho) é a do Cavalo de Batalha (`equineHead.ts`), já boa, e **não mudou**; o corpo, as pernas, a crina, a cauda e as vistas de frente e de costas (ADR 0146) também não.

## Contexto
O que faltava de "unicórnio" estava no chifre: era um triângulo reto com seis riscos paralelos, colado na testa, sem espiral, sem raiz e sem brilho. O resto do rosto já era o de cavalo bem desenhado, compartilhado com o Cavalo de Batalha. Mexer na cabeça compartilhada mudaria o Cavalo, que fica por último nesta lista.

## Decisão
Três peças locais do mesmo arquivo (`horn`, `lashes`, e a chamada na ordem certa):
1. **Chifre espiralado:** um cone de contorno próprio (22 pontos) que afina em toda a altura, de 3,15 de meia largura na base até uma ponta de agulha, 23 de comprimento, **entortando de leve para trás**; **oito sulcos em diagonal** (cada um sobe da esquerda para a direita, mais alto e mais curto que o anterior) formam a espiral, cada um com um fio de luz ao lado; um **aro dourado** na raiz, mais largo que o chifre, com brilho; e um **halo na ponta que pulsa** com o tempo.
2. **Cílios:** três fios curtos no canto de cima do olho, para cima e para a frente (o do meio o mais longo), que **somem quando o olho pisca** — no mesmo instante em que o cavalo pisca.

Uma terceira ideia, um topete de seda caindo sobre a testa, foi feita e **retirada**: em duas tentativas ela se fundia numa barra única sobre o nariz e parecia um freio.

Nada novo é exportado: o contrato de arte continua igual.

## Fora desta fatia
As cabeças do Cavalo de Batalha (e portanto da parte compartilhada) e do Hipocampo, as vistas de frente e de costas do besouro e do hipocampo e as diagonais.

## Verificação
`tests/mounts/silver-unicorn-head.test.ts` (5 testes, gravador de chamadas do canvas com pilha de `translate` e cores do degradê): contorno de 22 pontos, raiz de 6,3 de largura e ponta abaixo de 0,6, comprimento 23, entortando para trás com curva suave e afinando em toda a altura; oito sulcos que sobem da esquerda para a direita, cada um mais alto e mais curto, e oito fios de luz; aro dourado mais largo que a base, com brilho; halo de raio 6 na ponta, pintado, pulsando entre 0,6 e 0,9; três cílios para cima e para a frente, espalhados, o do meio o mais longo, e nenhum quando o olho pisca. Contrato de arte, altura do cavaleiro e testes de montarias sem mudar piso (o Cavalo de Batalha é testado à parte e não foi tocado). Teste de mutação (28 mutações: chifre reto, mais curvo, mais curto, mais grosso ou sem afinar, contorno com menos pontos, sulcos a menos, juntos, para o lado errado ou parados, risco grosso ou fio grosso, aro estreito ou sem cor, halo menor, parado, fraco ou fora da ponta, cílios que não somem no piscar, a menos, iguais, para trás, para baixo, grossos ou longe do olho): **todas pegas**; uma sobreviveu na primeira rodada (a força do halo) e ganhou limites exatos.
