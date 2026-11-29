import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { renderHero } from "../src/render/actors.ts";
import { DRUID_BODY, DRUID_LOOK, DRUID_PAL, DRUID_WEAR, druidWear } from "../src/render/hero/druid/index.ts";
import { drawDruidHead } from "../src/render/hero/druid/head.ts";
import { drawDruidTorso } from "../src/render/hero/druid/torso.ts";
import { face } from "../src/render/hero/druid/body/face.ts";
import { hairBack } from "../src/render/hero/druid/body/hairBack.ts";
import { hairFront } from "../src/render/hero/druid/body/hairFront.ts";
import type { HeroDrawContext } from "../src/render/hero/context.ts";
import { ATTACK_DURATION } from "../src/engine/combat/combat.ts";
import { signature, spy } from "./helpers/spyContext.ts";

/** O corpo do Druida (ADR 0129, lote D2a): rosto com pintura de folhas, cabelo trançado e coroa de cipó, túnica de couro com gola e manto de pelo, pés descalços e o bordão na mão. Só apresentação. */
const read = (path: string): string => readFileSync(path, "utf8");
const POSE = { faceX: 0, faceY: 1, walkTime: 0, attackTime: 0, attackWeapon: "starter", equippedWeapon: "starter", vx: 0, vy: 0, id: "dru", heroClass: "druid" };
const ctxOf = (extra: Partial<HeroDrawContext> = {}): HeroDrawContext => ({ tone: c => c, wf: 1, side: 0, back: false, faceX: 0, faceY: 1, mvx: 0, mvy: 1, trailX: 0, trailY: 0,
  walkTime: 0, moving: 0, liftA: 0, liftB: 0, headX: 0, headY: -31.5, tailSway: 0, time: 0, closed: 0, fierce: 0, shout: false, hurting: false, ...extra });
const hero = (extra: Record<string, unknown> = {}): string => signature(c => renderHero(c, { ...POSE, ...extra } as never, 3, 4, 1.2));
const usesColor = (s: ReturnType<typeof spy>, hex: string): boolean => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  return s.raw.some(c => c.toLowerCase() === hex || c.replace(/\s/g, "").startsWith(`rgba(${r},${g},${b},`));
};

test("a aparência do Druida: túnica de couro curtido, cabeça e tronco próprios, sem manto, barra de túnica nem chapéu (o cocar vem com os conjuntos altos)", () => {
  assert.deepEqual(DRUID_LOOK.tunic, DRUID_PAL.hide); assert.equal(DRUID_LOOK.sleeve, DRUID_PAL.sleeve); assert.equal(DRUID_LOOK.cuff, DRUID_PAL.wrap);
  assert.strictEqual(DRUID_LOOK.head, drawDruidHead); assert.strictEqual(DRUID_LOOK.torso, drawDruidTorso);
  const quiet = spy(c => { DRUID_LOOK.robe(c, ctxOf()); DRUID_LOOK.cloak(c, ctxOf()); DRUID_LOOK.hat(c, ctxOf()); });
  assert.deepEqual(quiet.calls, {}, "sem barra, manto próprio e chapéu não se pinta nada");
});

test("as cores do corpo: a pintura verde, o âmbar dos olhos, o cipó e a túnica de couro são os da lista", () => {
  assert.deepEqual([DRUID_BODY.paint, DRUID_BODY.iris, DRUID_BODY.vine, DRUID_BODY.leaf, DRUID_BODY.tie], ["#5aa63f", "#c58f2f", "#4f8a38", "#6fbf4a", "#b9a06a"]);
  assert.deepEqual(DRUID_BODY.hair, { light: "#6d4b30", mid: "#47301f", dark: "#271811" }); assert.deepEqual(DRUID_PAL.hide, { light: "#a68258", mid: "#85633d", dark: "#553d24" });
  assert.deepEqual(DRUID_PAL.fur, { light: "#e6d9b8", mid: "#c8b78f", dark: "#8a7a58" });
});

