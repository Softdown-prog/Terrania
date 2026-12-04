import test from "node:test";
import assert from "node:assert/strict";
import { renderCargoBeetleDetail } from "../../src/render/creatures/mounts/cargoBeetle.ts";

/**
 * O Besouro de Carga (ADR 0153): casco em cúpula com estrias, sutura e faixa rebitada; cabeça com chifre bifurcado, olho e pinça; cilhas curvas com fivela; duas bolsas de
 * couro inclinadas para fora (com rolo de coberta e cantil) no lugar das caixas retas. Os testes medem onde cada peça cai e o que o desenho faz, não a beleza.
 */
interface Op { name: string; nums: number[]; stroke: string; fill: string; width: number; ox: number; oy: number }
function record(time: number): Op[] {
  const ops: Op[] = [], st = { stroke: "", fill: "", width: 1 }, stack: Array<[number, number]> = []; let off: [number, number] = [0, 0];
  const ctx = new Proxy({}, {
    get: (_o, name: string) => (...a: unknown[]) => {
      const nums = a.filter((x): x is number => typeof x === "number");
      if (name === "save") stack.push(off); else if (name === "restore") off = stack.pop() ?? [0, 0];
      else if (name === "translate") off = [off[0] + nums[0]!, off[1] + nums[1]!];
      ops.push({ name, nums, stroke: st.stroke, fill: st.fill, width: st.width, ox: off[0], oy: off[1] });
      return name.startsWith("create") ? { addColorStop() {} } : undefined;
    },
    set: (_o, name: string, v: unknown) => { if (name === "strokeStyle" && typeof v === "string") st.stroke = v; if (name === "fillStyle" && typeof v === "string") st.fill = v; if (name === "lineWidth") st.width = v as number; return true; },
  });
  renderCargoBeetleDetail(ctx as unknown as CanvasRenderingContext2D, time);
  return ops;
}
const GOLD = "#d4ad68", SHADOW_RGBA = /^rgba\(37,44,44,/;
const ops = record(1);
/** As bolsas: uma translate seguida de rotate pequeno, e logo o degradê do couro, que dá a largura e a altura (de −w/2 a w/2). */
const bags = (all: Op[]) => all.flatMap((o, i) => {
  const r = all[i + 1], g = all[i + 2];
  return o.name === "translate" && r?.name === "rotate" && Math.abs(r.nums[0]!) < .2 && g?.name === "createLinearGradient" && g.nums[0]! < 0 ? [{ x: o.ox, y: o.oy, tilt: r.nums[0]!, w: g.nums[2]! - g.nums[0]!, h: g.nums[3]! - g.nums[1]! }] : [];
});

test("a carga é de duas bolsas de couro (uma atrás, outra na frente), inclinadas para fora, pequenas diante do casco e sem tampar a cabeça", () => {
  const b = bags(ops);
  assert.equal(b.length, 2);
  const [rear, front] = b[0]!.x < b[1]!.x ? [b[0]!, b[1]!] : [b[1]!, b[0]!];
  assert.ok(rear.tilt < 0 && front.tilt > 0, "inclinadas para fora");
  for (const bag of b) assert.ok(bag.w >= 15 && bag.w <= 22 && bag.h >= 19 && bag.h <= 26 && bag.h > bag.w, `bolsa ${JSON.stringify(bag)}`);
  assert.ok(front.x + front.w / 2 < 28, `a bolsa da frente (borda em ${front.x + front.w / 2}) para antes da cabeça, que começa em x = 28`);
  assert.ok(rear.x - rear.w / 2 > -36 && rear.x < -15, "a de trás pende da anca");
  assert.ok(front.x - rear.x > 30, "separadas, deixando o centro para o cavaleiro");
});

test("não sobrou nenhuma caixa reta: os únicos retângulos são fivelas e correias finas (nenhum com mais de 7 de largura) e as bolsas são feitas de curvas", () => {
  const rects = ops.filter(o => o.name === "fillRect" || o.name === "strokeRect");
  assert.ok(rects.length >= 16 && rects.every(r => r.nums[2]! <= 7), `retângulos largos: ${rects.filter(r => r.nums[2]! > 7).length}`);
  const curves = ops.filter(o => o.name === "bezierCurveTo" || o.name === "quadraticCurveTo").length;
  assert.ok(curves >= 90, `curvas ${curves}`);
});

test("quatro fivelas de latão: uma em cada cilha do casco e uma em cada bolsa", () => {
  const brass = ops.filter(o => o.name === "fillRect" && o.fill === GOLD);
  assert.equal(brass.length, 4);
  const xs = brass.map(o => o.ox + o.nums[0]!).sort((a, b) => a - b);
  assert.ok(xs[0]! < -15 && xs.at(-1)! > 12, "espalhadas do anca à frente");
});

test("o casco tem cinco estrias, a sutura, o reflexo e a faixa de bronze com sete rebites sobre a curva, da anca para a frente", () => {
  const stria = ops.filter(o => o.name === "stroke" && o.width === 1.4 && SHADOW_RGBA.test(o.stroke));
  assert.equal(stria.length, 5);
  assert.equal(ops.filter(o => o.name === "stroke" && o.width === 1.6 && o.stroke === "rgba(37,44,44,0.8)").length, 1, "sutura");
  assert.equal(ops.filter(o => o.name === "createRadialGradient" && o.nums[5] === 15).length, 1, "reflexo");
  const rivets = ops.filter(o => o.name === "ellipse" && o.nums[2] === .95 && o.nums[3] === .95);
  assert.equal(rivets.length, 7);
  const xs = rivets.map(o => o.nums[0]!); assert.deepEqual([...xs].sort((a, b) => a - b), xs);
  assert.ok(xs[0]! < -26 && xs.at(-1)! > 20, "de ponta a ponta");
  assert.ok(rivets.every(o => o.nums[1]! < -11 && o.nums[1]! > -25), "sobre a faixa de baixo do casco");
});

test("o chifre sobe curvo para a frente da cabeça e termina em duas pontas, uma acima da outra", () => {
  const i = ops.findIndex(o => o.name === "moveTo" && o.nums[0] === 33 && o.nums[1] === -35);
  assert.ok(i > 0, "chifre");
  const horn = ops[i + 1]!; assert.equal(horn.name, "bezierCurveTo");
  const [tx, ty] = [horn.nums[4]!, horn.nums[5]!];
  assert.ok(tx > 44 && tx < 52 && ty < -42 && ty > -48, `ponta do chifre em ${tx}, ${ty}`);
  assert.ok(horn.nums[1]! < -35 && horn.nums[3]! < horn.nums[1]!, "sobe e achata para a frente (sem gancho que volta)");
  const prongs = ops.filter(o => o.name === "moveTo" && o.nums[0] === 47 && o.nums[1] === -45.2).map(o => ops[ops.indexOf(o) + 1]!);
  assert.equal(prongs.length, 2);
  assert.ok(Math.abs(prongs[0]!.nums[3]! - prongs[1]!.nums[3]!) > 4, "pontas abertas em forquilha");
});

test("a cabeça é curta, com olho verde brilhante e duas mandíbulas em pinça que não passam do chifre", () => {
  const eye = ops.filter(o => o.name === "ellipse" && o.nums[2]! > 4 && o.nums[2]! < 5 && o.nums[1] === -32);
  assert.equal(eye.length, 1);
  const pincers = ops.filter(o => o.name === "moveTo" && o.nums[0] === 41 && (o.nums[1] === -25 || o.nums[1] === -22.6));
  assert.equal(pincers.length, 2);
  for (const p of pincers) { const q = ops[ops.indexOf(p) + 1]!; assert.equal(q.name, "quadraticCurveTo"); assert.ok(q.nums[2]! > 47 && q.nums[2]! < 50, "ponta da pinça"); }
});

test("as antenas e as bolsas balançam com o tempo, e a clava da antena é de três lâminas", () => {
  const a = record(0), b = record(1.4);
  const club = (r: Op[]) => r.filter(o => o.name === "ellipse" && o.nums[2] === 3.2 && o.nums[3] === 1.2);
  assert.equal(club(a).length, 3);
  const antennaEnd = (r: Op[]) => r.find(o => o.name === "quadraticCurveTo" && o.nums[0] === 46)!.nums[3]!;
  assert.ok(Math.abs(antennaEnd(a) - antennaEnd(b)) > .05, "antena");
  const bagY = (r: Op[]) => bags(r).map(x => x.y);
  assert.ok(bagY(a).every((y, i) => Math.abs(y - bagY(b)[i]!) > .05), "bolsas");
});
