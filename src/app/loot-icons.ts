import { LOOT_ATLAS } from './loot-icon-atlas.ts';

/**
 * Aparência procedural dos itens que os monstros deixam (ADR 0239). Só apresentação: nenhuma regra de jogo passa por aqui.
 *
 * Em vez de um desenho por item (são quase 180 nomes), cada item é uma FORMA (presa, couro, pena, carne...) pintada com uma PALETA de três tons
 * (principal, sombra, brilho). A forma sai das primeiras palavras do nome ("Presa de Javali" é uma presa, "Pele de Lobo" é um couro) e a paleta da
 * criatura ou do material citado ("Javali" é marrom, "Gelo" é azul-claro, "Cipó" é verde). Um item novo ganha ícone sozinho, sem tocar neste arquivo,
 * desde que o nome siga o padrão; quando o padrão erra, a tabela `EXACT` corrige só aquele item.
 */
export type LootShape =
  | 'fang' | 'claw' | 'horn' | 'hide' | 'fur' | 'meat' | 'feather' | 'bone' | 'scale' | 'shell' | 'cap' | 'spores' | 'gel' | 'vial' | 'crystal'
  | 'log' | 'root' | 'leaf' | 'flower' | 'wing' | 'fin' | 'tail' | 'tentacle' | 'eye' | 'heart' | 'orb' | 'cloth' | 'stone' | 'coins' | 'web' | 'rope'
  | 'blade' | 'club' | 'spear' | 'axe' | 'trident' | 'helm' | 'shield' | 'necklace' | 'bracelet' | 'bag' | 'bread' | 'cheese' | 'fruit' | 'pile';

/** Principal, sombra e brilho (cores CSS). */
export interface LootPalette { readonly a: string; readonly b: string; readonly c: string }
export interface LootLook { readonly shape: LootShape; readonly palette: LootPalette }

const P = (a: string, b: string, c: string): LootPalette => ({ a, b, c });
export const PALETTES = {
  bone: P('#e6dcc2', '#a79a78', '#fffaea'),
  ice: P('#8fd3ee', '#4b8fb9', '#eafcff'),
  snow: P('#eef2f5', '#a9b6c4', '#ffffff'),
  leather: P('#a8703c', '#684020', '#d9a266'),
  darkLeather: P('#6f4a30', '#3d2616', '#a07650'),
  boar: P('#8a5a3a', '#52321c', '#c28a5e'),
  wolf: P('#8e949c', '#575e68', '#d3d8dd'),
  fox: P('#e2813a', '#a24c1a', '#ffc18a'),
  green: P('#5fae48', '#37762f', '#b0e690'),
  moss: P('#6f9a3e', '#44661f', '#b9d97e'),
  swamp: P('#74803c', '#454d22', '#aab75e'),
  toxic: P('#9a68c8', '#5b3a88', '#d4b4f4'),
  fire: P('#e8672a', '#a22e14', '#ffbb6a'),
  gold: P('#f0c050', '#a8741e', '#fff0a0'),
  silver: P('#c4ccd4', '#7c8794', '#f4f8fb'),
  red: P('#c8473f', '#86281f', '#f4948a'),
  rose: P('#d98a8e', '#9a4f5a', '#ffd3d4'),
  dark: P('#544d5e', '#2a2531', '#948aa2'),
  spider: P('#6a4a8a', '#382650', '#a58cc8'),
  sand: P('#dcbc78', '#9a7a42', '#f6e4b4'),
  stone: P('#a09a94', '#625d58', '#d6d0c8'),
  iron: P('#8a929a', '#4c535b', '#d4dade'),
  blue: P('#4f8fd8', '#2b5a9c', '#aad2fa'),
  cyan: P('#48c8c8', '#23838c', '#aaf4ee'),
  storm: P('#f2d34a', '#9a7d1c', '#fff5a8'),
  violet: P('#8c6ad8', '#523a98', '#cdb8f8'),
  wood: P('#9a6b3c', '#5c3b1d', '#cf9a5c'),
  cream: P('#f0e0b4', '#b09a62', '#fffbe6'),
  mud: P('#9a7a56', '#5e4630', '#c9a97e'),
} as const;

