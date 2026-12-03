import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { MOUNT_IDS, type MountId } from "../../src/actors/MountCatalog.ts";
import { stepRide, type MountRide } from "../../src/render/creatures/shared/anatomy/gait.ts";
import { axialLifts } from "../../src/render/creatures/shared/anatomy/axial.ts";
import { drawHippocampusFront, drawHippocampusRear } from "../../src/render/creatures/mounts/tidalHippocampusAxial.ts";
import { drawBeetleFront, drawBeetleRear } from "../../src/render/creatures/mounts/cargoBeetleAxial.ts";
import { drawBearFront, drawBearRear } from "../../src/render/creatures/mounts/cavernBearAxial.ts";
import { drawGoatFront, drawGoatRear } from "../../src/render/creatures/mounts/mountainGoatAxial.ts";
import { drawGriffinFront, drawGriffinRear } from "../../src/render/creatures/mounts/darkGriffinAxial.ts";
import { drawBasiliskFront, drawBasiliskRear } from "../../src/render/creatures/mounts/sandBasiliskAxial.ts";
import { drawElkFront, drawElkRear } from "../../src/render/creatures/mounts/imperialElkAxial.ts";
import { drawUnicornFront, drawUnicornRear } from "../../src/render/creatures/mounts/silverUnicornAxial.ts";
import { drawLionFront, drawLionRear } from "../../src/render/creatures/mounts/fireLionAxial.ts";
import { equineFront, equineRear, drawWarhorseFront, drawWarhorseRear } from "../../src/render/creatures/mounts/warhorseAxial.ts";
import { PALETTES } from "../../src/render/creatures/mounts/geometry.ts";
import { AXIAL_MOUNTS } from "../../src/render/creatures/mounts/axialMounts.ts";
import { renderMount, mountHasAxialView } from "../../src/render/mounts.ts";
import { resetRideMemory, rideOf } from "../../src/render/hero/ride.ts";
import { renderHero } from "../../src/render/actors.ts";
import { resetSmoothing } from "../../src/render/animation.ts";
import { Recorder, withFakeDocument } from "../helpers/recordingContext.ts";

/**
 * A montaria vista de frente e de costas (ADR 0144): andando para baixo ou para cima da tela ela deixa de andar de lado. Escolha da vista (com folga), pernas que só levantam,
 * o cavaleiro com as duas pernas pendentes e a ligação na cena.
 */
const ride = (over: Partial<MountRide> = {}): MountRide => ({ phase: 1, moving: 1, facing: 1, ...over });
const sig = (r?: MountRide, id: MountId = "warhorse", t = 1) => { const rec = new Recorder(); return withFakeDocument(rec, () => { renderMount(rec.ctx, id, 0, 0, t, r); return rec.metrics().signature; }); };
const calls = (draw: (ctx: CanvasRenderingContext2D) => void): Array<{ name: string; args: number[] }> => {
  const out: Array<{ name: string; args: number[] }> = [];
  const stub = new Proxy({}, { get: (_t, name: string) => (...args: unknown[]) => { out.push({ name, args: args.filter((a): a is number => typeof a === "number") }); return name.startsWith("create") ? { addColorStop() {} } : undefined; }, set: () => true });
  draw(stub as unknown as CanvasRenderingContext2D);
  return out;
};
const hero = (r: MountRide) => calls(c => renderHero(c, { faceX: 0, faceY: 1, walkTime: 0, attackTime: 0, vx: 0, vy: 0, id: "h", equippedWeapon: "starter", ride: r }, 0, 0, 1));
const boots = (list: ReturnType<typeof hero>) => list.filter(c => c.name === "ellipse" && c.args[2] === 4.4 && c.args[3] === 2.5).map(c => c.args[0]!);
const hands = (list: ReturnType<typeof hero>) => list.filter(c => c.name === "ellipse" && c.args[2] === 2.4 && c.args[3] === 2.4).map(c => c.args[0]!);
const reset = () => { resetRideMemory(); resetSmoothing(); };
const walk = (faceX: number, faceY: number) => ({ faceX, faceY, walkTime: 1, vx: faceX * 70, vy: faceY * 70 });

