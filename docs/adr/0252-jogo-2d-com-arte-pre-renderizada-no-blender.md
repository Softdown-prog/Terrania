# ADR 0252 — Jogo 2D com toda a arte pré-renderizada no Blender: ordem e limites

Data: 2026-12-06. Decisão do dono, em conversa.

## Decisão

O Terrania continua **um jogo 2D** (Phaser desenha imagens planas). O Blender não entra no jogo: ele só fabrica as imagens antes. A direção agora é **refazer toda a arte no Blender, em 3D pré-renderizado para 2D**, aos poucos, por região, sem parar o jogo. O desenho por código de hoje fica como reserva em cada peça até a versão nova ser aprovada (como nos ícones, ADR 0251).

## Estado em 2026-12-06

Já pré-renderizado: as criaturas (Norte, Centro, uma do Leste; ADR 0224 a 0238, 0250) e os ícones dos itens de monstro (ADR 0251).
Ainda desenhado por código: terreno, árvores e pedras, prédios, torres, ruínas, herói, roupas, armas, montarias e NPCs.

## Ordem

1. Monstros que faltam (Sul, Oeste, Leste).
2. Prédios, torres, ruínas, árvores e pedras de cada região (formas fixas, ganho visual alto).
3. Montarias e NPCs (4 direções + andar, a fábrica das criaturas serve).
4. Herói e equipamento: **em camadas**, e só depois de um desenho de sistema (Cavaleiro, Mago, Arqueiro e Druida × 11 armas × peças de roupa não cabem em renderizar combinação por combinação).
5. Chão e terreno, por último (ganho menor e precisa emendar sem costura).

## Limites que não mudam

- Cada família de imagens respeita o orçamento de download (folhas de criatura até 250 KB; teto de JS do bundle em `bundle:check`).
- Nada vai para a main sem captura real do jogo, no desktop e no Android emulado, lado a lado com o herói (escala, andar, as quatro direções com o oeste independente, ataque, colisão visual).
- Cada lote passa antes pelo dono, como já era.

## Pendências herdadas deste ciclo

- Capturas reais de gameplay dos 4 monstros do Centro (ADR 0250) e da bolsa com os ícones (ADR 0251): só a prévia e a conta de posição do atlas foram conferidas.
- ADR 0243 está repetido nas PRs abertas #161 e #162. Os ADR 0241 (Oeste, #157) e 0242 (montarias, #160) ficaram com essas PRs; os deste lote foram renumerados para 0250 e 0251.
- `creatureSprites.ts` muda em #157 também: quem mesclar depois mantém os dois lotes e repete arquitetura, tipagem, build e CI.
- CH Blender: o workflow de ícones (`terrania-loot-icons.yml`) está na main; o de criaturas só passa na checagem de movimento com a passada nova, e Raiz-Viva e Ent Ancião estouram o limite de 350 KB porque o empacotador do CH não usa paleta reduzida. A branch `claude/terrania-center-lote3-handoffs` do Ch_blender ficou sem mesclar de propósito.

## Compatibilidade com as entregas paralelas de montarias

Oeste e montarias foram conciliados nas branches #157/#160 como ADRs **0244**
e **0245**, preservando os novos 0250/0251 e esta decisão. A árvore verde 3D
já publicada na main usa ADR 0243; os demais cenários seguem a migração gradual.

Montarias conservam **oito direções reais** e doze fases de passada mais
repouso: atlas 13×8, 104 quadros. O 8×4 das criaturas não substitui esse contrato.
Cavalo, Bode e Alce têm finais de 104 quadros e capturas desktop/Android
na branch #160; 68 casos de navegador aprovados. Não são declarados publicados na main do jogo.
Os pacotes novos de herói chegaram pela main `28120c50`, com folhas a pé.
Durante a montaria, o seletor conserva a pose procedural; a volta ao sprite
novo ao desmontar é testada nas quatro classes. Poses 3D montadas ainda
exigirão autoria, encaixe e oclusão próprios. Sem mudança na ordem geral acima.
