# ADR 0227 — Lote 2 do Norte em 3D (Yeti, Mamute, Urso Polar, Lobo Glacial)

**Estado:** implementado; a prévia lado a lado e as capturas do jogo vão ao dono para aprovar antes do lote 3. Segue o ADR 0225 (só os monstros, lotes por região) e o 0226 (kit e receitas).

## Decisão
1. **Quatro espécies** pelo kit e por receitas (`scripts/sprites3d/{boreal_yeti,tundra_mammoth,runic_polar_bear,glacial_wolf}.py` + `recipes/*.recipe.json`), cada uma com escala medida, materiais e carimbo (peso, sha256).
2. **Kit ampliado:** `quad_legs()` (quadrúpede de duas partes por perna) e `trot_pose()` (trote em diagonal) para os três quadrúpedes; materiais `glow` (olhos) e `crystal` (gelo, cristais do dorso, runas).
3. **Ferramentas de medida:** `measure-old.mjs` (largura do desenho antigo) e `measure_frames.py` (ocupação do modelo 3D e `pxPerUnit`), para acertar a escala com um quadro de teste antes do render completo.
4. **Registro:** quatro linhas em `CREATURE_SPRITES` e a linha `renderSpriteCreature` em cada painter (o desenho por código fica de reserva): yeti célula 160, mamute 192, urso 160, lobo 160, todos a 1,5 px por unidade (modelo ~1,8–2x maior que o desenho antigo, que ocupava o mesmo espaço visual). Folhas: yeti 250 KB (no teto), mamute 223 KB, urso 143 KB, lobo 142 KB.
5. **Testes:** registro do lote 2 em `sprite-registry.test.ts`; as quatro espécies já estavam na amostra de caminhada e entram na lista do respawn regular de `walk-audit.test.ts`; `creature-recipes.test.ts` aceita os materiais `glow` e `crystal`.

## Lições (também nas receitas)
- Quadrúpedes: pernas finas viram "pernas de pau"; engrosse a perna e encurte o tronco. Bochechas brancas grandes viram "óculos".
- Runas e cristais finos emissivos somem ou borram no denoiser: cilindros mais grossos, força ~3, afastados da pele.
- Albedo de pelo precisa ser ~35% mais escuro que a cor desejada (o sol forte clareia): o lobo saiu quase branco na primeira versão.
- Render em paralelo de dois modelos se atrapalha (Cycles já usa 4 núcleos): um por vez.

## Limites conhecidos (pedem o olho do dono)
- O **yeti** é o mais fraco: o tronco visto de lado ficou estreito e os braços lembram tubos; o gesto de arremesso funciona, mas a silhueta pode ser refeita.
- Os **cristais do mamute** parecem bolhas planas; as runas do urso são discretas.
