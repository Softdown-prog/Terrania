/**
 * Folhas de sprites pré-renderizadas em 3D (ADR 0224). A folha é um PNG em `public/`, carregado uma vez pelo navegador; enquanto não chega
 * (ou onde não há imagem, como nos testes em Node), `loadSpriteSheet` devolve `null` e quem desenha usa o desenho por código de reserva.
 */
import type { MountId } from "../../actors/MountCatalog.ts";

/** O que o desenho precisa saber da imagem: o tamanho e que o Canvas sabe pintá-la. */
export interface SpriteImage { readonly width: number; readonly height: number }

/** ADR 0243: única árvore do cenário 3D aprovada; carregada pelo mesmo loader permitido às criaturas. */
export const BROADLEAF_3D_ASSET = "/scenery/broadleaf-3d.png";
/** Ipê-amarelo modelado no CH Blender para a transição central/norte. */
export const IPE_AMARELO_3D_ASSET = "/scenery/ipe-amarelo-3d.png";

const sheets = new Map<string, SpriteImage | null>();
const loading = new Set<string>();

/** Montaria ativa mais o garrano visível. Não reter os dez atlas decodificados. */
export const MOUNT_SHEET_CACHE_LIMIT = 2;
const mountSheets = new Map<string, SpriteImage>();
const mountLoading = new Set<string>();
const mountFailed = new Set<string>();
let mountGeneration = 0;

const rememberMount = (url: string, image: SpriteImage): void => {
  mountSheets.delete(url); mountSheets.set(url, image);
  while (mountSheets.size > MOUNT_SHEET_CACHE_LIMIT) {
    const oldest = mountSheets.keys().next().value;
    if (oldest !== undefined) mountSheets.delete(oldest);
  }
};

/** Entrada de imagem centralizada: URL, carga sob demanda, duas cargas em voo e LRU próprio. */
export function loadMountSpriteSheet(id: MountId, cell: number): SpriteImage | null {
  const url = `/mounts/${id}.png`, cached = mountSheets.get(url);
  if (cached) { rememberMount(url, cached); return cached; }
  if (mountFailed.has(url) || mountLoading.has(url) || mountLoading.size >= MOUNT_SHEET_CACHE_LIMIT || typeof Image === "undefined") return null;
  const generation = mountGeneration, image = new Image();
  mountLoading.add(url);
  image.onload = () => {
    if (generation !== mountGeneration) return;
    mountLoading.delete(url);
    if (image.naturalWidth === cell * 13 && image.naturalHeight === cell * 8) rememberMount(url, image);
    else mountFailed.add(url);
  };
  image.onerror = () => {
    if (generation !== mountGeneration) return;
    mountLoading.delete(url); mountFailed.add(url);
  };
  image.src = url;
  return null;
}

/** Ao sair do jogo, também invalida callbacks de cargas da sessão anterior. */
export function clearMountSpriteSheets(): void {
  mountGeneration++; mountSheets.clear(); mountLoading.clear(); mountFailed.clear();
}

/** A folha de `url`, se já chegou; a primeira chamada começa a carregar e devolve `null`. Falha de rede deixa `null` (o desenho de reserva continua valendo). */
export function loadSpriteSheet(url: string, rememberFailure = false): SpriteImage | null {
  if (sheets.has(url)) return sheets.get(url) ?? null;
  if (loading.has(url) || typeof Image === "undefined") return null;
  loading.add(url);
  const image = new Image();
  image.onload = () => { if (image.naturalWidth > 0) sheets.set(url, image); loading.delete(url); };
  image.onerror = () => {
    if (rememberFailure) sheets.set(url, null);
    loading.delete(url);
  };
  image.src = url;
  return null;
}

/** Só para os testes: põe (ou tira, com `null`) uma folha falsa no lugar da carregada. */
export function setSpriteSheetForTests(url: string, image: SpriteImage | null): void {
  if (url.startsWith("/mounts/")) {
    mountFailed.delete(url);
    if (image) rememberMount(url, image); else mountSheets.delete(url);
    return;
  }
  if (image) sheets.set(url, image); else sheets.delete(url);
}

/** Os nomes são do catálogo fechado do piloto de heróis. */
export function heroSheetUrl(name: string, mask = false): string {
  return `/hero-sprites/${mask ? "masks" : "sheets"}/${name}${mask ? "_mask" : ""}.png`;
}

/** ADR: atlas fechado do piloto visual opt-in do Mago V03. */
export function mageV03SheetUrl(name: "idle" | "walk" | "cast" | "energy"): string {
  return `/hero-sprites/mage-v03/${name}.png`;
}