test("o que o Druida veste: a mesma aparência para qualquer equipamento, sem peças de Mago, calça de couro esverdeado e pés descalços (a bota tem a cor da pele)", () => {
  for (const gear of [undefined, {}, { head: "mage-hat-apprentice" } as never]) assert.strictEqual(druidWear(gear), DRUID_WEAR);
  assert.deepEqual([DRUID_WEAR.book, DRUID_WEAR.ring, DRUID_WEAR.pendant], [null, null, null]); assert.strictEqual(DRUID_WEAR.look, DRUID_LOOK);
  assert.deepEqual(DRUID_WEAR.legwear, { pants: "#5d6b3a", boots: DRUID_BODY.skin.mid, bootsLight: DRUID_BODY.skin.light });
});

test("a cabeça: cabelo castanho-escuro, olhos de âmbar, coroa de cipó com folhas e pintura de folhas no rosto; de frente, de lado e de costas são desenhos diferentes", () => {
  const front = spy(c => drawDruidHead(c, ctxOf())), back = spy(c => drawDruidHead(c, ctxOf({ back: true, faceY: -1 })));
  for (const tone of [DRUID_BODY.hair.mid, DRUID_BODY.hair.dark, DRUID_BODY.vine, DRUID_BODY.leaf]) assert.ok(usesColor(front, tone) && usesColor(back, tone), tone);
  for (const tone of [DRUID_BODY.iris, DRUID_BODY.skin.mid, DRUID_BODY.paint]) assert.ok(usesColor(front, tone), `de frente aparece ${tone}`);
  for (const tone of [DRUID_BODY.iris, DRUID_BODY.paint]) assert.equal(usesColor(back, tone), false, `de costas não aparece ${tone}`);
  assert.equal(new Set([signature(c => drawDruidHead(c, ctxOf())), signature(c => drawDruidHead(c, ctxOf({ side: 1, faceX: 1, faceY: 0 }))), signature(c => drawDruidHead(c, ctxOf({ back: true, faceY: -1 })))]).size, 3);
  const side = spy(c => drawDruidHead(c, ctxOf({ side: 1, faceX: 1, faceY: 0 })));
  assert.ok(side.calls.ellipse! !== front.calls.ellipse!, "de lado o rosto é outro desenho");
});

test("o rosto acompanha o jogo: pisca, franze, abre a boca e olha para onde o herói olha, e a pintura de folhas é de três por bochecha (uma só de perfil)", () => {
  const f = (extra: Partial<HeroDrawContext> = {}): string => signature(c => face(ctxOf(extra), c));
  const base = f(); for (const extra of [{ closed: 1 }, { fierce: 1 }, { shout: true }, { shout: true, hurting: true }, { faceX: 1 }, { faceY: -0.5 }, { side: 1 }] as Array<Partial<HeroDrawContext>>) assert.notEqual(f(extra), base, JSON.stringify(extra));
  const leaves = (extra: Partial<HeroDrawContext> = {}): number => spy(c => face(ctxOf(extra), c)).raw.filter(color => color === DRUID_BODY.paint).length;
  assert.equal(leaves(), 6 + 1, "seis folhinhas nas bochechas e uma risca na testa, de frente"); assert.equal(leaves({ side: 1, faceX: 1, faceY: 0 }), 3 + 1, "de perfil, só as do lado do olhar");
});

test("o cabelo: a trança de trás balança e termina em laço e folha, a frente tem a repartição, as mechas e a coroa de cipó com a florzinha; de costas as peças mudam", () => {
  const behind = (extra: Partial<HeroDrawContext> = {}): string => signature(c => hairBack(ctxOf(extra), c)), ahead = (extra: Partial<HeroDrawContext> = {}): string => signature(c => hairFront(ctxOf(extra), c));
  assert.notEqual(behind({ tailSway: 2 }), behind(), "a trança balança"); assert.notEqual(ahead({ tailSway: 2 }), ahead(), "a ponta do cipó também");
  assert.notEqual(behind({ back: true }), behind()); assert.notEqual(ahead({ back: true }), ahead()); assert.notEqual(ahead({ side: 1 }), ahead());
  assert.equal(spy(c => hairBack(ctxOf(), c)).calls.ellipse, 6 * 3 + 2, "a trança tem 6 gomos de 3 partes, mais o laço de fibra");
  const laces = spy(c => hairBack(ctxOf(), c)); assert.ok(usesColor(laces, DRUID_BODY.tie) && usesColor(laces, DRUID_BODY.leaf), "laço de fibra e folha na ponta da trança");
  const crown = spy(c => hairFront(ctxOf(), c)); assert.ok(usesColor(crown, DRUID_BODY.vine) && usesColor(crown, DRUID_BODY.leafLight) && usesColor(crown, "#f3e8c8"), "cipó, folhas e a flor");
});

