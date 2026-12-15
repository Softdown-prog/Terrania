import { renderSlime } from "../../src/render/creatures/center/slimes/slime.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { REGIONAL_CREATURE_KINDS } from "../../src/monsters/catalog.ts";
import { CREATURE_SPRITES, paintCreatureSheet } from "../../src/render/creatures/shared/creatureSprites.ts";
import { WALK_FRAMES, WINDUP_FULL, spriteCell, spriteRows, SPRITE_COLUMNS } from "../../src/render/sprites/spriteCell.ts";
import { setSpriteSheetForTests } from "../../src/render/sprites/spriteSheet.ts";
import { renderRegionalCreature } from "../../src/render/regionalCreatures.ts";
import { CREATURE_CATALOG } from "../../src/actors/CreatureCatalog.ts";
import { Recorder } from "../helpers/recordingContext.ts";

/** Criaturas em 3D pré-renderizado (ADR 0225, 0235 e 0237): toda espécie registrada tem folha de 8 colunas e, conforme `layoutVersion`, 3 linhas (V1, oeste espelhado) ou 4 (V2: frente, costas, lado e oeste de verdade), leve, com os números do jogo coerentes com ela. */
const COLUMNS = SPRITE_COLUMNS;
const rowsOf = (spec: { layoutVersion?: 1 | 2 }): number => spriteRows(spec.layoutVersion ?? 1);
const ATLAS_POLICY = JSON.parse(readFileSync("scripts/sprites3d/atlas_policy.json", "utf8")) as {
  contract: string; maxSheetBytes: number; maxTotalCreatureBytes: number; maxDecodedSheetBytes: number;
  defaultColorMode: string; paletteReduction: string; pngOptimization: string;
};
test("ADR 0261: 1 MiB por folha, RGBA, paleta opcional e 12 MiB agregados", () => {
  assert.equal(ATLAS_POLICY.contract, "TERRANIA_SPRITE_ATLAS_POLICY_V1");
  assert.equal(ATLAS_POLICY.maxSheetBytes, 1024 * 1024);
  assert.equal(ATLAS_POLICY.maxTotalCreatureBytes, 12 * 1024 * 1024);
  assert.equal(ATLAS_POLICY.maxDecodedSheetBytes, 8 * 1024 * 1024);
  assert.equal(ATLAS_POLICY.defaultColorMode, "RGBA");
  assert.equal(ATLAS_POLICY.paletteReduction, "explicit-opt-in-only");
  assert.equal(ATLAS_POLICY.pngOptimization, "lossless");
});


const entries = Object.entries(CREATURE_SPRITES) as [string, NonNullable<(typeof CREATURE_SPRITES)[keyof typeof CREATURE_SPRITES]>][];

test("o formato da folha: 6 quadros de caminhada mais 2 de preparo (8 colunas) em 4 linhas", () => {
  assert.equal(WALK_FRAMES, 6); assert.equal(COLUMNS, 8);
});

test("o registro só tem o Slime inicial e espécies regionais de verdade, uma folha por espécie, em /creatures/<espécie>.png", () => {
  assert.ok(entries.length >= 1);
  for (const [kind, spec] of entries) {
    assert.ok(kind === "slime" || (REGIONAL_CREATURE_KINDS as readonly string[]).includes(kind), kind);
    assert.equal(spec.sheet, `/creatures/${kind}.png`, kind);
  }
  assert.equal(new Set(entries.map(([, s]) => s.sheet)).size, entries.length, "folhas repetidas");
});

test("cada folha existe, é PNG RGBA 8 bits/canal e pesa até 1 MiB (ADR 0261)", () => {
  for (const [kind, spec] of entries) {
    const file = `public${spec.sheet}`;
    assert.ok(existsSync(file), `${kind}: falta ${file}`);
    const png = readFileSync(file);
    assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], `${kind}: assinatura PNG`);
    assert.equal(png.readUInt32BE(16), COLUMNS * spec.cell, `${kind}: largura`);
    assert.equal(png.readUInt32BE(20), rowsOf(spec) * spec.cell, `${kind}: altura`);
    assert.equal(png.readUInt8(24), 8, `${kind}: 8 bits/canal`);
    assert.equal(png.readUInt8(25), 6, `${kind}: RGBA`);
    assert.ok(png.byteLength <= ATLAS_POLICY.maxSheetBytes, `${kind}: ${(png.byteLength / 1024).toFixed(0)} KiB > 1 MiB`);
    assert.ok(png.readUInt32BE(16) * png.readUInt32BE(20) * 4 <= ATLAS_POLICY.maxDecodedSheetBytes, `${kind}: RGBA decodificado > 8 MiB`);
  }
});

test("os números do jogo cabem na célula: pés dentro dela, escala positiva, barra de vida acima da cabeça e sombra com raio", () => {
  for (const [kind, spec] of entries) {
    assert.ok(Number.isInteger(spec.cell) && spec.cell >= 64 && spec.cell <= 256, `${kind}: célula`);
    assert.ok(spec.pxPerUnit > 0 && spec.pxPerUnit <= 4, `${kind}: escala`);
    assert.ok(spec.footX > 0 && spec.footX < spec.cell && spec.footY > spec.cell / 2 && spec.footY < spec.cell, `${kind}: pés`);
    const smallSandBeetle = kind === "sand-beetle";
    assert.ok(spec.barY < (smallSandBeetle ? -10 : -20) && spec.barY >= -spec.footY / spec.pxPerUnit, `${kind}: a barra fica entre os pés e o topo da célula`);
    // O besouro ocupa poucas unidades no mundo; o contrato dele tem medidas próprias.
    assert.ok(spec.shadowRadius >= (smallSandBeetle ? 4 : 6) && spec.shadowRadius <= 40, `${kind}: sombra`);
  }
});

