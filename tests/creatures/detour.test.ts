import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  BLOCKED_AFTER, DETOUR_SECONDS, MAX_DETOUR_SECONDS, MIN_PROGRESS, TRIES_PER_SIDE,
  detourStep, newDetour, noteProgress,
} from "../../src/monsters/detour.ts";

/** Contornar o obstáculo (ADR 0205): a criatura que persegue em linha reta e bate numa árvore ou pedra vira de lado em vez de empacar. */
test("as constantes estão fixas", () => {
  assert.equal(BLOCKED_AFTER, .3); assert.equal(DETOUR_SECONDS, .9); assert.equal(MIN_PROGRESS, .2); assert.equal(TRIES_PER_SIDE, 2); assert.equal(MAX_DETOUR_SECONDS, 3);
});

test("o lado de saída vem da semente (par = esquerda, ímpar = direita), sem desvio no começo", () => {
  assert.deepEqual(newDetour(4), { blocked: 0, left: 0, side: -1, fails: 0 });
  assert.deepEqual(newDetour(7), { blocked: 0, left: 0, side: 1, fails: 0 });
  assert.equal(newDetour(-3).side, 1); assert.equal(newDetour(2166136261).side, 1);
});

test("sem desvio, o passo passa direto e nada é gasto", () => {
  const s = newDetour(1), step = { x: .6, y: .8 };
  assert.equal(detourStep(s, step, .05), step); assert.equal(s.left, 0);
});

test("com desvio, o passo gira 90° para o lado e gasta o tempo do desvio, sem passar de zero", () => {
  const s = { ...newDetour(1), left: .08 };
  assert.deepEqual(detourStep(s, { x: 1, y: 0 }, .05), { x: -0, y: 1 }, "lado direito: de frente vira para baixo");
  assert.ok(Math.abs(s.left - .03) < 1e-12);
  assert.deepEqual(detourStep(s, { x: 1, y: 0 }, .05), { x: -0, y: 1 }); assert.equal(s.left, 0);
  const t = { ...newDetour(4), left: 1 };
  assert.deepEqual(detourStep(t, { x: 0, y: 1 }, .1), { x: 1, y: -0 }, "lado esquerdo gira ao contrário");
});

test("andar o bastante zera a contagem; andar pouco por 0,3 s começa o desvio (e não antes)", () => {
  const s = newDetour(1);
  for (let i = 0; i < 5; i++) noteProgress(s, 0, 1, .05);
  assert.ok(Math.abs(s.blocked - .25) < 1e-9); assert.equal(s.left, 0);
  noteProgress(s, .2, 1, .05); assert.equal(s.blocked, 0, "exatamente 20 % do que queria já conta como andar");
  for (let i = 0; i < 5; i++) noteProgress(s, .19, 1, .05); assert.equal(s.left, 0, "19 %: empacada, mas só por 0,25 s");
  noteProgress(s, 0, 1, .05);
  assert.equal(s.fails, 1); assert.equal(s.left, DETOUR_SECONDS); assert.equal(s.blocked, 0);
  assert.equal(s.side, 1, "o primeiro desvio sai para o lado da semente");
});

test("quem não quer andar (alvo parado ao alcance) nunca é dada como empacada; durante o desvio não conta", () => {
  const s = newDetour(1);
  for (let i = 0; i < 40; i++) noteProgress(s, 0, 0, .05); assert.equal(s.blocked, 0); assert.equal(s.fails, 0);
  const d = { ...newDetour(1), left: .5, blocked: .2 };
  noteProgress(d, 0, 1, .1); assert.equal(d.blocked, 0, "no meio do desvio a contagem zera"); assert.equal(d.fails, 0);
});

test("empaques seguidos duram mais, ficam do mesmo lado duas vezes e depois trocam; andar de verdade zera tudo", () => {
  const s = newDetour(1), stuck = (): void => { for (let i = 0; i < 6; i++) noteProgress(s, 0, 1, .05); };
  const lefts: number[] = [], sides: number[] = [];
  for (let k = 0; k < 6; k++) { stuck(); lefts.push(s.left); sides.push(s.side); s.left = 0; }
  assert.deepEqual(lefts, [.9, 1.35, 1.8, 2.25, 2.7, 3], "cada um mais longo, até o teto de 3 s");
  assert.deepEqual(sides, [1, 1, -1, -1, 1, 1], "dois para cada lado");
  noteProgress(s, 1, 1, .05); assert.equal(s.fails, 0);
});

test("o motor usa o desvio só na perseguição, medindo o avanço na direção do herói", () => {
  const src = readFileSync("src/actors/RegionalMonster.ts", "utf8");
  assert.ok(src.includes("detourStep(this.detour,step,dt)"));
  assert.ok(src.includes("noteProgress(this.detour,((this.x-px)*dx+(this.y-py)*dy)/d,speed*step.pace*dt,dt)"));
  assert.ok(src.includes("this.detour = newDetour(this.strikeSeed)"));
});
