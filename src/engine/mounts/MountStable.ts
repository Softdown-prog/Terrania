import { MOUNTS, MOUNT_IDS, RIDING_LEVEL, STABLE_UPGRADE_PRICE, isMountId,
  type MountId, type RidingTier } from "../../actors/MountCatalog.ts";
import { hash2 } from "../../world/random.ts";
import { advanceMountQuest, currentMountQuestStep, mountQuestHint, normalizeMountQuest,
  startMountQuest, synchronizeQuestKills, type MountQuestProgress } from "./MountQuestState.ts";
import { STABLE_MASTER,WILD_WARHORSE,WILD_HOOFPRINTS,MOUNT_INTERACT_DISTANCE,SOUTH_STABLE } from "../../world/mountLocations.ts";
import { SOUTH_MOUNT_SALES } from "./southMountSales.ts";
export { STABLE_MASTER,WILD_WARHORSE,WILD_HOOFPRINTS,MOUNT_INTERACT_DISTANCE } from "../../world/mountLocations.ts";

export const HALTER_GEL_COST = 3;
export const RIDE_STAMINA_DRAIN = 9;
const WARHORSE_STAMINA_DRAIN = 0.59; // 180 de fôlego: pouco mais de cinco minutos em movimento.
export const RIDE_STAMINA_RECOVERY = 12;
type Tier = 0 | RidingTier;
export type MountAction = "build" | "upgrade" | "train" | "start-warhorse" |
  "make-halter" | "inspect-tracks" | "tame" | "return-warhorse" |
  "mount-warhorse" | "dismount" | `buy:${MountId}` | `mount:${MountId}`;
export type MountActionResult = "built" | "upgraded" | "trained" | "quest-started" |
  "halter-made" | "tracks-found" | "calmed" | "returned" | "mounted" | "dismounted" |
  "no-level" | "no-gel" | "no-coins" | "no-stable" | "no-training" | "missing-quest" |
  "quest-active" | "already-owned" | "no-apple" | "no-halter" |
  "slimes-needed" | "too-far" | "unavailable" | "stamina-low" | "not-ready" | "bought";
export type MountQuestSave = MountQuestProgress;
export interface MountSave {
  readonly stableTier?: Tier;
  readonly ridingTier?: Tier;
  readonly owned?: readonly MountId[];
  readonly saddled?: readonly MountId[];
  readonly active?: MountId;
  readonly stamina?: number;
  readonly quest?: MountQuestSave;
}
/** A montaria estacionada na entrada de uma caverna. */
export interface ParkedMount { readonly id: MountId; readonly energy: number }
export interface MountView {
  readonly stableTier: Tier;
  readonly ridingTier: Tier;
  readonly owned: readonly MountId[];
  readonly active: MountId | null;
  readonly stamina: number;
  readonly maxStamina: number;
  readonly quest: MountQuestSave | null;
  readonly questHint: string;
}
const near = (px: number, py: number, target: {readonly x: number; readonly y: number}): boolean =>
  Number.isFinite(px) && Number.isFinite(py) &&
  Math.hypot(px - target.x, py - target.y) <= MOUNT_INTERACT_DISTANCE;
const tier = (n: unknown): Tier => Number.isInteger(n) && typeof n === "number" &&
  n >= 0 && n <= 3 ? n as Tier : 0;
