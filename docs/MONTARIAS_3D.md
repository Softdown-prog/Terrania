# Montarias 3D — piloto do Cavalo de Batalha

Pedido explícito do dono em 2026-12-06: depois do Oeste, pré-renderizar **todas
as dez montarias** pelo CH Blender. O [ADR 0245](adr/0245-montarias-3d-piloto-e-contrato.md)
registra essa evolução da regra anterior, que reservava o Blender aos monstros.
Este piloto preserva a pose procedural do herói montado e as construções.
As folhas de herói a pé chegaram depois pela main (ADR 0260); sua compatibilidade
é descrita abaixo. A árvore verde publicada na main em ADR 0243 foi preservada.

## Primeira entrega: Cavalo de Batalha

O piloto valida aparência, nitidez, escala e o encaixe do herói antes de copiar
o método para as outras nove espécies. Módulo dono: `renderer` ativo, entrada
`src/render/mounts.ts`, consumidores cena da superfície, cavalo selvagem,
acompanhamento da missão e miniaturas. Receita/modelo candidatos ficam no CH;
o seletor está em `src/render/sprites/mountSpriteCell.ts`. A prévia equina 002
foi aceita pelo dono com “Ok vamos lá”. O painter tenta o atlas pelo loader
central e conserva a anatomia procedural se ele não estiver pronto/compatível.
Os metadados de cada montaria ficam em `creatures/mounts/sprites/<id>.ts`.

O jogo já tem oito orientações e quantiza a passada em doze fases. Portanto,
não se usa o atlas 8×4 dos monstros para uma montaria. Plano candidato:

| Colunas | Conteúdo |
| --- | --- |
| 0 | Repouso, sem marchar parada |
| 1–12 | Doze fases da passada, na mesma fase de `stepRide`/`riderPose` |

As oito linhas são frente, costas, leste, oeste, sudeste, sudoeste, nordeste
e noroeste, com giros 0/180/90/−90/45/−45/135/−135 graus. Nenhuma espelha o corpo.
São **104 poses** (13×8). A câmera, luz, AgX e materiais continuam vindo do kit
único do Terrania fixado em `fdcaca5`; não se altera o estúdio dos monstros.

## Receita, medidas e cavaleiro

- Um modelo e uma receita por montaria; partir de uma receita de quadrúpede
  existente. Cavalo: base `wild-boar.recipe.json`, substituindo anatomia e arreio.
- Referência medida com os painters reais em
  `scripts/sprites3d/mounts/references/warhorse.json`: largura lateral 90 unidades,
  origem do cavaleiro 41 acima do chão, deslocamento lateral −2; referências por vista.
- O herói permanece desenhado por `renderHero`; não assar personagem, roupa ou
  arma no animal. Medir soquete da sela por vista/fase e comparar estribos, rédeas
  e pernas na prancha. A oclusão também precisa de revisão visual.
- O bob do assento deve coincidir com `mountBob`, sem aplicá-lo duas vezes.
  Transições parando/andando e amplitude parcial ainda exigem validação; o
  preflight sozinho não certifica que o cavaleiro ficou encaixado.
- Final: 64 amostras, render a 3× a célula. Prévia: 16 amostras, oito vistas de
  repouso e quatro fases laterais. Prévia não é folha final nem captura de gameplay.

## Portões antes da integração

Preflight das 104 poses, origem por hashes, PNG RGBA sem recorte, escala comparada
ao painter e ao herói, revisão do dono e depois captura real no jogo desktop/Android.
O orçamento final será medido no piloto antes da admissão no jogo; não aumentar
tetos existentes em silêncio nem cortar fases, resolução ou acabamento para caber.
Carregar apenas a montaria necessária e medir PNG, RGBA decodificado e draw.
Não expandir `PRERENDERED_SPRITE_FILES`: imagens/rede continuam no loader central.
Os painters procedurais, pisos de arte, regras, saves e aquisição das montarias
permanecem preservados. Sem merge, deploy, VPS ou instalação de worker.

## Sequência após o piloto aprovado

Todas pertencem ao escopo solicitado: Cavalo de Batalha, Bode Montanhês Gigante,
Alce Imperial, Leão do Fogo, Lagarto das Areias, Urso-das-Cavernas, Unicórnio de
Prata, Grifo-Sombrio, Escaravelho de Carga e Hipocampo das Marés. Cada uma recebe
modelo, receita, prévia e evidência próprios. Cada seguinte avança pelo método
do piloto; não é declarada convertida só por constar no catálogo.

## Verificação desta fatia