const WITH_VIEWS = ["cargo-beetle", "cavern-bear", "dark-griffin", "fire-lion", "imperial-elk", "mountain-goat", "sand-basilisk", "silver-unicorn", "tidal-hippocampus", "warhorse"];
test("o Cavalo, o Leão, o Alce, o Unicórnio, a Cabra, o Urso, o Grifo, o Lagarto, o Besouro e o Hipocampo têm as vistas de frente e de costas: as dez", () => {
  assert.deepEqual(Object.keys(AXIAL_MOUNTS).sort(), WITH_VIEWS);
  for (const id of MOUNT_IDS) assert.equal(mountHasAxialView(id), WITH_VIEWS.includes(id), id);
});

test("cada montaria tem o par certo de desenhos: de frente com o de frente, de costas com o de costas", () => {
  assert.equal(AXIAL_MOUNTS.warhorse!.front, drawWarhorseFront); assert.equal(AXIAL_MOUNTS.warhorse!.rear, drawWarhorseRear);
  assert.equal(AXIAL_MOUNTS["fire-lion"]!.front, drawLionFront); assert.equal(AXIAL_MOUNTS["fire-lion"]!.rear, drawLionRear);
  assert.equal(AXIAL_MOUNTS["imperial-elk"]!.front, drawElkFront); assert.equal(AXIAL_MOUNTS["imperial-elk"]!.rear, drawElkRear);
  assert.equal(AXIAL_MOUNTS["mountain-goat"]!.front, drawGoatFront); assert.equal(AXIAL_MOUNTS["mountain-goat"]!.rear, drawGoatRear);
  assert.equal(AXIAL_MOUNTS["cavern-bear"]!.front, drawBearFront); assert.equal(AXIAL_MOUNTS["cavern-bear"]!.rear, drawBearRear);
  assert.equal(AXIAL_MOUNTS["dark-griffin"]!.front, drawGriffinFront); assert.equal(AXIAL_MOUNTS["dark-griffin"]!.rear, drawGriffinRear);
  assert.equal(AXIAL_MOUNTS["sand-basilisk"]!.front, drawBasiliskFront); assert.equal(AXIAL_MOUNTS["sand-basilisk"]!.rear, drawBasiliskRear);
  assert.equal(AXIAL_MOUNTS["cargo-beetle"]!.front, drawBeetleFront); assert.equal(AXIAL_MOUNTS["cargo-beetle"]!.rear, drawBeetleRear);
  assert.equal(AXIAL_MOUNTS["tidal-hippocampus"]!.front, drawHippocampusFront); assert.equal(AXIAL_MOUNTS["tidal-hippocampus"]!.rear, drawHippocampusRear);
  assert.equal(AXIAL_MOUNTS["silver-unicorn"]!.front, drawUnicornFront); assert.equal(AXIAL_MOUNTS["silver-unicorn"]!.rear, drawUnicornRear);
});

test("o passo guarda a vista de frente ou de costas e descarta o resto", () => {
  assert.equal(stepRide(ride({ view: "front" })).view, "front");
  assert.equal(stepRide(ride({ view: "back" })).view, "back");
  assert.equal(stepRide(ride({ view: "frontSide" })).view, "frontSide", "as diagonais (ADR 0165) também entram");
  assert.equal(stepRide(ride({ view: "backSide" })).view, "backSide");
  assert.equal(stepRide(ride({ view: "frontSide" })).view, "frontSide", "as diagonais (ADR 0165) também entram");
  assert.equal(stepRide(ride({ view: "backSide" })).view, "backSide");
  assert.equal("view" in stepRide(ride({ view: "side" })), false, "de lado é o padrão e não entra na chave do cache");
  assert.equal("view" in stepRide(ride()), false);
  assert.equal("view" in stepRide(ride({ view: "diagonal" as "front" })), false, "valor estranho vira de lado");
});

