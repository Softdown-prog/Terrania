import type { WorldRegion } from "../world/regions.ts";
import type { CaveTheme } from "../world/caves.ts";
import type { Biome } from "../world/biomes.ts";

/** Contrato único de atributos do bestiário; nenhuma lógica visual aqui. */
export type CombatNature = "physical" | "magical" | "hybrid";
export type SpecialAttack =
  "none" | "boulder" | "fire" | "acid" | "venom" | "solar-burst" |
  "snowball" | "frost-bite" | "ice-shards" | "reef-stones" | "lightning" |
  "gust" | "lava-burst" | "spore-cloud" | "tongue" | "burrow" |
  "trample" | "spectral-ice" | "rune-bite" | "ink" | "tidal-lightning" |
  "infected-bite" | "sand-throw" | "orc-club" | "clay-clod" | "sling" | /** Lança de osso arremessada pelo Esquimó Caçador (ADR 0204). */ "bone-spear" | /** O totem do Esquimó Xamã: congela o herói e cura os aliados (ADR 0206). */ "frost-totem" | /** O machado de gelo do Bárbaro da Neve: investida e empurrão (ADR 0207). */ "ice-axe" | /** A fúria do Bárbaro Berserker: com metade da vida bate mais forte e corre mais, sem defesa (ADR 0208). */ "berserk" | /** A flecha de gelo do Arqueiro Bárbaro: de sete tiles, deixa o herói lento (ADR 0210). */ "ice-arrow" | /** O soco pesado do Golem de Neve: empurra o herói para trás (ADR 0213). */ "snow-fist" | /** O cacete do Troll do Gelo: atordoa o herói por um instante (ADR 0214). */ "ice-club" | /** O Elemental de Gelo: estilhaços à distância e um estouro de estilhaços ao morrer (ADR 0215). */ "shard-burst" | /** O Fantasma da Montanha: some, reaparece em outro ponto e é intangível enquanto esmaece (ADR 0217). */ "phase-blink" | /** O Espectro do Nevoeiro: nuvem que cega à distância e grito que atordoa de perto (ADR 0218). */ "mist-scream" | /** A espada do Cavaleiro Congelado: escudo de frente e imune a lentidão (ADR 0219). */ "frost-blade" | /** O Gigante de Gelo: arremessa blocos de longe e o pisão atordoa de perto (ADR 0222). */ "boulder-stomp" | /** O Dragão de Gelo Jovem: sopro gélido em cone que deixa o herói lento (ADR 0223). */ "frost-breath" |
  "sun-spear" | "mirage-sparks" | "weak-venom" | "carrion-dive" | "thorns" | "web" |
  /** Raízes que prendem os pés do herói (ADR 0094). */ "roots" | /** O pisão e as raízes de área do Ent Ancião: prende e, de perto, atordoa. */ "root-quake";
export type DebuffKind = "slow" | "poison" | "freeze" | "attack-slow" | "burn" | "stun" | "blind" | "infection" | "weak-venom" | /** Enraizado: não anda, mas ainda luta (ADR 0094). */ "root";
export interface LootChance { readonly item: string; readonly chance: number; }
export interface CreatureDefinition {
  readonly name: string;
  readonly maxHp: number;
  readonly contactDamage: number;
  readonly experience: number;
  readonly nature: CombatNature;
  readonly special: SpecialAttack;
  readonly speed: number;
  readonly range: number;
  readonly interval: number;
  readonly status: DebuffKind | null;
  readonly statusSeconds: number;
  readonly region: WorldRegion;
  readonly caveThemes: readonly CaveTheme[];
  readonly biomes: readonly Biome[];
  readonly loot: readonly LootChance[];
  readonly autoLoot?: boolean;
  readonly recommendedLevels?: readonly [number, number];
}