export function normalizeMountSave(value: unknown): MountSave {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const s = value as Partial<MountSave>;
  const stableTier = tier(s.stableTier), ridingTier = Math.min(stableTier, tier(s.ridingTier)) as Tier;
  const owned = MOUNT_IDS.filter(id => Array.isArray(s.owned) && s.owned.includes(id));
  const saddled = owned.filter(id => Array.isArray(s.saddled) && s.saddled.includes(id));
  const active = isMountId(s.active) && saddled.includes(s.active) &&
    stableTier >= MOUNTS[s.active].tier && ridingTier >= MOUNTS[s.active].tier
    ? s.active : undefined;
  const rawStamina = typeof s.stamina === "number" && Number.isFinite(s.stamina) ? s.stamina : null;
  const stamina = active ? Math.min(MOUNTS[active].stamina, Math.max(0, rawStamina ?? MOUNTS[active].stamina)) : 0;
  const normalizedQuest=normalizeMountQuest(s.quest);
  const quest=normalizedQuest && !owned.includes(normalizedQuest.id) && stableTier >= 1
    ? normalizedQuest : undefined;
  return {
    ...(stableTier ? {stableTier}:{}),
    ...(ridingTier ? {ridingTier}:{}),
    ...(owned.length ? {owned}:{}),
    ...(saddled.length ? {saddled}:{}),
    ...(active ? {active, stamina}:{}),
    ...(quest ? {quest}:{}),
  };
}
export function sampleMountCaptureLoot(id: MountId, seed: number): string[] {
  return MOUNTS[id].dropsOnTame.filter((drop, i) =>
    hash2(i, MOUNT_IDS.indexOf(id), seed + 217) < drop.chance).map(drop => drop.item);
}
/** Regra de domesticação e viagem pura. Não usa DOM, Angular ou armazenamento. */
export class MountStable {
  private stable: Tier = 0;
  private skill: Tier = 0;
  private ownedSet = new Set<MountId>();
  private saddles = new Set<MountId>();
  private mounted: MountId | null = null;
  private energy = 0;
  private questState: MountQuestSave | null = null;
  private straightTime = 0;
  private chargeTime = 0;
  private prevDirection = "";
  constructor(saved?: unknown) {
    const s = normalizeMountSave(saved);
    this.stable = s.stableTier ?? 0;
    this.skill = s.ridingTier ?? 0;
    this.ownedSet = new Set(s.owned ?? []);
    this.saddles = new Set(s.saddled ?? []);
    this.mounted = s.active ?? null;
    this.energy = s.stamina ?? 0;
    this.questState = s.quest ?? null;
  }
  get stableTier(): Tier { return this.stable; }
  get ridingTier(): Tier { return this.skill; }
  get active(): MountId | null { return this.mounted; }
  get stamina(): number { return this.energy; }
  get quest(): MountQuestSave | null { return this.questState; }
  has(id: MountId): boolean { return this.ownedSet.has(id); }
  private levelRequired(t: RidingTier, level: number): boolean { return level >= RIDING_LEVEL[t]; }
  upgrade(level: number, coins: number, spend: (amount:number)=>boolean, x:number, y:number): MountActionResult {
    if (!near(x,y,STABLE_MASTER)) return "too-far";
    if (this.stable >= 3) return "unavailable";
    const t = (this.stable + 1) as RidingTier;
    if (!this.levelRequired(t, level)) return "no-level";
    if (coins < STABLE_UPGRADE_PRICE[t] || !spend(STABLE_UPGRADE_PRICE[t])) return "no-coins";
    this.stable = t;
    return t === 1 ? "built" : "upgraded";
  }
  train(level: number,x:number,y:number): MountActionResult {
    if (!near(x,y,STABLE_MASTER)) return "too-far";
    const next = (this.skill + 1) as RidingTier;
    if (next > 3 || this.stable < next) return "no-stable";
    if (!this.levelRequired(next,level)) return "no-level";
    this.skill = next;
    return "trained";
  }
  beginWarhorse(level:number,x:number,y:number,kills=0): MountActionResult {
    if(!near(x,y,STABLE_MASTER))return "too-far";
    if(this.has("warhorse"))return "already-owned";
    if(this.stable < 1)return "no-stable";
    if(this.skill < 1 || level < MOUNTS.warhorse.level)return "no-training";
    if(this.questState)return "quest-active";
    this.questState=startMountQuest("warhorse",kills);
    return this.questState?"quest-started":"unavailable";
  }
  /** O motor mantém as mortes da missão distintas das mortes anteriores. */
  synchronizeKills(kills:number):void {
    if(this.questState)this.questState=synchronizeQuestKills(this.questState,kills);
  }
  inspectTracks(x:number,y:number):MountActionResult {
    if(!near(x,y,WILD_HOOFPRINTS))return "too-far";
    if(!this.questState)return "missing-quest";
    const next=advanceMountQuest(this.questState,{kind:"inspect",target:"garrano-tracks"});
    if(next===this.questState)return "not-ready";
    this.questState=next;
    return "tracks-found";
  }
  craftHalter(gel:number,spend:(amount:number)=>boolean,x:number,y:number):MountActionResult {
    if(!near(x,y,STABLE_MASTER))return "too-far";
    if(!this.questState)return "missing-quest";
    if(currentMountQuestStep(this.questState)?.id!=="halter")return "not-ready";
    if(gel<HALTER_GEL_COST||!spend(HALTER_GEL_COST))return "no-gel";
    this.questState=advanceMountQuest(this.questState,{kind:"craft",target:"cabresto"});
    return "halter-made";
  }
  tame(level:number,kills:number,x:number,y:number):MountActionResult {
    if(!near(x,y,WILD_WARHORSE))return "too-far";
    if(this.has("warhorse"))return "already-owned";
    if(this.stable<1||this.skill<1||level<MOUNTS.warhorse.level)return "no-training";
    if(!this.questState)return "missing-quest";
    this.synchronizeKills(kills);
    if(currentMountQuestStep(this.questState!)?.id!=="calm")
      return currentMountQuestStep(this.questState!)?.id==="slimes"?"slimes-needed":"not-ready";
    if(!this.questState!.gift)return "no-apple";
    this.questState=advanceMountQuest(this.questState!,{kind:"interact",target:"warhorse"});
    return "calmed";
  }
  /** O cavalo e a sela só são concedidos ao retornar com ele ao estábulo. */
  returnWarhorse(x:number,y:number):MountActionResult {
    if(!near(x,y,STABLE_MASTER))return "too-far";
    if(!this.questState)return "missing-quest";
    if(currentMountQuestStep(this.questState)?.id!=="return")return "not-ready";
    const finished=advanceMountQuest(this.questState,{kind:"escort",target:"stablemaster"});
    if(currentMountQuestStep(finished))return "not-ready";
    this.ownedSet.add("warhorse");
    this.saddles.add("warhorse");
    this.questState=null;
    return "returned";
  }
  /** Compra uma montaria do cercado do Poço Negro, já com a sela (ADR 0028). Atômico: sem dinheiro, nada muda. */
  buy(id:MountId,level:number,coins:number,spend:(amount:number)=>boolean,x:number,y:number): MountActionResult {
    if(!near(x,y,SOUTH_STABLE))return "too-far";
    const sale=SOUTH_MOUNT_SALES.find(entry=>entry.id===id);
    if(!sale)return "unavailable";
    if(this.ownedSet.has(id))return "already-owned";
    if(level<MOUNTS[id].level)return "no-level";
    if(coins<sale.price||!spend(sale.price))return "no-coins";
    this.ownedSet.add(id);this.saddles.add(id);
    return "bought";
  }
  mount(id:MountId,level:number,x:number,y:number): MountActionResult {
    if(!near(x,y,STABLE_MASTER)&&!near(x,y,SOUTH_STABLE))return "too-far";
    if(this.mounted)return "unavailable";
    if(!this.ownedSet.has(id))return "unavailable";
    const def=MOUNTS[id];
    if(level<def.level)return "no-level";
    if(this.skill<def.tier||this.stable<def.tier)return "no-training";
    if(!this.saddles.has(id))return "no-halter";
    this.mounted=id;this.energy=def.stamina;
    this.straightTime=0;this.chargeTime=0;this.prevDirection="";
    return "mounted";
  }
  /** A montaria que espera fora de onde ela não entra (caverna, torre): quem era e com quanta energia (ADR 0179). */
  park(): ParkedMount | null {
    if(!this.mounted)return null;
    const parked={id:this.mounted,energy:this.energy};
    this.dismount();
    return parked;
  }
  /** Sobe de novo na montaria que esperava, com a energia de antes, onde quer que o herói esteja. Só se ela ainda é dele, tem sela e não há outra montada. */
  unpark(parked:ParkedMount): boolean {
    if(this.mounted||!this.ownedSet.has(parked.id)||!this.saddles.has(parked.id))return false;
    const def=MOUNTS[parked.id];
    this.mounted=parked.id;
    this.energy=Math.min(def.stamina,Math.max(1,Number.isFinite(parked.energy)?parked.energy:def.stamina));
    this.straightTime=0;this.chargeTime=0;this.prevDirection="";
    return true;
  }
  dismount(): MountActionResult {
    if(!this.mounted)return "unavailable";
    this.mounted=null;
    this.energy=0;this.straightTime=0;this.chargeTime=0;this.prevDirection="";
    return "dismounted";
  }
  /** Multiplier for existing tile movement; never bypasses solid collision. */
  speedMultiplier(): number {
    if(!this.mounted)return 1;
    const def=MOUNTS[this.mounted];
    return 1 + def.speedBonus + (this.chargeTime>0 ? .20:0);
  }
  /** Tick once per simulation step, not per paint frame. */
  update(dt:number,dir:{x:number;y:number},moving:boolean): void {
    if(!this.mounted||!Number.isFinite(dt)||dt<=0)return;
    const step=Math.min(.1,dt),max=MOUNTS[this.mounted].stamina;
    if(moving){
      const drain=this.mounted==="warhorse"?WARHORSE_STAMINA_DRAIN:RIDE_STAMINA_DRAIN;
      this.energy=Math.max(0,this.energy-drain*step);
      const key=(Math.abs(dir.x)>Math.abs(dir.y)*1.7?"x"+Math.sign(dir.x):
        Math.abs(dir.y)>Math.abs(dir.x)*1.7?"y"+Math.sign(dir.y):"diagonal");
      if(this.mounted==="warhorse"&&key!=="diagonal"&&key===this.prevDirection)
        this.straightTime+=step;
      else this.straightTime=0;
      this.prevDirection=key;
      if(this.straightTime>=2&&this.chargeTime<=0){this.chargeTime=4;this.straightTime=0;}
      this.chargeTime=Math.max(0,this.chargeTime-step);
      if(this.energy<=0)this.dismount();
    }else{
      this.energy=Math.min(max,this.energy+RIDE_STAMINA_RECOVERY*step);
      this.straightTime=0;this.chargeTime=Math.max(0,this.chargeTime-step);
      this.prevDirection="";
    }
  }
  view(kills:number):MountView {
    this.synchronizeKills(kills);
    const quest=this.questState;
    const hint=quest?mountQuestHint(quest,kills):
      this.has("warhorse")?"Garrano resgatado · selecione o cavalo no estábulo.":
      "Procure Eron na Vila Inicial para recuperar o cavalo da guarnição.";
    return {stableTier:this.stable,ridingTier:this.skill,owned:[...this.ownedSet],
      active:this.mounted,stamina:this.energy,
      maxStamina:this.mounted?MOUNTS[this.mounted].stamina:0,quest,questHint:hint};
  }
  snapshot():MountSave {
    return normalizeMountSave({stableTier:this.stable,ridingTier:this.skill,
      owned:[...this.ownedSet],saddled:[...this.saddles],
      ...(this.mounted?{active:this.mounted,stamina:Math.round(this.energy*100)/100}:{}),
      ...(this.questState?{quest:this.questState}:{})});
  }
}