test("andar para baixo mostra de frente, para cima de costas e para os lados de lado", () => {
  reset();
  assert.equal(rideOf(walk(0, 1), "a", 0, true).view, "front");
  assert.equal(rideOf(walk(0, -1), "b", 0, true).view, "back");
  assert.equal(rideOf(walk(1, 0), "c", 0, true).view, undefined);
  assert.equal(rideOf(walk(-1, 0), "d", 0, true).view, undefined);
});

test("a vista tem folga: na faixa do meio fica a de antes, sem piscar entre frente e lado", () => {
  reset();
  assert.equal(rideOf(walk(0, 1), "h", 0, true).view, "front");
  assert.equal(rideOf(walk(.5, .5), "h", 0, true).view, "front", "diagonal rasa não tira da frente");
  assert.equal(rideOf(walk(.7, .6), "h", 0, true).view, undefined, "passou do limite: de lado");
  assert.equal(rideOf(walk(.5, .5), "h", 0, true).view, undefined, "na faixa do meio continua de lado");
  assert.equal(rideOf(walk(.2, -.9), "h", 0, true).view, "back");
  assert.equal(rideOf(walk(.3, .3), "h", 0, true).view, undefined, "olhando quase de lado, de lado");
});

test("olhar só um pouco para cima não vira de costas, e a vista só troca de frente para costas passando pelo lado ou pela faixa", () => {
  reset();
  assert.equal(rideOf(walk(0, -.3), "u", 0, true).view, undefined, "faceY -0,3 ainda é de lado");
  assert.equal(rideOf(walk(0, -.5), "u", 0, true).view, undefined, "-0,5 ainda não chega ao limite de costas");
  assert.equal(rideOf(walk(0, -.6), "u", 0, true).view, "back");
  assert.equal(rideOf(walk(0, .3), "v", 0, true).view, undefined, "faceY 0,3 ainda é de lado");
  assert.equal(rideOf(walk(0, .5), "v", 0, true).view, undefined, "0,5 ainda não chega ao limite de frente");
  assert.equal(rideOf(walk(0, .6), "v", 0, true).view, "front");
});

test("sem as vistas desenhadas a montaria fica sempre de lado, e a memória de cada herói é separada", () => {
  reset();
  assert.equal(rideOf(walk(0, 1), "x", 0, false).view, undefined);
  assert.equal(rideOf(walk(0, 1), "x", 0).view, undefined, "o padrão é sem as vistas");
  assert.equal(rideOf(walk(0, 1), "y", 0, true).view, "front");
  assert.equal(rideOf(walk(.5, .5), "z", 0, true).view, undefined, "outro herói não herda a vista do y");
  rideOf(walk(0, 1), "y", 0, true); resetRideMemory();
  assert.equal(rideOf(walk(.5, .5), "y", 0, true).view, undefined, "zerar a memória esquece a vista");
});

test("entradas ruins (NaN, falta de faceY) caem em de lado, sem quebrar", () => {
  reset();
  assert.equal(rideOf({ faceX: Number.NaN, faceY: Number.NaN, walkTime: 0 }, "n", 0, true).view, undefined);
  assert.equal(rideOf({ faceX: 0, walkTime: 0 }, "m", 0, true).view, undefined);
});

test("as pernas só levantam: lados opostos em oposição, nada quando parado, nada de NaN", () => {
  const [l, r] = axialLifts(0, 1, 5);
  assert.deepEqual([l, r], [5, 0]);
  assert.deepEqual(axialLifts(Math.PI, 1, 5), [0, 5]);
  assert.deepEqual(axialLifts(0, 0, 5), [0, 0], "parado, nenhuma pata levanta");
  assert.deepEqual(axialLifts(Number.NaN, Number.NaN, 5), [0, 0]);
  for (let i = 0; i < 24; i++) { const [a, b] = axialLifts(i * .3, 1, 5); assert.ok(a === 0 || b === 0, "nunca as duas ao mesmo tempo"); }
});

const AXIAL_IDS = Object.keys(AXIAL_MOUNTS) as Array<keyof typeof AXIAL_MOUNTS>;
/** As de quatro patas (e o lagarto): uma perna de cada lado levanta por vez. O besouro anda em tripés (`cargo-beetle-axial.test.ts`) e o hipocampo não tem pernas, bate as nadadeiras (`tidal-hippocampus-axial.test.ts`). */
const LEG_IDS = AXIAL_IDS.filter(id => id !== "cargo-beetle" && id !== "tidal-hippocampus");

