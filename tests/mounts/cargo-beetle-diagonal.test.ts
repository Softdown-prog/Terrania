import test from "node:test";
import assert from "node:assert/strict";
import { MOUNT_IDS } from "../../src/actors/MountCatalog.ts";
import { drawBeetleFrontQuarter, drawBeetleRearQuarter } from "../../src/render/creatures/mounts/cargoBeetleDiagonal.ts";
import { AXIAL_MOUNTS, axialPainter, mountHasQuarterView } from "../../src/render/creatures/mounts/axialMounts.ts";
import { C, PALETTE } from "../../src/render/creatures/mounts/cargoBeetle.ts";
import { PALETTES } from "../../src/render/creatures/mounts/geometry.ts";
import { mountBob, type MountRide } from "../../src/render/creatures/shared/anatomy/gait.ts";
import { MOUNT_BOX } from "../../src/render/lighting/lightRig.ts";
import { renderMount, mountRiderLift } from "../../src/render/mounts.ts";
import { rgba, shade } from "../../src/render/draw.ts";
import { Recorder, withFakeDocument } from "../helpers/recordingContext.ts";

/**
 * O Besouro de Carga em três quartos (ADR 0173): não usa o molde de quatro patas. Seis patas no chão inclinado em tripés, a cúpula do casco inclinada com o corpo (estrias, sutura, reflexo, faixa de
 * bronze rebitada), as duas cilhas, o rolo de coberta, as duas bolsas de perto e a cabeça do desenho de lado girada e encurtada.
 */

const stops: Array<[number, string]> = [];
interface Op { name: string; nums: number[]; oy: number; ox: number; fill: string; stroke: string; width: number }
const P = PALETTES["cargo-beetle"];
type Painter = typeof drawBeetleFrontQuarter;
function record(draw: Painter, phase = 1, moving = 1, withGait = true): Op[] {
  const ops: Op[] = [], st = { ox: 0, oy: 0, fill: "", stroke: "", width: 1 }, stack: Array<[number, number]> = [];
  const ctx = new Proxy({}, {
    get: (_o, name: string) => (...a: unknown[]) => {
      const nums = a.filter((x): x is number => typeof x === "number");
      if (name === "save") stack.push([st.ox, st.oy]);
      if (name === "restore") { const t = stack.pop(); if (t) [st.ox, st.oy] = t; }
      if (name === "translate") { st.ox += nums[0]!; st.oy += nums[1]!; }
      ops.push({ name, nums, ox: st.ox, oy: st.oy, fill: st.fill, stroke: st.stroke, width: st.width });
      return name.startsWith("create") ? { addColorStop(at: number, color: string) { stops.push([at, color]); } } : undefined;
    },
    set: (_o, name: string, v: unknown) => { if (name === "fillStyle" && typeof v === "string") st.fill = v; if (name === "strokeStyle" && typeof v === "string") st.stroke = v; if (name === "lineWidth") st.width = v as number; return true; },
  });
  draw(ctx as unknown as CanvasRenderingContext2D, P, 1.3, withGait ? { phase, moving, facing: 1 } : undefined);
  return ops;
}

const near = (a: number, b: number, e = .01) => Math.abs(a - b) < e;
const FRONT = (phase = 1, moving = 1, gait = true) => record(drawBeetleFrontQuarter, phase, moving, gait);
const REAR = (phase = 1, moving = 1, gait = true) => record(drawBeetleRearQuarter, phase, moving, gait);
const first = (o: Op[], f: (p: Op) => boolean) => o.findIndex(f);
const ground = (s: 1 | -1, u: number, v: number): [number, number] => [u * .8 - s * v * .3, s * u * .35 + v * .55];
/** O pé de garra: a elipse cheia do brilho (rx 3,77, ry 2,6); o contorno repete a mesma elipse, então só as de índice par. Ordem: três de longe (trás, meio, frente), três de perto. */
const paws = (o: Op[]) => o.filter(p => p.name === "ellipse" && near(p.nums[2]!, 2.6 * 1.45) && near(p.nums[3]!, 2.6)).filter((_, i) => i % 2 === 0);
const raised = (o: Op[]) => paws(o).map(p => Math.round((-1.4 - p.nums[1]!) * 10) / 10);
const BOB = mountBob({ phase: 1, moving: 1 });
/** As seis patas na ordem de desenho: [fila (u), splay, lado (v)]. */
const SPEC = [[-13, 8, -1], [0, 10, -1], [13, 8, -1], [-13, 8, 1], [0, 10, 1], [13, 8, 1]] as const;

