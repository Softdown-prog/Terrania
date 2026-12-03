import test from "node:test";
import assert from "node:assert/strict";
import { drawBeetleFront, drawBeetleRear } from "../../src/render/creatures/mounts/cargoBeetleAxial.ts";
import { C } from "../../src/render/creatures/mounts/cargoBeetle.ts";
import { PALETTES } from "../../src/render/creatures/mounts/geometry.ts";
import { mountBob } from "../../src/render/creatures/shared/anatomy/gait.ts";

/**
 * O Besouro de Carga de frente e de costas (ADR 0163): as seis patas em tripés (nos dois lados uma perna levanta e duas apoiam, e o tripé troca a cada meio passo), o casco com a sutura e as
 * estrias, a cilha em arco com as duas fivelas, as bolsas balançando dos dois lados, o rolo de coberta visto pela ponta (só de costas) e, de frente, a cabeça com o chifre de ponta
 * bifurcada, os olhos, as mandíbulas, as antenas e as correias do peito.
 */
interface Op { name: string; nums: number[]; fill: string; stroke: string; width: number; ox: number; oy: number }
const P = PALETTES["cargo-beetle"];
type Painter = typeof drawBeetleFront;
function record(draw: Painter, phase = 1, moving = 1, time = 1.3, withGait = true): Op[] {
  const ops: Op[] = [], st = { fill: "", stroke: "", width: 1, ox: 0, oy: 0 }, stack: Array<[number, number]> = [];
  const ctx = new Proxy({}, {
    get: (_o, name: string) => (...a: unknown[]) => {
      const nums = a.filter((x): x is number => typeof x === "number");
      if (name === "save") stack.push([st.ox, st.oy]);
      if (name === "restore") { const t = stack.pop(); if (t) [st.ox, st.oy] = t; }
      if (name === "translate") { st.ox += nums[0]!; st.oy += nums[1]!; }
      ops.push({ name, nums, fill: st.fill, stroke: st.stroke, width: st.width, ox: st.ox, oy: st.oy });
      return name.startsWith("create") ? { addColorStop() {} } : undefined;
    },
    set: (_o, name: string, v: unknown) => { if (name === "fillStyle" && typeof v === "string") st.fill = v; if (name === "strokeStyle" && typeof v === "string") st.stroke = v; if (name === "lineWidth") st.width = v as number; return true; },
  });
  draw(ctx as unknown as CanvasRenderingContext2D, P, time, withGait ? { phase, moving, facing: 1 } : undefined);
  return ops;
}
const near = (a: number, b: number, e = .01) => Math.abs(a - b) < e;
const ellipses = (o: Op[], rx: number, ry: number) => o.filter(p => p.name === "ellipse" && near(p.nums[2]!, rx) && near(p.nums[3]!, ry));
/** Os seis pés (a almofada com garras: rx 3,77 e ry 2,6, desenhada duas vezes: preenchida e contornada), na ordem em que foram desenhados. */
const feet = (o: Op[]) => ellipses(o, 2.6 * 1.45, 2.6).filter((_, i) => i % 2 === 0);
const raised = (o: Op[]) => feet(o).map(f => Math.round((-1.4 - f.nums[1]!) * 10) / 10);
const moves = (o: Op[], x: number, y: number) => o.filter(p => p.name === "moveTo" && near(p.nums[0]!, x) && near(p.nums[1]!, y));
const after = (o: Op[], p: Op) => o[o.indexOf(p) + 1]!;
const FRONT = (phase = 1, moving = 1, time = 1.3, gait = true) => record(drawBeetleFront, phase, moving, time, gait);
const REAR = (phase = 1, moving = 1, time = 1.3, gait = true) => record(drawBeetleRear, phase, moving, time, gait);

test("as seis patas andam em tripés: num lado a da frente e a de trás levantam juntas e a do meio levanta com as do outro lado, e o tripé troca a cada meio passo", () => {
  // ordem desenhada: de costas frente, meio, trás; de frente trás, meio, frente (esquerda e direita da tela em cada fila)
  for (const [name, draw] of [["costas", REAR], ["frente", FRONT]] as const) {
    assert.deepEqual(raised(draw(0)), [4, 0, 0, 4, 4, 0], name + ": fase 0");
    assert.deepEqual(raised(draw(Math.PI)), [0, 4, 4, 0, 0, 4], name + ": meio passo depois, o outro tripé");
    assert.deepEqual(raised(draw(0, 0)), [0, 0, 0, 0, 0, 0], name + ": parado nenhuma levanta");
    assert.deepEqual(raised(draw(Math.PI / 2)), [0, 0, 0, 0, 0, 0], name + ": na virada do passo todas apoiam");
  }
});