test("cada montaria com as vistas desenha uma figura própria de frente, outra de costas, e as duas andam", () => {
  for (const id of AXIAL_IDS) {
    const side = sig(ride(), id), front = sig(ride({ view: "front" }), id), back = sig(ride({ view: "back" }), id);
    assert.notEqual(front, side, id); assert.notEqual(back, side, id); assert.notEqual(front, back, id);
    assert.notEqual(sig(ride({ view: "front", phase: 0 }), id), sig(ride({ view: "front", phase: Math.PI / 2 }), id), id + ": de frente, a passada muda o desenho");
    assert.notEqual(sig(ride({ view: "back", phase: 0 }), id), sig(ride({ view: "back", phase: Math.PI / 2 }), id), id + ": de costas também");
    assert.equal(sig(ride({ view: "front", moving: 0, phase: 0 }), id), sig(ride({ view: "front", moving: 0, phase: 2 }), id), id + ": parado, a fase não importa");
  }
});

test("de frente chama o desenho de frente e de costas o de costas (e só eles), em cada montaria", () => {
  let t = 900;
  for (const id of AXIAL_IDS) {
    const mount = AXIAL_MOUNTS[id]!, log: string[] = [];
    const original = { front: mount.front, rear: mount.rear };
    (mount as { front: unknown }).front = () => { log.push("front"); };
    (mount as { rear: unknown }).rear = () => { log.push("rear"); };
    try {
      sig(ride({ view: "front" }), id, t += 1.1); sig(ride({ view: "back" }), id, t += 1.1); sig(ride(), id, t += 1.1);
      assert.deepEqual(log, ["front", "rear"], id + ": de lado não chama nenhum dos dois");
    } finally { Object.assign(mount, original); }
  }
});

test("a vista não depende do lado em que ele olhava antes", () => {
  for (const id of AXIAL_IDS) {
    assert.equal(sig(ride({ view: "front", facing: 1 }), id), sig(ride({ view: "front", facing: -1 }), id), id);
    assert.equal(sig(ride({ view: "back", facing: 1 }), id), sig(ride({ view: "back", facing: -1 }), id), id);
    assert.notEqual(sig(ride({ facing: 1 }), id), sig(ride({ facing: -1 }), id), id + ": de lado o espelho continua valendo");
  }
});

test("montaria sem vista própria ignora o pedido e continua de lado (o registro das dez está completo, então tira-se uma da lista só durante o teste)", () => {
  const registry = AXIAL_MOUNTS as Record<string, unknown>, saved = registry["tidal-hippocampus"];
  try {
    delete registry["tidal-hippocampus"];
    assert.equal(mountHasAxialView("tidal-hippocampus"), false);
    assert.equal(sig(ride({ view: "front" }), "tidal-hippocampus", 777), sig(ride(), "tidal-hippocampus", 777));
  } finally { registry["tidal-hippocampus"] = saved; }
  assert.equal(mountHasAxialView("tidal-hippocampus"), true);
});

test("o cavaleiro de frente ou de costas fica com as duas pernas, uma de cada lado, e as mãos no meio", () => {
  const side = hero(ride({ view: undefined })), front = hero(ride({ view: "front" })), back = hero(ride({ view: "back" }));
  assert.equal(boots(side).length, 1, "de lado só a perna do lado da tela aparece");
  for (const list of [front, back]) {
    const b = boots(list);
    assert.equal(b.length, 2);
    assert.ok(Math.min(...b) < -5 && Math.max(...b) > 5, "uma bota de cada lado do corpo: " + b.join(","));
    assert.ok(Math.abs(b[0]! + b[1]!) < 1.5, "simétricas em torno do tronco");
  }
  const f = hands(front)[0]!;
  assert.ok(Math.abs(hands(hero(ride({ facing: 1 })))[0]! - f - 3.2) < 1e-9, "de lado a mão da rédea vai 3,2 para a frente; de frente fica no lugar, sem deslocar");
  assert.ok(Math.abs(hands(hero(ride({ facing: -1 })))[0]! - f + 3.2) < 1e-9);
  assert.equal(hands(back)[0], f, "de costas igual");
});

