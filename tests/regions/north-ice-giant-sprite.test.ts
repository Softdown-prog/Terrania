import test from "node:test";
import assert from "node:assert/strict";
import { Player } from "../../src/actors/Player.ts";
import { RegionalMonster } from "../../src/actors/RegionalMonster.ts";
import { SIDE_BIAS, verticalHeading } from "../../src/actors/heading.ts";
import { renderRegionalCreature } from "../../src/render/regionalCreatures.ts";
import { REGIONAL_CREATURE_KINDS } from "../../src/monsters/catalog.ts";
import { CREATURE_PALETTE, renderIceGiantCreature } from "../../src/render/creatures/north/giants/iceGiant.ts";
import { CREATURE_SPRITES, renderSpriteCreature } from "../../src/render/creatures/shared/creatureSprites.ts";
import { MOVING_MIN, WALK_FRAMES, WINDUP_FULL, WINDUP_FULL_AT, WINDUP_MID, spriteCell as iceGiantCell } from "../../src/render/sprites/spriteCell.ts";
import { setSpriteSheetForTests } from "../../src/render/sprites/spriteSheet.ts";
import { Recorder } from "../helpers/recordingContext.ts";

/** Gigante de Gelo em 3D pré-renderizado (ADR 0224, piloto): a folha de 8 x 3 células, a escolha do quadro, a vista de quem anda e o desenho por código de reserva. */
const TICK = 1 / 60;
const OPEN = { canMove: () => true, speedAt: () => 1 };
const heroAt = (x: number, y: number): Player => { const p = new Player(); p.x = x; p.y = y; return p; };
const still = { phase: 0, moving: 0, bite: 0 };

test("a vista: vertical domina só quando passa de 1,2 vezes o horizontal; de cima para baixo é de frente, para cima é de costas, no resto é de lado", () => {
  assert.equal(SIDE_BIAS, 1.2);
  assert.equal(verticalHeading(0, 5), 1); assert.equal(verticalHeading(0, -5), -1);
  assert.equal(verticalHeading(5, 0), 0); assert.equal(verticalHeading(-5, 0), 0);
  assert.equal(verticalHeading(10, 12), 0, "12 não passa de 1,2 x 10 (é de lado)");
  assert.equal(verticalHeading(10, 12.01), 1); assert.equal(verticalHeading(-10, -12.01), -1);
  assert.equal(verticalHeading(0, 0), 0);
  assert.equal(verticalHeading(Number.NaN, 4), 1, "valor inválido: de frente");
  assert.equal(verticalHeading(3, Number.POSITIVE_INFINITY), 1);
  assert.equal(verticalHeading(4, Number.NaN), 1, "o vertical inválido também");
});

test("a criatura que anda guarda a vista: descendo de frente, subindo de costas, de lado nos eixos horizontais; nasce de frente", () => {
  assert.equal(new RegionalMonster("v0", "ice-giant", 0, 0).vertical, 1);
  const walk = (hx: number, hy: number): RegionalMonster => {
    const g = new RegionalMonster("v", "ice-giant", 0, 0), hero = heroAt(hx, hy);
    for (let i = 0; i < 120; i++) g.update(TICK, hero, OPEN, 0, false);
    return g;
  };
  assert.equal(walk(0, 220).vertical, 1, "herói abaixo: o gigante desce, de frente");
  assert.equal(walk(0, -220).vertical, -1, "herói acima: de costas");
  const east = walk(220, 0), west = walk(-220, 0);
  assert.equal(east.vertical, 0); assert.equal(east.facing, 1);
  assert.equal(west.vertical, 0); assert.equal(west.facing, -1);
});

test("parado diante do herói, vira para ele: o herói logo abaixo (a menos de 6 px de lado) o deixa de frente", () => {
  const g = new RegionalMonster("v", "ice-giant", 0, 0); g.vertical = 0;
  g.update(TICK, heroAt(2, -150), { canMove: () => false, speedAt: () => 0 }, 0, false);
  assert.equal(g.vertical, -1, "sem poder andar, só olha: de costas para quem está acima");
  assert.equal(g.facing, -1, "a 2 px de lado o `facing` não muda");
});