test("os pés ficam bem para fora do corpo e simétricos: a perna do meio é a que mais abre, a da frente a que menos", () => {
  const xs = (o: Op[]) => feet(o).map(f => f.nums[0]!);
  const rear = xs(REAR(0)), front = xs(FRONT(0));
  assert.equal(rear.length, 6); assert.equal(front.length, 6);
  assert.deepEqual(rear.map(x => Math.round(x * 10) / 10), [-17.4, 17.4, -23.6, 23.6, -17.6, 17.6], "de costas: frente, meio, trás");
  assert.deepEqual(front.map(x => Math.round(x * 10) / 10), [-17.6, 17.6, -23.6, 23.6, -17.4, 17.4], "de frente: trás, meio, frente");
  assert.ok(feet(REAR(0)).every(f => f.oy === 0 && f.ox === 0), "as patas não sobem e descem com o lombo, só levantam");
});

test("as quatro patas de trás da cena ficam mais escuras e as duas mais perto de quem olha mais claras; todas saem do mesmo quadril, sob o casco", () => {
  for (const draw of [FRONT, REAR]) {
    const o = draw(0), fills = feet(o).map(f => f.fill);
    assert.equal(new Set(fills.slice(0, 4)).size, 1, "as de trás");
    assert.equal(fills[4], fills[5]);
    assert.notEqual(fills[0], fills[4], "a fila mais perto é outra cor");
    const rank = draw === REAR ? [8.4, 12.6, 9.6] : [9.6, 12.6, 8.4];
    for (const x of rank) for (const side of [-1, 1]) for (const edge of [-2.5, 2.5]) assert.ok(moves(o, side * x + edge, -21).length >= 1, `a perna em ${side * x} nasce no quadril, na altura -21`);
  }
});

test("o lombo sobe e desce com a passada, mas só o corpo: sem passada nenhuma o corpo não se mexe", () => {
  const bob = mountBob({ phase: 1, moving: 1, facing: 1 });
  assert.ok(bob < -.5, "o lombo sobe na fase 1");
  for (const draw of [FRONT, REAR]) {
    const walking = draw(1).filter(o => o.name === "translate" && o.nums[0] === 0 && o.nums[1] === bob);
    assert.equal(walking.length, 1, "uma translação do lombo");
    assert.equal(draw(1, 1, 1.3, false).filter(o => o.name === "translate" && o.nums[0] === 0 && o.nums[1] !== 0 && o.nums[1] === bob).length, 0, "sem passada não há lombo");
  }
});

test("o casco é a cúpula com a sutura no meio, seis estrias que abrem do alto para os lados e uma faixa de bronze rebitada em cada borda", () => {
  for (const [draw, bottom] of [[REAR, -15], [FRONT, -26]] as const) {
    const o = draw(1);
    const suture = moves(o, 0, -54).filter(p => after(o, p).name === "lineTo" && after(o, p).nums[0] === 0 && after(o, p).nums[1] === bottom);
    assert.equal(suture.length, 1, "uma sutura do alto à borda");
    assert.equal(suture[0]!.width, 1.7);
    const ends = o.filter(p => p.name === "bezierCurveTo" && p.nums[5] === bottom && p.width === 1.3).map(p => Math.round(p.nums[4]! * 100) / 100).sort((a, b) => a - b);
    assert.deepEqual(ends, [-13.95, -9.3, -4.65, 4.65, 9.3, 13.95], "estrias");
    const bands = o.filter(p => p.name === "moveTo" && near(Math.abs(p.nums[0]!), 15.1) && near(p.nums[1]!, bottom - 11));
    assert.equal(bands.length, 4, "faixa de bronze de cada lado (sombra e miolo)");
    assert.deepEqual(bands.filter(p => p.stroke === C.bronze).map(p => Math.sign(p.nums[0]!)).sort(), [-1, 1], "uma de bronze de cada lado");
    assert.equal(ellipses(o, .95, .95).filter(e => e.fill === C.gold).length, 6, "três rebites de latão em cada faixa");
  }
});

