# ADR 0245 — Montarias 3D: piloto e contrato de oito direções

**Estado:** conversão autorizada pelo dono em 2026-12-06; prévia equina 002 e
encaixe aceitos com “Ok vamos lá”. Integração exige validação no jogo.
Branch dedicada `feat/mounts-3d-pilot`, empilhada na entrega do Oeste, pronta
para revisão com os checks concluídos. Nenhuma dessas branches foi mesclada.

O pedido amplia às dez montarias a autorização de pré-renderização. A decisão
anterior de manter montarias procedurais descreve o estado anterior; o herói e
o equipamento continuam procedurais. Não altera engine, save, quests, habilidades,
domesticação, montarias disponíveis nem rede.

O formato 8×4 dos monstros não preserva a animação montada: as dez montarias já
têm oito orientações (incluindo diagonais) e o cavaleiro usa doze fases de passada.
Adota-se um plano candidato 13×8, repouso próprio mais doze fases, com oito giros
reais e sem espelhamento. Testes ligam o plano de render ao seletor puro do jogo.

O Cavalo de Batalha é o piloto para conferir escala, câmera/luz do kit único,
soquete do assento, estribos, rédeas e a composição com `renderHero`. Modelagem
derivada de receita de quadrúpede existente; fonte e receita individuais. Medidas
do painter real guardadas por montaria. Não confundir prévia de 16 amostras com
folha final de 64 amostras, nem prancha estática com gameplay.

O preflight mede 104 poses; a prévia inicial renderiza oito repousos e quatro
fases laterais. O orçamento definitivo exige medida do piloto e justificativa
antes de admissão. Preservar pisos e reserva procedural; não ampliar a lista de
exceções de imagens. O loader central continuará responsável pelos PNGs.

Depois da aprovação visual, validar o passo, repouso, aceleração/parada, bob e
encaixe do herói em desktop/Android e carimbar a receita. As outras nove usam
o método homologado, com aceites individuais. Nenhuma promove automaticamente.
Guia e estado em [MONTARIAS_3D.md](../MONTARIAS_3D.md). Sem merge/deploy autorizado.

## Execução e admissão do piloto

O final integral do CH, run `47609372007`, atingiu 1200 s após salvar 75 dos
104 frames. A falha foi preservada; esses frames sem checkpoint de produtor
não foram promovidos ou tratados como cache. O mesmo final passa a quatro
partes de duas vistas/26 frames, no máximo duas em paralelo. Cada container
mantém dois CPUs, 1536 MiB e 1200 s; não se reduzem as 64 amostras, a célula
224, os 2 px/unidade, as cores ou as fases. O custo total das quatro partes
é maior que uma janela de 1200 s; o limite continua sendo por container,
com até quatro CPUs/3072 MiB entre os dois workers simultâneos.

O coletor só empacota depois de validar as quatro partes completas: mesmos
insumos aceitos e código, 104 nomes/poses sem repetição, hashes, geometria e
soquetes. Checkpoint de parte não é folha e não autoriza publicação.

Admissão própria em `scripts/sprites3d/mounts/budgets/warhorse.json`: PNG até
3.000.000 bytes e RGBA decodificado até 20.873.216 bytes (2912×1792×4), um
`drawImage` por animal. O atlas contém 104 células, contra 32 dos monstros;
essa verba preserva RGBA e os detalhes aceitos, sem quantização de cores.
Os limites de monstros, JS e chunks não mudam. O peso efetivo é registrado
no carimbo e na proveniência antes da admissão, não inferido do teto.

O loader central carrega apenas espécies desenhadas, com LRU próprio de dois
atlas e até duas cargas simultâneas. São no máximo 41.746.432 bytes de RGBA
dos dois atlas equinos nas referências retidas; isso não mede o pico físico
de memória da GPU/browser. Ao sair do jogo, libera referências e invalida
callbacks antigos. Falha ou dimensões incompatíveis mantêm o painter e seu
assento antigos, sem repetir requisição a cada quadro.

Na passada, corrige-se somente a diferença entre o bob gravado a `moving=1`
e o bob atual do cavaleiro. Pernas têm doze poses de passada e repouso
próprio; a amplitude das pernas em movimento parcial não é reconstruída
continuamente. A correção vertical do corpo completo é de até 1,1 unidade;
o contato dos cascos e a transição são revisados nas capturas reais.

## Número reservado após a conciliação

A main a68b053a publicou os ícones de monstro sob ADR 0242 e o Centro sob
0241. Esta decisão de montarias passa a 0244; o Oeste usa 0243. A receita de
autoria do cavalo aceita no CH continua byte a byte com seu metadado histórico
0242. Na cópia carimbada do jogo, `adr` aponta para 0244 e `authoring.sourceAdr`
guarda 0242; ao conferir o hash da autoria, o teste recompõe esse campo original.
Nenhuma geometria, material, pose, PNG, aceite ou hash aprovado foi alterado.

## Conciliação com main 675b3f4c

A árvore verde já publicada usa 0243. O Oeste fica em 0244 e esta decisão
em 0245. Autoria histórica equina 0242 e caprina 0244 permanece imutável no CH;
a cópia carimbada aponta ao ADR atual por `authoring.gameAdr`, preservando o
metadado original em `authoring.sourceAdr`. Não há mudança de render ou PNG.