test("a célula: linha 0 de frente, 1 de costas, 2 de lado; parado ou devagar usa o quadro 0", () => {
  assert.equal(MOVING_MIN, .05, "abaixo de 5% de movimento é parado");
  assert.deepEqual(iceGiantCell(still, 1, 1), { col: 0, row: 0, mirror: false });
  assert.deepEqual(iceGiantCell(still, -1, 1), { col: 0, row: 1, mirror: false });
  assert.deepEqual(iceGiantCell(still, 0, 1), { col: 0, row: 2, mirror: false });
  assert.deepEqual(iceGiantCell(still, undefined, 1), { col: 0, row: 0, mirror: false }, "sem vista, de frente");
  assert.equal(iceGiantCell({ phase: 2, moving: MOVING_MIN, bite: 0 }, 1, 1).col, 0, "no limite ainda é parado");
  assert.equal(iceGiantCell({ phase: 2, moving: MOVING_MIN + .001, bite: 0 }, 1, 1).col, Math.floor(2 / (Math.PI * 2) * WALK_FRAMES));
});

test("só a vista de lado espelha, e só quando olha para a esquerda; de frente e de costas nunca", () => {
  assert.equal(iceGiantCell(still, 0, -1).mirror, true);
  assert.equal(iceGiantCell(still, 0, 1).mirror, false);
  assert.equal(iceGiantCell(still, 1, -1).mirror, false);
  assert.equal(iceGiantCell(still, -1, -1).mirror, false);
  assert.equal(iceGiantCell(still, 0, undefined).mirror, false);
});

test("a caminhada tem 6 quadros iguais ao ciclo: fase n/6 do giro é o quadro n; a fase volta ao quadro 0 depois de um giro e aceita negativa", () => {
  assert.equal(WALK_FRAMES, 6);
  const col = (phase: number): number => iceGiantCell({ phase, moving: 1, bite: 0 }, 0, 1).col;
  for (let n = 0; n < WALK_FRAMES; n++) assert.equal(col(n / WALK_FRAMES * Math.PI * 2 + .01), n, `quadro ${n}`);
  assert.equal(col(Math.PI * 2 + .01), 0); assert.equal(col(Math.PI * 14 + .01), 0);
  assert.equal(col(-.01), WALK_FRAMES - 1, "fase negativa: o último quadro");
  assert.equal(col(Math.PI * 2 - .001), WALK_FRAMES - 1);
});

test("o preparo do arremesso: braço no meio do caminho até 60%, braço no alto com o bloco depois; vale parado ou andando e na vista que for", () => {
  assert.equal(WINDUP_MID, 6); assert.equal(WINDUP_FULL, 7); assert.equal(WINDUP_FULL_AT, .6);
  assert.equal(iceGiantCell({ phase: 0, moving: 0, bite: .05 }, 1, 1).col, 0, "5% ainda é parado: o bloco só aparece acima disso");
  assert.equal(iceGiantCell({ phase: 0, moving: 0, bite: .051 }, 1, 1).col, WINDUP_MID);
  assert.equal(iceGiantCell({ phase: 1, moving: 1, bite: .59 }, 0, -1).col, WINDUP_MID, "andando também (vale o preparo)");
  assert.equal(iceGiantCell({ phase: 0, moving: 0, bite: .6 }, -1, 1).col, WINDUP_FULL);
  assert.equal(iceGiantCell({ phase: 0, moving: 0, bite: 1 }, 0, 1).row, 2);
});

const GIANT = CREATURE_SPRITES["ice-giant"]!;
const SHEET_URL = GIANT.sheet;
const fakeSheet = { width: 1024, height: 512 };      // 8 x 4 células (a 4ª linha é o oeste, ADR 0237)
const oldSheet = { width: 1024, height: 384 };       // folha de 3 linhas (V1): incompatível com o registro V2
/** Um contexto que registra os `drawImage` e as escalas negativas, em cima do gravador de arte. */
function spy(): { r: Recorder; images: number[][]; flips: number } {
  const r = new Recorder(), ctx = r.ctx as unknown as { drawImage: (...a: unknown[]) => void; scale: (x: number, y: number) => void };
  const images: number[][] = []; let flips = 0;
  const draw = ctx.drawImage.bind(ctx), scale = ctx.scale.bind(ctx);
  ctx.drawImage = (...a: unknown[]) => { images.push(a.slice(1) as number[]); draw(...a); };
  ctx.scale = (x: number, y: number) => { if (x === -1 && y === 1) flips++; scale(x, y); };
  return { r, images, flips: 0, get flipsCount() { return flips; } } as never;
}
const actor = (over: Record<string, unknown> = {}) => ({ kind: "ice-giant" as const, hp: 470, id: "g", motionPhase: 0, moving: 0, ...over });