`tests/mounts/sprite-cell.test.ts` verifica as 104 combinações de repouso/passada,
as oito direções sem flip, voltas/negativos/NaN e igualdade do plano Blender com
o seletor. O teste foi executado vermelho antes do módulo e passou com ele.
No CH, testes de IK verificam comprimentos constantes, flexão anterior/jarrete
oposta e rejeição de alvo inalcançável, além do plano de poses e pivô canônico.

## Prévia candidata 002 — evidência para revisão

Render real do CH no [run 47606148502](https://github.com/Softdown-prog/Ch_blender/actions/runs/47606148502),
fonte `e35dbe325d9874191a2001c628e2887acb7b7a73`. Os hashes dos insumos foram
conferidos contra os blobs dos commits fixados, além dos PNGs, geometria e
soquetes. A primeira prévia revelou joelhos deslocados duas vezes pela origem
aplicada do Blender; foi descartada. A segunda acrescenta regressão real que
rejeita esse erro e verifica os centros das quatro juntas nas 104 poses.
Os seis testes Python do piloto passam; a prévia tem somente doze renders.

Veja a [comparação nas oito direções](screenshots/mounts/warhorse/comparison.png)
e o [encaixe em repouso e quatro fases laterais](screenshots/mounts/warhorse/rider-walk.png).
As pranchas usam `renderMount` e `renderHero` reais, a mesma escala por unidade,
o pivô da receita e a sombra canônica. Não são capturas de gameplay. O herói
recebe o assento de repouso; seu próprio `riderPose` aplica o bob uma única vez.
A diferença máxima entre o bob do assento e do herói nas amostras é 0,000002
unidade. A oclusão ainda usa a composição atual, com o herói depois da montaria;
não existe máscara de profundidade admitida no jogo nesta fatia.

| Vista | Largura atual → 3D (unidades) | Observação |
| --- | --- | --- |
| Lateral | 90 → 88,5 | −1,7%; altura 70 → 71,5 |
| Frente | 28 → 28 | Altura 66,5 → 57 pela projeção real |
| Costas | 27 → 28 | Altura 47 → 82; a cabeça aparece acima da garupa |
| Diagonais de frente | 56,5 → 65,5/66 | Não foram comprimidas para imitar o desenho |
| Diagonais de costas | 67 → 65,5 | Altura 71 → 80 |

A sela fica em −47,0203, contra −47 na referência. Esses números não substituem
a aprovação de aparência e proporções por vista. O dono aceitou esta prévia
após ver as pranchas; o registro em `mounts/approvals/warhorse.preview-002.json`
prende o aceite aos dois PNGs, ao fingerprint, ao commit e ao run revistos.
O recibo original da prévia permanece histórico, sem reescrever seu estado
antes do aceite. Na ocasião da prévia equina, as outras nove ainda não estavam convertidas.

Reprodução, após baixar o artefato `mount-pilot-warhorse` desse run:

```sh
node scripts/sprites3d/mounts/preview.mjs <artefato>/proxy docs/screenshots/mounts/warhorse
```

O Chromium pode ser informado por `CHROMIUM_PATH`. A ferramenta recusa PNGs ou
soquetes com hashes divergentes e bob fora da tolerância; os hashes das pranchas
e do bundle real do renderer ficam em `comparison.json`. O recibo independente
`provenance.json` e o relatório original `proxy-report.json` acompanham as imagens.

## Final e integração

O primeiro final (`47609372007`) salvou 75 frames antes do timeout de 1200 s;
continua falho, não foi publicado e não é cache. O executor em partes divide
o mesmo cavalo em quatro pares de vistas/26 frames, a 64 amostras e 672×672,
com no máximo dois containers simultâneos. Cada um mede as 104 poses e confere
os insumos aceitos antes de renderizar. O coletor exige todas as partes, sem
misturar fontes, execução ou amostras, e confere os 104 PNGs por hash antes
de gerar o atlas completo. Checkpoint parcial não autoriza promoção.

Receita, modelo, IK, geometria, soquetes e proveniência publicados no jogo
ficam na árvore própria `scripts/sprites3d/mounts/`, separados dos monstros.
Carimbo: `python scripts/sprites3d/mounts/stamp_recipe.py warhorse 5.3.0`.
A receita preserva a autoria aceita e acrescenta `authoring` e `outputs`;
seu `status` original registra a fase em que foi escrita, não substitui o
aceite separado. O estúdio continua sendo o único de `scripts/sprites3d/studio/`.

`renderMount` prefere a folha compatível. O cavaleiro usa o assento 3D somente
quando essa mesma folha está pronta; caso contrário, mantém os offsets do
painter antigo. A luz vem do Blender, sem novo passe de `drawLit`. O loader
faz carga sob demanda, duas cargas em voo e LRU próprio de dois atlas, com
liberação/invalidação dos callbacks ao destruir o jogo. Falha de rede ou
dimensões erradas não repetem requisição por frame.

O bob gravado a `moving=1` é corrigido para a amplitude atual e aplicado uma
única vez ao herói. A passada tem doze poses completas e repouso próprio;
não se reconstrói amplitude contínua das pernas na aceleração/desaceleração.
A correção vertical do sprite inteiro chega a 1,1 unidade; contato dos cascos,
postura e parada devem ser vistos no jogo. Limites de PNG/RGBA e motivo no
[ADR 0245](adr/0245-montarias-3d-piloto-e-contrato.md), com orçamento por espécie.

Regressões: `sprite-cell`, `sprite-render`, `sprite-loader` e `sprite-recipes`
em `tests/mounts/`. No navegador, `tests/browser/mount-sprites.spec.ts` observa
os `drawImage` reais do herói montado: oito giros, caminhada com quadros
distintos, parada na coluna zero, ausência de flip, download único e falha de
rede com reserva. Desktop usa teclado; Pixel 5 usa toque CDP no joystick,
incluindo captura em paisagem. `mounts.spec.ts` conserva as ações reais de Eron.
O fixture é um save montado válido, sem injetar ou substituir o motor. Emulação
Pixel 5 não certifica desempenho ou memória de um aparelho físico.

## Resultado do piloto no jogo

Final real: [run 47611899001](https://github.com/Softdown-prog/Ch_blender/actions/runs/47611899001),
quatro partes e coletor aprovados. Folha RGBA 2912×1792, **1842137 bytes**,
20873216 bytes decodificados; 104 renders a 64 amostras, doze fases distintas
por direção. Hash e origem ficam na receita carimbada e na proveniência.

Após conciliação com main `a68b053a`, **32/32 testes de navegador passaram**
(desktop e Pixel 5 emulado), incluindo os 14 casos existentes do estábulo.
[34 capturas reais, manifesto e limitações](screenshots/mounts/warhorse/game/README.md).
Typecheck, build de produção e orçamento JS passaram. Na suíte local Windows,
3259 de 3266 testes passaram; as sete falhas existentes envolvem separadores de
caminho, CRLF, symlink e execução de npm. Não foram alterados contratos para
mascará-las; o resultado Linux deve ser conferido no CI da revisão.

## Segunda montaria: Bode Montanhês Gigante

O dono aprovou a prévia com “Aprovo o visual”.
[Comparação, receita de reprodução e origem](screenshots/mounts/mountain-goat/README.md).
O final [47674579106](https://github.com/Softdown-prog/Ch_blender/actions/runs/47674579106)
passou nas quatro partes e no coletor: 104 quadros a 64 amostras, doze fases
distintas por vista, RGBA 2496×1536, **1359381 bytes PNG**, 15335424 bytes
decodificados. Conferidos independentemente insumos contra os blobs dos commits,
104 hashes de quadros, quatro relatórios de partes, anatomia, soquetes e pixels.
A prévia de doze quadros não foi usada como folha final.

Referência em `mounts/references/mountain-goat.json`; receita, modelos próprios,
IK, aceite, geometria e proveniência acompanham o atlas. O Bode usa célula 192,
2 px/unidade e assento de −38,000017 unidades, igual à referência dentro da
tolerância geométrica. Seu orçamento está em `mounts/budgets/mountain-goat.json`.
Os 17 testes específicos de montarias e os quatro da árvore passaram, além dos
142 de receitas/registro/Oeste/ícones. A suíte Windows atual terminou com
3267/3274 aprovados e as mesmas sete falhas de portabilidade já registradas.

**50/50 casos de navegador passaram** após a integração de cavalo, bode e árvore:
18 por montaria e os 14 existentes de Eron/estábulo. Os dois perfis cobrem oito
direções, repouso, caminhada, reserva em falha e paisagem; teclado no desktop e
toque CDP no Pixel 5. [Capturas do bode e manifesto](screenshots/mounts/mountain-goat/game/README.md).
As 68 capturas das duas montarias foram inspecionadas e têm hashes versionados.
Typecheck, arquitetura, build e bundle passaram; CI do novo head deve ser
conferido no PR antes de integrar. Nenhum merge ou deploy realizado.

A inspeção das capturas revelou o painel sobre o herói em paisagem, apesar do
primeiro teste verde. O caso ganhou assert de não sobreposição e falhou com o
CSS antigo. `mounts.css` agora coloca o painel no rodapé em telas de até 500px
de altura, entre os controles: **4/4 repetições direcionadas passaram**, cavalo
e bode em desktop/Android. As quatro capturas em paisagem e seus hashes foram
atualizados. Os nove testes de CSS/layout/controle e o build/bundle passaram.

## Heróis novos e próximas montarias

Na primeira rodada, os novos heróis ainda não estavam disponíveis; as 68
capturas anteriores usavam o Cavaleiro procedural. Durante a continuação, os
pacotes de Cavaleiro, Mago, Arqueiro e Druida chegaram à main `28120c50`
(ADR 0260 e piloto do Arqueiro). Foram preservados na conciliação.

Essas folhas são de heróis a pé e não incluem poses montadas. O seletor
`hero/sprites/heroFrame.ts` recusa `ride`; `renderHero` conserva a pose
procedural sentada, com mãos, pernas e bob existentes. Ao desmontar, a folha
nova volta se o equipamento for compatível. Não colocar a figura em pé sobre
a sela nem interpretar essa transição como certificação de arte 3D montada.

`tests/browser/mount-hero-compatibility.spec.ts` verifica as quatro classes no
Alce, movimento e desmontar com o controle real, retorno ao PNG novo e captura
desktop/Pixel 5. A nova rodada de **76/76 casos passou** após a conciliação;
[16 capturas de transição e manifesto](screenshots/mounts/hero-compatibility/README.md).
Poses 3D montadas exigirão autoria e revisão próprias nas oito direções,
repouso e passada. As outras sete montarias aguardam conversão individual.

## Terceira montaria: Alce Imperial

[Prévia e comparação do Alce Imperial](screenshots/mounts/imperial-elk/README.md):
run `47680691944`, 104 poses medidas e doze renders a 16 amostras. Anatomia e
galhada próprias, na escala do painter: largura lateral 83,5 → 84 unidades e
assento −51 → −51,00003. Foram conferidos 27 insumos contra os commits fixados,
hashes dos doze frames, geometria e soquetes. Os cinco testes novos de anatomia
passaram, com 47 testes puros de montarias e 108 testes gerais do CH aprovados.

O dono aprovou o visual e encaixe do Alce com “Aprovo o visual”; recibo preso
aos PNGs, fingerprint e pranchas. O final [47682521952](https://github.com/Softdown-prog/Ch_blender/actions/runs/47682521952)
passou nas quatro partes e no coletor: **104 quadros a 64 amostras**, oito
direções e doze fases distintas por vista. RGBA 3328×2048, **1834226 bytes PNG**,
27262976 bytes decodificados. Os 27 insumos foram conferidos contra os blobs
fixados, além dos quatro recibos, 104 hashes, geometria, soquetes e atlas.
Receita carimbada, dois arquivos de modelo e orçamento próprio acompanham o
PNG em `public/mounts/imperial-elk.png`; célula 256 a 2 px/unidade, assento
−51,0000305 e origem do herói 45,0000305 acima do chão. Reserva preservada.

**68/68 casos de navegador passaram**: 18 por montaria (cavalo, bode e alce)
e 14 de Eron/estábulo. [34 capturas originais do Alce](screenshots/mounts/imperial-elk/game/README.md)
e outras 68 de cavalo/bode, com manifestos e hashes. O fixture usa os requisitos
reais do catálogo (Alce tier 2), teclado desktop e joystick por toque no Pixel 5.
Os seis casos de paisagem verificam painel fora do herói e controles. A rodada é anterior aos pacotes novos; a emulação não certifica aparelho físico.

O CH #8 foi mesclado na antiga base do Oeste após essa base já ter entrado na
main; por isso os executores de montarias não chegaram à main do CH por aquele
caminho. O [CH #12](https://github.com/Softdown-prog/Ch_blender/pull/12), sobre
`8e2ad04`, reúne as dependências preservadas e a prévia do Alce. Nenhum merge
foi realizado por esta continuação. Os ADRs 0250/0251/0252 da main do Terrania
`6f74dfaa` foram preservados; Oeste permanece 0244 e montarias 0245.

## Continuação após mudanças concorrentes

O PR #160 foi mesclado externamente na antiga branch do Oeste depois que o
Oeste já estava na main. Por isso as montarias continuavam ausentes da main.
A branch `feat/mounts-3d-elk-followup`, baseada em `28120c50`, reapresenta as
dependências aprovadas do Cavalo/Bode e acrescenta o Alce final. Preserva os
novos heróis e o lote do pântano do Sul. Somente índices gerados precisaram
de resolução de conflito; PNGs da main e fontes aceitas não foram alterados.
Nenhum merge ou deploy foi executado nesta continuação.

## Validação na base conciliada

76/76 testes reais no navegador: 18 por montaria, 14 de Eron/estábulo e oito
das quatro classes ao desmontar. São 118 capturas originais com hashes.
Tipagem, build, arquitetura e orçamento passaram; JS 2891 KB bruto/826 KB
comprimido. Os PNGs da main e os três atlas aprovados permaneceram íntegros.
Resultado completo local e limites em
[validation.json](screenshots/mounts/imperial-elk/validation.json).

## Quarta montaria: prévia do Leão do Fogo

Continuação autorizada pelo dono após a entrega do Alce. Referência medida
com o painter real no commit `93574a25`: 96 unidades de largura lateral,
origem do herói 31 acima do chão, assento em −37 e deslocamento lateral −2.
Autoria individual no CH, com corpo felino baixo, patas de quatro dedos e
garras, cabeça larga, juba e cauda de fogo. Mesmo estúdio, câmera, luz e AgX.

Oito regressões novas de escala, soquete, IK, patas e chamas falharam antes
da implementação e passaram depois; são 55 testes puros de montarias, além
dos 108 gerais do CH. A primeira prévia, run `47718864808`, passou em
integridade e geometria, mas foi rejeitada na inspeção interna por juba plana
e cabeça pequena. A segunda acrescenta volume, conserva a escala e exige
profundidade das chamas no teste. Não houve aprovação do dono até esta etapa.

O workflow isolado gera doze renders a 16 amostras e mede 104 poses; não é o
atlas final. Célula candidata 224 a 2 px/unidade, 672×672 no Blender. A revisão
inclui as quatro classes, com `review_riders.mjs`: poses montadas procedurais
atuais, oito vistas e amostra da passada. Repouso usa uma pose estática;
chamas variam nas fases de caminhada. Novas poses 3D de herói na sela não
estão disponíveis. Nesta rodada histórica o Leão ainda era procedural no jogo; a integração após a prévia animada está registrada abaixo.

[Prévia 002 e quatro pranchas para revisão](screenshots/mounts/fire-lion/README.md):
run `47719609459`, fonte CH `775fdcbe`, com 33 insumos conferidos contra os
blobs fixados, doze frames RGBA, geometria e soquetes íntegros. Largura lateral
96 → 93 unidades; assento −37 → −37,000022. O desvio de bob nas amostras é
menor que 0,000002 unidade. `review_riders.mjs` acrescenta 52 composições
estáticas das quatro classes, além da comparação tradicional ao painter.
Aceite do dono ainda pendente; isso não é captura de gameplay ou atlas final.


## Leão do Fogo: final e integração

A prévia animada em oito direções, com Cavaleiro, foi aprovada para integração.
O final preserva o modelo do CH Blender e a receita revisada: 104 renders a
672 × 672 e 64 amostras, oito direções reais, repouso e doze fases de passada
por vista. O Cavaleiro não está no PNG: o jogo continua desenhando o herói
separadamente com o assento calibrado e aplica o movimento vertical uma vez.

Atlas public/mounts/fire-lion.png, RGBA 2912 × 1792, 2000719 bytes em PNG, 20873216 bytes decodificados.
A ficha, a doma, a velocidade, o ataque e a Crina Ardente não mudaram.
O visual procedural continua como reserva quando o atlas não pode ser usado.
O manifesto, a geometria, os soquetes e o aceite estão em scripts/sprites3d/mounts/.


## Lagarto das Areias: caminhada pré-renderizada

Atlas RGBA de 3328 × 2048 (1.272.021 bytes), renderizado na VPS: 104
quadros, com repouso e doze fases por direção. O Cavaleiro continua
em camada separada, calibrado pela sela. Sem alteração de ficha, doma
ou habilidades; o desenho procedural permanece como reserva.

## Urso-das-Cavernas: caminhada pré-renderizada

A prancha do CH Blender preserva a armadura de gelo, a sela boreal e a passada
da montaria. São 104 quadros em oito direções independentes, célula de 256 px,
pivô (128, 183) e escala de 2 px por unidade. O cavaleiro continua separado.
O atlas é carregado só quando necessário e a arte procedural permanece como
fallback. A mudança é visual: não altera doma, combate ou Quebra-Barreiras.