test("a cena liga a vista: pergunta à montaria se tem as vistas e só desloca o cavaleiro de lado", () => {
  const scene = readFileSync("src/ui/CanvasScene.ts", "utf8");
  assert.match(scene, /rideOf\(player,\s*"player",\s*time,\s*mountHasAxialView\(mount\),\s*mountHasQuarterView\(mount\)\)/);
  assert.match(scene, /mount&&ride&&\(!ride\.view\|\|ride\.view==="side"\)\?mountRiderShiftX\(mount\)\*ride\.facing:0/);
  const mounts = readFileSync("src/render/mounts.ts", "utf8");
  assert.match(mounts, /isAxialView\(view\)\?view:view==="side"\?stepped\.facing:`\$\{view\}\$\{stepped\.facing\}`/, "a chave do cache distingue as vistas");
  assert.match(mounts, /export \{[^}]*mountHasAxialView/);
});

const painted = (draw: (ctx: CanvasRenderingContext2D) => void): string => { const rec = new Recorder(); return withFakeDocument(rec, () => { draw(rec.ctx); return rec.metrics().signature; }); };
const gaitNow = { phase: 1, moving: 1, facing: 1 as const };
test("o corpo de cavalo muda com as opções (crina, escala, chifre, freio) e sem opções é o do Cavalo de Batalha", () => {
  const p = PALETTES.warhorse, silk = { dark: "#d8e4ff", light: "#ffffff" };
  const front = (o: object) => painted(c => equineFront(c, p, 1.3, gaitNow, o)), rear = (o: object) => painted(c => equineRear(c, p, 1.3, gaitNow, o));
  assert.equal(front({}), painted(c => drawWarhorseFront(c, p, 1.3, gaitNow)), "sem opções, de frente é o cavalo");
  assert.equal(rear({}), painted(c => drawWarhorseRear(c, p, 1.3, gaitNow)), "sem opções, de costas é o cavalo");
  for (const [name, o] of [["crina", { hair: silk }], ["escala", { scale: .95 }], ["chifre", { horn: true }], ["sem freio", { bridle: false }]] as const) assert.notEqual(front(o), front({}), "de frente: " + name);
  assert.notEqual(rear({ hair: silk }), rear({}), "de costas: a cauda tem a cor da crina");
  assert.notEqual(rear({ scale: .95 }), rear({}), "de costas: a escala vale");
  assert.equal(rear({ horn: true }), rear({}), "de costas não há chifre para ver");
  assert.equal(front({ bridle: true }), front({}), "o freio é o padrão");
});

test("o Unicórnio de Prata tem chifre só de frente, crina e cauda de seda, sem freio e um pouco menor que o cavalo", () => {
  const p = PALETTES["silver-unicorn"], g = gaitNow;
  assert.equal(painted(c => drawUnicornFront(c, p, 1.3, g)), painted(c => equineFront(c, p, 1.3, g, { hair: { dark: p.accent, light: "#ffffff" }, scale: .95, bridle: false, horn: true })));
  assert.equal(painted(c => drawUnicornRear(c, p, 1.3, g)), painted(c => equineRear(c, p, 1.3, g, { hair: { dark: p.accent, light: "#ffffff" }, scale: .95, bridle: false })));
  assert.notEqual(painted(c => drawUnicornFront(c, p, 1.3, g)), painted(c => equineFront(c, p, 1.3, g, {})), "não é o cavalo com outra cor");
});

/** O ponto mais baixo (maior y) dos traços que ficam do lado de fora de `|x| > edge`, num dos lados da tela. */
const lowest = (draw: (ctx: CanvasRenderingContext2D) => void, side: -1 | 1, edge: number): number => {
  let low = -Infinity;
  const stub = new Proxy({}, { get: (_t, name: string) => (...args: unknown[]) => {
    const [x, y] = args;
    if ((name === "moveTo" || name === "lineTo" || name === "ellipse") && typeof x === "number" && typeof y === "number" && x * side > edge) low = Math.max(low, y);
    return name.startsWith("create") ? { addColorStop() {} } : undefined;
  }, set: () => true });
  draw(stub as unknown as CanvasRenderingContext2D);
  return low;
};