test("com a folha carregada o gigante é UM drawImage da célula certa, 128 px da folha em 128 unidades do mundo (1 px por unidade), com os pés no ponto da célula", () => {
  setSpriteSheetForTests(SHEET_URL, fakeSheet);
  try {
    const s = spy() as unknown as { r: Recorder; images: number[][] };
    renderIceGiantCreature(s.r.ctx, actor({ vertical: -1 }), 0, 0, 1);
    assert.equal(s.images.length, 1, "um desenho só");
    const [sx, sy, sw, sh, dx, dy, dw, dh] = s.images[0]!;
    const size = 128;
    assert.deepEqual([sx, sy, sw, sh], [0, 128, 128, 128], "coluna 0, linha 1 (costas)");
    assert.ok(Math.abs(dx! + 64) < 1e-9 && Math.abs(dy! + 112) < 1e-9, "os pés (64, 112) ficam na origem");
    assert.ok(Math.abs(dw! - size) < 1e-9 && Math.abs(dh! - size) < 1e-9);
    assert.deepEqual([GIANT.cell, GIANT.pxPerUnit, GIANT.footX, GIANT.footY, GIANT.barY, GIANT.shadowRadius], [128, 1, 64, 112, -86, 22]);
    assert.equal(GIANT.sheet, "/creatures/ice-giant.png");
  } finally { setSpriteSheetForTests(SHEET_URL, null); }
});

test("a célula acompanha o preparo e a caminhada: arremesso no alto é a coluna 7; o oeste usa a linha 3, sem espelho", () => {
  setSpriteSheetForTests(SHEET_URL, fakeSheet);
  try {
    const wind = spy() as unknown as { r: Recorder; images: number[][] };
    renderIceGiantCreature(wind.r.ctx, actor({ vertical: 1, casting: 1 }), 0, 0, 1);
    assert.deepEqual(wind.images[0]!.slice(0, 4), [WINDUP_FULL * 128, 0, 128, 128]);
    const side = spy() as unknown as { r: Recorder; images: number[][]; flipsCount: number };
    renderIceGiantCreature(side.r.ctx, actor({ vertical: 0, facing: -1, moving: 1, motionPhase: Math.PI }), 0, 0, 1);
    assert.deepEqual(side.images[0]!.slice(0, 4), [3 * 128, 3 * 128, 128, 128], "fase π: quadro 3, linha do oeste (imagem própria)");
    assert.equal(side.flipsCount, 0, "com a linha do oeste não espelha");
    const right = spy() as unknown as { flipsCount: number };
    renderIceGiantCreature((right as unknown as { r: Recorder }).r.ctx, actor({ vertical: 0, facing: 1 }), 0, 0, 1);
    assert.equal(right.flipsCount, 0, "olhando para a direita não espelha");
  } finally { setSpriteSheetForTests(SHEET_URL, null); }
});

test("folha de 3 linhas para uma espécie registrada como V2 é recusada: o gigante volta ao desenho por código (nenhum drawImage)", () => {
  setSpriteSheetForTests(SHEET_URL, oldSheet);
  try {
    const side = spy() as unknown as { r: Recorder; images: number[][] };
    renderIceGiantCreature(side.r.ctx, actor({ vertical: 0, facing: -1, moving: 1, motionPhase: Math.PI }), 0, 0, 1);
    assert.equal(side.images.length, 0, "a leitura nunca adivinha o formato pelo tamanho da folha");
  } finally { setSpriteSheetForTests(SHEET_URL, null); }
});

test("o sprite leva os mesmos avisos do desenho: barra de vida só com a vida abaixo do máximo, clarão ao apanhar e anel no preparo", () => {
  setSpriteSheetForTests(SHEET_URL, fakeSheet);
  try {
    const paint = (over: Record<string, unknown>): ReturnType<Recorder["metrics"]> => { const r = new Recorder(); renderIceGiantCreature(r.ctx, actor(over), 0, 0, 1); return r.metrics(); };
    const full = paint({}), hurt = paint({ hp: 235 }), glow = paint({ hurtTime: .3 }), ring = paint({ casting: .5 });
    assert.ok(hurt.paintOps > full.paintOps, "a barra aparece ferido");
    assert.ok(glow.paintOps > full.paintOps, "o clarão aparece ao apanhar");
    assert.ok(ring.strokes > full.strokes, "o anel aparece no preparo");
    assert.ok(paint({ hp: 469 }).paintOps > full.paintOps, "um ponto a menos já mostra a barra");
    assert.equal(paint({ hp: 470 }).paintOps, full.paintOps, "cheio não mostra");
    assert.ok(full.gradients >= 1, "a sombra no chão (degradê) acompanha o sprite");
  } finally { setSpriteSheetForTests(SHEET_URL, null); }
});

