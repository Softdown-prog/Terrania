import { capitalPoint } from "../../../world/center/capital/index.ts";
import type { Npc, NpcAppearance } from "../../types.ts";

/**
 * O comandante da Ordem dos Cavaleiros (ADR 0140): fica na rua, ao lado da porta do Salão da Ordem, como a mestra da Academia e o mestre da Irmandade, e é quem entrega o
 * companheiro Cavaleiro a quem o quiser. O nome é de trabalho: o dono ajusta, só mudam estas linhas.
 */
export const KNIGHT_MASTER_ID = "capital-comandante-ordem";
export const knightMasterNpc: Npc = { id: KNIGHT_MASTER_ID, kind: "character", name: "Comandante Aldren", role: "Comandante da Ordem dos Cavaleiros", ...capitalPoint(-29, -16) };
export const knightMasterLook: NpcAppearance = { robe: "#4f6b78", trim: "#d4ddd1", accent: "#b04a3a", skin: "#d6ab84", hair: "#6b5a48", hairStyle: "short", prop: "scales", width: 1.08, beard: "#6b5a48" };
export const knightMasterDialogue: readonly string[] = [
  "Salve, viajante. Esta é a Ordem dos Cavaleiros: quem entra aqui jura proteger quem anda pelas estradas, e nem sempre sozinho.",
  "Um cavaleiro da Ordem pode acompanhar o senhor: ele luta de perto, na sua frente, e cresce em força junto com o senhor. Cobramos pelo equipamento e pelo soldo de apresentação, uma vez só; se o senhor quiser dispensá-lo, ele volta ao Salão sem custo.",
  "A Ordem é dos cavaleiros, mas a sua palavra vale em qualquer casa: a Academia Arcana e a Irmandade dos Arqueiros também podem lhe apresentar companheiros.",
];