/** Forma pelo início do nome (sem acento, minúsculo); a primeira regra que bater vale, então as mais específicas vêm antes. */
const SHAPES: readonly (readonly [RegExp, LootShape])[] = [
  [/^colar/, 'necklace'], [/^bracelete/, 'bracelet'], [/^elmo/, 'helm'], [/^escudo/, 'shield'], [/^tridente/, 'trident'], [/^machado/, 'axe'],
  [/^(adaga|lamina|espada)/, 'blade'], [/^(clava|cacete|tacape|totem)/, 'club'], [/^(lanca|ponta de lanca|flecha|anzol)/, 'spear'],
  [/^moedas?/, 'coins'], [/^bolsa/, 'bag'], [/^corda/, 'rope'], [/^(fio|teia)/, 'web'], [/^guano/, 'pile'],
  [/^(garra|garras)/, 'claw'], [/^(presa|dente|marfim|ferrao|mandibula)/, 'fang'], [/^chifre/, 'horn'],
  [/^(pele|couro|lencol)/, 'hide'], [/^(pelagem|pelo|la |juba|crina)/, 'fur'], [/^(rabo|cauda)/, 'tail'],
  [/^(carne|perna)/, 'meat'], [/^pena/, 'feather'], [/^(osso|ossos)/, 'bone'], [/^escama/, 'scale'], [/^(carapaca|placa|casca)/, 'shell'],
  [/^(chapeu|cogumelo)/, 'cap'], [/^(esporo|poeira|po )/, 'spores'], [/^(gel\b|gosma|mucosa)/, 'gel'],
  [/^(seiva|veneno|glandula|gordura|essencia|nevoa|ectoplasma|antidoto|tinta)/, 'vial'],
  [/^(cristal|quartzo|estilhaco|fragmento|lasca|coral|bloco)/, 'crystal'], [/^(minerio|carvao|pedra|argila)/, 'stone'],
  [/^(nucleo|orbe|perola|neve)/, 'orb'], [/^coracao/, 'heart'], [/^olho/, 'eye'], [/^tentaculo/, 'tentacle'], [/^nadadeira/, 'fin'],
  [/^raiz/, 'root'], [/^(madeira|tora)/, 'log'], [/^(musgo|erva|espinho|folha|polpa)/, 'leaf'], [/^flor/, 'flower'],
  [/^(pano|tecido|retalho|veu)/, 'cloth'], [/^asa/, 'wing'], [/^pao/, 'bread'], [/^queijo/, 'cheese'], [/^tamara/, 'fruit'],
];

/** Paleta pela criatura ou material citado no nome; a primeira que bater vale. */
const TONES: readonly (readonly [RegExp, LootPalette])[] = [
  [/javali/, PALETTES.boar], [/lobo/, PALETTES.wolf], [/raposa/, PALETTES.fox], [/aranha|teia/, PALETTES.spider], [/morcego|guano|corvo|abissal|escura|negra/, PALETTES.dark],
  [/cobra|cipo|verde|esverde|folha|erva|espinho|polpa/, PALETTES.green], [/musgo|cogumelo luminoso/, PALETTES.moss],
  [/pantano|encharcad|\bra\b|siri/, PALETTES.swamp], [/toxic|veneno|glandula de veneno/, PALETTES.toxic],
  [/brasa|vulcan|incandescente|fogo|calor/, PALETTES.fire], [/\bouro\b|dourad/, PALETTES.gold], [/prata/, PALETTES.silver],
  [/pelo branco|pelagem branca|branc|neve|foca|morsa|lebre/, PALETTES.snow],
  [/gelo|gelad|gelid|boreal|glacial|congelad|artico|geada/, PALETTES.ice],
  [/tempestade|condutor|raio/, PALETTES.storm], [/marinh|azulad|mare|agua|energizado|elemental|runa/, PALETTES.blue],
  [/areno|arenosa|deserto|cacto|tamara|ressecad/, PALETTES.sand], [/\bosso\b/, PALETTES.bone], [/raiz|madeira|tora/, PALETTES.wood], [/ferro|enferrujad/, PALETTES.iron],
  [/couro grosso|couro pesado/, PALETTES.darkLeather], [/rocha|pedra|argila|carvao|quartzo/, PALETTES.stone],
];