test("a barra de vida do sprite sobe até a cabeça do gigante (y = barY) e a sombra tem o raio do registro; o desenho de reserva continua em y = -66", () => {
  setSpriteSheetForTests(SHEET_URL, fakeSheet);
  try {
    const probe = (): { r: Recorder; moves: number[][]; arcs: number[][] } => {
      const r = new Recorder(), ctx = r.ctx as unknown as { moveTo: (x: number, y: number) => void; arc: (...a: number[]) => void };
      const moves: number[][] = [], arcs: number[][] = [], moveTo = ctx.moveTo.bind(ctx), arc = ctx.arc.bind(ctx);
      ctx.moveTo = (x, y) => { moves.push([x, y]); moveTo(x, y); }; ctx.arc = (...a: number[]) => { arcs.push(a); (arc as (...b: number[]) => void)(...a); };
      return { r, moves, arcs };
    };
    const hurt = probe(); renderIceGiantCreature(hurt.r.ctx, actor({ hp: 100 }), 0, 0, 1);
    assert.ok(hurt.moves.some(([, y]) => y === GIANT.barY), "a barra começa em barY");
    assert.ok(!hurt.moves.some(([, y]) => y === -66), "e não na altura do desenho por código");
    assert.ok(hurt.arcs.some(a => a[2] === GIANT.shadowRadius), "a sombra tem o raio do registro");
  } finally { setSpriteSheetForTests(SHEET_URL, null); }
  setSpriteSheetForTests(SHEET_URL, null);
  const r = new Recorder(), ctx = r.ctx as unknown as { moveTo: (x: number, y: number) => void };
  const moves: number[][] = [], moveTo = ctx.moveTo.bind(ctx);
  ctx.moveTo = (x, y) => { moves.push([x, y]); moveTo(x, y); };
  renderIceGiantCreature(r.ctx, actor({ hp: 100 }), 0, 0, 1);
  assert.ok(moves.some(([, y]) => y === -66), "o desenho de reserva usa a barra de sempre");
});

test("todas as espécies regionais têm folha registrada", () => {
  assert.deepEqual(REGIONAL_CREATURE_KINDS.filter(kind => !(kind in CREATURE_SPRITES)), []);
});

test("espécie sem folha no registro continua com o desenho dela, mesmo havendo folha carregada de outra", () => {
  const NO_SHEET = "tide-hunter-triton";
  const registry = CREATURE_SPRITES as Partial<Record<typeof NO_SHEET, NonNullable<typeof CREATURE_SPRITES[typeof NO_SHEET]>>>;
  const saved = registry[NO_SHEET];
  assert.ok(saved, "o Tritão já tem folha em produção");
  // Toda espécie regional já tem folha. Simula a ausência sem perder a cobertura do fallback.
  delete registry[NO_SHEET];
  setSpriteSheetForTests(SHEET_URL, fakeSheet);
  try {
    assert.equal(CREATURE_SPRITES[NO_SHEET], undefined);
    const s = spy() as unknown as { r: Recorder; images: number[][] };
    renderRegionalCreature(s.r.ctx, { kind: NO_SHEET, hp: 100, id: "b", motionPhase: 0, moving: 0 }, 0, 0, 1);
    assert.equal(s.images.length, 0, "a espécie sem folha não usa a folha do gigante");
    assert.ok(s.r.metrics().paintOps >= 14, "e desenha o corpo dela");
    const direct = spy() as unknown as { r: Recorder; images: number[][] };
    assert.equal(renderSpriteCreature(direct.r.ctx, { kind: NO_SHEET, hp: 100 }, CREATURE_PALETTE, 0, 0, 1), false, "sem registro: devolve false e não pinta");
    assert.equal(direct.images.length, 0);
    assert.equal(renderSpriteCreature(direct.r.ctx, actor(), CREATURE_PALETTE, 0, 0, 1), true, "com registro e folha: pinta e devolve true");
    assert.equal(direct.images.length, 1);
  } finally { registry[NO_SHEET] = saved; setSpriteSheetForTests(SHEET_URL, null); }
});

test("sem a folha (carregando, falha de rede, testes) o desenho por código aparece, igual ao de antes: nenhum drawImage e muitas camadas", () => {
  setSpriteSheetForTests(SHEET_URL, null);
  const s = spy() as unknown as { r: Recorder; images: number[][] };
  renderIceGiantCreature(s.r.ctx, actor({ vertical: 0 }), 0, 0, 1);
  assert.equal(s.images.length, 0);
  const m = s.r.metrics();
  assert.ok(m.paintOps >= 14 && m.colors >= 8 && m.gradients >= 1 && m.strokes >= 2 && m.curves >= 30, "o contrato de arte continua valendo no desenho de reserva");
});
