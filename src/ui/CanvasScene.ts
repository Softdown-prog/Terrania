import { drawCaveChest } from "../render/caveChestArt.ts";
import { drawCaveHerb } from "../render/caveHerbArt.ts";
import { RegionalMonster } from "../actors/RegionalMonster.ts";
import { renderRegionalCreature } from "../render/regionalCreatures.ts";
import { beginLightingFrame } from "../render/lighting/litSprite.ts";
import type { Player } from '../actors/Player.ts';
import type { BattleViewport } from '../engine/combat/ClassicBattleList.ts';
import type { Slime } from '../actors/Slime.ts';
import type { GearState } from '../engine/character/Equipment.ts';
import type { WeaponId } from '../engine/character/Weapons.ts';
import { renderHero, renderSlime, type HeroClassLook, type HeroVisual } from '../render/actors.ts';
import { renderScenery } from '../render/scenery.ts';
import { releaseRegionSprites, warmRegionSprites } from '../render/props/registry.ts';
import { NPCS, NPC_TALK_RANGE, npcPositionAt } from '../world/npcs.ts';
import { renderNpc } from '../render/npcs.ts';
import { WorldRenderer } from '../render/WorldRenderer.ts';
import { drawInterior } from '../render/interior.ts';
import { drawCaveEntrance, drawCaveView } from '../render/cave.ts';
import { rideOf } from '../render/hero/ride.ts';
import { renderRootedFeet } from '../render/rootedFeet.ts';
import { renderHealGlow } from '../render/healGlow.ts';
import { mountHasAxialView, mountHasQuarterView, mountRiderLift, mountRiderShiftX, renderMount, renderMountTracks, renderStableFence } from '../render/mounts.ts';
import { STABLE_MASTER, WILD_WARHORSE, WILD_HOOFPRINTS } from '../world/mountLocations.ts';
import type { MountId } from '../actors/MountCatalog.ts';
import { caveEntrancesInArea } from '../world/caves.ts';
import { TILE_SIZE } from '../world/terrain.ts';
import type { CaveRoom } from '../engine/rooms/CaveRoom.ts';
import { ROOM_WIDTH, ROOM_HEIGHT, type InteriorRoom } from '../engine/rooms/InteriorRoom.ts';
import type { Effects } from '../render/Effects.ts';
import type { Camera } from '../render/Camera.ts';
import type { Point } from '../engine/movement/TapNavigator.ts';
import { screenToWorld, screenToInterior } from '../input/tap.ts';
import { clamp01, rgba, softShadow } from '../render/draw.ts';
import { coinDropTier, renderCoinDrop } from '../render/coinDrop.ts';

import type { CompanionView } from '../render/companion/companionView.ts';
import { renderCompanionMarker } from '../render/companion/companionMarker.ts';
import type { LootDrop } from '../engine/character/loot.ts';

/** Cristal de gel procedural, independente de sprite ou imagem externa. */
function renderGel(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  const bob = Math.sin(time * 2.4 + x * 0.02) * 2;
  ctx.save();
  ctx.translate(x, y);
  softShadow(ctx, 0, 3, 9 - bob * 0.4, 3, 0.35);
  // halo pulsante para o item ser notado de longe
  const pulse = 0.5 + 0.5 * Math.sin(time * 3 + x * 0.03);
  const halo = ctx.createRadialGradient(0, -7 + bob, 1, 0, -7 + bob, 17);
  halo.addColorStop(0, rgba('#8cf5c8', 0.3 + pulse * 0.2)); halo.addColorStop(1, rgba('#8cf5c8', 0));
  ctx.fillStyle = halo; ctx.fillRect(-18, -26 + bob, 36, 36);
  ctx.translate(0, -7 + bob);
  ctx.rotate(Math.sin(time * 1.6 + x) * 0.08);
  const body = ctx.createLinearGradient(-8, -12, 8, 7);
  body.addColorStop(0, '#9cf0cc'); body.addColorStop(0.55, '#4cc79d'); body.addColorStop(1, '#2a8b78');
  ctx.fillStyle = body;
  ctx.strokeStyle = '#d1fce8';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.lineTo(8, -2);
  ctx.lineTo(6, 7);
  ctx.lineTo(-6, 7);
  ctx.lineTo(-8, -2);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.28)';
  ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, 7); ctx.lineTo(-6, 7); ctx.lineTo(-8, -2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e6fff7';
  ctx.fillRect(-4, -6, 3, 5);
  // brilho cruzado que passa periodicamente
  const glint = Math.max(0, Math.sin(time * 2.2 + x * 0.05) - 0.8) * 5;
  if (glint > 0) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-glint * 2, -0.4, glint * 4, 0.8); ctx.fillRect(-0.4, -glint * 2, 0.8, glint * 4);
  }
  ctx.restore();
}