/** Cor própria de cada forma, quando o nome não diz nada. */
const DEFAULT_TONE: Readonly<Record<LootShape, LootPalette>> = {
  fang: PALETTES.bone, claw: PALETTES.bone, horn: PALETTES.cream, hide: PALETTES.leather, fur: PALETTES.mud, meat: PALETTES.red, feather: PALETTES.wolf,
  bone: PALETTES.bone, scale: PALETTES.cyan, shell: PALETTES.darkLeather, cap: PALETTES.red, spores: PALETTES.cream, gel: PALETTES.green, vial: PALETTES.violet,
  crystal: PALETTES.cyan, log: PALETTES.wood, root: PALETTES.wood, leaf: PALETTES.green, flower: PALETTES.rose, wing: PALETTES.dark, fin: PALETTES.blue,
  tail: PALETTES.rose, tentacle: PALETTES.violet, eye: PALETTES.gold, heart: PALETTES.red, orb: PALETTES.violet, cloth: PALETTES.cream, stone: PALETTES.stone,
  coins: PALETTES.gold, web: PALETTES.snow, rope: PALETTES.cream, blade: PALETTES.iron, club: PALETTES.wood, spear: PALETTES.iron, axe: PALETTES.iron,
  trident: PALETTES.blue, helm: PALETTES.iron, shield: PALETTES.ice, necklace: PALETTES.bone, bracelet: PALETTES.leather, bag: PALETTES.leather,
  bread: PALETTES.sand, cheese: PALETTES.gold, fruit: PALETTES.darkLeather, pile: PALETTES.mud,
};

