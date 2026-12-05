import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { REGIONAL_CREATURE_KINDS } from "../../src/monsters/catalog.ts";
import { CREATURE_SPRITES } from "../../src/render/creatures/shared/creatureSprites.ts";
import { WALK_FRAMES, WINDUP_FULL } from "../../src/render/sprites/spriteCell.ts";
import { setSpriteSheetForTests } from "../../src/render/sprites/spriteSheet.ts";
import { renderRegionalCreature } from "../../src/render/regionalCreatures.ts";
import { CREATURE_CATALOG } from "../../src/actors/CreatureCatalog.ts";
import { Recorder } from "../helpers/recordingContext.ts";

/** Criaturas em 3D pré-renderizado (ADR 0225 e 0236): toda espécie registrada tem folha 8 x 4 de células (frente, costas, lado e oeste), leve, com os números do jogo coerentes com ela. */
const COLUMNS = WINDUP_FULL + 1, ROWS = 4;
const MAX_SHEET_KB = 250;
/** O peso de TODAS as folhas junto: o teto do download das criaturas em sprite (ADR 0225). Subir exige motivo no ADR. */
const MAX_TOTAL_KB = 12 * 1024;

const entries = Object.entries(CREATURE_SPRITES) as [string, NonNullable<(typeof CREATURE_SPRITES)[keyof typeof CREATURE_SPRITES]>][];

test("o formato da folha: 6 quadros de caminhada mais 2 de preparo (8 colunas) em 4 linhas", () => {
  assert.equal(WALK_FRAMES, 6); assert.equal(COLUMNS, 8);
});

test("o registro só tem espécies regionais de verdade, uma folha por espécie, em /creatures/<espécie>.png", () => {
  assert.ok(entries.length >= 1);
  for (const [kind, spec] of entries) {
    assert.ok((REGIONAL_CREATURE_KINDS as readonly string[]).includes(kind), kind);
    assert.equal(spec.sheet, `/creatures/${kind}.png`, kind);
  }
  assert.equal(new Set(entries.map(([, s]) => s.sheet)).size, entries.length, "folhas repetidas");
});

test("cada folha existe, é PNG RGBA do tamanho exato de 8 x 4 células e pesa até 250 KB", () => {
  for (const [kind, spec] of entries) {
    const file = `public${spec.sheet}`;
    assert.ok(existsSync(file), `${kind}: falta ${file}`);
    const png = readFileSync(file);
    assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], `${kind}: assinatura PNG`);
    assert.equal(png.readUInt32BE(16), COLUMNS * spec.cell, `${kind}: largura`);
    assert.equal(png.readUInt32BE(20), ROWS * spec.cell, `${kind}: altura`);
    assert.equal(png.readUInt8(25), 6, `${kind}: RGBA`);
    assert.ok(statSync(file).size <= MAX_SHEET_KB * 1024, `${kind}: ${(statSync(file).size / 1024).toFixed(0)} KB`);
  }
});

test("os números do jogo cabem na célula: pés dentro dela, escala positiva, barra de vida acima da cabeça e sombra com raio", () => {
  for (const [kind, spec] of entries) {
    assert.ok(Number.isInteger(spec.cell) && spec.cell >= 64 && spec.cell <= 256, `${kind}: célula`);
    assert.ok(spec.pxPerUnit > 0 && spec.pxPerUnit <= 4, `${kind}: escala`);
    assert.ok(spec.footX > 0 && spec.footX < spec.cell && spec.footY > spec.cell / 2 && spec.footY < spec.cell, `${kind}: pés`);
    assert.ok(spec.barY < -20 && spec.barY >= -spec.footY / spec.pxPerUnit, `${kind}: a barra fica entre os pés e o topo da célula`);
    assert.ok(spec.shadowRadius >= 6 && spec.shadowRadius <= 40, `${kind}: sombra`);
  }
});

test("todas as folhas juntas pesam até 12 MB e a pasta não guarda arquivo sem espécie registrada", () => {
  const files = readdirSync("public/creatures");
  const total = files.reduce((n, f) => n + statSync(`public/creatures/${f}`).size, 0);
  assert.ok(total <= MAX_TOTAL_KB * 1024, `${(total / 1024).toFixed(0)} KB`);
  assert.deepEqual(files.filter(f => !(f.replace(/\.png$/, "") in CREATURE_SPRITES)), [], "folha sem registro");
});

/** Pinta a espécie pelo caminho público do jogo e devolve os argumentos de cada `drawImage` (origem x, y, w, h e destino x, y, w, h). */
const drawnImages = (kind: keyof typeof CREATURE_SPRITES, over: Record<string, unknown>): number[][] => {
  const r = new Recorder(), ctx = r.ctx as unknown as { drawImage: (...a: unknown[]) => void };
  const images: number[][] = [], draw = ctx.drawImage.bind(ctx);
  ctx.drawImage = (...a: unknown[]) => { images.push(a.slice(1) as number[]); draw(...a); };
  renderRegionalCreature(r.ctx, { kind, hp: CREATURE_CATALOG[kind!].maxHp, id: "t", motionPhase: 0, moving: 0, ...over } as never, 0, 0, 1);
  return images;
};

