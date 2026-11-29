import test from "node:test";
import assert from "node:assert/strict";
import { renderHero } from "../src/render/actors.ts";
import { drawCrook } from "../src/render/crooks/crook.ts";
import { CROOKS } from "../src/engine/character/Crooks.ts";
import { ATTACK_DURATION } from "../src/engine/combat/combat.ts";
import { signature, spy } from "./helpers/spyContext.ts";

/** O desenho do Bordão de Galho (ADR 0129, lote D2a): a haste torta, o cipó, a forquilha com folhas e a gota de seiva que pulsa e acende com a magia; e a pose de conjurar do Druida. */
const V = CROOKS.branch.visual;
const usesColor = (s: ReturnType<typeof spy>, hex: string): boolean => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  return s.raw.some(c => c.toLowerCase() === hex || c.replace(/\s/g, "").startsWith(`rgba(${r},${g},${b},`));
};
const POSE = { faceX: 1, faceY: 0, walkTime: 0, attackTime: 0, attackWeapon: "starter", equippedWeapon: "starter", vx: 0, vy: 0, heroClass: "druid" };
const hero = (extra: Record<string, unknown> = {}, id = "dru-cast"): string => signature(c => renderHero(c, { ...POSE, id, ...extra } as never, 3, 4, 1.2));

test("o bordão desenhado usa as cores da ficha: a madeira, o cipó, as folhas e a gota de seiva", () => {
  const still = spy(c => drawCrook(c, "branch", 0, t => t, 0));
  for (const tone of [V.shaft.mid, V.shaft.dark, V.leaf, V.leafDark, V.gem.light, V.gem.mid, V.gem.dark, V.gem.glow]) assert.ok(usesColor(still, tone), tone);
  assert.ok(still.calls.createLinearGradient! >= 1, "a madeira tem degradê"); assert.ok(still.calls.createRadialGradient! >= 2, "a gota e o brilho têm degradê");
  assert.ok(still.calls.fill! >= 15, "haste, nós, cipó, galhos, folhas e gota: muita pintura");
});

test("a gota pulsa com o tempo e acende com a magia carregada: o brilho cresce, saem faíscas e o desenho muda", () => {
  const at = (time: number, charge: number): string => signature(c => drawCrook(c, "branch", time, t => t, charge));
  assert.notEqual(at(0, 0), at(1, 0), "pulsa"); assert.notEqual(at(0, 0), at(0, 1), "acende"); assert.notEqual(at(0, 0.5), at(0, 1));
  const ellipses = (charge: number): number => spy(c => drawCrook(c, "branch", 0.7, t => t, charge)).calls.ellipse ?? 0;
  assert.equal(ellipses(0.04), ellipses(0), "abaixo de 5% de carga ainda não há faíscas"); assert.equal(ellipses(0.1) - ellipses(0), 4, "com 10% de carga as faíscas já saem"); assert.equal(ellipses(1) - ellipses(0), 4, "com a carga cheia saem 4 faíscas");
  const radius = (charge: number): number => Math.max(...spy(c => drawCrook(c, "branch", 0, t => t, charge)).args.arc!.map(a => a[2]!));
  assert.ok(radius(1) > radius(0), "o brilho cresce com a carga");
});

test("o brilho de dano passa por todas as cores (o `tone` do herói), e o desenho é o mesmo sem ele", () => {
  assert.notEqual(signature(c => drawCrook(c, "branch", 0, t => (t.startsWith("#") ? "#ffffff" : t), 0)), signature(c => drawCrook(c, "branch", 0, t => t, 0)));
  assert.equal(signature(c => drawCrook(c, "branch")), signature(c => drawCrook(c, "branch", 0, t => t, 0)), "os valores de partida são tempo 0, sem brilho e sem carga");
});

test("a pose de conjurar do Druida: o preparo recua e ergue o bordão, a saída o aponta para o alvo, e o Mago segue com a pose dele", () => {
  const idle = hero(), windup = hero({ attackTime: ATTACK_DURATION - 0.06, attackStaff: "branch", attackWindup: 0.12 }), thrust = hero({ attackTime: ATTACK_DURATION - 0.2, attackStaff: "branch", attackWindup: 0.12 });
  assert.equal(new Set([idle, windup, thrust]).size, 3, "parado, preparo e saída são três desenhos");
  assert.notEqual(hero({ attackTime: ATTACK_DURATION - 0.2, attackStaff: "branch", attackWindup: 0.12 }), hero({ attackTime: ATTACK_DURATION - 0.2, attackStaff: undefined, attackWeapon: "starter" }), "sem magia saindo, o Druida não faz a pose de conjurar");
  const mage = signature(c => renderHero(c, { ...POSE, heroClass: "mage", id: "m-cast", attackTime: ATTACK_DURATION - 0.2, attackStaff: "apprentice", attackWindup: 0.12 } as never, 3, 4, 1.2));
  assert.notEqual(mage, thrust, "o Mago e o Druida conjuram com armas e corpos diferentes");
});