/** Exceções: onde a regra pelo nome erra ou o item pede um desenho próprio. */
const EXACT: Readonly<Record<string, Partial<LootLook> & { readonly palette?: LootPalette }>> = {
  'cogumelo luminoso': { shape: 'cap', palette: PALETTES.cyan },
  'chapeu de cogumelo': { shape: 'cap', palette: PALETTES.red },
  'esporos de cogumelo': { shape: 'spores', palette: PALETTES.cream },
  'pao de viagem': { shape: 'bread' },
  'queijo seco': { shape: 'cheese' },
  'pele de raposa': { shape: 'hide', palette: PALETTES.fox },
  'pele gelada de troll': { shape: 'hide', palette: PALETTES.ice },
  'lagrima de miragem': { shape: 'gel', palette: PALETTES.gold },
  'mapa rasgado do tesouro perdido': { shape: 'cloth', palette: PALETTES.sand },
  'elitro prismatico': { shape: 'shell', palette: PALETTES.cyan },
  'ferrao de cristal rubro': { shape: 'fang', palette: PALETTES.red },
  'antidoto natural': { shape: 'vial', palette: PALETTES.green },
  'essencia de nevoeiro': { shape: 'vial', palette: PALETTES.snow },
  'coracao de madeira': { shape: 'heart', palette: PALETTES.wood },
  'coracao gelido': { shape: 'heart', palette: PALETTES.ice },
  'carne gorda': { shape: 'meat', palette: PALETTES.rose },
  'carne magra': { shape: 'meat', palette: PALETTES.red },
  'carne seca': { shape: 'meat', palette: PALETTES.darkLeather },
  'carne congelada': { shape: 'meat', palette: PALETTES.ice },
  'carne de lebre': { shape: 'meat', palette: PALETTES.rose },
  'carne de siri': { shape: 'meat', palette: PALETTES.fire },
  'pena cinzenta rara': { shape: 'feather', palette: PALETTES.silver },
  'olho de aguia': { shape: 'eye', palette: PALETTES.gold },
  'olho de corvo': { shape: 'eye', palette: PALETTES.dark },
  'flor do deserto': { shape: 'flower', palette: PALETTES.rose },
  'perna de ra': { shape: 'meat', palette: PALETTES.swamp },
  'escamas d\'agua': { shape: 'scale', palette: PALETTES.blue },
  'moedas de cobre': { shape: 'coins', palette: PALETTES.fox },
  'moedas de prata': { shape: 'coins', palette: PALETTES.silver },
  'moedas antigas': { shape: 'coins', palette: PALETTES.darkLeather },
  'poeira dourada': { shape: 'spores', palette: PALETTES.gold },
  'po cintilante': { shape: 'spores', palette: PALETTES.cyan },
  'nevoa engarrafada': { shape: 'vial', palette: PALETTES.snow },
  'ectoplasma congelado': { shape: 'vial', palette: PALETTES.ice },
  'essencia de nevoa': { shape: 'vial', palette: PALETTES.snow },
  'essencia de gelo': { shape: 'vial', palette: PALETTES.ice },
  'veneno destilado': { shape: 'vial', palette: PALETTES.toxic },
  'seiva escura': { shape: 'vial', palette: PALETTES.dark },
  'seiva viva': { shape: 'vial', palette: PALETTES.green },
  'seiva toxica': { shape: 'vial', palette: PALETTES.toxic },
  'gordura de morsa': { shape: 'vial', palette: PALETTES.cream },
  'gordura glacial': { shape: 'vial', palette: PALETTES.ice },
  'gosma toxica': { shape: 'gel', palette: PALETTES.toxic },
  'mucosa pantanosa': { shape: 'gel', palette: PALETTES.swamp },
  'gel esverdeado': { shape: 'gel', palette: PALETTES.green },
  'tentaculo fresco': { shape: 'tentacle', palette: PALETTES.rose },
  'fio de teia': { shape: 'web', palette: PALETTES.snow },
  'corda de tendao': { shape: 'rope', palette: PALETTES.cream },
  'espinho verde': { shape: 'leaf', palette: PALETTES.green },
  'tecido de linho fino': { shape: 'cloth', palette: PALETTES.cream },
  'retalho de pano': { shape: 'cloth', palette: PALETTES.mud },
  'veu gelado': { shape: 'cloth', palette: PALETTES.ice },
  'lencol gelado': { shape: 'cloth', palette: PALETTES.snow },
  'carapaca de raiz': { shape: 'shell', palette: PALETTES.wood },
  'ferrao quitinoso': { shape: 'fang', palette: PALETTES.darkLeather },
  'dente de verme': { shape: 'fang', palette: PALETTES.sand },
  'espada de coral rara': { shape: 'blade', palette: PALETTES.rose },
  'flecha de gelo': { shape: 'spear', palette: PALETTES.ice },
};

/** O mesmo nome, sem acento e em minúsculas: a chave das tabelas acima. */
export function lootKey(name: string): string {
  return name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

/** A forma e as cores do ícone de um item de monstro. Todo nome tem aparência: sem regra que bata, vira uma pedra bruta. */
export function lootLook(name: string): LootLook {
  const key = lootKey(name);
  const exact = EXACT[key];
  const shape = exact?.shape ?? SHAPES.find(([re]) => re.test(key))?.[1] ?? 'stone';
  const palette = exact?.palette ?? TONES.find(([re]) => re.test(key))?.[1] ?? DEFAULT_TONE[shape];
  return { shape, palette };
}

/** As variáveis CSS (texto de estilo) que pintam o ícone. */
export function lootTint(palette: LootPalette): string {
  return `--la: ${palette.a}; --lb: ${palette.b}; --lc: ${palette.c}`;
}

/** A chave do ícone 3D pré-renderizado (ADR 0251): forma + as três cores, a combinação que a folha `public/loot/loot-icons.png` guarda. */
export function lootAtlasKey(look: LootLook): string {
  return `${look.shape}|${look.palette.a}|${look.palette.b}|${look.palette.c}`;
}

/** A posição do ícone 3D na folha (índice de `LOOT_ATLAS.keys`), ou null quando essa combinação ainda não foi renderizada (o jogo desenha o SVG). */
export function lootAtlasCell(look: LootLook): number | null {
  const i = (LOOT_ATLAS.keys as readonly string[]).indexOf(lootAtlasKey(look));
  return i < 0 ? null : i;
}