test("teto agregado de 12 MiB continua independente do teto individual de 1 MiB", () => {
  // `npcs/` guarda as folhas dos moradores (ADR 0256; registro e carimbo em tests/creatures/npc-sprites.test.ts), mas pesa no mesmo teto de 12 MB.
  const files = readdirSync("public/creatures").filter(f => f !== "npcs");
  const npcFiles = readdirSync("public/creatures/npcs").map(f => `npcs/${f}`);
  const total = [...files, ...npcFiles].reduce((n, f) => n + statSync(`public/creatures/${f}`).size, 0);
  assert.ok(total <= ATLAS_POLICY.maxTotalCreatureBytes, `${(total / 1024).toFixed(0)} KiB > 12 MiB`);
  assert.deepEqual(files.filter(f => !(f.replace(/\.png$/, "") in CREATURE_SPRITES)), [], "folha sem registro");
});

/** Pinta a espécie pelo caminho público do jogo e devolve os argumentos de cada `drawImage` (origem x, y, w, h e destino x, y, w, h). */
const drawnImages = (kind: keyof typeof CREATURE_SPRITES, over: Record<string, unknown>): number[][] => {
  const r = new Recorder(), ctx = r.ctx as unknown as { drawImage: (...a: unknown[]) => void };
  const images: number[][] = [], draw = ctx.drawImage.bind(ctx);
  ctx.drawImage = (...a: unknown[]) => { images.push(a.slice(1) as number[]); draw(...a); };
  if (kind === "slime") {
    const vertical = Number(over.vertical ?? 1), facing = Number(over.facing ?? 1);
    renderSlime(r.ctx, { hp: CREATURE_CATALOG.slime.maxHp, bounce: 0, id: "t", hopPhase: Number(over.motionPhase ?? 0) }, 0, 0, {
      lookX: vertical === 0 ? facing : 0, lookY: vertical, bite: Number(over.casting ?? 0),
    });
  } else {
    renderRegionalCreature(r.ctx, { kind, hp: CREATURE_CATALOG[kind!].maxHp, id: "t", motionPhase: 0, moving: 0, ...over } as never, 0, 0, 1);
  }
  return images;
};