test("a cilha é um arco de couro por cima da cúpula, com uma fivela de latão em cada lado, na altura do fim do arco", () => {
  for (const [draw, end] of [[REAR, -21], [FRONT, -32]] as const) {
    const o = draw(1);
    assert.equal(moves(o, -14.7, end).length, 1, "o arco de couro (a sombra e o couro usam o mesmo traço)");
    assert.equal(moves(o, -14.7, end - .9).length, 1, "o fio de brilho, um pouco acima");
    assert.equal(moves(o, -14.7, end + .9).length, 1, "o pesponto, um pouco abaixo");
    const gold = o.filter(p => p.name === "fillRect" && p.fill === C.gold && near(p.nums[2]!, 4.4) && near(p.nums[3]!, 5.6));
    assert.equal(gold.length, 2);
    assert.deepEqual(gold.map(g => [g.nums[0]!, g.nums[1]!]), [[-13.9 - 2.2, end - 8 - 2.8], [13.9 - 2.2, end - 8 - 2.8]], "fivelas nos dois lados");
  }
});

test("as bolsas pendem dos dois lados da cúpula, inclinadas para fora, e balançam com o tempo", () => {
  for (const [draw, y] of [[REAR, -24], [FRONT, -26]] as const) {
    const a = draw(1, 1, 1), b = draw(1, 1, 1 + Math.PI / 2);
    const bags = (o: Op[]) => o.filter(p => p.name === "scale" && p.nums[0] === .9 && p.nums[1] === .84);
    assert.equal(bags(a).length, 2);
    const [l, r] = bags(a), [l2] = bags(b);
    assert.ok(near(l!.ox, -18.1) && near(r!.ox, 18.1), "um de cada lado");
    const bob = mountBob({ phase: 1, moving: 1, facing: 1 });
    assert.ok(near(l!.oy, bob + y + Math.sin(1.4 - 1) * .35, 1e-9) && near(r!.oy, bob + y + Math.sin(1.4 + 1) * .35, 1e-9), "cada uma balança no seu tempo");
    assert.ok(l!.oy !== l2!.oy, "e muda com o tempo");
    const rot = (o: Op[]) => o.filter(p => p.name === "rotate" && near(Math.abs(p.nums[0]!), .09)).map(p => p.nums[0]!);
    assert.deepEqual(rot(a), [-.09, .09], "inclinadas para fora");
  }
});

test("de costas há um rolo de coberta visto pela ponta, em cima da cúpula, e a ponta escura do abdômen embaixo; de frente nenhum dos dois", () => {
  const rear = REAR(1), front = FRONT(1);
  assert.equal(ellipses(rear, 5.4, 4.8).length, 1, "o cilindro enrolado");
  assert.equal(ellipses(rear, 5.4, 4.8)[0]!.nums[1], -50);
  const ring = ellipses(rear, 4.4, 3.9);
  assert.equal(ring.length, 1, "a corda de bronze em volta");
  assert.equal(after(rear, after(rear, ring[0]!)).stroke, C.bronze);
  assert.equal(after(rear, after(rear, ring[0]!)).width, 1.1);
  assert.equal(moves(rear, 1.2, -50).length, 1, "a espiral do rolo");
  const sheen = ellipses(rear, 12, 5);
  assert.equal(sheen.length, 1, "o reflexo no alto da cúpula");
  assert.ok(sheen[0]!.ox === -5 && near(sheen[0]!.oy, -46 + mountBob({ phase: 1, moving: 1, facing: 1 })));
  assert.deepEqual(rear.filter(p => p.name === "rotate").map(p => p.nums[0]).slice(0, 1), [-.15], "o reflexo inclinado");
  assert.equal(ellipses(rear, 9.4, 3.8).length, 1, "o abdômen");
  assert.equal(ellipses(front, 5.4, 4.8).length, 0); assert.equal(ellipses(front, 9.4, 3.8).length, 0);
});

test("de frente o chifre sobe da testa grosso na base e termina bifurcado, com a ponta dos dois dentes mais larga que o vão entre eles", () => {
  const o = FRONT(1), horn = moves(o, -3.6, -33);
  assert.equal(horn.length, 1);
  const i = o.indexOf(horn[0]!), tail = o.slice(i, i + 12).filter(p => p.name === "lineTo").map(p => p.nums).slice(0, 4);
  assert.deepEqual(tail, [[-5.8, -48.4], [-1, -45.4], [1, -45.4], [5.8, -48.4]], "dois dentes e o vão no meio");
  assert.ok(tail[0]![1]! < tail[1]![1]!, "os dentes passam do fundo do vão");
  assert.ok(tail[3]![0]! - tail[0]![0]! > 2 * (tail[2]![0]! - tail[1]![0]!), "abertos");
  const base = o.slice(i + 1, i + 3).find(p => p.name === "bezierCurveTo")!;
  assert.deepEqual(base.nums, [-3.4, -37, -2.6, -41, -2.6, -43.4], "sobe da testa, afinando");
});

