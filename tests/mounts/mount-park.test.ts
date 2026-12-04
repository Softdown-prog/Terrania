import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { MountStable } from "../../src/engine/mounts/MountStable.ts";
import { MOUNTS } from "../../src/actors/MountCatalog.ts";

const tier = MOUNTS.warhorse.tier;
const riding = (stamina?: number) => new MountStable({ stableTier: tier, ridingTier: tier, owned: ["warhorse"], saddled: ["warhorse"], active: "warhorse", stamina: stamina ?? MOUNTS.warhorse.stamina });

test("estacionar a montaria desmonta e guarda quem era e com quanta energia", () => {
  const m = riding(37);
  assert.equal(m.active, "warhorse");
  assert.deepEqual(m.park(), { id: "warhorse", energy: 37 });
  assert.equal(m.active, null);
  assert.equal(m.stamina, 0);
});

test("sem montaria montada não há o que estacionar", () => {
  const m = new MountStable({ stableTier: tier, ridingTier: tier, owned: ["warhorse"], saddled: ["warhorse"] });
  assert.equal(m.park(), null);
  assert.equal(m.active, null);
});

test("montar de novo devolve a montaria e a energia de antes, em qualquer lugar (sem precisar do estábulo)", () => {
  const m = riding(37), parked = m.park()!;
  assert.equal(m.unpark(parked), true);
  assert.equal(m.active, "warhorse");
  assert.equal(m.stamina, 37);
});

test("a energia devolvida fica entre 1 e o máximo da montaria, mesmo com número estranho", () => {
  const max = MOUNTS.warhorse.stamina;
  for (const [given, want] of [[0, 1], [-5, 1], [max + 50, max], [NaN, max], [Infinity, max], [12.5, 12.5]] as const) {
    const m = riding(), parked = m.park()!;
    assert.equal(m.unpark({ id: parked.id, energy: given }), true);
    assert.equal(m.stamina, want, `energia ${given}`);
  }
});

test("não monta se já há outra montada, se a montaria não é do herói ou se ela não tem sela", () => {
  const m = riding(), parked = m.park()!;
  assert.equal(m.unpark(parked), true);
  assert.equal(m.unpark(parked), false, "já está montado");
  const stranger = new MountStable({ stableTier: tier, ridingTier: tier });
  assert.equal(stranger.unpark(parked), false, "não é dele");
  const bare = new MountStable({ stableTier: tier, ridingTier: tier, owned: ["warhorse"] });
  assert.equal(bare.unpark(parked), false, "sem sela");
  assert.equal(bare.active, null);
});

test("a ligação do jogo: entrar na caverna estaciona e avisa; sair vivo monta de novo e avisa; morrer lá não remonta", () => {
  const game = readFileSync("src/game/Game.ts", "utf8");
  assert.match(game, /this\.parkedMount=this\.sim\.mounts\.park\(\);/, "entrar estaciona");
  assert.match(game, /this\.parkedMount \? "Você desmontou: sua montaria espera aqui fora\. " : ""/, "e avisa");
  assert.match(game, /const alive=!this\.cave\|\|this\.cave\.player\.hp>0;/, "sair confere se o herói está vivo");
  assert.match(game, /const remounted=this\.parkedMount!==null&&alive&&this\.sim\.mounts\.unpark\(this\.parkedMount\);\s*\n\s*this\.parkedMount=null;/, "e só então monta de novo, limpando a vaga");
  assert.match(game, /" Sua montaria esperava: você montou de novo\."/, "e avisa");
  assert.doesNotMatch(game, /this\.sim\.mounts\.dismount\(\);/, "a descida automática sem volta acabou");
});