test("as seis patas caem nos pontos do chão (filas a −13, 0 e 13, quadril a 6 de cada lado), de longe primeiro: de frente a frente desce, de costas a garupa; abrem para fora (8, 10 e 8) e a de longe é mais escura", () => {
  for (const [s, o] of [[1, FRONT()], [-1, REAR()]] as const) {
    const p = paws(o);
    assert.equal(p.length, 6, `${s} seis patas`);
    p.forEach((f, i) => {
      const [u, splay, side] = SPEC[i]!, [x, y] = ground(s, u, side * 6), dir = x < 0 ? -1 : 1;
      assert.ok(near(f.nums[0]!, x + dir * splay), `${s} pata ${i}: x ${f.nums[0]} esperado ${x + dir * splay}`);
      assert.ok(near(f.oy, y), `${s} pata ${i}: chão em ${y}, está em ${f.oy}`); assert.ok(near(f.ox, 0), `${s} pata ${i}: sem deslocar de lado`);
      assert.equal(f.fill, i < 3 ? shade(PALETTE.dark, -.3) : shade(PALETTE.dark, -.12), `pata ${i}: ${i < 3 ? "de longe, escura" : "de perto"}`);
    });
  }
});

test("o quadril de cada pata fica em −21 (coxa de 5) e o joelho a um osso de 9 abaixo (menos o que ela levanta), com a largura de 3,6", () => {
  for (const [s, o] of [[1, FRONT()], [-1, REAR()]] as const) {
    const up = raised(o);
    paws(o).forEach((f, i) => {
      const [u, splay, side] = SPEC[i]!, [x] = ground(s, u, side * 6), dir = x < 0 ? -1 : 1, lift = -1.4 - f.nums[1]!;
      assert.ok(o.some(p => p.name === "moveTo" && near(p.oy, f.oy) && near(p.nums[0]!, x - 2.5) && near(p.nums[1]!, -21)), `${s} pata ${i}: quadril em −21`);
      const kx = x + dir * (splay * .4 + lift * .12), ky = -21 + 9 - lift * .55;
      assert.ok(o.some(p => p.name === "ellipse" && near(p.nums[0]!, kx) && near(p.nums[1]!, ky) && near(p.nums[2]!, 3.6 * .62) && near(p.nums[3]!, 3.6 * .5) && near(p.oy, f.oy)), `${s} pata ${i}: joelho`);
    });
    assert.equal(up.length, 6);
  }
});

test("as pernas andam em tripés: numa fase, a de trás e a da frente de longe e a do meio de perto levantam 4; na fase oposta, as outras três; parado, nenhuma", () => {
  for (const view of [FRONT, REAR]) {
    assert.deepEqual(raised(view(0)), [4, 0, 4, 0, 4, 0]);
    assert.deepEqual(raised(view(Math.PI)), [0, 4, 0, 4, 0, 4]);
    assert.deepEqual(raised(view(0, 0)), [0, 0, 0, 0, 0, 0]);
  }
});

test("o corpo sobe e desce com o passo (só o tronco e a cabeça; as patas ficam no chão), a cabeça de costas vem antes do casco e a de frente depois", () => {
  for (const o of [FRONT(), REAR()]) {
    assert.ok(o.some(p => p.name === "translate" && p.nums[0] === 0 && near(p.nums[1]!, BOB)), "o corpo vai com o balanço");
  }
  const noGait = record(drawBeetleFrontQuarter, 1, 1, false);
  assert.equal(noGait.filter(p => p.name === "translate" && p.nums[0] === 0 && p.nums[1]! < 0 && p.nums[1]! > -1.2).length, 0, "sem passo dado, não balança");
  assert.ok(raised(noGait).some(x => x > 0), "sem passo dado, anda com o relógio");
  assert.deepEqual(paws(record(drawBeetleRearQuarter, 1, 1, false)).map(p => p.oy), paws(record(drawBeetleRearQuarter, 2, 0, false)).map(p => p.oy));
});