test("de frente os olhos compostos ficam um de cada lado da cabeça, escuros por fora e verdes por dentro, com a faceta e o brilho; e as correias do peito têm uma argola de latão cada", () => {
  const o = FRONT(1);
  const rims = ellipses(o, 3.4, 3.9), irises = ellipses(o, 2.5, 3);
  assert.deepEqual(rims.map(e => [e.nums[0], e.nums[1], e.fill]), [[-6.6, -29.4, C.shadow], [6.6, -29.4, C.shadow]]);
  assert.deepEqual(irises.map(e => [near(e.nums[0]!, -6.8) || near(e.nums[0]!, 6.8), e.nums[1], e.fill]), [[true, -29.6, C.green], [true, -29.6, C.green]]);
  assert.equal(ellipses(o, 1.1, 1.3).filter(e => e.fill === C.glint).length, 2, "um brilho em cada olho");
  assert.equal(o.filter(p => p.name === "stroke" && p.width === .5 && p.stroke.endsWith(",0.45)")).length, 6, "três facetas em cada olho");
  const rings = ellipses(o, 1.9, 1.9).filter(e => e.fill === C.gold);
  assert.deepEqual(rings.map(e => [e.nums[0], e.nums[1]]), [[-6.6, -25.4], [6.6, -25.4]], "uma argola em cada correia");
});

test("de frente as mandíbulas são duas pinças de osso que abrem para fora e voltam para dentro, e a testa tem uma placa clara", () => {
  const o = FRONT(1);
  for (const s of [-1, 1]) {
    const jaw = moves(o, s * 3, -20).filter(p => after(o, p).name === "quadraticCurveTo");
    assert.equal(jaw.length, 1);
    const q = after(o, jaw[0]!).nums, [dark, bone] = [o[o.indexOf(jaw[0]!) + 2]!, o[o.indexOf(jaw[0]!) + 3]!];
    assert.ok(Math.abs(q[0]!) > 7 && Math.abs(q[2]!) < Math.abs(q[0]!) && q[3]! > -13, "abre e fecha: " + q);
    assert.deepEqual([dark.name, dark.stroke, dark.width, bone.name, bone.stroke, bone.width], ["stroke", C.shadow, 3.8, "stroke", C.bone, 2], "contorno escuro e miolo de osso");
  }
  assert.equal(ellipses(o, 4.6, 2.4).filter(e => e.fill === C.shellLight).length, 2, "placa clara do focinho (preenchida e contornada)");
});

test("de frente as antenas abrem para os lados e cada uma termina numa clava de três lâminas que balança", () => {
  const club = (o: Op[]) => o.filter(p => p.name === "ellipse" && p.nums[0] === 2.8 && p.nums[1] === 0 && near(p.nums[2]!, 3.2) && near(p.nums[3]!, 1.2));
  const oa = FRONT(1, 1, 1), a = club(oa), b = club(FRONT(1, 1, 1 + Math.PI / 3.6));
  assert.equal(a.length, 6, "três lâminas em cada antena");
  assert.deepEqual(a.map(c => after(oa, c).fill), [C.bronze, C.gold, C.bronze, C.bronze, C.gold, C.bronze]);
  assert.deepEqual(a.map(c => Math.sign(c.ox)), [-1, -1, -1, 1, 1, 1], "uma de cada lado");
  assert.ok(near(Math.abs(a[0]!.ox), 14.4) && near(Math.abs(a[3]!.ox), 14.4));
  const bob = mountBob({ phase: 1, moving: 1, facing: 1 });
  assert.ok(near(a[0]!.oy, bob - 30.6 + Math.sin(1.8) * .8, 1e-9) && near(b[0]!.oy, bob - 30.6 + Math.sin(1.8 + Math.PI / 2) * .8, 1e-9), "a ponta acompanha o tempo");
  assert.ok(a[0]!.oy !== b[0]!.oy);
});

test("o pó do chão fica sob as patas e muda com o tempo", () => {
  for (const draw of [FRONT, REAR]) {
    const dust = (o: Op[]) => o.filter(p => p.name === "ellipse" && p.nums[1]! > 0 && p.nums[1]! < 5);
    assert.equal(dust(draw(1, 1, 1)).length, 9);
    assert.ok(dust(draw(1, 1, 1)).some((d, i) => d.nums[1] !== dust(draw(1, 1, 2))[i]!.nums[1]));
    assert.ok(near(dust(draw(1, 1, 1))[0]!.nums[1]!, 3 + Math.sin(1.1) * 1.6, 1e-9), "oscila com o tempo");
    assert.ok(near(dust(draw(1, 1, 1))[3]!.nums[1]!, 3 + Math.sin(1.1 + 3) * 1.6, 1e-9));
  }
});