test("toda espécie registrada pinta pela folha (o painter chama renderSpriteCreature): UM drawImage da célula certa, pés no ponto do registro, e a regra do quadro 0 parado", () => {
  for (const [kind, spec] of entries) {
    const k = kind as keyof typeof CREATURE_SPRITES;
    setSpriteSheetForTests(spec.sheet, { width: COLUMNS * spec.cell, height: ROWS * spec.cell });
    try {
      const still = drawnImages(k, { vertical: 1 });
      assert.equal(still.length, 1, `${kind}: um desenho só (esqueceu a linha de renderSpriteCreature no painter?)`);
      const [sx, sy, sw, sh, dx, dy, dw, dh] = still[0]!, size = spec.cell / spec.pxPerUnit;
      assert.deepEqual([sx, sy, sw, sh], [0, 0, spec.cell, spec.cell], `${kind}: parada = quadro 0, linha de frente`);
      assert.ok(Math.abs(dx! + spec.footX / spec.pxPerUnit) < 1e-9 && Math.abs(dy! + spec.footY / spec.pxPerUnit) < 1e-9, `${kind}: pés`);
      assert.ok(Math.abs(dw! - size) < 1e-9 && Math.abs(dh! - size) < 1e-9, `${kind}: escala`);
      assert.deepEqual(drawnImages(k, { vertical: -1 })[0]!.slice(0, 2), [0, spec.cell], `${kind}: de costas = linha 1`);
      assert.deepEqual(drawnImages(k, { vertical: 0, facing: 1, moving: 1, motionPhase: Math.PI })[0]!.slice(0, 2), [3 * spec.cell, 2 * spec.cell], `${kind}: andando de lado, fase π = quadro 3, linha 2`);
      assert.deepEqual(drawnImages(k, { vertical: 1, casting: 1 })[0]!.slice(0, 2), [WINDUP_FULL * spec.cell, 0], `${kind}: preparo no auge = coluna 7`);
      assert.deepEqual(drawnImages(k, { vertical: 0, facing: -1, moving: 1, motionPhase: Math.PI })[0]!.slice(0, 2), [3 * spec.cell, 3 * spec.cell], `${kind}: andando para o oeste, fase π = quadro 3, linha 3 (oeste de verdade)`);
      assert.deepEqual(drawnImages(k, { vertical: 0, facing: -1, casting: 1 })[0]!.slice(0, 2), [WINDUP_FULL * spec.cell, 3 * spec.cell], `${kind}: preparo para o oeste = coluna 7, linha 3`);
    } finally { setSpriteSheetForTests(spec.sheet, null); }
    assert.equal(drawnImages(k, { vertical: 1 }).length, 0, `${kind}: sem a folha, usa o desenho por código (nenhuma imagem)`);
  }
});

test("folha antiga de 3 linhas (sem oeste): para o oeste continua espelhando a linha do lado", () => {
  const [kind, spec] = entries[0]!; const k = kind as keyof typeof CREATURE_SPRITES;
  setSpriteSheetForTests(spec.sheet, { width: COLUMNS * spec.cell, height: 3 * spec.cell });
  try {
    assert.deepEqual(drawnImages(k, { vertical: 0, facing: -1, moving: 1, motionPhase: Math.PI })[0]!.slice(0, 2), [3 * spec.cell, 2 * spec.cell], "linha 2 (lado) espelhada");
    assert.deepEqual(drawnImages(k, { vertical: 0, facing: 1, moving: 1, motionPhase: Math.PI })[0]!.slice(0, 2), [3 * spec.cell, 2 * spec.cell], "leste: linha 2");
  } finally { setSpriteSheetForTests(spec.sheet, null); }
});

