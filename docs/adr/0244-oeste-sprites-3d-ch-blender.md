# ADR 0244 — Monstros do Oeste em sprites 3D pelo CH Blender

**Estado:** prévias refinadas aprovadas pelo dono ("Ok perfeito", 2026-12-05);
folhas integradas na branch `feat/west-creatures-3d`, sujeitas aos checks da PR.
Não autoriza merge, deploy ou alteração de VPS.

## Escopo e motivo

Converter o catálogo inteiro de `src/monsters/west/index.ts`: Golem de Basalto,
Draconato das Escarpas, Grifo das Cumeadas e Salamandra de Magma. O módulo dono
da mudança visual é `renderer` (ativo), entrada `regionalCreatures.ts` e painters
individuais em `src/render/creatures/west/`. Catálogo, atributos, IA, colisão,
spawn, loot, save e protocolo não são alterados por esta conversão.

O jogo recebe folhas V2 8×4: seis quadros de caminhada e dois de preparo em cada
vista frente/costas/leste/oeste. Oeste é renderizado a -90 graus, sem flip. O
kit e o estúdio canônicos vêm do Terrania
`fdcaca5b5f9c49c500ce16ee97c6372c9382f993`; câmera e luz não mudam.

## Produção e revisão

Os quatro modelos e receitas vivem individualmente em
[`Ch_blender/tools/terrania/handoffs/`](https://github.com/Softdown-prog/Ch_blender/tree/feat/west-creatures-v2/tools/terrania/handoffs).
O [executor candidato V2](https://github.com/Softdown-prog/Ch_blender/blob/feat/west-creatures-v2/tools/terrania/candidate_v2.py)
usa a imagem Blender 5.3.0 já fixada pelo CH e confere a geometria avaliada de
32 poses antes de qualquer render. Não dispara a fila histórica nem usa cache V1.
Prévia: quatro vistas paradas, 16 amostras. Final: 32 renders reais, 64 amostras,
três vezes a célula, redução pelo empacotador canônico. Hashes, rotação, fase e
preparo ficam no relatório. Teto de 250000 bytes por folha, respeitando também
o limite mais restrito do estúdio; nenhuma redução automática de qualidade.

As larguras procedurais medidas foram 77,5 / 76 / 86,3 / 84 unidades,
respectivamente. A prancha de comparação usa os painters reais e o `renderHero`
na mesma escala. Ela é uma **prévia estática**, não captura de gameplay.
Enquadramento e proporções são corrigidos antes da revisão. O relatório verde
confere estrutura, não acabamento ou aceitação artística.

O final exige registro explícito de revisão ligado ao SHA da prévia e ao
fingerprint de fontes, receita, kit e validadores. Mudança nas fontes invalida o
aceite. A publicação do PNG no jogo não é automática.

## Exportação e rastreabilidade

O [run final 47594552188](https://github.com/Softdown-prog/Ch_blender/actions/runs/47594552188)
terminou os 32 renders por espécie, mas seus jobs reprovaram no orçamento do PNG
bruto. Essa falha permanece registrada. O exportador separado do CH,
`export_candidate_v2.py`, confere fontes/fingerprint, aprovação, log completo,
32 arquivos RGBA e preflight. Aplica `palette` do empacotador canônico (256 cores,
sem dithering) e oxipng 10.2.1, preservando exatamente os pixels após essa etapa.
Dimensões, amostras, modelo, materiais, câmera e luz são mantidos. Sem aumentar
orçamentos: Golem 163489 bytes; Draconato 119847; Grifo 81405; Salamandra 70996.

No Golem, Lanczos criou um halo de até 5/255 no extremo do preparo, apesar da
folga geométrica de 7,77 pixels no render de 720 px. O exportador remove somente
resíduos fora da caixa alpha original acrescida de 1 pixel na resolução final.
Rejeita alpha acima de 8/255 nessa área; não corta geometria para passar o teste.
Esse guard tem regressão própria no CH.

Cada `scripts/sprites3d/west/provenance/<espécie>.json` usa o contrato explícito
`CH_TERRANIA_EXPORTED_SHEET_V2`: resultado original, run, fontes, hashes dos
quadros, aceite, paleta, erro médio RGBA e hash do PNG importado. As poses são
reconstruídas do executor aprovado e do log completo; não se alega que o job
original emitiu seu relatório final. Modelos são cópias das fontes aprovadas.
O ADR da receita de autoria era 0238, remapeado para 0241 só na exportação para
preservar as decisões concorrentes de itens (0239) e cores do Centro (0240).
Materiais e geometria não mudam.

## Validação e integração

`tests/creatures/walk-audit.test.ts` agora cobre nascimentos naturais das quatro
espécies do Oeste: movimento com colisões, orientação, prazo de respawn,
distância do herói, vida cheia e ponto original. A lista é comparada ao catálogo
oeste para não omitir uma espécie.

As quatro espécies usam `layoutVersion: 2`, receitas carimbadas e
`renderSpriteCreature` antes do painter procedural preservado. A composição
recebe apenas `accent`, único campo necessário ao anel de preparo, aceitando as
três famílias de paletas. O teste `west-sprites.test.ts` falhou com cinco testes
antes da integração e confere catálogo, origem aprovada, 32 quadros e PNG final.
Testes gerais conferem receita, carimbo, recorte, fallback e oeste sem flip.
`tests/browser/west-sprites.spec.ts` observa `drawImage` reais em nascimentos
naturais: caminhada nas quatro linhas, transformação sem espelhamento e capturas
junto ao herói em desktop e Android. Não injeta monstros.

## Estado das verificações no envio

138/138 testes de criaturas e 102/102 testes Python do CH passaram. Tipagem,
arquitetura, build e orçamento de bundle passaram. A suíte completa no Windows
teve 3220 aprovados e sete falhas de portabilidade já observadas antes desta
integração (caminhos/CRLF, permissão de symlink e descoberta de `npm`). Não há
declaração de suíte completa verde; conferir também o CI Linux da PR.

32/32 testes de navegador passaram em Chromium desktop e perfil Pixel 5:
quatro espécies, quatro direções, caminhada com quadros distintos e oeste sem
espelhamento. Cada espécie/perfil também usou os dois quadros de preparo em
ataques naturais. A captura canônica de `npm run art:preview` foi gerada.

Capturas reais próximas ao herói e relatório com hashes estão em
[`docs/screenshots/west/`](../screenshots/west/README.md). O script reproduzível
`scripts/sprites3d/west/capture_game.mjs` posiciona só o save, obtém os monstros
do gerador normal e fecha dica/missão pela interface antes de fotografar. Nenhum
pixel das capturas foi editado. Android é emulação de navegador, sem declaração
de benchmark em aparelho físico. O CI Linux do primeiro envio passou na suíte
unitária completa, arquitetura, tipagem, build, bundle e auditoria de arte; a
suíte geral de navegador ainda estava em execução. A PR permanece rascunho
enquanto os checks remotos do último commit estiverem pendentes.

Antes da entrega final, a branch foi atualizada sobre a `main`
`d9ac7155d9dff3166f495b3dc96e556127243d10`, preservando os ícones, maçãs e
folhas recoloridas do Centro. A documentação do Oeste passou a ADR 0241 para
não disputar os números 0239/0240 já publicados. As quatro folhas do Oeste e
seus modelos aprovados mantiveram os mesmos bytes; só referências de documentação
e o campo administrativo `adr` das receitas foram remapeados. Na nova base,
134 regressões de sprites/receitas e dos recursos concorrentes passaram, junto
com arquitetura e build.

## Conciliação com main a68b053a

A main publicou o lote 3 do Centro e os ícones 3D sob ADRs 0241 e 0242.
O Oeste passa a 0243 para preservar ambas as decisões concorrentes. Modelos,
PNGs, aceites, hashes das fontes aprovadas e capturas históricas permanecem
iguais; apenas os metadados ADR das receitas exportadas e links são remapeados.
O empacotador novo da main é preservado; a produção histórica do Oeste continua
presa ao kit/empacotador do commit canônico registrado na proveniência.

## Conciliação com a árvore publicada

A main 675b3f4c publicou a árvore verde sob ADR 0243. O Oeste usa agora 0244;
as montarias usam 0245. Preservados árvore, carregador, pisos, PNGs e fontes
aprovadas. Os números anteriores nesta decisão descrevem etapas históricas.
