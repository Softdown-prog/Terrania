import test from "node:test";
import assert from "node:assert/strict";
import { CREATURE_CATALOG } from "../src/actors/CreatureCatalog.ts";
import { lootLook, lootKey, lootTint, PALETTES } from "../src/app/loot-icons.ts";

const names = [...new Set(Object.values(CREATURE_CATALOG).flatMap(c => c.loot.map(l => l.item)))].sort();

test("loot de monstro: nome sem acento e caixa baixa é a chave", () => {
  assert.equal(lootKey("Pérola do Ventre"), "perola do ventre");
  assert.equal(lootKey("  Couro Ártico "), "couro artico");
});

test("loot de monstro: os itens da tela do dono ganham a forma e as cores certas", () => {
  const esperado: Record<string, [string, unknown]> = {
    "Presa de Javali": ["fang", PALETTES.boar],
    "Presa de Aranha": ["fang", PALETTES.spider],
    "Presa de Cobra-Cipó": ["fang", PALETTES.green],
    "Pele de Lobo": ["hide", PALETTES.wolf],
    "Pele de Cipó": ["hide", PALETTES.green],
    "Couro Grosso": ["hide", PALETTES.darkLeather],
    "Carne de Javali": ["meat", PALETTES.boar],
    "Chapéu de Cogumelo": ["cap", PALETTES.red],
    "Esporos de Cogumelo": ["spores", PALETTES.cream],
    "Gel Esverdeado": ["gel", PALETTES.green],
    "Guano Seco": ["pile", PALETTES.dark],
  };
  for (const [nome, [forma, paleta]] of Object.entries(esperado)) {
    const look = lootLook(nome);
    assert.equal(look.shape, forma, nome);
    if (nome !== "Carne de Javali") assert.deepEqual(look.palette, paleta, nome);
  }
});

test("loot de monstro: todo item que um monstro deixa tem uma forma própria, nenhum cai na pedra bruta por falta de regra", () => {
  assert.ok(names.length > 100, `esperava dezenas de itens, achei ${names.length}`);
  const pedras = names.filter(n => lootLook(n).shape === "stone");
  // pedra só onde o nome realmente é pedra, minério, carvão ou argila
  for (const n of pedras) assert.match(lootKey(n), /^(minerio|carvao|pedra|argila)/, `${n} caiu na pedra por falta de regra`);
});

test("loot de monstro: itens diferentes do mesmo tipo se distinguem pela cor", () => {
  const cores = new Set(["Presa de Lobo", "Presa de Javali", "Presa de Aranha", "Presa de Morsa", "Presa de Dragão Jovem"].map(n => lootLook(n).palette.a));
  assert.ok(cores.size >= 4, "presas de bichos diferentes não podem ter a mesma cor");
});

test("loot de monstro: a tinta entrega as três variáveis CSS", () => {
  assert.equal(lootTint({ a: "#111", b: "#222", c: "#333" }), "--la: #111; --lb: #222; --lc: #333");
});