test("os lotes 1 a 7 do Norte (ADR 0226, 0227, 0229, 0231, 0232, 0233 e 0234) e o lote 1 do Centro (ADR 0235) estão registrados, com os números medidos no Blender", () => {
  assert.deepEqual(CREATURE_SPRITES["snow-hare"], { sheet: "/creatures/snow-hare.png", cell: 112, pxPerUnit: 1.6, footX: 56, footY: 94, shadowRadius: 17, barY: -52 });
  assert.deepEqual(CREATURE_SPRITES["arctic-fox"], { sheet: "/creatures/arctic-fox.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 120, shadowRadius: 24, barY: -50 });
  assert.deepEqual(CREATURE_SPRITES["blizzard-crow"], { sheet: "/creatures/blizzard-crow.png", cell: 128, pxPerUnit: 1.5, footX: 64, footY: 97, shadowRadius: 18, barY: -52 });
  assert.deepEqual(CREATURE_SPRITES["boreal-yeti"], { sheet: "/creatures/boreal-yeti.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 130, shadowRadius: 22, barY: -70 });
  assert.deepEqual(CREATURE_SPRITES["tundra-mammoth"], { sheet: "/creatures/tundra-mammoth.png", cell: 192, pxPerUnit: 1.5, footX: 96, footY: 136, shadowRadius: 30, barY: -54 });
  assert.deepEqual(CREATURE_SPRITES["runic-polar-bear"], { sheet: "/creatures/runic-polar-bear.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 114, shadowRadius: 24, barY: -50 });
  assert.deepEqual(CREATURE_SPRITES["glacial-wolf"], { sheet: "/creatures/glacial-wolf.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 113, shadowRadius: 24, barY: -50 });
  assert.deepEqual(CREATURE_SPRITES["brutal-walrus"], { sheet: "/creatures/brutal-walrus.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 106, shadowRadius: 24, barY: -50 });
  assert.deepEqual(CREATURE_SPRITES["leopard-seal"], { sheet: "/creatures/leopard-seal.png", cell: 192, pxPerUnit: 1.5, footX: 96, footY: 114, shadowRadius: 26, barY: -50 });
  assert.deepEqual(CREATURE_SPRITES["snow-golem"], { sheet: "/creatures/snow-golem.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 126, shadowRadius: 24, barY: -78 });
  assert.deepEqual(CREATURE_SPRITES["mountain-ghost"], { sheet: "/creatures/mountain-ghost.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 127, shadowRadius: 24, barY: -80 });
  assert.deepEqual(CREATURE_SPRITES["mist-specter"], { sheet: "/creatures/mist-specter.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 122, shadowRadius: 24, barY: -80 });
  assert.deepEqual(CREATURE_SPRITES["ice-troll"], { sheet: "/creatures/ice-troll.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 130, shadowRadius: 24, barY: -80 });
  assert.deepEqual(CREATURE_SPRITES["ice-dragon"], { sheet: "/creatures/ice-dragon.png", cell: 192, pxPerUnit: 1.5, footX: 96, footY: 133, shadowRadius: 32, barY: -62 });
  assert.deepEqual(CREATURE_SPRITES["frost-banshee"], { sheet: "/creatures/frost-banshee.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 122, shadowRadius: 24, barY: -80 });
  assert.deepEqual(CREATURE_SPRITES["frost-spirit"], { sheet: "/creatures/frost-spirit.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 122, shadowRadius: 24, barY: -80 });
  assert.deepEqual(CREATURE_SPRITES["gray-wolf"], { sheet: "/creatures/gray-wolf.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 113, shadowRadius: 24, barY: -50 });
  assert.deepEqual(CREATURE_SPRITES["wild-boar"], { sheet: "/creatures/wild-boar.png", cell: 160, pxPerUnit: 1.42, footX: 80, footY: 113, shadowRadius: 24, barY: -50 });
  assert.deepEqual(CREATURE_SPRITES["giant-rat"], { sheet: "/creatures/giant-rat.png", cell: 112, pxPerUnit: 1.4, footX: 56, footY: 94, shadowRadius: 17, barY: -52 });
  assert.deepEqual(CREATURE_SPRITES["ice-elemental"], { sheet: "/creatures/ice-elemental.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 127, shadowRadius: 22, barY: -70 });
  assert.deepEqual(CREATURE_SPRITES["eskimo-hunter"], { sheet: "/creatures/eskimo-hunter.png", cell: 144, pxPerUnit: 1.5, footX: 72, footY: 122, shadowRadius: 14, barY: -72 });
  assert.deepEqual(CREATURE_SPRITES["eskimo-shaman"], { sheet: "/creatures/eskimo-shaman.png", cell: 144, pxPerUnit: 1.5, footX: 72, footY: 122, shadowRadius: 14, barY: -72 });
  assert.deepEqual(CREATURE_SPRITES["snow-barbarian"], { sheet: "/creatures/snow-barbarian.png", cell: 144, pxPerUnit: 1.5, footX: 72, footY: 122, shadowRadius: 14, barY: -72 });
  assert.deepEqual(CREATURE_SPRITES["snow-berserker"], { sheet: "/creatures/snow-berserker.png", cell: 144, pxPerUnit: 1.5, footX: 72, footY: 122, shadowRadius: 14, barY: -72 });
  assert.deepEqual(CREATURE_SPRITES["snow-archer"], { sheet: "/creatures/snow-archer.png", cell: 144, pxPerUnit: 1.5, footX: 72, footY: 122, shadowRadius: 14, barY: -72 });
  assert.deepEqual(CREATURE_SPRITES["frozen-knight"], { sheet: "/creatures/frozen-knight.png", cell: 144, pxPerUnit: 1.5, footX: 72, footY: 122, shadowRadius: 14, barY: -72 });
});


test("Caranguejo de Coral Gigante (ADR 0228): folha real do CH Blender registrada com pivô e escala candidatos", () => {
  assert.deepEqual(CREATURE_SPRITES["coral-crab"], { sheet: "/creatures/coral-crab.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 106, shadowRadius: 25, barY: -45 });
});
