/**
 * Folhas de sprites pré-renderizadas em 3D (ADR 0224). A folha é um PNG em `public/`, carregado uma vez pelo navegador; enquanto não chega
 * (ou onde não há imagem, como nos testes em Node), `loadSpriteSheet` devolve `null` e quem desenha usa o desenho por código de reserva.
 */

/** O que o desenho precisa saber da imagem: o tamanho e que o Canvas sabe pintá-la. */
export interface SpriteImage { readonly width: number; readonly height: number }

/** ADR 0243: única árvore do cenário 3D aprovada; carregada pelo mesmo loader permitido às criaturas. */
export const BROADLEAF_3D_ASSET = "/scenery/broadleaf-3d.png";
/** Ipê-amarelo modelado no CH Blender para a transição central/norte. */
export const IPE_AMARELO_3D_ASSET = "/scenery/ipe-amarelo-3d.png";

const sheets = new Map<string, SpriteImage | null>();
const loading = new Set<string>();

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
  if (image) sheets.set(url, image); else sheets.delete(url);
}

/** Os nomes são do catálogo fechado do piloto de heróis. */
export function heroSheetUrl(name: string, mask = false): string {
  return `/hero-sprites/${mask ? "masks" : "sheets"}/${name}${mask ? "_mask" : ""}.png`;
}