test("a cúpula do casco: meia elipse 25×28 com a borda caída em 8, inclinada 0,28 (para cada lado) a partir de (−1, −24); o ventre escuro por baixo e o degradê do claro ao escuro", () => {
  for (const [s, o] of [[1, FRONT()], [-1, REAR()]] as const) {
    const dome = first(o, p => p.name === "ellipse" && near(p.nums[2]!, 25) && near(p.nums[3]!, 28) && near(p.nums[5]!, Math.PI) && near(p.nums[6]!, Math.PI * 2));
    assert.ok(dome > 2, `${s} cúpula`);
    const rot = o.slice(0, dome).findLastIndex(p => p.name === "rotate");
    assert.ok(o[rot - 1]!.name === "translate" && near(o[rot - 1]!.nums[0]!, -1) && near(o[rot - 1]!.nums[1]!, -24) && near(o[rot]!.nums[0]!, s * .28), `${s} inclinada ${s * .28}`);
    const belly = first(o, p => p.name === "ellipse" && near(p.nums[0]!, -1) && near(p.nums[1]!, -17) && near(p.nums[2]!, 22) && near(p.nums[3]!, 6.4) && near(p.nums[4]!, s * .28));
    assert.ok(belly >= 0 && belly < dome, `${s} o ventre vem antes da cúpula`);
    assert.ok(o.slice(dome).some(p => p.name === "quadraticCurveTo" && near(p.nums[0]!, 0) && near(p.nums[1]!, 16) && near(p.nums[2]!, -25) && near(p.nums[3]!, 0)), `${s} borda de baixo`);
  }
  stops.length = 0; FRONT();
  for (const c of ["#e3dca6", "#a8a164", "#625f3e", C.shadow, C.shellDark]) assert.ok(stops.some(([, k]) => k === c), `degradê ${c}`);
  assert.ok(stops.some(([at, k]) => at === 0 && k === "#e3dca6") && stops.some(([at, k]) => at === 1 && k === C.shadow) && stops.some(([at, k]) => at === .28 && k === "#a8a164") && stops.some(([at, k]) => at === .64 && k === "#625f3e"));
});

test("as quatro estrias correm ao longo da cúpula (com o brilho colado), a sutura passa pelo alto e o reflexo fica no alto à esquerda", () => {
  for (const o of [FRONT(), REAR()]) {
    for (let k = 1; k <= 4; k++) {
      const y = -28 + k * 6.2;
      const dark = o.findIndex((p, i) => p.name === "moveTo" && near(p.nums[0]!, -25 + k) && near(p.nums[1]!, y + 9) && o[i + 1]!.name === "bezierCurveTo" && near(o[i + 1]!.nums[0]!, -14) && near(o[i + 1]!.nums[1]!, y - 3) && near(o[i + 1]!.nums[2]!, 8) && near(o[i + 1]!.nums[3]!, y - 5) && near(o[i + 1]!.nums[4]!, 25 - k) && near(o[i + 1]!.nums[5]!, y + 7));
      assert.ok(dark >= 0, `estria ${k}`);
      assert.ok(o.some((p, i) => i > dark && p.name === "moveTo" && near(p.nums[0]!, -25 + k) && near(p.nums[1]!, y + 8) && near(o[i + 1]!.nums[1]!, y - 4) && near(o[i + 1]!.nums[3]!, y - 6) && near(o[i + 1]!.nums[5]!, y + 6)), `brilho da estria ${k}`);
      assert.ok(near(o[dark + 2]!.width, 1.3) && o[dark + 2]!.name === "stroke", `estria ${k}: traço 1,3`);
    }
    const suture = o.findIndex((p, i) => p.name === "moveTo" && near(p.nums[0]!, -24) && near(p.nums[1]!, -4) && o[i + 1]!.name === "quadraticCurveTo" && near(o[i + 1]!.nums[0]!, 0) && near(o[i + 1]!.nums[1]!, -26) && near(o[i + 1]!.nums[2]!, 24) && near(o[i + 1]!.nums[3]!, -6));
    assert.ok(suture >= 0 && near(o[suture + 2]!.width, 1.6), "sutura");
    const sheen = o.findIndex((p, i) => p.name === "translate" && near(p.nums[0]!, -6) && near(p.nums[1]!, -20) && o[i + 1]!.name === "rotate" && near(o[i + 1]!.nums[0]!, -.15));
    assert.ok(sheen >= 0 && o.slice(sheen).some(p => p.name === "ellipse" && near(p.nums[2]!, 12) && near(p.nums[3]!, 5)), "reflexo 12×5");
  }
  stops.length = 0; FRONT(); assert.ok(stops.some(([at, k]) => at === 0 && k === rgba(C.glint, .6)) && stops.some(([at, k]) => at === 1 && k === rgba(C.glint, 0)), "o reflexo some nas bordas");
});

