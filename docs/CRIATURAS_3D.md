# Criaturas em 3D pré-renderizado

Decisão do dono em 2026-12-05 ([ADR 0225](adr/0225-monstros-em-3d-pre-renderizado.md); piloto no [ADR 0224](adr/0224-piloto-3d-gigante-de-gelo.md)): **só os monstros** passam a ser sprites renderizados em 3D no Blender. O resto do jogo (herói, montarias, cenário, construções, NPCs) continua desenhado por código. Este documento é o guia de quem for converter uma criatura: o plano, o passo a passo, o que conferir e as regras que valem para qualquer IA ou pessoa.

## 1. O que é e por quê

**Nova decisão do dono (2026-12-06):** a conversão passa a abranger também as
dez montarias, por um piloto próprio de oito direções e doze fases. Ver
[MONTARIAS_3D.md](MONTARIAS_3D.md). A folha 8×4 descrita aqui continua sendo
o contrato dos monstros; não a aplicar às montarias. Herói permanece procedural.
O desenho por código tem um teto de qualidade (sem volume, sem luz de verdade; o dono achou que tinha "cara de Paint"). Cada monstro é modelado por código no Blender, renderizado com câmera e luz fixas e guardado numa **folha PNG**; o jogo só escolhe o quadro certo. O desenho por código **continua existindo** de reserva (folha carregando, falha de rede, testes em Node) e continua dentro de todos os pisos do contrato de arte.

## 2. O formato V2 (quatro direções reais, para todas as criaturas já em 3D)
**Decisão do ADR 0235:** [quatro direções reais](adr/0235-sprites-quatro-direcoes-reais.md), 8×4/32 quadros, sem espelhamento. O registro marca cada espécie com `layoutVersion: 2` e o leitor só aceita a folha com as dimensões exatas da versão registrada (nunca adivinha pelo tamanho). Todas as 28 criaturas em 3D já ganharam a 4ª linha, o oeste, no [ADR 0237](adr/0237-direcao-oeste-de-verdade-nas-criaturas-3d.md); o formato antigo V1 (8×3, oeste espelhado) continua aceito pelo leitor só para folhas ainda não migradas.
Folha `public/creatures/<espécie>.png`, **8 colunas × 4 linhas** de células quadradas:

| | col 0–5 | col 6 | col 7 |
| --- | --- | --- | --- |
| **linha 0** de frente (descendo) | caminhada, quadro `n` = fase `n/6` do ciclo | preparo do golpe a meio caminho | preparo no auge |
| **linha 1** de costas (subindo) | idem | idem | idem |
| **linha 2** de lado, olhando para a **direita** (leste) | idem | idem | idem |
| **linha 3** de lado, olhando para a **esquerda** (oeste, renderizado de verdade, com a luz do jogo) | idem | idem | idem |

O jogo escolhe a linha 3 quando a criatura anda para a esquerda (`spriteCell(..., version)`, `version: 2`); no V1 ele espelharia a linha 2. Em espécies com `separateIdle: true`, como o [Abutre Carniceiro](adr/0269-abutre-carniceiro-em-3d.md), a coluna 0 fica só para repouso e o movimento usa 1–5, sem mudar o tamanho da folha.