test("o tronco: gola de pelo e cipó com folhas de frente; manto de pelo e cipó de costas; cinto de corda; a cabaça e o osso só de frente", () => {
  const front = spy(c => drawDruidTorso(c, ctxOf())), back = spy(c => drawDruidTorso(c, ctxOf({ back: true })));
  for (const tone of [DRUID_BODY.vine, DRUID_BODY.leaf, DRUID_PAL.fur.light, DRUID_PAL.rope]) assert.ok(usesColor(front, tone) && usesColor(back, tone), tone);
  assert.ok(usesColor(front, DRUID_PAL.hide.dark), "de frente, a gola em V de couro escuro"); assert.equal(usesColor(back, DRUID_PAL.hide.dark), false, "de costas, sem a gola");
  for (const tone of [DRUID_PAL.gourd, DRUID_PAL.bone]) { assert.ok(usesColor(front, tone), `de frente: ${tone}`); assert.equal(usesColor(back, tone), false, `de costas não: ${tone}`); }
  assert.notEqual(signature(c => drawDruidTorso(c, ctxOf())), signature(c => drawDruidTorso(c, ctxOf({ back: true }))));
  assert.notEqual(signature(c => drawDruidTorso(c, ctxOf({ wf: 0.8 }))), signature(c => drawDruidTorso(c, ctxOf())), "de perfil o tronco é mais estreito");
});

test("o herói desenhado: o Druida é diferente do Cavaleiro, do Mago e do Arqueiro, nas quatro direções, e anda e respira", () => {
  const knight = hero({ heroClass: undefined }), mage = hero({ heroClass: "mage" }), archer = hero({ heroClass: "archer" }), druid = hero();
  assert.equal(new Set([knight, mage, archer, druid]).size, 4);
  const faces = [[0, 1], [1, 0], [-1, 0], [0, -1]].map(([faceX, faceY]) => hero({ faceX, faceY })); assert.equal(new Set(faces).size, 4, "quatro direções, quatro desenhos");
  const walking = (): string => { let last = ""; for (let t = 0; t <= 2; t += 0.1) last = signature(c => renderHero(c, { ...POSE, id: "dru-walk", walkTime: 0.6 + t, vx: 0, vy: 126 } as never, 3, 4, 1 + t)); return last; };
  const idleLater = (): string => { let last = ""; for (let t = 0; t <= 2; t += 0.1) last = signature(c => renderHero(c, { ...POSE, id: "dru-idle" } as never, 3, 4, 1 + t)); return last; };
  assert.notEqual(walking(), idleLater(), "andando é outro desenho");
  const sprite = spy(c => renderHero(c, { ...POSE } as never, 3, 4, 1.2));
  for (const tone of [DRUID_BODY.leaf, DRUID_BODY.paint, DRUID_PAL.hide.mid, DRUID_PAL.fur.light, DRUID_BODY.skin.mid]) assert.ok(usesColor(sprite, tone), tone);
});

test("a ligação: o desenho do herói usa a aparência do Druida e, com ela, o bordão na mão; a tela de escolha desenha o corpo dele", () => {
  const actors = read("src/render/actors.ts");
  assert.match(actors, /player\.heroClass === "druid" \? druidWear\(player\.gear\) : null;/); assert.match(actors, /\(player\.heroClass === "mage" \|\| player\.heroClass === "druid"\) && player\.attackStaff \? castPhase/);
  assert.match(actors, /if \(player\.heroClass === "druid"\) renderCrook\(ctx, staffMount\(player, staffSway, cast\), player\.equippedCrook \?\? DEFAULT_CROOK, tone, t, cast\.charge\); else renderStaff/);
  assert.match(actors, /drawCrook\(ctx, crook, time, tone, charge\);/);
  assert.equal(ATTACK_DURATION, 0.28);
});