test("a faixa de bronze fica na borda de baixo (traço 4,4 escuro e 2,8 de bronze) com cinco rebites de latão ao longo da curva", () => {
  for (const o of [FRONT(), REAR()]) {
    const band = o.findIndex((p, i) => p.name === "moveTo" && near(p.nums[0]!, -23.6) && near(p.nums[1]!, 0) && o[i + 1]!.name === "quadraticCurveTo" && near(o[i + 1]!.nums[0]!, 0) && near(o[i + 1]!.nums[1]!, 15.4) && near(o[i + 1]!.nums[2]!, 23.6));
    assert.ok(band >= 0, "a faixa");
    assert.ok(o[band + 2]!.name === "stroke" && o[band + 2]!.stroke === C.shadow && near(o[band + 2]!.width, 4.4), "contorno escuro");
    const bronze = o.findIndex((p, i) => i > band + 2 && p.name === "stroke" && p.stroke === C.bronze && near(p.width, 2.8));
    assert.ok(bronze > band, "bronze");
    for (let i = 0; i < 5; i++) {
      const t = .1 + i * .2, u = 1 - t, x = (t * t - u * u) * 23.6, y = 2 * u * t * 15.4;
      assert.ok(o.some(p => p.name === "ellipse" && near(p.nums[0]!, x) && near(p.nums[1]!, y) && near(p.nums[2]!, .9) && near(p.nums[3]!, .9) && p.fill === C.gold), `rebite ${i}`);
    }
  }
});

test("as duas cilhas de couro (a −10 e a 9) descem do alto da cúpula com a curva própria, em traço escuro de 5,4 e couro de 3,4, cada uma com a fivela de latão a −6", () => {
  for (const o of [FRONT(), REAR()]) {
    for (const [x, lean] of [[-10, -1.5], [9, 2.4]] as const) {
      const strap = o.findIndex((p, i) => p.name === "moveTo" && near(p.nums[0]!, x) && near(p.nums[1]!, -26) && o[i + 1]!.name === "bezierCurveTo" && near(o[i + 1]!.nums[0]!, x + lean) && near(o[i + 1]!.nums[1]!, -14) && near(o[i + 1]!.nums[2]!, x + lean * 1.4) && near(o[i + 1]!.nums[3]!, -4) && near(o[i + 1]!.nums[4]!, x + lean * .4) && near(o[i + 1]!.nums[5]!, 7.4));
      assert.ok(strap >= 0, `cilha em ${x}`);
      assert.ok(o[strap + 2]!.name === "stroke" && o[strap + 2]!.stroke === C.shadow && near(o[strap + 2]!.width, 5.4), "traço escuro");
      assert.ok(o[strap + 3]!.name === "stroke" && o[strap + 3]!.stroke === C.leather && near(o[strap + 3]!.width, 3.4), "couro");
      const bx = x + lean * 1.1;
      assert.ok(o.slice(strap).some(p => p.name === "fillRect" && near(p.nums[0]!, bx - 3) && near(p.nums[1]!, -9.6) && near(p.nums[2]!, 6) && near(p.nums[3]!, 7.2)), "fivela, base");
      assert.ok(o.slice(strap).some(p => p.name === "fillRect" && near(p.nums[0]!, bx - 2.2) && near(p.nums[1]!, -8.8) && near(p.nums[2]!, 4.4) && near(p.nums[3]!, 5.6) && p.fill === C.gold), "fivela, latão");
    }
  }
});