- Câmera ortográfica a 28° de elevação, luz fixa (a mesma nos 32 quadros); os pés ficam sempre no mesmo ponto da célula (`footX`, `footY`).
- Regra pura que escolhe o quadro: `src/render/sprites/spriteCell.ts`. A vista vem de `RegionalMonster.vertical` (-1 costas, 0 lado, 1 frente; `src/actors/heading.ts`); o lado, de `facing`.
- Registro: `CREATURE_SPRITES` em `src/render/creatures/shared/creatureSprites.ts` (arquivo, `cell`, `pxPerUnit`, `footX/footY`, `shadowRadius`, `barY`). O painter da espécie tem **uma linha**: `if (renderSpriteCreature(ctx, actor, CREATURE_PALETTE, sx, sy, time)) return;` antes do desenho por código (exemplo: `iceGiant.ts`).
- **Escala (norma de ouro): o sprite novo ocupa o MESMO espaço do desenho antigo.** Mudar o tamanho muda o alcance, a área de clique e o jeito de jogar, e um erro aqui só aparece vendo. O primeiro lote saiu com metade do tamanho porque medi pela unidade errada; o conserto foi medir **na prévia** (`preview.mjs`, desenho antigo contra 3D, com a régua do herói de 37 unidades) a largura do desenho antigo e a do 3D de lado, e escolher o `pxPerUnit` que iguala as larguras. Hoje: gigante `pxPerUnit: 1` (~75 unidades, o dobro do herói); lebre 1,6, raposa e corvo 1,5 (o modelo cresce 1,9x, 2,2x e 1,8x no jogo). A função `report()` do kit imprime a linha pronta do registro e quanto o modelo cresce.
- **Fidelidade RGBA (ADR 0261):** PNG RGBA completo com 8 bits por canal (32 bits/pixel), **sem reduzir cores por padrão**; `build_atlas.py <quadros> <saída> <célula>` usa compressão PNG sem perda e recusa arquivos maiores que **1 MiB (1.048.576 bytes)**. O modo legado `palette`/`palette=N` exige uso manual, justificativa e revisão visual. Não regerar automaticamente folhas antigas ou apagar receitas históricas com `render.palette`.
- **Célula e nitidez:** escolha a célula para ter pelo menos 1,5 px da imagem por unidade do mundo (o jogo usa zoom 1,25). Criatura pequena = célula menor (112 a 160); gigante = 128 com 1 px por unidade. Quadros renderizados em 3x a célula e reduzidos (`build_atlas.py <quadros> <saída> <célula>`).
- **Quadro 0 = pose PARADA** (o jogo mostra esse quadro quando a criatura está quieta): corvo de asas dobradas, lebre agachada, raposa de pé. Quadros 1 a 5 completam o ciclo. O jogo já ergue e inclina o corpo pelo jeito de andar (`monsterPose`: hop, flap, gallop...): asse só o movimento de membros, asas e cabeça, não o pulo do corpo inteiro.
- **Barra de vida:** `barY` logo acima da cabeça do sprite (não menor que `-footY / pxPerUnit`). A raiz da folha: pés em `footX = célula / 2`, `footY` calculado pelo `report()`.

