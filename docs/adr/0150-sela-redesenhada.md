# ADR 0150 — A sela das montarias redesenhada

**Estado:** aceito (primeira fatia de "melhorar a aparência das montarias", pedido do dono em 2026-12-03). Muda só o desenho da sela comum do [ADR 0091](0091-kit-de-anatomia-das-montarias.md); a altura do cavaleiro e o centro da sela continuam iguais.

## Contexto
A sela comum aparece em nove das dez montarias (as sete de quatro patas, o Lagarto das Areias e o Hipocampo das Marés). Vista de perto, ela parecia uma caixa: uma manta retangular, um assento baixo e uma tira. Por ser uma peça só, melhorá-la melhora nove montarias de uma vez.

## Decisão
1. **Manta recortada** na cor de destaque da montaria: borda de baixo em ondas, **galão claro** com pesponto rente à borda, a sombra que o assento faz sobre o pano e um **losango bordado** no canto de trás.
2. **Aba de couro** (que protege a perna do cavaleiro) por cima da manta, com a borda costurada.
3. **Assento** com **patilha** alta atrás e **arção** ainda mais alto na frente, com uma cabeça de latão; o brilho do couro gasto no meio e a costura tracejada.
4. **Loro e estribo de ferro.** O estribo fica à **mesma distância abaixo do lombo em toda montaria funda o bastante**, porque a perna do cavaleiro é a mesma em todas: o pé dele cai no estribo. Nas montarias de corpo raso (Leão do Fogo, Cabra da Montanha) o estribo sobe para não passar da barriga.
5. **Cilha** à frente da aba, descendo até a barriga de cada espécie, com fivela de latão retangular.
6. As camadas vão de baixo para cima (manta, aba, cilha, assento, estribo), e a sela desfaz no fim o que mudou no pincel (`save`/`restore`), para nada vazar no resto do desenho.

`riderLiftFor` e `saddleCenterX` não mudaram; os testes que as fixam continuam valendo.

## Fora desta fatia
As próximas fatias da aparência das montarias: pernas sem as linhas que cortam o tronco e cascos e patas melhores, a asa de lado do Grifo Sombrio, o Besouro de Carga e as cabeças por espécie. A sela das vistas de frente e de costas (ADR 0144 a 0149) é própria de cada desenho e não mudou.

## Verificação
`tests/mounts/saddle.test.ts` (6 testes): estribo à mesma altura abaixo do lombo em cinco montarias e nunca abaixo da barriga; estribo perto do centro da sela; cilha até a barriga de cada espécie; arção mais alto que a patilha, com a cabeça de latão no topo; ordem das camadas; `save`/`restore` e tracejados desligados. A peça "montaria: sela comum" continua no contrato de arte (categoria prop). Teste de mutação (altura e posição do estribo, fim da cilha, arção baixo, patilha alta, cabeça do arção atrás, troca da ordem das camadas, peças removidas, cor do ferro, `restore` e tracejado esquecidos): **todos pegos**. Um primeiro mutante (arção baixo) sobreviveu porque o teste contava os pontos de controle da curva; o teste passou a medir só os pontos por onde a curva passa.