test("o rolo de coberta é amarrado atrás da cúpula (em (−18, −9), girado −0,5): cilindro verde de 16×7,2 com duas cordas de bronze", () => {
  for (const o of [FRONT(), REAR()]) {
    const roll = o.findIndex((p, i) => p.name === "translate" && near(p.nums[0]!, -18) && near(p.nums[1]!, -9) && o[i + 1]!.name === "rotate" && near(o[i + 1]!.nums[0]!, -.5));
    assert.ok(roll >= 0, "rolo");
    assert.ok(o[roll + 2]!.name === "beginPath" && o[roll + 3]!.name === "moveTo" && near(o[roll + 3]!.nums[0]!, -8) && near(o[roll + 3]!.nums[1]!, -3.6) && near(o[roll + 4]!.nums[0]!, 8) && near(o[roll + 4]!.nums[1]!, -3.6), "corpo do cilindro");
    const cords = o.slice(roll).filter(p => p.name === "moveTo" && near(p.nums[1]!, -3.8) && (near(p.nums[0]!, -3) || near(p.nums[0]!, 3.4)));
    assert.equal(cords.length, 2, "duas cordas");
    assert.ok(o.slice(roll).some(p => p.name === "stroke" && p.stroke === C.bronze && near(p.width, 1.2)), "cordas de bronze");
  }
  stops.length = 0; FRONT(); assert.ok(stops.some(([at, k]) => at === 0 && k === C.shellLight) && stops.some(([at, k]) => at === .5 && k === C.green), "o rolo vai do claro ao verde");
});


const seqAt = (list: Array<[number, string]>, seq: Array<[number, string]>): boolean => list.some((_, i) => seq.every(([at, c], j) => list[i + j]?.[0] === at && list[i + j]?.[1] === c));