## 3. Como converter uma criatura (checklist)
0. **Receita primeiro (norma do dono, ADR 0226):** comece copiando a receita de uma criatura parecida (`scripts/sprites3d/recipes/<espécie>.recipe.json`) e ajuste; veja a seção "Receitas" abaixo. Nada de números de escala ou de cor escritos solto no script.
1. **Modelo e quadros** no Blender por código, **sempre com o kit** `scripts/sprites3d/kit.py` (mesma câmera, mesma luz, materiais de pelo e pena, `merge()` que une as esferas do corpo numa malha só sem emendas, `locks()` para tufos, `report()` com os números do registro). Exemplos: `snow_hare.py` (saltador), `arctic_fox.py` (quadrúpede), `blizzard_crow.py` (voador, quadros de asa em tabela), `glacial_wolf.py` / `runic_polar_bear.py` / `tundra_mammoth.py` (quadrúpedes com `quad_legs()` e `trot_pose()` do kit, cristais, runas e presas), `boreal_yeti.py` (bípede com braços). `ice_giant.py` é o piloto e fica como está (não usa o kit): `pip install bpy==5.3.0 pillow`, depois `python scripts/sprites3d/<espécie>.py -- <pasta> 256 64 all` e `python scripts/sprites3d/build_atlas.py <pasta> public/creatures/<espécie>.png`. Os quadros saem como `front_N`, `back_N`, `side_N` (N de 0 a 7).
2. **Registro:** uma linha em `CREATURE_SPRITES` e a linha de `renderSpriteCreature` no painter. **Não** acrescente arquivos à lista `PRERENDERED_SPRITE_FILES`.
3. **Prévia para o dono ANTES de seguir:** a folha lado a lado com o desenho atual e uma captura **do jogo** ao lado do herói (um erro de escala só aparece assim; o primeiro gigante saiu do tamanho do herói).
4. **Vídeo no jogo (duas etapas, testadas com o gigante):** (a) `npx tsx scripts/sprites3d/find-spawn.mts <espécie> [yMin] [yMax]` acha onde a espécie nasce na superfície com caminho livre (limites em tiles; imprime as coordenadas do herói); (b) com `npm run dev` rodando, `node scripts/sprites3d/record-fight.mjs '<nome na lista de batalha>' <heroX> <heroY> knight <pasta>` grava ~17 s do herói (nível 40) contra a criatura e salva capturas `a` a `d`; depois `ffmpeg` converte para MP4 (o script imprime o segundo em que o jogo aparece). Espécie que só nasce em caverna não tem esse caminho: tirar a captura pelo painter (`renderRegionalCreature`). O Chromium de teste não tem placa de vídeo; o vídeo pode parecer mais travado que o jogo real.
5. **Receita carimbada:** depois de copiar a folha para `public/creatures/`, `python3 scripts/sprites3d/stamp_recipe.py <espécie> 5.3.0` grava na receita o peso e o sha256 da folha. Sem isso `tests/creatures/creature-recipes.test.ts` reprova.
5b. **Testes:** `tests/creatures/sprite-registry.test.ts` confere folha, dimensões, PNG RGBA 8 bits/canal, **até 1 MiB por folha**, até 8 MiB decodificados e o **teto total atual de 12 MiB** para criaturas e NPCs. `tests/creatures/npc-sprites.test.ts` aplica o limite individual também aos moradores. **Regra do dono (caminhada e respawn):** a espécie deve estar em `tests/creatures/walk-audit.test.ts` (amostra e lista do respawn); confirmar que anda de frente, sai do lugar e volta no prazo, e dizer isso no relatório. Mutação à mão nas partes novas.
6. **Entrega de sempre:** ADR, docs, `npm run architecture:index`, `npm test`, `npm run build`, `npm run bundle:check`, `npm run architecture:check`. O desenho por código **não** é apagado nem enfraquecido.

## 4. Ordem de conversão (um lote por vez, cada um aprovado pelo dono)
1. **Norte:** as 24 espécies já feitas, começando pelas que mais aparecem (Lebre da Neve, Raposa Ártica, Corvo da Nevasca), depois as vistosas (Yeti, Mamute, Urso Polar, Lobo Glacial); o **L6** (Gigante Ancião, Dragão Boreal) já nasce em 3D.
2. **Centro, Sul, Oeste e Leste**, nessa ordem.
3. **Kit compartilhado do Blender** (`scripts/sprites3d/kit.py`, nascido no lote 1): câmera, luz, `fur_mat`, `feather_mat`, `merge`, `locks`, `report`. O esqueleto de **pessoa** já existe (`scripts/sprites3d/biped.py`, lote 6: `biped()`, `walk()`, `aim()` e os pontos `GRIP` para armas); ainda faltam esqueletos prontos de serpente e blob: acrescente ao kit quando um modelo precisar, em vez de copiar código para o script da criatura.
Feito até agora: **Gigante de Gelo** (piloto, ADR 0224) o **lote 1 do Norte: Lebre da Neve, Raposa Ártica e Corvo da Nevasca** (ADR 0226) e o **lote 2: Yeti Boreal, Mamute Blindado da Tundra, Urso Polar Rúnico e Lobo de Cristal Glacial** (ADR 0227) e o **lote 3: Morsa Brutal, Foca-Leopardo e Troll do Gelo** (ADR 0229, mesclado) e o **lote 4: Golem de Neve, Fantasma da Montanha e Espectro do Nevoeiro** (ADR 0231, mesclado) e o **lote 5: Dragão de Gelo Jovem e Elemental de Gelo** (ADR 0232, mesclado) e o **lote 6: os humanoides — Caçador e Xamã Esquimó, Bárbaro da Neve, Berserker, Arqueiro Bárbaro e Cavaleiro Congelado** (ADR 0233, mesclado, sobre o esqueleto de pessoa `scripts/sprites3d/biped.py`) e o **lote 7: Banshee da Geada e Espírito da Geada** (ADR 0234, mesclado), que fecha o Norte, e o **Centro, lote 1: Lobo Cinzento, Javali e Rato Gigante** (ADR 0236, mesclado) e o **Centro, lote 2: Morcego de Caverna, Aranha das Raízes, Cobra-Cipó e Besouro de Raiz** (ADR 0238, mesclado) e o **Centro, lote 3: Slime de Musgo, Cogumelo Andante, Raiz-Viva e Ent Ancião** (ADR 0250; aguardando aprovação). **Oeste de verdade (ADR 0237):** as 28 folhas ganharam a 4ª linha num lote só.

