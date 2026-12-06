import test from "node:test";
import assert from "node:assert/strict";
import { appleSpots } from "../../src/render/props/appleFruit.ts";

test("maçãs da macieira: seis por árvore, sempre as mesmas para a mesma árvore", () => {
  const a = appleSpots(1234, 5678, 0.5);
  assert.equal(a.length, 6);
  assert.deepEqual(appleSpots(1234, 5678, 0.5), a);
});

test("maçãs da macieira: ficam dentro da copa, nunca soltas no ar, em qualquer tamanho de árvore", () => {
  for (let i = 0; i < 400; i++) {
    const variant = (i % 10) / 10;
    for (const [dx, dy] of appleSpots(i * 37, i * 91 + 5, variant)) {
      assert.ok(Math.abs(dx) <= 30, `maçã a ${dx}px do tronco, fora da copa (árvore ${i})`);
      assert.ok(dy <= -9 && dy >= -72, `maçã a ${dy}px de altura, fora da copa (árvore ${i})`);
    }
  }
});

test("maçãs da macieira: cada árvore espalha as suas de um jeito, a mata não parece carimbada", () => {
  const jeitos = new Set<string>();
  for (let i = 0; i < 40; i++) jeitos.add(JSON.stringify(appleSpots(i * 53, i * 17, 0.5)));
  assert.ok(jeitos.size >= 30, `só ${jeitos.size} jeitos diferentes em 40 árvores`);
});