test("pormenores do casco: ventre (traço 1,4, degradê de −22 a −10), cúpula (traço 2, degradê de canto a canto), quatro estrias e quatro brilhos (nem uma a mais), sutura, reflexo e rebites exatos", () => {
  for (const [s, o] of [[1, FRONT()], [-1, REAR()]] as const) {
    const b = first(o, p => p.name === "ellipse" && near(p.nums[2]!, 22) && near(p.nums[3]!, 6.4));
    assert.deepEqual(o[b]!.nums, [-1, -17, 22, 6.4, s * .28, 0, Math.PI * 2]); assert.ok(o[b + 1]!.name === "fill" && o[b + 2]!.name === "stroke" && near(o[b + 2]!.width, 1.4) && o[b + 2]!.stroke === C.shadow, "ventre");
    assert.ok(o.some(p => p.name === "createLinearGradient" && [0, -22, 0, -10].every((n, i) => near(p.nums[i]!, n))), "degradê do ventre");
    const d = first(o, p => p.name === "ellipse" && near(p.nums[2]!, 25) && near(p.nums[3]!, 28));
    assert.deepEqual(o[d]!.nums, [0, 0, 25, 28, 0, Math.PI, Math.PI * 2]);
    assert.ok(o[d + 1]!.name === "quadraticCurveTo" && o[d + 2]!.name === "closePath" && o[d + 3]!.name === "fill" && o[d + 4]!.name === "stroke" && near(o[d + 4]!.width, 2) && o[d + 4]!.stroke === C.shadow, "traço da cúpula");
    assert.ok(o.some(p => p.name === "createLinearGradient" && [-25, -28, 20, 8].every((n, i) => near(p.nums[i]!, n))), "degradê da cúpula");
    const striae = o.filter((p, i) => p.name === "moveTo" && o[i + 1]?.name === "bezierCurveTo" && near(o[i + 1]!.nums[0]!, -14) && o[i + 2]?.name === "stroke");
    assert.equal(striae.length, 8, `${s} quatro estrias e quatro brilhos`);
    [1, 2, 3, 4].forEach((k, j) => {
      assert.equal(striae[j * 2]!.stroke, rgba(C.shadow, .78 - k * .06), `estria ${k}: tom`); assert.equal(striae[j * 2 + 1]!.stroke, rgba(C.glint, .3), `brilho ${k}: tom`); assert.ok(near(striae[j * 2 + 1]!.width, .6), `brilho ${k}: traço .6`);
      const y = -28 + k * 6.2, hb = o[o.indexOf(striae[j * 2 + 1]!) + 1]!.nums; [-14, y - 4, 8, y - 6, 25 - k, y + 6].forEach((n, m) => assert.ok(near(hb[m]!, n), `brilho ${k}: ponto ${m}`));
    });
    const su = o.findIndex((p, i) => p.name === "moveTo" && near(p.nums[0]!, -24) && near(p.nums[1]!, -4) && o[i + 1]!.name === "quadraticCurveTo");
    assert.equal(o[su + 2]!.stroke, rgba(C.shadow, .85), "sutura: tom");
    const sheen = o.find(p => p.name === "createRadialGradient")!; assert.deepEqual(sheen.nums, [0, 0, 1, 0, 0, 12]);
    const sh = o.findIndex((p, i) => p.name === "ellipse" && i > su && near(p.nums[2]!, 12) && near(p.nums[3]!, 5)); assert.deepEqual(o[sh]!.nums, [0, 0, 12, 5, 0, 0, Math.PI * 2]);
    const rivets = o.filter(p => p.name === "ellipse" && near(p.nums[2]!, .9) && near(p.nums[3]!, .9) && p.fill === C.gold);
    assert.equal(rivets.length, 5, "cinco rebites");
    for (let i = 0; i < 5; i++) {
      const t = .1 + i * .2, u = 1 - t, x = (t * t - u * u) * 23.6, y = 2 * u * t * 15.4;
      assert.ok(o.some(p => p.name === "ellipse" && near(p.nums[0]!, x - .3) && near(p.nums[1]!, y - .3) && p.nums[2] === .3 && p.nums[3] === .3 && p.fill === C.glint), `rebite ${i}: brilho exato`);
    }
    const bandPath = o.find(p => p.name === "quadraticCurveTo" && near(p.nums[1]!, 15.4))!; assert.deepEqual(bandPath.nums, [0, 15.4, 23.6, 0]);
    for (const x of [-10, 9]) {
      const lean = x < 0 ? -1.5 : 2.4, bx = x + lean * 1.1;
      assert.ok(o.some(p => p.name === "ellipse" && near(p.nums[0]!, bx - .9, .0005) && near(p.nums[1]!, -8) && p.nums[2] === .7 && p.nums[3] === .5 && p.fill === C.glint), `fivela ${x}: brilho exato`);
    }
  }
  stops.length = 0; FRONT();
  assert.ok(seqAt(stops, [[0, C.shellDark], [1, C.shadow]]), "degradê do ventre e do rolo");
  assert.ok(seqAt(stops, [[0, "#e3dca6"], [.28, "#a8a164"], [.64, "#625f3e"], [1, C.shadow]]), "degradê da cúpula");
  assert.ok(seqAt(stops, [[0, C.shellLight], [.5, C.green], [1, C.shellDark]]), "degradê do rolo");
});

test("o rolo de coberta tem o contorno de 1,3 com as pontas redondas a ±10,6, e as cordas riscam de −3,8 a 3,8 em traço escuro de 2,4", () => {
  for (const o of [FRONT(), REAR()]) {
    const roll = o.findIndex((p, i) => p.name === "translate" && near(p.nums[0]!, -18) && near(p.nums[1]!, -9) && o[i + 1]!.name === "rotate");
    const seg = o.slice(roll, roll + 40), q = seg.filter(p => p.name === "quadraticCurveTo").slice(0, 2), l = seg.filter(p => p.name === "lineTo").slice(0, 2);
    assert.deepEqual(q.map(p => p.nums), [[10.6, 0, 8, 3.6], [-10.6, 0, -8, -3.6]]); assert.deepEqual(l.map(p => p.nums), [[8, -3.6], [-8, 3.6]]);
    const edge = seg.find(p => p.name === "stroke")!; assert.ok(near(edge.width, 1.3) && edge.stroke === C.shadow, "contorno");
    const cords = seg.filter(p => p.name === "lineTo" && near(p.nums[1]!, 3.8)); assert.equal(cords.length, 2); assert.ok(seg.some(p => p.name === "stroke" && near(p.width, 2.4) && p.stroke === C.shadow));
    assert.ok(o.some(p => p.name === "createLinearGradient" && [0, -4.4, 0, 4.4].every((n, i) => near(p.nums[i]!, n))), "degradê do rolo");
  }
});


