import type { CreatureDefinition } from "../../types.ts";
import type { SpeciesBehavior } from "../../behavior.ts";

/**
 * Gigante de Gelo (lote L5 do Norte, ADR 0222): a elite de corpo enorme que vive entre as geleiras e as cavernas de gelo. Anda para o herói a passos de pedra, devagar, e de longe
 * **arremessa blocos de gelo** (alcance de 6 tiles, 75% do golpe: 32 de dano). De perto o toque vale 42 e o **pisão** sacode o chão: quem está a menos de `GIANT_STOMP_RADIUS` px
 * (também no bloco que cai perto) fica **atordoado por `GIANT_STOMP_STUN` s**. Não foge e não se cura: quem tem fôlego para dar a volta e bater pelas costas vence na paciência.
 * Mora no campo de neve e nas cavernas de gelo (os "vales" do plano ainda não existem como bioma).
 */
export const iceGiant = {
  name: "Gigante de Gelo", maxHp: 470, contactDamage: 42, experience: 360,
  nature: "physical", special: "boulder-stomp", speed: 44, range: 192, interval: 2.6,
  status: null, statusSeconds: 0, region: "north", caveThemes: ["glacial"],
  biomes: ["snowfield"],
  loot: [{ item: "Bloco de Gelo Eterno", chance: .5 }, { item: "Colar de Presas Geladas", chance: .25 }, { item: "Lasca de Gelo Azul", chance: .65 }],
} satisfies CreatureDefinition;

/** Passo de pedra, direto e sem desvio, mais lento e mais espaçado que o do golem e do troll. */
export const iceGiantBehavior = { gait: "lumber", pursuit: "direct", cadence: .5, weave: .04 } satisfies SpeciesBehavior;

/** Raio, em pixels, em que o pisão (o toque ou o bloco que cai perto) atordoa o herói. Exatamente esse raio já está fora. */
export const GIANT_STOMP_RADIUS = 64;
/** Quanto tempo o pisão atordoa, em segundos. */
export const GIANT_STOMP_STUN = .5;
