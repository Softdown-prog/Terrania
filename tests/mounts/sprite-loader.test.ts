import test from "node:test";
import assert from "node:assert/strict";
import { clearMountSpriteSheets, loadMountSpriteSheet, MOUNT_SHEET_CACHE_LIMIT } from "../../src/render/sprites/spriteSheet.ts";

class FakeImage {
  static created: FakeImage[] = [];
  width=2912; height=1792; naturalWidth=2912; naturalHeight=1792;
  src=""; onload?: () => void; onerror?: () => void;
  constructor() { FakeImage.created.push(this); }
}
const withImages = (run: () => void): void => {
  const global = globalThis as Record<string, unknown>, previous=global.Image;
  global.Image=FakeImage;FakeImage.created=[];clearMountSpriteSheets();
  try { run(); } finally { clearMountSpriteSheets();if(previous===undefined)delete global.Image;else global.Image=previous; }
};

test("montaria: carrega sob demanda, limita duas cargas e retém só os dois atlas mais recentes", () => withImages(() => {
  assert.equal(MOUNT_SHEET_CACHE_LIMIT,2);
  assert.equal(loadMountSpriteSheet("warhorse",224),null);
  assert.equal(loadMountSpriteSheet("warhorse",224),null);
  assert.equal(loadMountSpriteSheet("mountain-goat",224),null);
  assert.equal(loadMountSpriteSheet("imperial-elk",224),null);
  assert.equal(FakeImage.created.length,2);
  const [horse,goat]=FakeImage.created;horse!.onload?.();goat!.onload?.();
  assert.equal(loadMountSpriteSheet("warhorse",224),horse);
  assert.equal(loadMountSpriteSheet("imperial-elk",224),null);
  FakeImage.created[2]!.onload?.();
  assert.equal(loadMountSpriteSheet("warhorse",224),horse,"o cavalo tocado por último não foi expulso");
  assert.equal(loadMountSpriteSheet("mountain-goat",224),null,"o atlas antigo foi liberado");
  assert.equal(FakeImage.created.length,4);
}));

test("montaria: falha e dimensões erradas usam reserva sem refazer a requisição a cada frame", () => withImages(() => {
  loadMountSpriteSheet("warhorse",224);FakeImage.created[0]!.onerror?.();
  for(let i=0;i<20;i++)assert.equal(loadMountSpriteSheet("warhorse",224),null);
  assert.equal(FakeImage.created.length,1);
  loadMountSpriteSheet("mountain-goat",224);
  const bad=FakeImage.created[1]!;bad.naturalWidth=1;bad.onload?.();
  assert.equal(loadMountSpriteSheet("mountain-goat",224),null);assert.equal(FakeImage.created.length,2);
}));

test("montaria: sair da sessão libera atlas e impede callback antigo de recolocar imagem", () => withImages(() => {
  loadMountSpriteSheet("warhorse",224);const old=FakeImage.created[0]!;
  clearMountSpriteSheets();loadMountSpriteSheet("warhorse",224);const current=FakeImage.created[1]!;
  old.onload?.();assert.equal(loadMountSpriteSheet("warhorse",224),null);
  current.onload?.();assert.equal(loadMountSpriteSheet("warhorse",224),current);
  clearMountSpriteSheets();assert.equal(loadMountSpriteSheet("warhorse",224),null);
  assert.equal(FakeImage.created.length,3);
}));