test("toda espécie registrada pinta pela folha (o painter chama renderSpriteCreature): UM drawImage da célula certa, pés no ponto do registro, e a regra do quadro 0 parado", () => {
  for (const [kind, spec] of entries) {
    const k = kind as keyof typeof CREATURE_SPRITES;
    setSpriteSheetForTests(spec.sheet, { width: COLUMNS * spec.cell, height: rowsOf(spec) * spec.cell });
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

test("os lotes 1 a 7 do Norte (ADR 0226, 0227, 0229, 0231, 0232, 0233 e 0234) e os lotes 1 e 2 do Centro (ADR 0236 e 0238) estão registrados, com os números medidos no Blender", () => {
  assert.deepEqual(CREATURE_SPRITES["snow-hare"], { sheet: "/creatures/snow-hare.png", cell: 112, pxPerUnit: 1.6, footX: 56, footY: 94, shadowRadius: 17, barY: -52, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["arctic-fox"], { sheet: "/creatures/arctic-fox.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 120, shadowRadius: 24, barY: -50, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["blizzard-crow"], { sheet: "/creatures/blizzard-crow.png", cell: 128, pxPerUnit: 1.5, footX: 64, footY: 97, shadowRadius: 18, barY: -52, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["boreal-yeti"], { sheet: "/creatures/boreal-yeti.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 130, shadowRadius: 22, barY: -70, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["tundra-mammoth"], { sheet: "/creatures/tundra-mammoth.png", cell: 192, pxPerUnit: 1.5, footX: 96, footY: 136, shadowRadius: 30, barY: -54, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["runic-polar-bear"], { sheet: "/creatures/runic-polar-bear.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 114, shadowRadius: 24, barY: -50, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["glacial-wolf"], { sheet: "/creatures/glacial-wolf.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 113, shadowRadius: 24, barY: -50, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["brutal-walrus"], { sheet: "/creatures/brutal-walrus.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 106, shadowRadius: 24, barY: -50, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["leopard-seal"], { sheet: "/creatures/leopard-seal.png", cell: 192, pxPerUnit: 1.5, footX: 96, footY: 114, shadowRadius: 26, barY: -50, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["snow-golem"], { sheet: "/creatures/snow-golem.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 126, shadowRadius: 24, barY: -78, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["mountain-ghost"], { sheet: "/creatures/mountain-ghost.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 127, shadowRadius: 24, barY: -80, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["mist-specter"], { sheet: "/creatures/mist-specter.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 122, shadowRadius: 24, barY: -80, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["ice-troll"], { sheet: "/creatures/ice-troll.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 130, shadowRadius: 24, barY: -80, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["ice-dragon"], { sheet: "/creatures/ice-dragon.png", cell: 192, pxPerUnit: 1.5, footX: 96, footY: 133, shadowRadius: 32, barY: -62, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["frost-banshee"], { sheet: "/creatures/frost-banshee.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 122, shadowRadius: 24, barY: -80, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["frost-spirit"], { sheet: "/creatures/frost-spirit.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 122, shadowRadius: 24, barY: -80, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["gray-wolf"], { sheet: "/creatures/gray-wolf.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 113, shadowRadius: 24, barY: -50, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["wild-boar"], { sheet: "/creatures/wild-boar.png", cell: 160, pxPerUnit: 1.42, footX: 80, footY: 113, shadowRadius: 24, barY: -50, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["giant-rat"], { sheet: "/creatures/giant-rat.png", cell: 112, pxPerUnit: 1.4, footX: 56, footY: 94, shadowRadius: 17, barY: -52, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["cave-bat"], { sheet: "/creatures/cave-bat.png", cell: 128, pxPerUnit: 1.8, footX: 64, footY: 115, shadowRadius: 16, barY: -62, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["root-spider"], { sheet: "/creatures/root-spider.png", cell: 128, pxPerUnit: 1.4, footX: 64, footY: 92, shadowRadius: 20, barY: -50, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["vine-snake"], { sheet: "/creatures/vine-snake.png", cell: 160, pxPerUnit: 1.55, footX: 80, footY: 101, shadowRadius: 26, barY: -44, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["root-beetle"], { sheet: "/creatures/root-beetle.png", cell: 128, pxPerUnit: 1.5, footX: 64, footY: 85, shadowRadius: 21, barY: -48, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["moss-slime"], { sheet: "/creatures/moss-slime.png", cell: 128, pxPerUnit: 2.3, footX: 64, footY: 94, shadowRadius: 20, barY: -40, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["walking-mushroom"], { sheet: "/creatures/walking-mushroom.png", cell: 160, pxPerUnit: 2.15, footX: 80, footY: 126, shadowRadius: 18, barY: -58, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["living-root"], { sheet: "/creatures/living-root.png", cell: 160, pxPerUnit: 2, footX: 80, footY: 118, shadowRadius: 24, barY: -53, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["elder-cave-ent"], { sheet: "/creatures/elder-cave-ent.png", cell: 192, pxPerUnit: 2.2, footX: 96, footY: 162, shadowRadius: 26, barY: -73, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["poison-scout-toad"], { sheet: "/creatures/poison-scout-toad.png", cell: 128, pxPerUnit: 1.7, footX: 64, footY: 83, shadowRadius: 20, barY: -32, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["mire-hydra"], { sheet: "/creatures/mire-hydra.png", cell: 192, pxPerUnit: 1.67, footX: 96, footY: 126, shadowRadius: 32, barY: -60, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["rotten-marsh-ent"], { sheet: "/creatures/rotten-marsh-ent.png", cell: 192, pxPerUnit: 2.2, footX: 96, footY: 162, shadowRadius: 26, barY: -73, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["ice-elemental"], { sheet: "/creatures/ice-elemental.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 127, shadowRadius: 22, barY: -70, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["eskimo-hunter"], { sheet: "/creatures/eskimo-hunter.png", cell: 144, pxPerUnit: 1.5, footX: 72, footY: 122, shadowRadius: 14, barY: -72, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["eskimo-shaman"], { sheet: "/creatures/eskimo-shaman.png", cell: 144, pxPerUnit: 1.5, footX: 72, footY: 122, shadowRadius: 14, barY: -72, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["snow-barbarian"], { sheet: "/creatures/snow-barbarian.png", cell: 144, pxPerUnit: 1.5, footX: 72, footY: 122, shadowRadius: 14, barY: -72, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["snow-berserker"], { sheet: "/creatures/snow-berserker.png", cell: 144, pxPerUnit: 1.5, footX: 72, footY: 122, shadowRadius: 14, barY: -72, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["snow-archer"], { sheet: "/creatures/snow-archer.png", cell: 144, pxPerUnit: 1.5, footX: 72, footY: 122, shadowRadius: 14, barY: -72, layoutVersion: 2 });
  assert.deepEqual(CREATURE_SPRITES["frozen-knight"], { sheet: "/creatures/frozen-knight.png", cell: 144, pxPerUnit: 1.5, footX: 72, footY: 122, shadowRadius: 14, barY: -72, layoutVersion: 2 });
});


test("Caranguejo de Coral Gigante (ADR 0228): folha real do CH Blender registrada com pivô e escala candidatos", () => {
  assert.deepEqual(CREATURE_SPRITES["coral-crab"], { sheet: "/creatures/coral-crab.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 106, shadowRadius: 25, barY: -45, layoutVersion: 2 });
});


test("V2: quatro linhas, oeste independente em repouso, caminhada e preparo; V1 preservado", () => {
  assert.equal(spriteRows(1), 3); assert.equal(spriteRows(2), 4);
  for (const [vertical, facing, row] of [[1, -1, 0], [-1, -1, 1], [0, 1, 2], [0, -1, 3]] as const) {
    for (let col = 0; col < 8; col++) {
      const motion = { phase: col < 6 ? (col + .1) * Math.PI / 3 : 0,
        moving: col > 0 && col < 6 ? 1 : 0, bite: col === 6 ? .5 : col === 7 ? 1 : 0 };
      assert.deepEqual(spriteCell(motion, vertical, facing, 2), { col, row, mirror: false });
    }
  }
  const still = { phase: 0, moving: 0, bite: 0 };
  assert.deepEqual(spriteCell(still, 0, -1), { col: 0, row: 2, mirror: true });
  assert.deepEqual(spriteCell(still, 0, -1, 1), { col: 0, row: 2, mirror: true });
  assert.deepEqual(spriteCell(still, undefined, -1, 2), { col: 0, row: 0, mirror: false });
});

test("V2: Canvas usa a linha oeste sem escala negativa e recusa folha de versão errada", () => {
  const v2 = CREATURE_SPRITES["coral-crab"]!;
  assert.equal(v2.layoutVersion, 2);
  const legacy = { ...v2, layoutVersion: 1 as const };
  const c = { base: "#a06040", light: "#e0a070", dark: "#503040", accent: "#7ab79a", eye: "#fff1b6", extra: "#7ab79a" };
  const actor = { kind: "coral-crab", hp: CREATURE_CATALOG["coral-crab"].maxHp, id: "test-v2",
    vertical: 0, facing: -1, moving: 1, motionPhase: Math.PI } as const;
  const run = (spec: { sheet: string; cell: number; pxPerUnit: number; footX: number; footY: number; shadowRadius: number; barY: number; layoutVersion?: 1 | 2 }, height: number, width = 8 * spec.cell) => {
    const recorder = new Recorder(), ctx = recorder.ctx;
    const draws: number[][] = [], scales: number[][] = [];
    const draw = ctx.drawImage.bind(ctx) as (...args: unknown[]) => void;
    const scale = ctx.scale.bind(ctx);
    ctx.drawImage = ((...args: unknown[]) => { draws.push(args.slice(1) as number[]); draw(...args); }) as typeof ctx.drawImage;
    ctx.scale = (x,y) => { scales.push([x,y]); scale(x,y); };
    const drawn = paintCreatureSheet(ctx, { width, height }, spec, actor, c, 0, 0, 1);
    return { drawn, draws, scales };
  };
  const west = run(v2, 4 * v2.cell);
  assert.equal(west.drawn, true);
  assert.equal(west.draws.length, 1);
  assert.deepEqual(west.draws[0]!.slice(0,4), [3*v2.cell, 3*v2.cell, v2.cell, v2.cell]);
  assert.ok(west.scales.every(([x]) => x! > 0));
  const old = run(legacy, 3 * legacy.cell);
  assert.equal(old.drawn, true);
  assert.deepEqual(old.draws[0]!.slice(0,4), [3*legacy.cell, 2*legacy.cell, legacy.cell, legacy.cell]);
  assert.ok(old.scales.some(([x]) => x === -1));
  for (const bad of [run(v2,3*v2.cell),run(legacy,4*legacy.cell),run(v2,4*v2.cell,7*v2.cell)]) {
    assert.equal(bad.drawn,false);
    assert.deepEqual(bad.draws,[]);
    assert.deepEqual(bad.scales,[]);
  }
});

test("folha incompatível no cache real retorna ao painter procedural", () => {
  const spec = CREATURE_SPRITES["coral-crab"]!;
  setSpriteSheetForTests(spec.sheet, { width: 8 * spec.cell, height: 3 * spec.cell });
  try {
    assert.equal(drawnImages("coral-crab", { vertical: 0, facing: -1 }).length, 0);
  } finally { setSpriteSheetForTests(spec.sheet, null); }
});

test("Slime comum ferido mantém a reação procedural mesmo com a folha carregada", () => {
  const spec = CREATURE_SPRITES.slime!;
  const rec = new Recorder();
  let atlasDraws = 0;
  const image = { width: 8 * spec.cell, height: 4 * spec.cell };
  const draw = rec.ctx.drawImage.bind(rec.ctx);
  rec.ctx.drawImage = (...args: Parameters<typeof draw>) => {
    if ((args[0] as unknown) === image) atlasDraws++;
    Reflect.apply(draw, rec.ctx, args);
  };
  setSpriteSheetForTests(spec.sheet, image);
  try {
    renderSlime(rec.ctx, { id: "slime-test", hp: 2, bounce: 0 }, 0, 0);
    assert.equal(atlasDraws, 1, "o corpo saudável deve usar a folha");
    renderSlime(rec.ctx, { id: "slime-test", hp: 1, bounce: 0, hurtTime: .15 }, 0, 0);
    assert.equal(atlasDraws, 1, "a reação ao golpe deve preservar o desenho original");
    assert.equal(rec.metrics().saves, rec.metrics().restores);
  } finally { setSpriteSheetForTests(spec.sheet, null); }
});


test("Rato das Dunas usa a segunda prancha RGBA com quatro linhas independentes (ADR 0264)", () => {
  const spec = CREATURE_SPRITES["dune-rat"];
  assert.deepEqual(spec, { sheet: "/creatures/dune-rat.png", cell: 96, pxPerUnit: 1.28, footX: 48, footY: 77, shadowRadius: 13, barY: -39, layoutVersion: 2 });
  setSpriteSheetForTests(spec.sheet, { width: 768, height: 384 });
  try {
    assert.deepEqual(drawnImages("dune-rat", { vertical: 0, facing: 1, moving: 1, motionPhase: Math.PI })[0]!.slice(0, 2), [288, 192]);
    assert.deepEqual(drawnImages("dune-rat", { vertical: 0, facing: -1, moving: 1, motionPhase: Math.PI })[0]!.slice(0, 2), [288, 288]);
  } finally { setSpriteSheetForTests(spec.sheet, null); }
  assert.equal(drawnImages("dune-rat", { vertical: 1 }).length, 0, "Painter original continua como fallback");
});

test("Víbora-de-Chifre: a prancha aprovada tem quatro direções e preserva o fallback", () => {
  const spec = CREATURE_SPRITES["horned-viper"];
  assert.deepEqual(spec, { sheet: "/creatures/horned-viper.png", cell: 112, pxPerUnit: 1.55, footX: 56, footY: 76, shadowRadius: 16, barY: -48, layoutVersion: 2 });
  setSpriteSheetForTests(spec.sheet, { width: 896, height: 448 });
  try {
    for (const [vertical, facing, row] of [[1, -1, 0], [-1, -1, 1], [0, 1, 2], [0, -1, 3]] as const) {
      assert.deepEqual(drawnImages("horned-viper", { vertical, facing, moving: 1, motionPhase: Math.PI })[0]!.slice(0, 4), [336, 112 * row, 112, 112]);
    }
  } finally { setSpriteSheetForTests(spec.sheet, null); }
  assert.equal(drawnImages("horned-viper", { vertical: 1 }).length, 0);
});

test("Besouro da Areia usa quatro vistas V2 e preserva o desenho enterrado", () => {
  const spec = CREATURE_SPRITES["sand-beetle"];
  assert.deepEqual(spec, { sheet: "/creatures/sand-beetle.png", cell: 64, pxPerUnit: 4, footX: 32, footY: 52, shadowRadius: 4.95, barY: -12.5, layoutVersion: 2 });
  setSpriteSheetForTests(spec.sheet, { width: 512, height: 256 });
  try {
    for (const [vertical, facing, row] of [[1, 1, 0], [-1, 1, 1], [0, 1, 2], [0, -1, 3]] as const) {
      const [draw] = drawnImages("sand-beetle", { hp: 40, vertical, facing, moving: 1, motionPhase: Math.PI });
      assert.deepEqual(draw, [192, 64 * row, 64, 64, -8, -13, 16, 16]);
    }
    assert.equal(drawnImages("sand-beetle", { hp: 8, vertical: 1 }).length, 1, "20% exatos ainda não enterram");
    assert.equal(drawnImages("sand-beetle", { hp: 7, vertical: 1 }).length, 0, "abaixo de 20% mantém o efeito de areia procedural");
  } finally { setSpriteSheetForTests(spec.sheet, null); }
  assert.equal(drawnImages("sand-beetle", { hp: 40, vertical: 1 }).length, 0);
  setSpriteSheetForTests(spec.sheet, { width: 512, height: 192 });
  try {
    assert.equal(drawnImages("sand-beetle", { hp: 40, vertical: 1 }).length, 0, "atlas legado/incompleto não pode substituir o procedimento");
  } finally { setSpriteSheetForTests(spec.sheet, null); }
});

test("Brotinho de Cacto: repouso, pulinho e preparo dos espinhos usam a folha aprovada em quatro vistas", () => {
  const spec = CREATURE_SPRITES["cactus-sprout"];
  assert.deepEqual(spec, { sheet: "/creatures/cactus-sprout.png", cell: 96, pxPerUnit: 1.28, footX: 48, footY: 80, shadowRadius: 19, barY: -60, layoutVersion: 2 });
  setSpriteSheetForTests(spec.sheet, { width: 768, height: 384 });
  try {
    for (const [vertical, facing, row] of [[1, 1, 0], [-1, 1, 1], [0, 1, 2], [0, -1, 3]] as const) {
      const view = { vertical, facing };
      const rect = (motion: Record<string, unknown>) => drawnImages("cactus-sprout", { ...view, ...motion })[0]?.slice(0, 4);
      assert.deepEqual(rect({}), [0, 96 * row, 96, 96]);
      assert.deepEqual(rect({ moving: 1, motionPhase: Math.PI }), [288, 96 * row, 96, 96]);
      assert.deepEqual(rect({ casting: .5 }), [576, 96 * row, 96, 96]);
      assert.deepEqual(rect({ casting: 1 }), [672, 96 * row, 96, 96]);
    }
  } finally { setSpriteSheetForTests(spec.sheet, null); }
  assert.equal(drawnImages("cactus-sprout", { vertical: 1 }).length, 0);
});

test("Escorpião das Dunas usa quatro vistas com locomoção, preparo do ferrão e fallback Canvas", () => {
  const spec = CREATURE_SPRITES["dune-scorpion"];
  assert.deepEqual(spec, { sheet: "/creatures/dune-scorpion.png", cell: 120, pxPerUnit: 1, footX: 60, footY: 87, shadowRadius: 25, barY: -80, layoutVersion: 2 });
  const draw = (visual: Record<string, unknown>) => drawnImages("dune-scorpion", { hp: 150, ...visual });
  setSpriteSheetForTests(spec.sheet, { width: 960, height: 480 });
  try {
    for (const [vertical, facing, row] of [[1, 1, 0], [-1, 1, 1], [0, 1, 2], [0, -1, 3]] as const) {
      const view = { vertical, facing };
      for (const [state, col] of [[{}, 0], [{ moving: 1, motionPhase: Math.PI }, 3], [{ casting: .5 }, 6], [{ casting: 1 }, 7]] as const) {
        assert.deepEqual(draw({ ...view, ...state })[0], [120 * col, 120 * row, 120, 120, -60, -87, 120, 120]);
      }
    }
    setSpriteSheetForTests(spec.sheet, { width: 960, height: 360 });
    assert.equal(draw({ vertical: 1 }).length, 0);
  } finally { setSpriteSheetForTests(spec.sheet, null); }
  assert.equal(draw({ vertical: 1 }).length, 0);
});

test("Abutre Carniceiro: o galho só aparece em repouso, não durante voo ou rasante", () => {
  const spec = CREATURE_SPRITES["carrion-vulture"];
  assert.deepEqual(spec, { sheet: "/creatures/carrion-vulture.png", cell: 140, pxPerUnit: 1, footX: 70, footY: 109, shadowRadius: 23, barY: -72, layoutVersion: 2, separateIdle: true });
  const draw = (view: Record<string, unknown>) => drawnImages("carrion-vulture", { hp: 50, ...view });
  setSpriteSheetForTests(spec.sheet, { width: 1120, height: 560 });
  try {
    for (const [vertical, facing, row] of [[1, 1, 0], [-1, 1, 1], [0, 1, 2], [0, -1, 3]] as const) {
      const rect = (state: Record<string, unknown>) => draw({ vertical, facing, ...state })[0];
      const expected = (col: number) => [140 * col, 140 * row, 140, 140, -70, -109, 140, 140];
      assert.deepEqual(rect({ motionPhase: Math.PI }), expected(0));
      for (const p of [0, 1, 2, 3, 4]) {
        assert.deepEqual(rect({ moving: 1, motionPhase: Math.PI * 2 * (p + .5) / 5 }), expected(p + 1));
      }
      assert.deepEqual(rect({ moving: 1, motionPhase: 2 * Math.PI }), expected(1));
      assert.deepEqual(rect({ moving: 1, casting: .4 }), expected(6));
      assert.deepEqual(rect({ casting: 1 }), expected(7));
    }
    setSpriteSheetForTests(spec.sheet, { width: 1120, height: 420 });
    assert.equal(draw({ vertical: 1 }).length, 0);
  } finally { setSpriteSheetForTests(spec.sheet, null); }
  assert.equal(draw({ vertical: 1 }).length, 0);
});

test("Verme da Areia Carniceiro: quatro vistas, ondulação, preparo de escavação e fallback Canvas", () => {
  const spec = CREATURE_SPRITES["carrion-sandworm"];
  assert.deepEqual(spec, { sheet: "/creatures/carrion-sandworm.png", cell: 148, pxPerUnit: 1, footX: 74, footY: 111, shadowRadius: 24, barY: -95, layoutVersion: 2 });
  const draw = (view: Record<string, unknown>) => drawnImages("carrion-sandworm", { hp: 310, ...view });
  setSpriteSheetForTests(spec.sheet, { width: 1184, height: 592 });
  try {
    for (const [vertical, facing, row] of [[1, 1, 0], [-1, 1, 1], [0, 1, 2], [0, -1, 3]] as const) {
      for (const [state, col] of [[{}, 0], [{ moving: 1, motionPhase: Math.PI }, 3], [{ casting: .5 }, 6], [{ casting: 1 }, 7]] as const) {
        assert.deepEqual(draw({ vertical, facing, ...state })[0], [148 * col, 148 * row, 148, 148, -74, -111, 148, 148]);
      }
    }
    setSpriteSheetForTests(spec.sheet, { width: 1184, height: 444 });
    assert.equal(draw({ vertical: 1 }).length, 0, "uma folha sem oeste mantém o Canvas");
  } finally { setSpriteSheetForTests(spec.sheet, null); }
  assert.equal(draw({ vertical: 1 }).length, 0);
});

test("Goblin Saqueador: a folha usa quatro vistas e não apaga a nuvem de areia", () => {
  const spec = CREATURE_SPRITES["sand-goblin"];
  assert.deepEqual(spec, { sheet: "/creatures/sand-goblin.png", cell: 96, pxPerUnit: 1, footX: 48, footY: 74, shadowRadius: 16, barY: -72, layoutVersion: 2 });
  setSpriteSheetForTests(spec.sheet, { width: 768, height: 384 });
  try {
    for (const [vertical, facing, row] of [[1, 1, 0], [-1, 1, 1], [0, 1, 2], [0, -1, 3]] as const) {
      const rec = new Recorder();
      let clouds = 0;
      const original = rec.ctx.createRadialGradient;
      rec.ctx.createRadialGradient = (...coords) => {
        if (coords[0] === 20 && coords[1] === -16 && coords[5] === 34) clouds++;
        return original.apply(rec.ctx, coords);
      };
      const view = { kind: "sand-goblin", hp: 20, vertical, facing } as const;
      renderRegionalCreature(rec.ctx, view, 0, 0, 1);
      assert.equal(clouds, 0);
      renderRegionalCreature(rec.ctx, { ...view, casting: .5 }, 0, 0, 1);
      assert.equal(clouds, 1, "a nuvem do preparo ainda é desenhada");
      assert.deepEqual(drawnImages("sand-goblin", { ...view, casting: .5 })[0], [576, 96 * row, 96, 96, -48, -74, 96, 96]);
    }
  } finally { setSpriteSheetForTests(spec.sheet, null); }
  assert.equal(drawnImages("sand-goblin", { vertical: 1 }).length, 0);
});

test("Troll de Barro Seco: passada pesada, preparo de arremesso e quatro vistas com fallback", () => {
  const spec = CREATURE_SPRITES["clay-troll"];
  assert.deepEqual(spec, { sheet: "/creatures/clay-troll.png", cell: 116, pxPerUnit: 1, footX: 58, footY: 89, shadowRadius: 24, barY: -82, layoutVersion: 2 });
  setSpriteSheetForTests(spec.sheet, { width: 928, height: 464 });
  try {
    for (const [vertical, facing, row] of [[1, 1, 0], [-1, 1, 1], [0, 1, 2], [0, -1, 3]] as const) {
      for (const [state, col] of [[{}, 0], [{ moving: 1, motionPhase: Math.PI }, 3], [{ casting: .5 }, 6], [{ casting: 1 }, 7]] as const) {
        assert.deepEqual(drawnImages("clay-troll", { hp: 145, vertical, facing, ...state })[0], [116 * col, 116 * row, 116, 116, -58, -89, 116, 116]);
      }
    }
    setSpriteSheetForTests(spec.sheet, { width: 928, height: 348 });
    assert.equal(drawnImages("clay-troll", { vertical: 1 }).length, 0);
  } finally { setSpriteSheetForTests(spec.sheet, null); }
  assert.equal(drawnImages("clay-troll", { vertical: 1 }).length, 0);
});

test("Diabrete de Miragem: quatro direções, chamas animadas e poses de preparo, com fallback", () => {
  const spec = CREATURE_SPRITES["mirage-imp"];
  assert.deepEqual(spec, { sheet: "/creatures/mirage-imp.png", cell: 102, pxPerUnit: 1, footX: 51, footY: 80, shadowRadius: 16, barY: -76, layoutVersion: 2 });
  const draw = (visual: Record<string, unknown>) => drawnImages("mirage-imp", { hp: 55, ...visual });
  setSpriteSheetForTests(spec.sheet, { width: 816, height: 408 });
  try {
    for (const [vertical, facing, row] of [[1, 1, 0], [-1, 1, 1], [0, 1, 2], [0, -1, 3]] as const) {
      for (const [state, col] of [[{}, 0], [{ moving: 1, motionPhase: Math.PI }, 3], [{ casting: .5 }, 6], [{ casting: 1 }, 7]] as const) {
        assert.deepEqual(draw({ vertical, facing, ...state })[0], [102 * col, 102 * row, 102, 102, -51, -80, 102, 102]);
      }
    }
    setSpriteSheetForTests(spec.sheet, { width: 816, height: 306 });
    assert.equal(draw({ vertical: 1 }).length, 0);
  } finally { setSpriteSheetForTests(spec.sheet, null); }
  assert.equal(draw({ vertical: 1 }).length, 0);
});

test("Escaravelho Solar: quatro vistas, caminhada e preparo, com desenho Canvas de reserva", () => {
  const spec = CREATURE_SPRITES["solar-scarab"];
  const draw = (visual: Record<string, unknown>) => drawnImages("solar-scarab", { hp: 130, ...visual });
  assert.equal(spec.cell / spec.pxPerUnit, 89);
  setSpriteSheetForTests(spec.sheet, { width: 960, height: 480 });
  try {
    for (const [vertical, facing, row] of [[1, 1, 0], [-1, 1, 1], [0, 1, 2], [0, -1, 3]] as const) {
      for (const [state, col] of [[{}, 0], [{ moving: 1, motionPhase: Math.PI }, 3], [{ casting: .5 }, 6], [{ casting: 1 }, 7]] as const) {
        const images = draw({ vertical, facing, ...state });
        assert.equal(images.length, 1);
        assert.deepEqual(images[0]!.slice(0, 4), [120 * col, 120 * row, 120, 120]);
      }
    }
    setSpriteSheetForTests(spec.sheet, { width: 960, height: 360 });
    assert.equal(draw({ vertical: 1 }).length, 0);
  } finally { setSpriteSheetForTests(spec.sheet, null); }
  assert.equal(draw({ vertical: 1 }).length, 0);
});

test("Orc Nômade: repouso separado, passada e preparo nas quatro direções", () => {
  const spec = CREATURE_SPRITES["desert-orc"];
  const draw = (visual: Record<string, unknown>) => drawnImages("desert-orc", { hp: 110, ...visual });
  assert.equal(spec.cell / spec.pxPerUnit, 126);
  setSpriteSheetForTests(spec.sheet, { width: 1152, height: 576 });
  try {
    for (const [vertical, facing, row] of [[1, 1, 0], [-1, 1, 1], [0, 1, 2], [0, -1, 3]] as const) {
      for (const [state, col] of [[{}, 0], [{ moving: 1, motionPhase: 0 }, 1], [{ casting: .5 }, 6], [{ casting: 1 }, 7]] as const) {
        const images = draw({ vertical, facing, ...state });
        assert.equal(images.length, 1);
        assert.deepEqual(images[0]!.slice(0, 4), [144 * col, 144 * row, 144, 144]);
      }
    }
    setSpriteSheetForTests(spec.sheet, { width: 1152, height: 432 });
    assert.equal(draw({ vertical: 1 }).length, 0);
  } finally { setSpriteSheetForTests(spec.sheet, null); }
  assert.equal(draw({ vertical: 1 }).length, 0);
});

test("Elfo Patrulheiro: repouso separado, passada e preparo nas quatro direções", () => {
  const spec = CREATURE_SPRITES["oasis-elf"];
  const draw = (visual: Record<string, unknown>) => drawnImages("oasis-elf", { hp: 90, ...visual });
  assert.equal(spec.cell / spec.pxPerUnit, 120);
  setSpriteSheetForTests(spec.sheet, { width: 1152, height: 576 });
  try {
    for (const [vertical, facing, row] of [[1, 1, 0], [-1, 1, 1], [0, 1, 2], [0, -1, 3]] as const) {
      for (const [state, col] of [[{}, 0], [{ moving: 1, motionPhase: 0 }, 1], [{ casting: .5 }, 6], [{ casting: 1 }, 7]] as const) {
        const images = draw({ vertical, facing, ...state });
        assert.equal(images.length, 1);
        assert.deepEqual(images[0]!.slice(0, 4), [144 * col, 144 * row, 144, 144]);
      }
    }
    setSpriteSheetForTests(spec.sheet, { width: 1152, height: 432 });
    assert.equal(draw({ vertical: 1 }).length, 0);
  } finally { setSpriteSheetForTests(spec.sheet, null); }
  assert.equal(draw({ vertical: 1 }).length, 0);
});

test("Batedor das Dunas: repouso separado, passada e reserva de repouso durante o ataque nas quatro direções", () => {
  const spec = CREATURE_SPRITES["dune-scout"];
  const draw = (visual: Record<string, unknown>) => drawnImages("dune-scout", { hp: 75, ...visual });
  assert.equal(spec.cell / spec.pxPerUnit, 108);
  setSpriteSheetForTests(spec.sheet, { width: 1024, height: 512 });
  try {
    for (const [vertical, facing, row] of [[1, 1, 0], [-1, 1, 1], [0, 1, 2], [0, -1, 3]] as const) {
      for (const [state, col] of [[{}, 0], [{ moving: 1, motionPhase: 0 }, 1], [{ casting: .5 }, 6], [{ casting: 1 }, 7]] as const) {
        const images = draw({ vertical, facing, ...state });
        assert.equal(images.length, 1);
        assert.deepEqual(images[0]!.slice(0, 4), [128 * col, 128 * row, 128, 128]);
      }
    }
    setSpriteSheetForTests(spec.sheet, { width: 1024, height: 384 });
    assert.equal(draw({ vertical: 1 }).length, 0);
  } finally { setSpriteSheetForTests(spec.sheet, null); }
  assert.equal(draw({ vertical: 1 }).length, 0);
});

test("Serpente da Tempestade: repouso separado, passada e reserva de repouso durante o ataque nas quatro direções", () => {
  const spec = CREATURE_SPRITES["storm-serpent"];
  const draw = (visual: Record<string, unknown>) => drawnImages("storm-serpent", { hp: 290, ...visual });
  assert.equal(spec.cell / spec.pxPerUnit, 160 / 1.55);
  setSpriteSheetForTests(spec.sheet, { width: 1280, height: 640 });
  try {
    for (const [vertical, facing, row] of [[1, 1, 0], [-1, 1, 1], [0, 1, 2], [0, -1, 3]] as const) {
      for (const [state, col] of [[{}, 0], [{ moving: 1, motionPhase: 0 }, 1], [{ moving: 1, motionPhase: Math.PI }, 3], [{ casting: .5 }, 6], [{ casting: 1 }, 7]] as const) {
        const images = draw({ vertical, facing, ...state });
        assert.equal(images.length, 1);
        assert.deepEqual(images[0]!.slice(0, 4), [160 * col, 160 * row, 160, 160]);
      }
    }
    setSpriteSheetForTests(spec.sheet, { width: 1280, height: 480 });
    assert.equal(draw({ vertical: 1 }).length, 0);
  } finally { setSpriteSheetForTests(spec.sheet, null); }
  assert.equal(draw({ vertical: 1 }).length, 0);
});

test("Polvo Abissal: repouso separado, movimento dos braços e tinta de preparo nas quatro direções", () => {
  const spec = CREATURE_SPRITES["abyssal-octopus"];
  const draw = (visual: Record<string, unknown>) => drawnImages("abyssal-octopus", { hp: 275, ...visual });
  assert.equal(spec.cell / spec.pxPerUnit, 160 / 1.55);
  setSpriteSheetForTests(spec.sheet, { width: 1280, height: 640 });
  try {
    for (const [vertical, facing, row] of [[1, 1, 0], [-1, 1, 1], [0, 1, 2], [0, -1, 3]] as const) {
      for (const [state, col] of [[{}, 0], [{ moving: 1, motionPhase: 0 }, 1], [{ moving: 1, motionPhase: Math.PI }, 3], [{ casting: .5 }, 6], [{ casting: 1 }, 7]] as const) {
        const images = draw({ vertical, facing, ...state });
        assert.equal(images.length, 1);
        assert.deepEqual(images[0]!.slice(0, 4), [160 * col, 160 * row, 160, 160]);
      }
    }
    const idle = new Recorder(), cast = new Recorder();
    renderRegionalCreature(idle.ctx,{kind:"abyssal-octopus",hp:275},0,0,0);
    renderRegionalCreature(cast.ctx,{kind:"abyssal-octopus",hp:275,casting:.5},0,0,0);
    assert.ok(cast.metrics().gradients > idle.metrics().gradients, "a nuvem de tinta também aparece sobre o sprite");
    assert.equal(cast.metrics().saves, cast.metrics().restores);
    setSpriteSheetForTests(spec.sheet, { width: 1280, height: 480 });
    assert.equal(draw({ vertical: 1 }).length, 0);
  } finally { setSpriteSheetForTests(spec.sheet, null); }
  assert.equal(draw({ vertical: 1 }).length, 0);
});

test("Tritão Caçador: repouso separado, cauda animada e faíscas de preparo nas quatro direções", () => {
  const spec = CREATURE_SPRITES["tide-hunter-triton"];
  const draw = (visual: Record<string, unknown>) => drawnImages("tide-hunter-triton", { hp: 250, ...visual });
  assert.equal(spec.cell / spec.pxPerUnit, 160 / 1.35);
  setSpriteSheetForTests(spec.sheet, { width: 1280, height: 640 });
  try {
    for (const [vertical, facing, row] of [[1, 1, 0], [-1, 1, 1], [0, 1, 2], [0, -1, 3]] as const) {
      for (const [state, col] of [[{}, 0], [{ moving: 1, motionPhase: 0 }, 1], [{ moving: 1, motionPhase: Math.PI }, 3], [{ casting: .5 }, 6], [{ casting: 1 }, 7]] as const) {
        const images = draw({ vertical, facing, ...state });
        assert.equal(images.length, 1);
        assert.deepEqual(images[0]!.slice(0, 4), [160 * col, 160 * row, 160, 160]);
      }
    }
    for (const [vertical, facing, tipX] of [[1, 1, -15.1], [-1, 1, 15.1], [0, 1, 13.3], [0, -1, -13.3]] as const) {
      const idle = new Recorder(), cast = new Recorder();
      const xs: number[] = [];
      const ctx = new Proxy(cast.ctx, { get(target, prop: keyof CanvasRenderingContext2D) {
        if (prop === "ellipse") return (...args: Parameters<CanvasRenderingContext2D["ellipse"]>) => {
          xs.push(args[0]);
          target.ellipse(...args);
        };
        return target[prop];
      } });
      renderRegionalCreature(idle.ctx,{kind:"tide-hunter-triton",hp:250,vertical,facing},0,0,0);
      renderRegionalCreature(ctx,{kind:"tide-hunter-triton",hp:250,vertical,facing,casting:.5},0,0,0);
      assert.ok(cast.metrics().fills >= idle.metrics().fills + 9);
      assert.equal(xs.at(-9),tipX,"primeira faísca ancorada no tridente dessa direção");
      assert.equal(cast.metrics().saves, cast.metrics().restores);
    }
    setSpriteSheetForTests(spec.sheet, { width: 1280, height: 480 });
    assert.equal(draw({ vertical: 1 }).length, 0);
  } finally { setSpriteSheetForTests(spec.sheet, null); }
  assert.equal(draw({ vertical: 1 }).length, 0);
});
