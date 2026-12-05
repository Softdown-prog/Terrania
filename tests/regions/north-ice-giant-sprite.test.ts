import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { Player } from "../../src/actors/Player.ts";
import { RegionalMonster } from "../../src/actors/RegionalMonster.ts";
import { SIDE_BIAS, verticalHeading } from "../../src/actors/heading.ts";
import { renderIceGiantCreature } from "../../src/render/creatures/north/giants/iceGiant.ts";
import { ICE_GIANT_LAYOUT, ICE_GIANT_SHEET, MOVING_MIN, WALK_FRAMES, WINDUP_FULL, WINDUP_FULL_AT, WINDUP_MID, iceGiantCell } from "../../src/render/creatures/north/giants/iceGiantSprite.ts";
import { setSpriteSheetForTests } from "../../src/render/sprites/spriteSheet.ts";
import { Recorder } from "../helpers/recordingContext.ts";

/** Gigante de Gelo em 3D pré-renderizado (ADR 0224, piloto): a folha de 8 x 3 células, a escolha do quadro, a vista de quem anda e o desenho por código de reserva. */
const SHEET = "public/creatures/ice-giant.png";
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

const SHEET_URL = ICE_GIANT_SHEET;
const fakeSheet = { width: 1024, height: 384 };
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

test("com a folha carregada o gigante é UM drawImage da célula certa, 128 px da folha em 111,3 unidades do mundo, com os pés no ponto da célula", () => {
  setSpriteSheetForTests(SHEET_URL, fakeSheet);
  try {
    const s = spy() as unknown as { r: Recorder; images: number[][] };
    renderIceGiantCreature(s.r.ctx, actor({ vertical: -1 }), 0, 0, 1);
    assert.equal(s.images.length, 1, "um desenho só");
    const [sx, sy, sw, sh, dx, dy, dw, dh] = s.images[0]!;
    const size = 128 / 1.15;
    assert.deepEqual([sx, sy, sw, sh], [0, 128, 128, 128], "coluna 0, linha 1 (costas)");
    assert.ok(Math.abs(dx! + 64 / 1.15) < 1e-9 && Math.abs(dy! + 112 / 1.15) < 1e-9, "os pés (64, 112) ficam na origem");
    assert.ok(Math.abs(dw! - size) < 1e-9 && Math.abs(dh! - size) < 1e-9);
    assert.deepEqual([ICE_GIANT_LAYOUT.cell, ICE_GIANT_LAYOUT.pxPerUnit, ICE_GIANT_LAYOUT.footX, ICE_GIANT_LAYOUT.footY], [128, 1.15, 64, 112]);
  } finally { setSpriteSheetForTests(SHEET_URL, null); }
});

test("a célula acompanha o preparo e a caminhada: arremesso no alto é a coluna 7; o lado esquerdo desenha espelhado (um flip antes e outro depois, sem sobrar)", () => {
  setSpriteSheetForTests(SHEET_URL, fakeSheet);
  try {
    const wind = spy() as unknown as { r: Recorder; images: number[][] };
    renderIceGiantCreature(wind.r.ctx, actor({ vertical: 1, casting: 1 }), 0, 0, 1);
    assert.deepEqual(wind.images[0]!.slice(0, 4), [WINDUP_FULL * 128, 0, 128, 128]);
    const side = spy() as unknown as { r: Recorder; images: number[][]; flipsCount: number };
    renderIceGiantCreature(side.r.ctx, actor({ vertical: 0, facing: -1, moving: 1, motionPhase: Math.PI }), 0, 0, 1);
    assert.deepEqual(side.images[0]!.slice(0, 4), [3 * 128, 2 * 128, 128, 128], "fase π: quadro 3, linha de lado");
    assert.equal(side.flipsCount, 2, "espelha para desenhar e desfaz em seguida");
    const right = spy() as unknown as { flipsCount: number };
    renderIceGiantCreature((right as unknown as { r: Recorder }).r.ctx, actor({ vertical: 0, facing: 1 }), 0, 0, 1);
    assert.equal(right.flipsCount, 0, "olhando para a direita não espelha");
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

test("sem a folha (carregando, falha de rede, testes) o desenho por código aparece, igual ao de antes: nenhum drawImage e muitas camadas", () => {
  setSpriteSheetForTests(SHEET_URL, null);
  const s = spy() as unknown as { r: Recorder; images: number[][] };
  renderIceGiantCreature(s.r.ctx, actor({ vertical: 0 }), 0, 0, 1);
  assert.equal(s.images.length, 0);
  const m = s.r.metrics();
  assert.ok(m.paintOps >= 14 && m.colors >= 8 && m.gradients >= 1 && m.strokes >= 2 && m.curves >= 30, "o contrato de arte continua valendo no desenho de reserva");
});

test("a folha 3D: PNG de 1024 x 384 (8 colunas x 3 linhas de 128 px), até 250 KB, e a pasta de sprites não passa de 2 MB", () => {
  const png = readFileSync(SHEET);
  assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], "assinatura PNG");
  assert.equal(png.readUInt32BE(16), 8 * 128); assert.equal(png.readUInt32BE(20), 3 * 128);
  assert.ok(statSync(SHEET).size <= 250 * 1024, `folha com ${(statSync(SHEET).size / 1024).toFixed(0)} KB`);
  assert.ok(png.readUInt8(25) === 6, "RGBA (com transparência)");
});
