import test from "node:test";
import assert from "node:assert/strict";
import { renderSandBasiliskDetail } from "../../src/render/creatures/mounts/sandBasilisk.ts";

/**
 * A cabeça do Lagarto das Areias (ADR 0154): pescoço de escamas, crânio de lagarto com sobrancelha óssea e focinho que desce, olho dourado de pupila em fenda que **não fica
 * escondido**, mandíbula que abre e fecha com dentes em cima e embaixo, papo dourado que respira, dois espinhos na bochecha e o leque da nuca atrás do olho, com membrana.
 * Os testes medem onde cada peça cai e o que o desenho faz com o tempo.
 */
interface Op { name: string; nums: number[]; fill: string; stroke: string; width: number; ox: number; oy: number }
function record(time: number): Op[] {
  const ops: Op[] = [], st = { stroke: "", fill: "", width: 1 }, stack: Array<[number, number]> = []; let off: [number, number] = [0, 0];
  const ctx = new Proxy({}, {
    get: (_o, name: string) => (...a: unknown[]) => {
      const nums = a.filter((x): x is number => typeof x === "number");
      if (name === "save") stack.push(off); else if (name === "restore") off = stack.pop() ?? [0, 0];
      else if (name === "translate") off = [off[0] + nums[0]!, off[1] + nums[1]!];
      ops.push({ name, nums, fill: st.fill, stroke: st.stroke, width: st.width, ox: off[0], oy: off[1] });
      return name.startsWith("create") ? { addColorStop() {} } : undefined;
    },
    set: (_o, name: string, v: unknown) => { if (name === "fillStyle" && typeof v === "string") st.fill = v; if (name === "strokeStyle" && typeof v === "string") st.stroke = v; if (name === "lineWidth") st.width = v as number; return true; },
  });
  renderSandBasiliskDetail(ctx as unknown as CanvasRenderingContext2D, time);
  return ops;
}
const at = (t: number) => record(t);
const A = at(1), B = at(1 + Math.PI / 1.9), OPEN = at(Math.PI / 2 / 1.2), SHUT = at(3 * Math.PI / 2 / 1.2);
const BONE = "#efe0b5";
const curves = (o: Op[]) => o.filter(x => x.name === "bezierCurveTo" || x.name === "quadraticCurveTo").length;
/** As elipses do desenho: ellipse(x, y, rx, ry, 0, 0, TAU), com a posição já somada ao deslocamento da cabeça. */
const ellipses = (o: Op[]) => o.filter(x => x.name === "ellipse").map(x => ({ x: x.ox + x.nums[0]!, y: x.oy + x.nums[1]!, rx: x.nums[2]!, ry: x.nums[3]! }));
/** Os espinhos do leque: linhas que saem da base da nuca (18, −49), na ordem em que são desenhadas (cada um é traçado duas vezes: o contorno preto e o osso por cima). */
function tips(o: Op[]): Array<readonly [number, number]> {
  const out: Array<readonly [number, number]> = [];
  o.forEach((x, i) => { const n = o[i + 1]; if (x.name === "moveTo" && x.nums[0] === 18 && x.nums[1] === -49 && n?.name === "lineTo" && o[i + 2]?.name === "stroke") out.push([n.nums[0]!, n.nums[1]!]); });
  return out.filter((_t, i) => i % 2 === 0);
}

test("o olho dourado de pupila em fenda fica à vista: o leque da nuca está inteiro atrás dele e a sobrancelha óssea passa por cima", () => {
  const e = ellipses(A), iris = e.find(x => x.rx === 3 && x.ry === 2.3)!, pupil = e.find(x => x.rx === .7 && x.ry === 2.1)!;
  assert.ok(iris && pupil, "íris e pupila");
  assert.ok(pupil.ry > pupil.rx * 2.5, "fenda vertical");
  const fan = tips(A).slice(0, 7);
  assert.equal(fan.length, 7, "sete espinhos");
  assert.ok(fan.every(([x]) => x < iris.x - iris.rx - 4), `espinhos até x=${Math.max(...fan.map(f => f[0]))}, olho começa em ${iris.x - iris.rx}`);
  const brow = A.find(o => o.name === "stroke" && o.width === 3)!;
  assert.ok(brow, "sobrancelha");
  const arch = A[A.findIndex(o => o.name === "moveTo" && o.nums[0] === 22.5 && o.nums[1] === -56.6) + 1]!;
  assert.ok(arch.name === "quadraticCurveTo" && arch.nums[1]! < -59, "a sobrancelha é um arco acima do olho, não uma barra reta");
  assert.ok(A.indexOf(brow) < A.indexOf(A.find(o => o.name === "ellipse" && o.nums[2] === 3 && o.nums[3] === 2.3)!), "sobrancelha antes do olho no desenho, sem tampá-lo");
});

