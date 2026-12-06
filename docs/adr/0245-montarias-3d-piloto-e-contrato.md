# ADR 0245 — Montarias 3D: piloto e contrato de oito direções

**Estado:** conversão autorizada pelo dono em 2026-12-06; prévia equina 002 e
encaixe aceitos com “Ok vamos lá”; prévias caprina e do Alce aceitas com
“Aprovo o visual”. Finais completos e íntegros, integração em revisão na
branch `feat/mounts-3d-elk-followup`, sobre a main `28120c50`, no PR #173.
O #160 foi mesclado externamente na antiga base do Oeste; não levou as
montarias à main. Conferir os checks do head atual antes de integrar.
Nenhum merge ou deploy foi realizado nesta continuação.

O pedido amplia às dez montarias a autorização de pré-renderização. A decisão
anterior de manter montarias procedurais descreve o estado anterior. O piloto
preserva a pose montada procedural; as folhas novas de heróis a pé chegaram
depois, conforme a conciliação abaixo. Não altera engine, save, quests, habilidades,
domesticação, montarias disponíveis nem rede.

O formato 8×4 dos monstros não preserva a animação montada: as dez montarias já
têm oito orientações (incluindo diagonais) e o cavaleiro usa doze fases de passada.
Adota-se o plano 13×8, repouso próprio mais doze fases, com oito giros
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

## Compatibilidade da autoria aceita e da main

A árvore verde já publicada usa 0243. O Oeste fica em 0244 e esta decisão
em 0245. Autoria histórica equina 0242 e caprina 0244 permanece imutável no CH;
a cópia carimbada aponta ao ADR atual por `authoring.gameAdr`, preservando o
metadado original em `authoring.sourceAdr`. Não há mudança de render ou PNG.

## Admissão do Bode Montanhês Gigante

Run `47674579106`: quatro partes e coletor aprovados, 104 quadros a 64
amostras, 576×576 por quadro, célula final 192 a 2 px/unidade. Folha RGBA
2496×1536, 1359381 bytes PNG e 15335424 bytes decodificados, preservando
pelagem, chifres, materiais e cores aceitos. Doze fases distintas por vista.

`budgets/mountain-goat.json` conserva o teto PNG do piloto (3000000 bytes) e
limita RGBA a 15335424 bytes, sem elevar limites de monstros, JS ou chunks.
O par cavalo+bode soma 36208640 bytes RGBA teóricos nas referências de imagens;
não é medida de RSS/GPU. O loader conserva o teto de duas imagens e a reserva.
Os insumos, frames, quatro recibos, anatomia, assento e atlas foram verificados
independentemente antes de registrar o Bode no jogo.

Heróis novos informados pelo dono ainda não foram recebidos. Os testes atuais
não os certificam: a revisão deve incluir cada aparência nas oito direções,
repouso e caminhada, verificando sela, mãos, pernas e sobreposição.

O HUD da montaria em paisagem baixa fica no rodapé entre os controles, sem
encobrir o personagem. A captura revelou a sobreposição antes ignorada pelo
teste; a regressão de retângulos falhou antes do CSS e passou nos quatro
casos cavalo/bode e desktop/Android. Nenhuma regra do motor foi alterada.

## Admissão do Alce Imperial

Prévia aceita pelo dono com “Aprovo o visual”; recibo individual preso à fonte
e às pranchas. Final `47682521952`, fonte CH `64549e2c0fb93160927929649c9263ce65750b3f`:
quatro partes e coletor aprovados, 104 renders a 64 amostras e 768×768.
Célula 256, 2 px/unidade, atlas RGBA 3328×2048, 1834226 bytes PNG e
27262976 bytes RGBA. Sem reduzir cores, fases ou acabamento aceitos.

`budgets/imperial-elk.json` conserva PNG até 3000000 bytes e limita RGBA à
célula própria. O maior par atual (Alce+Cavalo) soma **48136192 bytes RGBA**
nas duas referências retidas pelo LRU; substitui a estimativa equina anterior.
Até duas cargas em voo podem elevar o pico transitório. Esses números não
medem RSS/GPU nem certificam celular físico. Limites de monstros, JS e chunks
permanecem iguais. Fontes fixadas, 104 frames, quatro recibos, anatomia, assento
e pixels foram conferidos antes do registro; falha mantém o painter antigo.

68 casos de navegador passaram nas três montarias e estábulo, com controles
reais e seis verificações de paisagem; 102 capturas originais com hashes.
Herói disponível: Cavaleiro. Novos heróis permanecem sem certificação.

## Conciliação posterior com os heróis da main

Os pacotes de quatro heróis chegaram à main `28120c50` durante esta tarefa.
Seus PNGs, metadados e seletor foram preservados. Não incluem poses montadas:
o guard `ride` mantém o desenho procedural sentado; ao desmontar, volta a folha
de 70 px com equipamento compatível. Essa transição exige teste real por
classe; não homologa novas poses 3D na sela. O orçamento visual dos heróis
continua o da entrega original, sem alteração de escala para acomodar o Alce.

O #160 foi mesclado externamente na antiga base do Oeste e não levou as
montarias à main. A continuação parte da main em nova branch, sem alterar
as branches já mescladas ou refazer merges. A colisão histórica com o arquivo
`0245-piloto-visual-arqueiro-v3.md` da main foi preservada para coordenação;
esta decisão de montarias continua identificada pelo caminho completo.