test("a bolsa de perto é desenhada passo a passo: barriga redonda com degradê, aba escura em meia elipse, correia e fivela de latão (cada número fixo)", () => {
  const sway = Math.sin(1.3 * 1.4) * .35, r = (n: number) => Math.round(n * 1000) / 1000;
  for (const [s, o] of [[1, FRONT()], [-1, REAR()]] as const) for (const u of [-9, 9]) {
    const [x, y] = ground(s, u, 11), at = o.findIndex((p, i) => p.name === "translate" && near(p.nums[0]!, x) && near(p.nums[1]!, y - 13 + sway) && o[i + 1]!.name === "rotate" && near(o[i + 1]!.nums[0]!, .09, .0005));
    assert.ok(at > 0, `${s} bolsa ${u}`);
    const got = o.slice(at - 1, at + 15).map(p => [p.name, ...p.nums.map(r)]);
    assert.deepEqual(got, [
      ["save"], ["translate", r(x), r(y - 13 + sway)], ["rotate", .09], ["scale", .9, .84], ["createLinearGradient", -5, 0, 5, 0],
      ["beginPath"], ["ellipse", 0, 0, 5.4, 10.4, 0, 0, r(Math.PI * 2)], ["fill"], ["stroke"],
      ["beginPath"], ["ellipse", 0, -5, 5, 4.6, 0, r(Math.PI), r(Math.PI * 2)], ["fill"], ["stroke"],
      ["fillRect", -2.6, 1.6, 5.2, 4.4], ["fillRect", -1.9, 2.3, 3.8, 3], ["restore"],
    ], `${s} bolsa ${u}`);
    assert.ok(o[at + 7]!.stroke === C.shadow && near(o[at + 7]!.width, 1.3) && o[at + 11]!.stroke === C.shadow && near(o[at + 11]!.width, 1.3), "contorno de 1,3");
    assert.equal(o[at + 10]!.fill, C.shellDark, "aba escura"); assert.equal(o[at + 12]!.fill, C.shadow, "correia"); assert.equal(o[at + 13]!.fill, C.gold, "fivela de latão");
  }
  stops.length = 0; FRONT(); assert.ok(seqAt(stops, [[0, C.shadow], [1, C.leather]]), "degradê da bolsa");
});

test("a cabeça do desenho de lado é girada e encurtada em volta do pescoço: de frente (20, −27), giro 0,4, escala 0,84×0,94, depois do casco; de costas (21, −33), giro −0,4, escala 0,78×0,86, antes do ventre e do casco", () => {
  const turned = (o: Op[], x: number, y: number, a: number, sx: number, sy: number): number => o.findIndex((p, i) => p.name === "translate" && near(p.nums[0]!, x) && near(p.nums[1]!, y) && o[i + 1]?.name === "rotate" && near(o[i + 1]!.nums[0]!, a) && o[i + 2]?.name === "scale" && near(o[i + 2]!.nums[0]!, sx) && near(o[i + 2]!.nums[1]!, sy) && o[i + 3]?.name === "translate" && near(o[i + 3]!.nums[0]!, -24) && near(o[i + 3]!.nums[1]!, 31));
  const f = FRONT(), r = REAR(), hf = turned(f, 20, -27, .4, .84, .94), hr = turned(r, 21, -33, -.4, .78, .86);
  assert.ok(hf >= 0 && hr >= 0, "as duas cabeças");
  const domeF = first(f, p => p.name === "ellipse" && near(p.nums[2]!, 25) && near(p.nums[3]!, 28)), domeR = first(r, p => p.name === "ellipse" && near(p.nums[2]!, 25) && near(p.nums[3]!, 28));
  const bellyR = first(r, p => p.name === "ellipse" && near(p.nums[2]!, 22) && near(p.nums[3]!, 6.4));
  assert.ok(hf > domeF, "de frente: depois do casco"); assert.ok(hr < bellyR && hr < domeR, "de costas: antes do ventre e do casco");
  // o escudo do tórax e o chifre vêm do desenho de lado: o olho composto (4,6×3,6) está lá
  for (const o of [f, r]) assert.ok(o.some(p => p.name === "ellipse" && near(p.nums[2]!, 4.6) && near(p.nums[3]!, 3.6)), "olho composto da cabeça de lado");
});