test("a pata que levanta é a do lado certo: de costas a da esquerda da tela primeiro, de frente a de trás da direita (e a perna não levanta quando parado)", () => {
  const still = { phase: 0, moving: 0, facing: 1 as const }, step = { phase: 0, moving: 1, facing: 1 as const };
  // de frente só as pernas de trás (as mais afastadas do centro) contam: o `edge` deixa de fora as da frente, que levantam no passo oposto
  const farEdge: Record<string, number> = { warhorse: 9.6, "silver-unicorn": 9.6, "imperial-elk": 9.5, "fire-lion": 9.6, "mountain-goat": 8.6, "cavern-bear": 14, "dark-griffin": 9, "sand-basilisk": 16.5 };
  for (const id of LEG_IDS) {
    const mount = AXIAL_MOUNTS[id]!, p = PALETTES[id];
    const rear = (g: MountRide, side: -1 | 1) => lowest(c => mount.rear(c, p, 1.3, g), side, 5.5);
    const front = (g: MountRide, side: -1 | 1) => lowest(c => mount.front(c, p, 1.3, g), side, farEdge[id]!);
    assert.ok(rear(step, -1) < rear(step, 1) - 1, id + ": de costas, no início do passo a perna esquerda da tela está no ar");
    assert.ok(front(step, 1) < front(step, -1) - 1, id + ": de frente, no início do passo a perna de trás da direita está no ar");
    assert.ok(Math.abs(rear(still, -1) - rear(still, 1)) < .5, id + ": parado, as duas pernas de costas apoiam igual");
    assert.ok(Math.abs(front(still, -1) - front(still, 1)) < .5, id + ": parado, as duas de frente apoiam igual");
  }
});

test("de frente as quatro patas se alternam em diagonal: cada lado da tela tem uma pata no chão e uma no ar (e quando parado, as duas de cada lado no chão)", () => {
  // conta os pontos desenhados rente ao chão de cada lado (sem os que cruzam o meio do corpo)
  const grounded = (id: string, g: MountRide, side: -1 | 1): number => {
    let n = 0;
    const stub = new Proxy({}, { get: (_t, name: string) => (...args: unknown[]) => {
      const [x, y] = args;
      if ((name === "moveTo" || name === "lineTo" || name === "ellipse") && typeof x === "number" && typeof y === "number" && x * side > 3 && y > .2) n++;
      return name.startsWith("create") ? { addColorStop() {} } : undefined;
    }, set: () => true });
    AXIAL_MOUNTS[id as keyof typeof AXIAL_MOUNTS]!.front(stub as unknown as CanvasRenderingContext2D, PALETTES[id as keyof typeof PALETTES], 1.3, g);
    return n;
  };
  for (const id of LEG_IDS) {
    // o espelho: o que a esquerda apoia numa fase é o que a direita apoia na fase oposta (sem isso, uma perna da frente trocada de lado passaria)
    const at = (phase: number, side: -1 | 1) => grounded(id, { phase, moving: 1, facing: 1 as const }, side);
    assert.equal(at(0, -1), at(Math.PI, 1), id + ": a perna de trás apoiada à esquerda numa fase é a da direita na outra");
    assert.equal(at(0, 1), at(Math.PI, -1), id + ": e a da frente, idem");
    assert.ok(at(0, -1) > 0 && at(0, 1) > 0, id + ": cada lado tem um pé apoiado");
    const still = { phase: 0, moving: 0, facing: 1 as const }, both = grounded(id, still, -1);
    assert.equal(both, grounded(id, still, 1), id + ": parado, igual dos dois lados");
    assert.ok(both > grounded(id, { phase: 0, moving: 1, facing: 1 as const }, 1), id + ": parado há mais pés apoiados por lado do que andando");
  }
});