## 4b. Receitas (como cada monstro foi feito, para qualquer modelo seguir)
O dono pediu (2026-12-05) que cada monstro guarde **a receita de como chegou ali**, não só o arquivo final, para que Claude, Codex ou uma pessoa refaçam ou criem o próximo sem partir do zero. É a mesma ideia do CH Blender (receitas, presets de estúdio e fingerprint): aqui em formato próprio, pequeno e testado.
- **Estúdio único:** `scripts/sprites3d/studio/terrania_creature_studio_v1.json` (câmera ortográfica a 28°, as quatro vistas, sol quente e contraluz azul, mundo, Cycles CPU, AgX, OIDN, supersample 3 + LANCZOS, formato da folha). O `kit.py` LÊ esse arquivo; mudar um número ali muda todas as criaturas (só com aprovação do dono e re-render de todas).
- **Receita por criatura:** `scripts/sprites3d/recipes/<espécie>.recipe.json` (contrato `TERRANIA_CREATURE_RECIPE_V1`): `model` (script, escala do root, jeito de andar), `stage` (caixa e altura da câmera), `render` (resolução e amostras), `registry` (a linha do jogo), `scale` (largura do desenho antigo e quanto o modelo cresce), `materials` (cada cor, brilho e relevo), `lessons` (o que deu errado e foi corrigido) e `outputs` (peso, sha256 e versão do Blender da folha entregue). Os scripts leem escala, materiais e registro **da receita** (`recipe('<espécie>')`, `materials(R)`, `build(R)`): receita e script não se afastam (provado: a receita reproduz a folha quadro a quadro, pixel a pixel).
- **Trava:** `tests/creatures/creature-recipes.test.ts`: toda espécie registrada tem receita (e vice-versa); o registro da receita é o do jogo; o sha256 bate com a folha (folha trocada sem recarimbar reprova); resolução = 3 x célula; o crescimento da receita é o calculado; o script carrega a própria receita e não escreve `stage(`/`report(` com números soltos.
- **Ferramentas de medida (ADR 0227):** `node scripts/sprites3d/measure-old.mjs <espécie>` mede a largura do desenho antigo (anote em `scale.oldDrawingWidthUnits`); `python3 scripts/sprites3d/measure_frames.py <pasta dos quadros> <largura antiga> [célula]` diz quanto o modelo 3D ocupa de lado e o `pxPerUnit` que iguala o tamanho (avisa se a nitidez cair abaixo de 1,5 px por unidade). Faça isso com um quadro de teste ANTES do render completo.
- **Conferir a folha pronta (ADR 0230):** `python3 scripts/sprites3d/check_sheet.py` confere as 24 células de toda folha (nenhuma vazia ou encostando na borda, senão o jogo corta o modelo) e é a mesma regra do validador do CH Blender (`Ch_blender/tools/terrania/runtime_contract.py`, que também confere escala, pés e peso). O primeiro uso achou o braço do Yeti cortado no preparo do golpe (corrigido) e o arremesso do Gigante de Gelo encostando no topo (linha lado, coluna 7; piloto antigo, a refazer).
- **Materiais do kit:** `fur`, `feather`, `plain`, `glow` (olhos, brilho) e `crystal` (gelo). Gelo e brilho: linhas finas emissivas somem no denoiser; use cilindros mais grossos e força baixa (~3).
- **Criatura nova:** copie a receita parecida, ajuste, rode o script, monte a folha, `stamp_recipe.py`. Receita sem prévia aprovada pelo dono não vale entrega.
- **Gigante de Gelo:** receita de registro (`legacy: true`): o piloto veio antes do kit e o script dele é independente; migrar para o kit quando for refeito.
- **CH Blender:** o repositório `Ch_blender` tem receitas e jobs próprios e um perfil candidato `tools/terrania` (8 direções, clips idle/walk/attack/hurt/death), **diferente** do nosso formato (8 x 4: 4 vistas, 6 quadros de caminhada, 2 de preparo; o contrato do CH ainda conta 8 x 3 e precisa de atualização por lá, ADR 0237). O formato do jogo hoje é o nosso; as receitas daqui usam os mesmos nomes de conceito do CH (`contract`, `assetId`, `studioPreset`, `outputs` com hash) para poderem ser levadas para lá. Ligar as duas coisas (um perfil só) é decisão do dono e exige acesso de escrita ao Ch_blender. O dono autorizou mexer no CH Blender e atualizar o Blender para a 5 se for necessário: **não é necessário agora** (o Terrania usa `bpy` 5.3 pelo pip).