test("o leque abre em arco para cima e para trás da nuca, com espinhos de 12 a 18 e membrana entre eles que balança", () => {
  const fan = tips(A).slice(0, 7), ang = fan.map(([x, y]) => Math.atan2(y + 49, x - 18)), len = fan.map(([x, y]) => Math.hypot(x - 18, y + 49));
  assert.ok(ang.every((a, i) => i === 0 || a > ang[i - 1]!), "ordenados, do mais atrás ao mais alto");
  assert.ok(ang[6]! - ang[0]! > 1.2 && ang[6]! - ang[0]! < 1.8, `abertura ${(ang[6]! - ang[0]!).toFixed(2)}`);
  assert.ok(fan.every(([, y]) => y < -49), "todos para cima");
  assert.ok(len.every(l => l >= 11 && l <= 19) && Math.max(...len) - Math.min(...len) > 4, "comprimentos variados");
  const wedge = A.filter(o => o.name === "quadraticCurveTo" && o.nums.length === 4 && o.ox === 6 && o.oy === 9 && o.nums[1]! < -50 && o.nums[0]! < 28);
  assert.ok(wedge.length >= 6, `${wedge.length} fatias de membrana`);
  const other = tips(B).slice(0, 7);
  assert.ok(fan.some(([, y], i) => Math.abs(y - other[i]![1]) > .3), "balança com o tempo");
});

test("a boca: mandíbula que gira entre 0,05 e 0,10 rad com o tempo, cinco dentes em cima e quatro embaixo", () => {
  const rot = (o: Op[]) => o.find(x => x.name === "rotate" && x.nums[0]! >= .05 && x.nums[0]! <= .1)!.nums[0]!;
  assert.ok(rot(OPEN) - rot(SHUT) > .045, `${rot(OPEN)} contra ${rot(SHUT)}`);
  assert.equal(A.filter(o => o.name === "moveTo" && o.nums[1] === -43.2).length, 5, "dentes de cima");
  assert.equal(A.filter(o => o.name === "moveTo" && o.ox === 28 && o.nums[1] === -.9).length, 4, "dentes de baixo");
  assert.ok(A.some(o => o.name === "fill" && o.fill === BONE), "dentes de osso");
});

test("o papo dourado pende sob a mandíbula e respira; há dois espinhos na bochecha apontando para trás e para baixo", () => {
  const dew = (o: Op[]) => o.find(x => x.name === "createLinearGradient" && x.nums[0] === 20 && x.nums[1] === -38)!.nums[3]!;
  assert.ok(dew(A) > -31 && dew(A) < -28.5 && Math.abs(dew(A) - dew(B)) > .5, `${dew(A)} / ${dew(B)}`);
  const spikes = A.filter((o, i) => o.name === "moveTo" && (o.nums[1] === -46.2 || o.nums[1] === -43.7) && A[i + 1]?.name === "lineTo");
  assert.equal(spikes.length, 2);
  for (const s of spikes) { const l = A[A.indexOf(s) + 1]!; assert.ok(l.nums[0]! < s.nums[0]! - 4 && l.nums[1]! > s.nums[1]!, "para trás e para baixo"); }
});

test("o crânio é escamado e de uma peça: losangos recortados na forma, sombra sob o focinho e nenhuma caixa reta de cabeça", () => {
  const clips = A.filter(o => o.name === "clip" && o.ox === 6 && o.oy === 9).length;
  assert.equal(clips, 2, "escamas recortadas no pescoço e no crânio");
  const heads = ellipses(A).filter(x => x.x > 40);
  assert.ok(heads.some(x => x.rx === 1.5 && x.ry === 1), "narina");
  assert.ok(curves(A) >= 180, `curvas ${curves(A)}`);
});
