import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CaveRoom } from "../src/engine/rooms/CaveRoom.ts";
import { applyCaveVictories } from "../src/engine/rooms/CaveRewards.ts";
import { Companion } from "../src/engine/companion/Companion.ts";
import { companionProfile } from "../src/engine/companion/CompanionProfile.ts";
import { Slime } from "../src/actors/Slime.ts";
import { OfflineSimulation } from "../src/engine/OfflineSimulation.ts";
import { caveEntranceInCell } from "../src/world/caves.ts";

const SEED = 842136;
const read = (path: string): string => readFileSync(path, "utf8");
const starter = () => caveEntranceInCell(0, 0, SEED)!;

/** A caverna de treino, limpa dos bichos de sempre, com um slime colocado onde o teste quer. */
function room(): CaveRoom {
  const cave = new CaveRoom(starter());
  cave.monsters.clear();
  return cave;
}
function slimeAt(cave: CaveRoom, id: string, dx: number, dy: number): Slime {
  const slime = new Slime(id, cave.player.x + dx, cave.player.y + dy);
  cave.monsters.set(id, slime);
  return slime;
}
const run = (cave: CaveRoom, seconds: number, movement = { x: 0, y: 0 }, targetId: string | null = null): void => {
  for (let t = 0; t < seconds; t += 1 / 60) cave.update(1 / 60, movement, false, "starter", 0, targetId);
};

test("o companheiro chega ao andar junto do herói, num ponto livre perto dele, sem alvo nem golpe do lugar de antes", () => {
  const cave = room();
  const companion = new Companion("archer", 5, 5, 30);
  companion.targetId = "velho"; companion.attackTime = 0.2; companion.moving = 1;
  cave.joinCompanion(companion, () => 30);
  assert.equal(cave.companion, companion);
  assert.ok(Math.hypot(companion.x - cave.player.x, companion.y - cave.player.y) <= 100, "perto do herói");
  assert.equal(cave.collision.canMove(companion.x, companion.y), true, "em chão livre");
  assert.deepEqual([companion.targetId, companion.attackTime, companion.moving], [null, 0, 0]);
});
test("ao chegar num andar novo o companheiro olha em volta já no primeiro quadro (sem carregar o alvo do lugar de antes)", () => {
  const companion = new Companion("knight", 0, 0, 1);
  // ele acabou de procurar alvo no lugar de antes (sem monstros), então o próximo olhar só viria daqui a uns 0,3 s
  const lugarAntigo = { hero: { x: 0, y: 0 }, level: 1, monsters: new Map(), collision: { canMove: () => true } as never, safeZone: false };
  companion.update(1 / 60, lugarAntigo, () => {});
  const cave = room();
  slimeAt(cave, "ali", 130, 10); // fora do alcance do primeiro golpe (os slimes têm 2 de vida e cairiam já no primeiro quadro)
  cave.joinCompanion(companion, () => 1);
  run(cave, 1 / 60);
  assert.equal(companion.targetId, "ali", "viu o monstro do andar novo no primeiro quadro");
});
test("o companheiro luta na caverna: derruba o monstro, que sai da sala e deixa saque, e o abate vai para a lista de vitórias", () => {
  const cave = room();
  const mob = slimeAt(cave, "slime-a", 90, 0);
  cave.joinCompanion(new Companion("archer", 0, 0, 100), () => 100);
  run(cave, 6);
  assert.equal(cave.monsters.has("slime-a"), false, "o monstro caiu");
  assert.ok(mob.hp <= 0);
  assert.deepEqual(cave.drainVictories().map(v => v.id), ["slime-a"]);
  assert.ok(cave.drops.size > 0, "deixou saque no chão");
});
test("sem companheiro ninguém derruba o monstro parado (o controle do teste anterior)", () => {
  const cave = room();
  slimeAt(cave, "slime-a", 90, 0);
  run(cave, 6);
  assert.equal(cave.drainVictories().length, 0);
});
test("o que o companheiro derruba rende experiência ao herói pelo mesmo caminho do que o herói derruba", () => {
  const sim = new OfflineSimulation(SEED);
  sim.recruitCompanion("archer");
  const cave = new CaveRoom(starter(), sim.player.hp, sim.player.maxHp, sim.defeated);
  cave.monsters.clear();
  const id = cave.floor.id + ":slime:99";
  slimeAt(cave, id, 90, 0);
  cave.joinCompanion(sim.companion!, () => 100);
  const before = sim.experience;
  run(cave, 6);
  assert.equal(applyCaveVictories(sim, cave), true);
  assert.ok(sim.experience > before, "o herói ganhou experiência");
  assert.equal(sim.defeated.has(id), true, "e o abate ficou anotado no save");
});
test("o companheiro segue o herói que anda pela caverna", () => {
  const cave = room();
  cave.joinCompanion(new Companion("knight", 0, 0, 1), () => 1);
  const startY = cave.player.y;
  run(cave, 3, { x: 0, y: -1 });
  assert.ok(cave.player.y < startY - 40, "o herói andou");
  assert.ok(Math.hypot(cave.companion!.x - cave.player.x, cave.companion!.y - cave.player.y) < 200, "e o companheiro está junto");
  assert.ok(cave.companion!.y < startY - 20, "ele também andou (não ficou parado no lugar)");
});
test("o alvo que o herói marcou vale para o companheiro, mesmo sendo o mais longe", () => {
  const setup = (): CaveRoom => {
    const cave = room();
    slimeAt(cave, "perto", 60, 20);
    slimeAt(cave, "longe", 100, -30);
    cave.joinCompanion(new Companion("knight", 0, 0, 1), () => 1);
    return cave;
  };
  // Primeiro quadro, antes de o companheiro andar: o monstro "perto" já está ao alcance dele; o "longe" não.
  const marked = setup();
  run(marked, 1 / 60, { x: 0, y: 0 }, "longe");
  assert.equal(marked.companion!.targetId, "longe", "mira no alvo marcado");
  assert.equal(marked.drainVictories().length, 0, "e não gasta o golpe no que está mais perto");
  const free = setup();
  run(free, 1 / 60);
  assert.deepEqual(free.drainVictories().map(v => v.id), ["perto"], "sem alvo marcado ele golpeia o mais perto dele");
});
test("o nível do herói decide a arma do companheiro na caverna", () => {
  const cave = room();
  const companion = new Companion("mage", 0, 0, 1);
  let level = 1;
  cave.joinCompanion(companion, () => level);
  run(cave, 0.2);
  assert.equal(companion.profile.weapon, companionProfile("mage", 1).weapon, "a arma do nível 1");
  level = 60;
  run(cave, 0.2);
  assert.equal(companion.profile.weapon, companionProfile("mage", 60).weapon, "subiu de arma com o nível do herói");
  assert.notEqual(companionProfile("mage", 1).weapon, companionProfile("mage", 60).weapon);
});
test("a caverna não é zona segura: o companheiro luta mesmo onde a superfície seria protegida", () => {
  const cave = room();
  slimeAt(cave, "slime-a", 50, 0);
  cave.joinCompanion(new Companion("knight", 0, 0, 100), () => 100);
  run(cave, 6);
  assert.equal(cave.drainVictories().length, 1);
});
test("sem companheiro a sala anda como sempre (nada quebra)", () => {
  const cave = room();
  assert.equal(cave.companion, null);
  run(cave, 1);
  assert.equal(cave.drainVictories().length, 0);
});
test("voltar à superfície traz o companheiro de volta para junto do herói", () => {
  const sim = new OfflineSimulation(SEED);
  sim.recruitCompanion("mage");
  sim.companion!.x = sim.player.x + 4000; sim.companion!.y = sim.player.y - 3000;
  sim.regroupCompanion();
  assert.ok(Math.hypot(sim.companion!.x - sim.player.x, sim.companion!.y - sim.player.y) <= 100);
  new OfflineSimulation(SEED).regroupCompanion(); // sem companheiro não faz nada nem quebra
});