## 5. Custos e limites (medidos)
- Referência histórica: folha do gigante ~177 KiB (24 quadros). **Novo teto: 1 MiB por folha; orçamento agregado atual de 12 MiB para criaturas+NPCs.** A franquia individual maior não autoriza carregar tudo de uma vez. O carregador requisita folhas conforme aparecem e mantém o painter de reserva; avaliar downloads, memória decodificada, cache, Chromium desktop/Android antes de ampliar o total.
- Renderização: ~3 s por quadro, ~1 minuto por criatura numa CPU de 4 núcleos; o modelo é o trabalho caro.
- **O que se perde:** ferimento no corpo (a barra de vida e o clarão continuam), diagonais, luz de dia e noite (a luz é assada).
- O gelo do gigante ainda parece massinha e as pernas ficaram curtas: melhorar o kit de materiais nos primeiros lotes.
- O número de quadros de caminhada (6) é regravado em 8 passos pelo estado visual do jogo; dois quadros duram um passo a mais (imperceptível).

## 6. Regras de quem mexe
- **Só os monstros.** Montarias, herói, cenário e construções seguem por código, salvo decisão nova do dono.
- Nunca baixar os pisos do contrato de arte nem apagar o desenho por código.
- Nenhuma criatura nova entra sem **prévia aprovada pelo dono** e sem a captura do jogo.
- O Blender fixado pelo City Horizon é o 4.2.3; aqui usamos o `bpy` 5.3 (a imagem pode diferir levemente). Sprites já gerados não são regerados sem motivo.


## Conversão paralela do Leste — candidato

Por autorização do dono em 2026-12-05, o Leste pode avançar em paralelo ao Norte, diretamente na main conforme autorização posterior do dono. Primeiro caranguejo de coral gigante: [ADR 0228](adr/0228-leste-caranguejo-sprite-3d.md), modelo individual em `scripts/sprites3d/east/`, receita e PNG nos caminhos canônicos. Folha real CH Blender, sem alterar o painter de reserva. A escala/visual em jogo ainda precisam de aceite; não considerar a conversão concluída até os checks e a captura real.

**Cores do Centro (ADR 0240):** as sete folhas 3D do Centro foram renderizadas de novo com tons mais escuros e saturados (as cores das receitas são lineares; as antigas apareciam claras e sem contraste). Modelo, pose e registro não mudaram.

## Ícones 3D dos itens de monstro (ADR 0251)
Os itens que os monstros deixam também são 3D pré-renderizados: `scripts/sprites3d/loot_icons.py` (44 formas em Blender, mesmo kit, câmera e luz das criaturas) pinta cada forma com a paleta do jogo e `build_loot_atlas.py` junta os 115 ícones em `public/loot/loot-icons.png` (células de 64 px) e na tabela `src/app/loot-icon-atlas.ts`. O SVG do ADR 0239 fica de reserva. Item novo: `dump-loot-looks.mts` -> `loot_icons.py` -> `build_loot_atlas.py` (o teste `tests/loot/loot-icon-atlas.test.ts` avisa).