/** O companheiro (ADR 0139, 0141): a marca no chão, o mesmo desenho do herói e a marca sobre a cabeça; igual na superfície e na caverna. `left` e `top` são o canto da tela no mundo. */
function drawCompanion(ctx: CanvasRenderingContext2D, companion: CompanionView, left: number, top: number, time: number): void {
  const cx = companion.x - left, cy = companion.y - top;
  renderCompanionMarker(ctx, cx, cy, time, "ground");
  renderHero(ctx, companion.visual, cx, cy, time);
  renderCompanionMarker(ctx, cx, cy, time, "above");
  // a barrinha de vida só aparece quando falta vida (ADR 0143): fina, sobre a seta
  if (companion.health < 1) {
    const w = 22, h = 3, x = Math.round(cx - w / 2), y = Math.round(cy - 46);
    ctx.fillStyle = "rgba(10, 18, 20, 0.85)"; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = companion.health > 0.5 ? "#6fd08c" : companion.health > 0.25 ? "#e0b44a" : "#d8583f";
    ctx.fillRect(x, y, Math.max(1, Math.round(w * companion.health)), h);
  }
}

/** Maçãs na copa de uma macieira que ainda não foi colhida (ADR 0184): pontinhos vermelhos com brilho, no tamanho da árvore. */
function drawApples(ctx: CanvasRenderingContext2D, sx: number, sy: number, variant: number, faded: boolean): void {
  const scale = 0.86 + variant * 0.24;
  ctx.save();
  if (faded) ctx.globalAlpha = 0.36;
  for (const [dx, dy] of [[-19, -60], [13, -74], [3, -47], [-7, -89], [22, -52]] as const) {
    const x = sx + dx * scale, y = sy + dy * scale;
    ctx.fillStyle = '#9c1f1f'; ctx.beginPath(); ctx.arc(x, y, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e04a3f'; ctx.beginPath(); ctx.arc(x - 0.6, y - 0.6, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,230,220,0.75)'; ctx.fillRect(Math.round(x - 1.6), Math.round(y - 1.8), 1, 1);
  }
  ctx.restore();
}

/** Shared by the game and honest, static world previews on the website. */
export function drawWorldView(ctx: CanvasRenderingContext2D, world: WorldRenderer,
  cameraX: number, cameraY: number, width: number, height: number,
  player: HeroVisual & { x: number; y: number; /** Os efeitos do herói (só o `root` interessa aqui, ADR 0094); as prévias do site não têm. */ debuffs?: Readonly<Record<string, number>>; /** Segundos do brilho de cura da poção (ADR 0098); as prévias do site não têm. */ healGlow?: number }, mobs: ReadonlyArray<Slime>,
  time = 0, animated = false,
  drops: ReadonlyArray<LootDrop> = [], effects?: Effects,
  playerGear?: GearState, playerWeapon?: WeaponId,
  mount: MountId | null = null, wildHorse=true, stableBuilt=false,
  tracksVisible=false, leadingHorse=false, playerClass?: HeroClassLook, companion?: CompanionView,
  /** A macieira (id) já foi colhida? Sem isto, as macieiras aparecem sempre com fruta (prévias do site). */
  fruitTaken?: (id: string) => boolean): void {
  beginLightingFrame(); // a luz comum das criaturas e montarias gasta, no máximo, poucas iluminações novas por quadro (ADR 0090)
  ctx.fillStyle = '#506f50'; ctx.fillRect(0, 0, width, height);
  world.render(ctx, cameraX, cameraY, width, height, time, animated);
  world.warmAhead(cameraX, cameraY, width, height, time);
  // Sprites grandes de cenário (os edifícios da capital) são pintados antes de aparecer, um por quadro (ADR 0058).
  warmRegionSprites(cameraX, cameraY);
  // E solta da memória os que ficaram longe: ao se afastar da capital, uns 27 MB (e uns 70 MB com os 21 edifícios) voltam (ADR 0061).
  releaseRegionSprites(cameraX, cameraY, width, height);
  const left = cameraX - width / 2, top = cameraY - height / 2;
  effects?.renderGround(ctx, left, top);
  const actors: Array<{ y: number; draw: () => void }> = [];
  for (const prop of world.objects(cameraX, cameraY, width, height)) {
    const faded = (prop.kind === 'tree' || prop.kind === 'arch') &&
      Math.abs(player.x - prop.x) < (prop.kind === 'arch' ? 22 : 32) && player.y < prop.y && player.y > prop.y - 65;
    actors.push({ y: prop.y, draw: () => {
      renderScenery(ctx, prop, prop.x - left, prop.y - top, time, faded);
      if (prop.fruitId && !fruitTaken?.(prop.fruitId)) drawApples(ctx, prop.x - left, prop.y - top, prop.variant, faded);
    } });
  }
  // Each visible cell is checked once; entrances are genuine surface positions.
  for (const entry of caveEntrancesInArea(
    Math.floor((cameraX-width/2-35)/TILE_SIZE), Math.floor((cameraY-height/2-35)/TILE_SIZE),
    Math.floor((cameraX+width/2+35)/TILE_SIZE), Math.floor((cameraY+height/2+35)/TILE_SIZE), world.seed)) {
    actors.push({y:entry.y,draw:()=>drawCaveEntrance(ctx,entry,entry.x-left,entry.y-top,time)});
  }
  if (Math.abs(STABLE_MASTER.x-cameraX)<width/2+65 &&
      Math.abs(STABLE_MASTER.y-cameraY)<height/2+65)
    actors.push({y:STABLE_MASTER.y+30,draw:()=>renderStableFence(ctx,
      STABLE_MASTER.x-left,STABLE_MASTER.y-top+30,stableBuilt)});
  if(wildHorse && Math.abs(WILD_WARHORSE.x-cameraX)<width/2+70 &&
      Math.abs(WILD_WARHORSE.y-cameraY)<height/2+80)
    actors.push({y:WILD_WARHORSE.y,draw:()=>renderMount(ctx,"warhorse",
      WILD_WARHORSE.x-left,WILD_WARHORSE.y-top,time)});
  if(tracksVisible && Math.abs(WILD_HOOFPRINTS.x-cameraX)<width/2+50 &&
      Math.abs(WILD_HOOFPRINTS.y-cameraY)<height/2+55)
    actors.push({y:WILD_HOOFPRINTS.y,draw:()=>renderMountTracks(ctx,
      WILD_HOOFPRINTS.x-left,WILD_HOOFPRINTS.y-top)});
  // Acompanhamento visual temporário: a conclusão ainda exige chegar a Eron.
  if(leadingHorse)actors.push({y:player.y+11,draw:()=>renderMount(ctx,
    "warhorse",player.x-left-35,player.y-top+11,time)});
  for (const npc of NPCS) {
    const pos = npcPositionAt(npc,time);
    if (Math.abs(pos.x - cameraX) > width / 2 + 40 || Math.abs(pos.y - cameraY) > height / 2 + 65) continue;
    actors.push({ y: pos.y, draw: () =>
      renderNpc(ctx, npc, pos.x - left, pos.y - top,
        Math.hypot(player.x - pos.x, player.y - pos.y) <= NPC_TALK_RANGE, time,
        player.x - pos.x, player.y - pos.y - 20, pos.walking) });
  }
  for (const mob of mobs) if (Math.abs(mob.x - cameraX) < width / 2 + 30 && Math.abs(mob.y - cameraY) < height / 2 + 40) {
    actors.push({ y: mob.y, draw: () => {
      const dx = player.x - mob.x, dy = player.y - 10 - mob.y;
      if (mob instanceof RegionalMonster) renderRegionalCreature(ctx,mob,mob.x-left,mob.y-top,time);
      else renderSlime(ctx, mob, mob.x - left, mob.y - top, {
        time, lookX: dx, lookY: dy,
        near: clamp01((84 - Math.hypot(dx, dy)) / 56),
        bite: effects?.biteAmount(mob.id) ?? 0,
      });
    } });
  }
  for (const drop of drops) {
    if (Math.abs(drop.x - cameraX) > width / 2 + 12 ||
        Math.abs(drop.y - cameraY) > height / 2 + 18) continue;
    actors.push({ y: drop.y, draw: () => drop.item === "coin"
      ? renderCoinDrop(ctx, coinDropTier(drop.amount), drop.x - left, drop.y - top, time)
      : renderGel(ctx, drop.x - left, drop.y - top, time) });
  }
  // O companheiro (ADR 0139): o mesmo desenho do herói, com a marca verde-água no chão e sobre a cabeça; entra na mesma ordem de profundidade dos outros personagens.
  if (companion && Math.abs(companion.x - cameraX) < width / 2 + 40 && Math.abs(companion.y - cameraY) < height / 2 + 70)
    actors.push({ y: companion.y, draw: () => drawCompanion(ctx, companion, left, top, time) });
  actors.push({ y: player.y, draw: () => {
    // Montado (ADR 0092): a montaria olha para onde o herói olha e anda só quando ele anda; o herói senta no centro da sela e acompanha o lombo.
    const ride = mount ? rideOf(player, "player", time, mountHasAxialView(mount), mountHasQuarterView(mount)) : undefined;
    // Brilho de cura (ADR 0098): a poça de luz fica no chão, por baixo da montaria e do herói; a aura vem por cima.
    const glow = player.healGlow ?? 0;
    if(glow>0)renderHealGlow(ctx,player.x-left,player.y-top,time,glow,"back");
    if(mount&&ride)renderMount(ctx,mount,player.x-left,player.y-top,time,ride);
    renderHero(ctx,
      { ...player, gear: playerGear, equippedWeapon: playerWeapon, ...playerClass, ride },
      player.x-left+(mount&&ride&&(!ride.view||ride.view==="side")?mountRiderShiftX(mount)*ride.facing:0),player.y-top-(mount?mountRiderLift(mount):0),time);
    // Enraizado (ADR 0094): as raízes prendem os pés, no chão e não sobre a montaria.
    if((player.debuffs?.root ?? 0)>0)renderRootedFeet(ctx,player.x-left,player.y-top,time,player.debuffs!.root!);
    if(glow>0)renderHealGlow(ctx,player.x-left,player.y-top,time,glow,"front",mount?mountRiderLift(mount):0);
  } });
  actors.sort((a, b) => a.y - b.y);
  for (const actor of actors) actor.draw();
}
/** Marca procedural leve: ondas concêntricas que convergem no destino do toque. */
function drawTarget(ctx: CanvasRenderingContext2D, p: Point, time: number): void {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(1, 0.62);
  for (let i = 0; i < 2; i++) {
    const k = (time * 0.9 + i * 0.5) % 1;
    ctx.strokeStyle = rgba('#e7c7ff', (1 - k) * 0.8);
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(0, 0, 16 - k * 9, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = '#b986ff44';
  ctx.beginPath(); ctx.arc(0, 0, 8 + Math.sin(time * 5) * 1, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e7c7ff';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.fillStyle = '#f4e6ff';
  ctx.beginPath(); ctx.moveTo(0, -3 + Math.sin(time * 5) * 0.8); ctx.lineTo(3, 0); ctx.lineTo(0, 3); ctx.lineTo(-3, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
}

/** Anel dourado giratório aos pés do alvo e seta que flutua acima dele. */
function drawCombatTarget(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  ctx.save();
  ctx.translate(x, y + 2);
  ctx.save();
  ctx.scale(1, 0.4);
  ctx.rotate(time * 1.3);
  ctx.strokeStyle = rgba('#f2d388', 0.95);
  ctx.lineWidth = 2.4;
  ctx.setLineDash([7, 5]);
  ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = rgba('#fff3c8', 0.35);
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  const bob = Math.sin(time * 6) * 1.6;
  ctx.translate(0, -40 + bob);
  ctx.fillStyle = '#3a2d12'; ctx.strokeStyle = '#3a2d12'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-5, -4); ctx.lineTo(5, -4); ctx.lineTo(0, 3); ctx.closePath(); ctx.stroke();
  ctx.fillStyle = '#f2d388';
  ctx.fill();
  ctx.restore();
}

/**
 * Tudo que um quadro da superfície precisa para ser desenhado. Os campos têm nome porque vários são
 * booleanos em sequência: em argumentos posicionais, trocar dois deles compilaria sem ninguém notar.
 */
export interface SurfaceFrame {
  readonly world: WorldRenderer;
  readonly camera: Camera;
  readonly player: Player;
  readonly mobs: ReadonlyArray<Slime>;
  readonly time: number;
  readonly effects: Effects;
  readonly destination: Point | null;
  readonly drops: ReadonlyArray<LootDrop>;
  readonly combatTargetId: string | null;
  readonly playerGear: GearState | undefined;
  readonly playerWeapon: WeaponId | undefined;
  readonly mount: MountId | null;
  /** O cavalo selvagem deve ser desenhado no mapa. */
  readonly wildHorse: boolean;
  /** O cercado do estábulo já foi construído. */
  readonly stableBuilt: boolean;
  /** As pegadas da missão do cavalo estão visíveis. */
  readonly tracksVisible: boolean;
  /** O cavalo acalmado acompanha o herói de volta ao estábulo. */
  readonly leadingHorse: boolean;
  /** A vocação e o cajado do herói (ADR 0070); sem isso é o Cavaleiro. */
  readonly playerClass?: HeroClassLook;
  /** O companheiro recrutado (ADR 0139), se houver. */
  readonly companion?: CompanionView | undefined;
  /** A macieira (id) já foi colhida e ainda não deu fruta de novo (ADR 0184). */
  readonly fruitTaken?: ((id: string) => boolean) | undefined;
}

/** Partículas flutuantes (pólen/vaga-lumes) em espaço de tela; sem estado nem alocação. */
function drawAmbient(ctx: CanvasRenderingContext2D, w: number, h: number, time: number,
  camX: number, camY: number, zoom: number): void {
  const wrap = (v: number, m: number): number => ((v % m) + m) % m;
  for (let i = 0; i < 18; i++) {
    const par = (0.3 + (i % 4) * 0.18) * zoom;
    const x = wrap(i * 137.508 + time * (5 + (i % 5) * 2.4) - camX * par + Math.sin(time * 0.7 + i) * 9, w + 40) - 20;
    const y = wrap(i * 71.31 - time * (4 + (i % 3) * 2) - camY * par + Math.cos(time * 0.9 + i * 2) * 7, h + 40) - 20;
    const tw = 0.5 + 0.5 * Math.sin(time * 1.9 + i * 2.7);
    const r = 0.8 + (i % 3) * 0.55;
    ctx.fillStyle = rgba(i % 4 === 0 ? '#c9f7a8' : '#fff1b0', 0.22 + tw * 0.42);
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    if (i % 3 === 0) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r * 5);
      g.addColorStop(0, rgba('#fff1b0', 0.16 * tw)); g.addColorStop(1, rgba('#fff1b0', 0));
      ctx.fillStyle = g; ctx.fillRect(x - r * 5, y - r * 5, r * 10, r * 10);
    }
  }
}
/** Canvas and sizing only; gameplay stays in the simulations. */
export class CanvasScene {
  private readonly ctx: CanvasRenderingContext2D;
  private width = 1; private height = 1; private dpr = 1;
  private readonly canvas: HTMLCanvasElement;
  constructor(canvas: HTMLCanvasElement, width: number, height: number) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Seu navegador não disponibilizou Canvas 2D.');
    this.ctx = ctx; this.resize(width, height);
  }
  resize(viewWidth: number, viewHeight: number): void {
    // Chrome Android altera a viewport visível quando as barras e a orientação mudam.
    // A Scene Phaser fornece as dimensões CSS do elemento, evitando distorção do toque.
    const width = Math.max(1, Math.round(viewWidth));
    const height = Math.max(1, Math.round(viewHeight));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (width === this.width && height === this.height && dpr === this.dpr) return;
    this.width = width; this.height = height; this.dpr = dpr;
    this.canvas.width = Math.ceil(width * dpr);
    this.canvas.height = Math.ceil(height * dpr);
  }
  /** Same CSS viewport and camera projection used for rendering and taps. */
  battleViewport(camera: Camera): BattleViewport {
    const zoom = Math.max(0.25, camera.zoom);
    return {
      centerX: camera.renderX, centerY: camera.renderY,
      halfWidth: this.width / (2 * zoom), halfHeight: this.height / (2 * zoom),
    };
  }
  caveBattleViewport(room: CaveRoom, zoom: number): BattleViewport {
    const scale = Math.max(1, zoom);
    return {
      centerX: room.player.x, centerY: room.player.y,
      halfWidth: this.width / (2 * scale), halfHeight: this.height / (2 * scale),
    };
  }
  worldPoint(local: Point, camera: Camera): Point | null {
    return screenToWorld(local, this.width, this.height,
      { x: camera.renderX, y: camera.renderY }, camera.zoom);
  }
  cavePoint(local:Point,room:CaveRoom,zoom:number):Point|null {
    return screenToWorld(local,this.width,this.height,
      {x:room.player.x,y:room.player.y},zoom);
  }
  renderCave(room:CaveRoom,zoom:number,time:number,destination:Point|null=null,
    gear?:GearState,weapon?:WeaponId,playerClass?:HeroClassLook,effects?:Effects,companion?:CompanionView,combatTargetId?:string|null):void {
    const scale=Math.max(1,zoom),width=this.width/scale,height=this.height/scale;
    const left=room.player.x-width/2,top=room.player.y-height/2;
    this.ctx.setTransform(this.dpr*scale,0,0,this.dpr*scale,0,0);
    // O saque no chão da caverna (gel e moedas) é desenhado como na superfície, em profundidade com as criaturas e o herói.
    const loot=[...room.drops.values()].filter(drop=>Math.abs(drop.x-room.player.x)<=width/2+12&&Math.abs(drop.y-room.player.y)<=height/2+18).map(drop=>({y:drop.y,render:()=>{
      if(drop.item==="coin")renderCoinDrop(this.ctx,coinDropTier(drop.amount),drop.x-left,drop.y-top,time);
      else renderGel(this.ctx,drop.x-left,drop.y-top,time);
    }}));
    // Os baús das tocas entram na mesma fila de profundidade (ADR 0103).
    for(const spot of room.chests.standing.values())
      if(Math.abs(spot.x-room.player.x)<=width/2+24&&Math.abs(spot.y-room.player.y)<=height/2+30)
        loot.push({y:spot.y,render:()=>drawCaveChest(this.ctx,spot.x-left,spot.y-top,time)});
    for(const node of room.gathering.standing.values())
      if(Math.abs(node.x-room.player.x)<=width/2+24&&Math.abs(node.y-room.player.y)<=height/2+30)
        loot.push({y:node.y,render:()=>drawCaveHerb(this.ctx,node.kind,node.x-left,node.y-top,time)});
    // O companheiro entra na mesma fila de profundidade (ADR 0141).
    if(companion&&Math.abs(companion.x-room.player.x)<=width/2+40&&Math.abs(companion.y-room.player.y)<=height/2+70)
      loot.push({y:companion.y,render:()=>drawCompanion(this.ctx,companion,left,top,time)});
    drawCaveView(this.ctx,room,left,top,width,height,time,gear,weapon,playerClass,loot);
    // O alvo escolhido ganha o anel dourado também dentro da caverna (ADR 0178).
    const target=combatTargetId?room.monsters.get(combatTargetId):undefined;
    if(target)drawCombatTarget(this.ctx,target.x-left,target.y-top,time);
    // As manchas, as faíscas do golpe, os números de dano e a magia: o mesmo que na superfície (ADR 0178).
    effects?.renderGround(this.ctx,left,top);
    effects?.render(this.ctx,left,top);
    if(destination)drawTarget(this.ctx,{x:destination.x-left,y:destination.y-top},time);
    this.ctx.setTransform(this.dpr,0,0,this.dpr,0,0);
  }
  interiorPoint(local: Point): Point | null {
    return screenToInterior(local, this.width, this.height);
  }
  renderInterior(room: InteriorRoom, destination: Point | null = null, time = 0, playerClass?: HeroClassLook): void {
    const scale = Math.min(1.7, this.width / (ROOM_WIDTH + 70), this.height / (ROOM_HEIGHT + 130));
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.ctx.fillStyle = '#102822';
    this.ctx.fillRect(0, 0, this.width, this.height);
    this.ctx.setTransform(this.dpr * scale, 0, 0, this.dpr * scale,
      this.dpr * (this.width - ROOM_WIDTH * scale) / 2,
      this.dpr * (this.height - ROOM_HEIGHT * scale) / 2);
    drawInterior(this.ctx, room, time, playerClass);
    if (destination) drawTarget(this.ctx, destination, time);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }
  render(frame: SurfaceFrame): void {
    const { world, camera, player, mobs, time, effects, destination, drops, combatTargetId,
      playerGear, playerWeapon, mount, wildHorse, stableBuilt, tracksVisible, leadingHorse, playerClass, companion, fruitTaken } = frame;
    const scale = camera.zoom, width = this.width / scale, height = this.height / scale;
    this.ctx.setTransform(this.dpr * scale, 0, 0, this.dpr * scale, 0, 0);
    drawWorldView(this.ctx, world, camera.renderX, camera.renderY, width, height, player, mobs, time, effects.enabled, drops, effects, playerGear, playerWeapon,
      mount,wildHorse,stableBuilt,tracksVisible,leadingHorse,playerClass,companion,fruitTaken);
    // Original Terrania visual: um anel dourado procedural, nunca arte copiada.
    if (combatTargetId) {
      const target = mobs.find(mob => mob.id === combatTargetId);
      if (target) {
        const left = camera.renderX - width / 2;
        const top = camera.renderY - height / 2;
        drawCombatTarget(this.ctx, target.x - left, target.y - top, time);
      }
    }
    effects.render(this.ctx, camera.renderX - width / 2, camera.renderY - height / 2);
    if (destination) drawTarget(this.ctx, { x: destination.x - (camera.renderX - width / 2),
      y: destination.y - (camera.renderY - height / 2) }, time);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    if (effects.enabled) drawAmbient(this.ctx, this.width, this.height, time, camera.renderX, camera.renderY, scale);
    if(player.debuffs.blind>0){
      const cx=this.width/2,cy=this.height/2;
      const ink=this.ctx.createRadialGradient(cx,cy,60,cx,cy,Math.max(100,Math.min(this.width,this.height)*.43));
      ink.addColorStop(0,"rgba(4,12,21,0)");
      ink.addColorStop(1,"rgba(3,9,18,.87)");
      this.ctx.fillStyle=ink;this.ctx.fillRect(0,0,this.width,this.height);
    }
    // Gradação de cor: luz quente vinda do alto-esquerdo e sombra azulada no canto oposto.
    const grade = this.ctx.createLinearGradient(0, 0, this.width, this.height);
    grade.addColorStop(0, '#ffeeb81c'); grade.addColorStop(0.5, '#ffeeb800'); grade.addColorStop(1, '#0a284a22');
    this.ctx.fillStyle = grade; this.ctx.fillRect(0, 0, this.width, this.height);
    const vignette = this.ctx.createRadialGradient(this.width / 2, this.height / 2, this.height * .25, this.width / 2, this.height / 2, Math.max(this.width, this.height) * .7);
    vignette.addColorStop(0, '#102f2400'); vignette.addColorStop(1, '#071e2866');
    this.ctx.fillStyle = vignette; this.ctx.fillRect(0, 0, this.width, this.height);
    if (player.hurtTime > 0 && !camera.reducedMotion) {
      this.ctx.fillStyle = 'rgba(183,77,43,' + player.hurtTime * .16 + ')'; this.ctx.fillRect(0, 0, this.width, this.height);
    }
  }
}