test("a ligação: entrar, trocar de andar e sair levam o companheiro junto; a sala o move a cada quadro; a cena o desenha", () => {
  const game = read("src/game/Game.ts"), room = read("src/engine/rooms/CaveRoom.ts"), scene = read("src/ui/CanvasScene.ts"), mode = read("src/game/modes/caveMode.ts");
  assert.match(game, /this\.cave\.player\.syncAdventureStateFrom\(this\.sim\.player\);\s*\n\s*this\.bringCompanion\(this\.cave\);/);
  assert.match(game, /this\.cave=next;\s*\n\s*this\.bringCompanion\(next\);/);
  const leave = game.indexOf("this.cave=null;"), regroup = game.indexOf("this.sim.regroupCompanion();", leave);
  assert.ok(leave >= 0 && regroup > leave && regroup - leave < 400, "ao sair da caverna o companheiro volta a andar com o herói");
  assert.equal(game.slice(leave, regroup).split("\n").map(line => line.trim()).filter(line => line && !line.startsWith("//") && !line.startsWith("const ") && line !== "this.cave=null;" && line !== "this.parkedMount=null;").length, 0, "só comentários, constantes e a montaria entram entre os dois");
  assert.match(game, /private bringCompanion\(cave: CaveRoom\): void \{\s*\n\s*if \(this\.sim\.companion\) cave\.joinCompanion\(this\.sim\.companion, \(\) => levelForExperience\(this\.sim\.experience\)\);/);
  assert.match(room, /this\.companion\?\.update\(dt,\{hero:this\.player,level:this\.heroLevel\(\),monsters:this\.monsters,collision:this\.collision,\s*\n\s*preferredTargetId:typeof targetId==="string" \? targetId : null,safeZone:false\},\s*\n\s*mob=>\{const monster=this\.monsters\.get\(mob\.id\);if\(monster\)this\.defeat\(mob\.id,monster,defense\);\}\);/);
  assert.match(room, /this\.gathering\.update\(this\.player,this\.floorIndex,this\.canGather\);\s*\n\s*\/\/ O companheiro/, "o companheiro anda antes do golpe do herói (os caminhos do arco e do cajado terminam o quadro com return)");
  assert.match(scene, /if\(companion&&Math\.abs\(companion\.x-room\.player\.x\)<=width\/2\+40&&Math\.abs\(companion\.y-room\.player\.y\)<=height\/2\+70\)\s*\n\s*loot\.push\(\{y:companion\.y,render:\(\)=>drawCompanion\(this\.ctx,companion,left,top,time\)\}\);/);
  assert.match(mode, /host\.sim\.companion && !host\.sim\.companion\.down \? companionView\(host\.sim\.companion\) : undefined,\s*\n\s*host\.travel\.combat\.targetId\);/);
});