## Oeste pelo CH Blender (ADR 0244)

Golem de Basalto, Draconato das Escarpas, Grifo das Cumeadas e Salamandra de Magma
usam folhas V2 de quatro direções reais na branch `feat/west-creatures-3d`.
Prévias com cores/detalhes refinados aprovadas pelo dono em 2026-12-05.
Fontes individuais em `scripts/sprites3d/west/`, receitas carimbadas na pasta
canônica e relatórios em `west/provenance/`. Ver [ADR 0244](adr/0244-oeste-sprites-3d-ch-blender.md)
para hashes, aceite, exportação após falha de orçamento do PNG bruto e limites.
O exportador **histórico** do Oeste usou paleta de 256 cores e compressão PNG sem perda
adicional; não alterou escala, resolução, amostras, câmera ou luz. **Novos sprites seguem o padrão RGBA completo do ADR 0261**. No Golem, trata
apenas ringing quase transparente fora da caixa alpha do render, com regressão.
Reprodução: gerar quadros pelo modelo/receita e kit; usar o exportador CH descrito
no ADR para obter os bytes finais, em vez de carimbar a folha bruta acima do teto.
O painter procedural continua sendo a reserva de carregamento/falha de rede.
Validação do Oeste: 32/32 casos de navegador (desktop/Pixel 5), quatro direções
por espécie, caminhada e ambos os preparos naturais. [Capturas reais ao lado do
herói e hashes](screenshots/west/README.md); reprodução com o servidor local:
`node scripts/sprites3d/west/capture_game.mjs`.

## Verme da Areia Carniceiro (Sul)

Veja o [ADR 0270](adr/0270-verme-da-areia-carniceiro-em-3d.md) para a folha em
quatro direções, a receita reproduzível e os quadros de preparo.

## Goblin Saqueador da Areia (Sul)

Veja o [ADR 0271](adr/0271-goblin-saqueador-da-areia-em-3d.md) para a escala,
a caminhada e o efeito de areia preservado.

## Troll de Barro Seco (Sul)

Veja o [ADR 0272](adr/0272-troll-de-barro-seco-em-3d.md) para a receita,
a animação de passada pesada e o preparo do arremesso.

## Diabrete de Miragem (Sul)

Veja o [ADR 0273](adr/0273-diabrete-de-miragem-em-3d.md) para a receita,
a flutuação e os dois quadros de preparo.

## Escaravelho Solar (Sul)

Veja o [ADR 0274](adr/0274-escaravelho-solar-em-3d.md) para a marcha em
tripés alternados e a receita do escaravelho de carapaça dourada.

## Orc Nômade do Deserto (Sul)

Veja o [ADR 0275](adr/0275-orc-nomade-do-deserto-em-3d.md) para a folha em
quatro direções e a receita de caminhada e preparo do porrete.

## Elfo Patrulheiro do Oásis (Sul)

Veja o [ADR 0276](adr/0276-elfo-patrulheiro-do-oasis-em-3d.md) para a folha em
quatro direções, a escala aprovada e a passada com a lança na mão.

## Pequenino Batedor das Dunas (Sul)

Veja o [ADR 0277](adr/0277-batedor-das-dunas-em-3d.md) para as quatro
vistas, a caminhada com a funda na mão e o repouso sem animação de ataque.

## Serpente Abissal da Tempestade (Leste)

A [ADR 0278](adr/0278-serpente-da-tempestade-em-3d.md) registra o repouso e a ondulação em quatro direções reais, com o desenho por código de reserva.

## Polvo Abissal dos Recifes (Leste)

A [ADR 0279](adr/0279-polvo-abissal-em-3d.md) registra a animação dos oito braços em quatro direções, com a nuvem de tinta aplicada no Canvas durante o preparo.

## Tritão Caçador das Marés (Leste)

A [ADR 0280](adr/0280-tritao-cacador-das-mares-em-3d.md) registra as quatro vistas da cauda animada e o preparo elétrico ancorado no tridente.
