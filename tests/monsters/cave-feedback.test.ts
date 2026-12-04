import assert from "node:assert/strict";
import test from "node:test";
import { approachSlime, caveHost, CAVE_SEED, FRAME, runCave } from "../helpers/caveModeHost.ts";
import { tickCave } from "../../src/game/modes/caveMode.ts";
import { CanvasScene } from "../../src/ui/CanvasScene.ts";
import { spy } from "../helpers/spyContext.ts";
import { Recorder, withFakeDocument } from "../helpers/recordingContext.ts";

/**
 * Relato do dono: dentro da caverna o golpe no monstro não mostrava dano, o monstro escolhido não ganhava o anel dourado e o herói ferido não
 * tinha retorno. A superfície usa `Effects.update` (faíscas, números, tremor) e o anel `drawCombatTarget`; a caverna só movia a magia (ADR 0178).
 */
test("o golpe que fere o monstro na caverna treme a tela, como na superfície", () => {
  const h = caveHost("knight"), id = approachSlime(h, 20), mob = h.cave.monsters.get(id)!, before = mob.hp;
  runCave(h, 3);
  assert.ok(mob.hp < before || !h.cave.monsters.has(id), "o golpe acertou");
  assert.ok(h.shakes.includes(.25), `tremor de golpe: ${JSON.stringify(h.shakes)}`);
});

test("o dano que o herói leva na caverna treme a tela mais forte", () => {
  const h = caveHost("knight"); tickCave(h.host, h.cave, FRAME);
  assert.deepEqual(h.shakes, [], "sem dano, sem tremor");
  h.cave.player.takeDamage(4, h.cave.player.x + 10, h.cave.player.y);
  tickCave(h.host, h.cave, FRAME);
  assert.ok(h.shakes.includes(.65), JSON.stringify(h.shakes));
});

test("com a pausa ligada nada anda, nem os efeitos", () => {
  const h = caveHost("knight"), id = approachSlime(h, 20); void id;
  for (let i = 0; i < 30; i++) tickCave(h.host, h.cave, { ...FRAME, paused: true });
  assert.deepEqual(h.shakes, []);
});

test("a magia do Mago continua voando na caverna (agora andada pelo mesmo `Effects.update` da superfície)", () => {
  const h = caveHost("mage"), id = approachSlime(h, 170), mob = h.cave.monsters.get(id)!, before = mob.hp;
  runCave(h, 2);
  assert.ok(mob.hp < before || !h.cave.monsters.has(id), "a magia fere");
});

/** Uma cena de mentira só com o contexto gravado: o `renderCave` de verdade pinta nela. */
function paintCave(targetId: string | null | undefined, withEffects = true) {
  (globalThis as unknown as { window: { devicePixelRatio: number } }).window = { devicePixelRatio: 1 };
  const h = caveHost("knight"), id = approachSlime(h, 20);
  return withFakeDocument(new Recorder(), () => spy(ctx => {
    const scene = new CanvasScene({ getContext: () => ctx, width: 0, height: 0 } as unknown as HTMLCanvasElement, 480, 320);
    scene.renderCave(h.cave, 1, 1.5, null, undefined, undefined, undefined, withEffects ? h.host.effects : undefined, undefined, targetId === "alvo" ? id : targetId);
  }));
}
test("o monstro escolhido ganha o anel dourado na caverna (e só ele: sem alvo, sem anel)", () => {
  const with_ = paintCave("alvo"), without = paintCave(null);
  assert.ok(with_.calls.setLineDash! > (without.calls.setLineDash ?? 0), "o anel tem traço tracejado");
  assert.ok(with_.raw.some(c => c.toLowerCase() === "#f2d388") || (with_.calls.arc ?? 0) > (without.calls.arc ?? 0), "pintou o anel");
  assert.ok((with_.calls.stroke ?? 0) > (without.calls.stroke ?? 0));
});
test("um alvo que não está na caverna não pinta nada a mais", () => {
  const a = paintCave("alvo-que-nao-existe"), b = paintCave(null);
  assert.equal(a.calls.setLineDash ?? 0, b.calls.setLineDash ?? 0);
  assert.equal(a.calls.stroke ?? 0, b.calls.stroke ?? 0);
});
void CAVE_SEED;