test("as duas bolsas de perto penduram abaixo do casco, a −9 e a 9 ao longo do corpo (11 para o lado de perto, 13 acima do chão do ponto), balançando de leve, depois da cúpula e antes das patas de perto", () => {
  const sway = Math.sin(1.3 * 1.4) * .35;
  for (const [s, o] of [[1, FRONT()], [-1, REAR()]] as const) {
    const dome = first(o, p => p.name === "ellipse" && near(p.nums[2]!, 25) && near(p.nums[3]!, 28)), nearLegs = o.indexOf(paws(o)[3]!);
    for (const u of [-9, 9]) {
      const [x, y] = ground(s, u, 11);
      const at = o.findIndex((p, i) => p.name === "translate" && near(p.nums[0]!, x) && near(p.nums[1]!, y - 13 + sway) && o[i + 1]!.name === "rotate" && near(o[i + 1]!.nums[0]!, .09, .0005) && o[i + 2]!.name === "scale" && near(o[i + 2]!.nums[0]!, .9) && near(o[i + 2]!.nums[1]!, .84));
      assert.ok(at > dome && at < nearLegs, `${s} bolsa em ${u}`);
    }
  }
});

test("as patas de longe vêm antes de tudo e as de perto depois do corpo; o desenho todo cabe nas três ordens: longe, corpo, perto", () => {
  for (const o of [FRONT(), REAR()]) {
    const p = paws(o).map(f => o.indexOf(f)), dome = first(o, q => q.name === "ellipse" && near(q.nums[2]!, 25) && near(q.nums[3]!, 28));
    assert.ok(p[0]! < p[1]! && p[1]! < p[2]! && p[2]! < dome && dome < p[3]! && p[3]! < p[4]! && p[4]! < p[5]!);
  }
});

test("o registro: o Besouro tem as diagonais (com as outras) e cada vista aponta para o seu desenho", () => {
  assert.deepEqual(MOUNT_IDS.filter(mountHasQuarterView).sort(), ["cargo-beetle", "cavern-bear", "dark-griffin", "fire-lion", "imperial-elk", "mountain-goat", "sand-basilisk", "silver-unicorn", "tidal-hippocampus", "warhorse"]);
  assert.equal(AXIAL_MOUNTS["cargo-beetle"]!.quarter!.front, drawBeetleFrontQuarter); assert.equal(AXIAL_MOUNTS["cargo-beetle"]!.quarter!.rear, drawBeetleRearQuarter);
  assert.equal(axialPainter("cargo-beetle", "frontSide"), drawBeetleFrontQuarter); assert.equal(axialPainter("cargo-beetle", "backSide"), drawBeetleRearQuarter);
  assert.ok(PALETTES["cargo-beetle"]);
});

const ride = (over: Partial<MountRide> = {}): MountRide => ({ phase: 1, moving: 1, facing: 1, ...over });
const sig = (r?: MountRide) => { const rec = new Recorder(); return withFakeDocument(rec, () => { renderMount(rec.ctx, "cargo-beetle", 0, 0, 1, r); return rec.metrics(); }); };

test("renderMount: o besouro em três quartos tem imagem própria, espelha para a esquerda e anda; e cabe na caixa da luz comum", () => {
  const side = sig(ride()).signature, fs = sig(ride({ view: "frontSide" })).signature, bs = sig(ride({ view: "backSide" })).signature;
  assert.equal(new Set([side, fs, bs]).size, 3);
  assert.notEqual(sig(ride({ view: "frontSide", facing: -1 })).signature, fs);
  assert.notEqual(sig(ride({ view: "backSide", phase: 4 })).signature, bs);
  const width = MOUNT_BOX.right - MOUNT_BOX.left, height = MOUNT_BOX.bottom - MOUNT_BOX.top;
  for (const view of ["frontSide", "backSide"] as const) for (const phase of [0, 1, 3, 5]) {
    const m = sig(ride({ view, phase }));
    assert.ok(m.width <= width + 30 && m.height <= height + 10, `${view} ${phase}: ${m.width}x${m.height}`);
    assert.ok(m.width > 45 && m.height > 40); assert.equal(m.saves, m.restores);
  }
  assert.equal(mountRiderLift("cargo-beetle"), 19);
});
