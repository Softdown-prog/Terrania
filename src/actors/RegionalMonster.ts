import type { WeaponId } from "../engine/character/Weapons.ts";
import { Slime } from "./Slime.ts";
import { pursuitStep, SPECIES_BEHAVIORS, speciesRetreats } from "../monsters/behavior.ts";
import { patrolStep, PATROL_SPEED } from "../monsters/patrol.ts";
import { ROOT_BEETLE_SHELL } from "../monsters/center/beetles/root-beetle.ts";
import { duneRatInfectionOnBite } from "../monsters/south/rats/dune-rat.ts";
import { sandGoblinCornered } from "../monsters/south/goblins/sand-goblin.ts";
import { desertOrcClubKnockback, DESERT_ORC_CLUB_PUSH_DISTANCE } from "../monsters/south/orcs/desert-orc.ts";
import { clayTrollRegeneration } from "../monsters/south/trolls/clay-troll.ts";
import { iceTrollRegeneration } from "../monsters/north/trolls/ice-troll.ts";
import { knightShield } from "../monsters/north/knights/frozen-knight.ts";
import { MIST_SCREAM_RADIUS, MIST_SCREAM_STUN } from "../monsters/north/specters/mist-specter.ts";
import { inBreathCone } from "../monsters/north/dragons/ice-dragon.ts";
import { GIANT_STOMP_RADIUS, GIANT_STOMP_STUN } from "../monsters/north/giants/ice-giant.ts";
import { GHOST_AWARE_DISTANCE, GHOST_CYCLE_SECONDS, ghostPhase, ghostReappearance } from "../monsters/north/ghosts/mountain-ghost.ts";
import { ICE_SHATTER_DAMAGE, ICE_SHATTER_RADIUS } from "../monsters/north/elementals/ice-elemental.ts";
import { CREATURE_CATALOG, REGIONAL_CREATURE_KINDS, SOUTH_COMMON_KINDS, SOUTH_SURFACE_KINDS,
  sandBeetleBuried, type RegionalCreatureKind, type CreatureDefinition } from "./CreatureCatalog.ts";
import { moveBody, clearPath, canWalkOnSeed, type CollisionMap } from "../world/collision.ts";
import { getWorldRegion } from "../world/regions.ts";
import { getBiomeAt } from "../world/biomes.ts";
import { caveThemeAt, type CaveTheme } from "../world/caves.ts";
import { CHUNK_TILES, TILE_SIZE, getTile } from "../world/terrain.ts";
import { hash2 } from "../world/random.ts";
import { detourStep, newDetour, noteProgress, type DetourState } from "../monsters/detour.ts";
import { geoDetourSide } from "../engine/movement/geoDetour.ts";
import { totemClock, totemHeal } from "../monsters/north/eskimos/eskimo-shaman.ts";
import { AXE_PUSH, snowBarbarianCharge } from "../monsters/north/barbarians/snow-barbarian.ts";
import { SNOW_FIST_PUSH } from "../monsters/north/golems/snow-golem.ts";
import { berserkDefense, berserkRaging, RAGE_DAMAGE, RAGE_SPEED } from "../monsters/north/barbarians/snow-berserker.ts";
import type { Player } from "./Player.ts";
import { verticalHeading, type Vertical } from "./heading.ts";
import { protectedSurfaceTile } from "../world/village.ts";

/** Instância viva do bestiário, compatível com a Battle List e o motor solo. */
export class RegionalMonster extends Slime {
  override readonly kind: RegionalCreatureKind;
  readonly definition: CreatureDefinition;
  private phase = 0;
  /** Distância percorrida alimenta a animação, não apenas o relógio visual. */
  motionPhase = 0;
  moving = 0;
  /** Para onde a criatura olha: o sentido em que anda e, parada perto do herói, o lado dele (-1 esquerda, 1 direita). Só desenho; nada de regra de jogo. */
  facing: -1 | 1 = -1;
  /** Vista de quem anda (só o desenho lê): -1 de costas, 0 de lado, 1 de frente (ADR 0224). */
  vertical: Vertical = 1;
  private cooldown = 0;
  private windup = 0;
  /** A mira do sopro do Dragão de Gelo (ADR 0223): a direção do herói quando o preparo começou. */
  private aimX = 0;
  private aimY = 0;
  private enraged = 0;
  private frozenFloor = false;
  private successfulHits = 0;
  private quietSeconds = 0;
  private regenElapsed = 0;
  private readonly strikeSeed: number;
  private totemElapsed = 0;
  /** Relógio do ciclo do Fantasma da Montanha (ADR 0217); cada indivíduo começa num ponto diferente do ciclo. */
  private ghostClock = 0;
  private ghostCycle = -1;
  /** Opacidade para o desenho (1 = opaco). Campo próprio, não acessor: o estado visual é copiado por espalhamento. */
  fade = 1;
  /** Intangível (fantasma esmaecendo ou voltando): não ataca e os golpes passam. */
  intangible = false;
  /** Desvio de obstáculo na perseguição (ADR 0205). */
  private readonly detour: DetourState;
  /** O ponto onde nasceu: a ronda gira em volta dele e a criatura volta para ele depois de uma perseguição. */
  readonly homeX: number;
  readonly homeY: number;

  constructor(id: string, kind: RegionalCreatureKind, x: number, y: number) {
    super(id, x, y, kind);
    this.kind = kind;
    this.homeX = x;
    this.homeY = y;
    this.definition = CREATURE_CATALOG[kind];
    this.strikeSeed = [...id].reduce((h,ch)=>Math.imul(h^ch.charCodeAt(0),16777619),2166136261);
    this.detour = newDetour(this.strikeSeed);
    if (this.definition.special === "phase-blink") this.ghostClock = hash2(this.strikeSeed, 17, 7333) * GHOST_CYCLE_SECONDS;
  }
  /** O totem do Xamã (ADR 0206): a cada pulso cura os aliados feridos por perto; devolve os ids curados. Só vale para quem tem `frost-totem`. */
  totemTick(dt: number, others: Iterable<Slime>): string[] {
    if (this.definition.special !== "frost-totem" || this.hp <= 0 || !Number.isFinite(dt) || dt <= 0) return [];
    const clock = totemClock(this.totemElapsed, dt);
    this.totemElapsed = clock.elapsed;
    return clock.pulse ? totemHeal(this, others, p => CREATURE_CATALOG[(p as Slime).kind].maxHp) : [];
  }
  get casting(): number { return Math.min(1, this.windup / .42); }
  /** Armadura só contra golpes físicos; DOT elemental continua independente. */
  override get defense(): number {
    return super.defense + (this.kind === "sand-beetle" && sandBeetleBuried(this.hp) ? 2 : 0) + (this.kind === "root-beetle" ? ROOT_BEETLE_SHELL : 0) + (this.kind === "snow-berserker" ? berserkDefense(this.hp, this.definition.maxHp) : 0);
  }
  override takeHit(sourceX: number, sourceY: number, damage = 1): void {
    if (this.intangible) return;
    // O escudo do Cavaleiro Congelado (ADR 0219): de frente passa só metade do golpe.
    if (this.kind === "frozen-knight") damage = knightShield(damage, this.facing, this.x, sourceX);
    super.takeHit(sourceX,sourceY,damage);
    this.quietSeconds=0;
    this.regenElapsed=0;
  }
  /** Reflected damage is a consequence of a landed short-sword strike. */
  onSwordHit(hero: Player, weapon: WeaponId, protectVillage = true): void {
    if(protectVillage && protectedSurfaceTile(Math.floor(hero.x/TILE_SIZE),Math.floor(hero.y/TILE_SIZE)))return;
    if(this.definition.special==="thorns" && weapon==="forge")
      hero.receiveThorns(2);
  }
  /** Aviso visual do golpe à distância, respeitando linha de visão e recarga. */
  override update(dt: number, hero: Player, world: CollisionMap, defense = 0, protectVillage = true): void {
    if (this.hp <= 0 || hero.hp <= 0 || !Number.isFinite(dt) || dt <= 0) return;
    dt = Math.min(dt, .1);
    this.tickSwordStatuses(dt);
    if(this.hp<=0)return;
    this.phase += dt;
    this.moving = 0;
    this.quietSeconds += dt;
    if(this.kind==="clay-troll"){
      const regen=clayTrollRegeneration(this.hp,this.definition.maxHp,this.quietSeconds,
        Math.hypot(hero.x-this.x,hero.y-this.y),this.regenElapsed,dt);
      this.hp=regen.hp;
      this.regenElapsed=regen.elapsed;
    }
    if(this.kind==="ice-troll"){
      const regen=iceTrollRegeneration(this.hp,this.definition.maxHp,this.quietSeconds,this.burning,this.regenElapsed,dt);
      this.hp=regen.hp;
      this.regenElapsed=regen.elapsed;
    }
    this.hurtTime = Math.max(0, this.hurtTime - dt);
    this.contactCooldown = Math.max(0, this.contactCooldown - dt);
    this.cooldown = Math.max(0, this.cooldown - dt);
    // Mesmo contrato do Slime comum; não aplicar coordenadas da vila em salas de caverna.
    if (protectVillage && (
      protectedSurfaceTile(Math.floor(hero.x / TILE_SIZE), Math.floor(hero.y / TILE_SIZE)) ||
      protectedSurfaceTile(Math.floor(this.x / TILE_SIZE), Math.floor(this.y / TILE_SIZE)))) {
      this.windup = 0;
      return;
    }
    const monsterWorld: CollisionMap = protectVillage ? {
      canMove: (x, y) => !protectedSurfaceTile(Math.floor(x / TILE_SIZE), Math.floor(y / TILE_SIZE)) &&
        world.canMove(x, y),
      speedAt: (x, y) => world.speedAt?.(x, y) ?? 1,
    } : world;
    if (this.definition.special === "phase-blink" && this.ghostTick(dt, hero, monsterWorld)) return;
    const dx = hero.x - this.x, dy = hero.y - this.y, d = Math.hypot(dx, dy);
    const ability = this.definition;
    if ((ability.special === "fire" || ability.special === "lava-burst") && this.hp < ability.maxHp * .5) this.enraged = 1;
    const speedBoost = ability.special === "frost-bite" &&
      (world.speedAt?.(this.x, this.y) ?? 1) < 1 ? 1.3 : 1;
    this.frozenFloor = speedBoost > 1;
    // Não ultrapassar paredes nem caçar alvos de outras áreas do mundo.
    const retreating=speciesRetreats(this.kind,this.hp,ability.maxHp);
    const frightened=retreating || (this.kind==="sand-goblin" && sandGoblinCornered(this.hp,ability.maxHp));
    if(retreating)this.windup=0;
    const keepRange=ability.range > 32 && (ability.nature === "magical" ||
      ability.special === "ink" || ability.special === "tidal-lightning" ||
      ability.special === "spore-cloud" || ability.special === "lava-burst" ||
      ability.special === "sling" || ability.special === "bone-spear" || ability.special === "ice-arrow" || frightened);
    const beforeX=this.x,beforeY=this.y;
    if(frightened && d>0.001 && d<(retreating ? 170 : 70) && this.hurtTime<=0) {
      // Fuga da espécie, sem ultrapassar colisão nem ignorar a física.
      const flee=pursuitStep(this.kind,this.phase,-dx,-dy,d);
      moveBody(this,flee.x*ability.speed*dt*flee.pace,
        flee.y*ability.speed*dt*flee.pace,monsterWorld);
    } else if (d < 245 && d > (keepRange ? 70 : 22) &&
        this.hurtTime <= 0 && d > .001) {
      const vultureRage=ability.special==="carrion-dive" && hero.hp < hero.maxHp*.5 ? 1.45 : 1;
      const charge = ability.special === "ice-axe" ? snowBarbarianCharge(d) : ability.special === "berserk" && berserkRaging(this.hp, ability.maxHp) ? RAGE_SPEED : 1;
      const speed = ability.speed * this.swordSpeedMultiplier * speedBoost * vultureRage * charge * (1 + .18 * this.enraged);
      const step=pursuitStep(this.kind,this.phase,dx,dy,d);
      const previousFails=this.detour.fails;
      const dir=detourStep(this.detour,step,dt),px=this.x,py=this.y;
      moveBody(this,dir.x*speed*step.pace*dt,dir.y*speed*step.pace*dt,monsterWorld);
      noteProgress(this.detour,((this.x-px)*dx+(this.y-py)*dy)/d,speed*step.pace*dt,dt);
      // Geo orienta a primeira saída; as tentativas seguintes preservam o lado
      // e a duração crescentes do desvio clássico, evitando voltar para a pedra.
      if(previousFails===0 && this.detour.fails===1 && this.detour.left>0)
        this.detour.side=geoDetourSide(this,hero,step,this.detour.side,speed*step.pace*this.detour.left,monsterWorld);
    } else if (d >= 245 && this.hurtTime <= 0 && this.windup <= 0) {
      // Sem ver o herói, ronda em volta de casa (ADR 0175) em vez de ficar parada.
      const walk=patrolStep(this.strikeSeed,this.phase,this.homeX-this.x,this.homeY-this.y,SPECIES_BEHAVIORS[this.kind]);
      const speed=ability.speed*PATROL_SPEED*walk.pace;
      if(speed>0)moveBody(this,walk.x*speed*dt,walk.y*speed*dt,monsterWorld);
    }
    const traveled=Math.hypot(this.x-beforeX,this.y-beforeY);
    if(traveled>.001){
      this.moving=Math.min(1,traveled/Math.max(.001,ability.speed*dt));
      this.motionPhase+=traveled/TILE_SIZE*SPECIES_BEHAVIORS[this.kind].cadence*Math.PI*2;
    }
    if(traveled>.001){
      const stepX=this.x-beforeX, stepY=this.y-beforeY;
      if(Math.abs(stepX)>.001 && Math.abs(stepX)>=Math.abs(stepY)*.4)this.facing=stepX<0?-1:1;
      this.vertical=verticalHeading(stepX,stepY);
    } else if(d<245){
      if(Math.abs(dx)>6)this.facing=dx<0?-1:1;
      this.vertical=verticalHeading(dx,dy);
    }
    if(retreating)return;
    // Esmaecendo ou voltando, o fantasma é só névoa: nada de golpe.
    if(this.intangible){this.windup=0;return;}
    const inSight = d <= ability.range && d > .001 && clearPath(this, hero, world);
    if (this.windup > 0) {
      this.windup = Math.max(0, this.windup - dt);
      if (this.windup === 0 && inSight) {
        if (ability.special === "burrow" && d > 44) {
          // Emerging from below: no wall crossing or collision bypass.
          const arrivalX=hero.x-dx/d*27,arrivalY=hero.y-dy/d*27;
          if (world.canMove(arrivalX,arrivalY) &&
              clearPath(this,{x:arrivalX,y:arrivalY},world)) {
            // Emerge at the last safe point in the open corridor.
            this.x=arrivalX;
            this.y=arrivalY;
          }
        }
        // Underground bite is melee. It cannot damage the player from far away
        // when the tunnel is obstructed or an emergence spot is unavailable.
        if (ability.special !== "burrow" ||
            Math.hypot(hero.x-this.x,hero.y-this.y) <= 44)
          this.strike(hero, world, defense, true);
      }
      return;
    }
    const ranged = ability.range > 35 && ability.special !== "none" &&
      (ability.special!=="sand-throw" || sandGoblinCornered(this.hp,ability.maxHp));
    if (ranged && this.cooldown === 0 && inSight && d > 36) {
      this.windup = .42;
      this.aimX = dx; this.aimY = dy;
      this.cooldown = ability.interval + .42;
    }
    if (d <= 29 && this.contactCooldown === 0 && inSight) {
      this.strike(hero, world, defense, false);
      this.contactCooldown = ability.interval * (ability.special==="carrion-dive" &&
        hero.hp < hero.maxHp*.5 ? .72 : 1);
    }
  }
  /** O ciclo do Fantasma da Montanha: avança o relógio, atualiza opacidade e intangibilidade e, uma vez por ciclo, na volta, reaparece junto do herói que o vê (se o lugar estiver livre). Devolve `true` no quadro do salto. */
  private ghostTick(dt: number, hero: Player, world: CollisionMap): boolean {
    this.ghostClock += dt;
    const g = ghostPhase(this.ghostClock);
    this.fade = g.fade;
    this.intangible = g.intangible;
    if (g.state !== "returning" || this.ghostCycle === g.cycle) return false;
    this.ghostCycle = g.cycle;
    if (Math.hypot(hero.x - this.x, hero.y - this.y) > GHOST_AWARE_DISTANCE) return false;
    for (let attempt = 0; attempt < 2; attempt++) {
      const spot = ghostReappearance(this.strikeSeed, g.cycle, hero.x, hero.y, attempt);
      if (!world.canMove(spot.x, spot.y)) continue;
      // O salto é o quadro inteiro: olha para onde foi e não anda nem ataca nesse quadro.
      if (Math.abs(spot.x - this.x) > .05) this.facing = spot.x < this.x ? -1 : 1;
      this.x = spot.x; this.y = spot.y; this.windup = 0;
      return true;
    }
    return false;
  }
  private strike(hero: Player, world: CollisionMap, defense: number, ranged: boolean): void {
    const d = this.definition;
    // O sopro do Dragão de Gelo (ADR 0223) só atinge quem está dentro do cone da mira.
    if (ranged && d.special === "frost-breath" && !inBreathCone(this.aimX, this.aimY, hero.x - this.x, hero.y - this.y)) return;
    const base = d.special === "berserk" && berserkRaging(this.hp, d.maxHp) ? Math.round(d.contactDamage * RAGE_DAMAGE) : d.contactDamage;
    // Rajadas especiais têm alcance, mas nunca atravessam rocha sólida.
    const power = (ranged ? Math.max(1, Math.round(base * .75)) : base) +
      (!ranged && d.special==="sun-spear" ? 2 : 0);
    const hit=hero.takeDamage(Math.max(1, power - defense), this.x, this.y);
    if (!hit) return;
    this.successfulHits++;
    // Infection is 10% per successful bite, rolled from monster ID and hit count.
    if(this.kind==="dune-rat"){
      if(duneRatInfectionOnBite(this.strikeSeed,this.successfulHits))
        hero.applyStatus("infection",d.statusSeconds);
    } else if(d.status) hero.applyStatus(d.status,d.statusSeconds);
    if(this.kind==="desert-orc" && !ranged && desertOrcClubKnockback(this.successfulHits))
      hero.pushFrom(this.x,this.y,DESERT_ORC_CLUB_PUSH_DISTANCE,world);
    // A teia da Aranha das Raízes prende os pés por um instante, além do veneno fraco da mordida.
    if (d.special === "web") hero.applyStatus("slow",2.5);
    if (d.special === "gust") hero.pushFrom(this.x,this.y,32,world);
    if (d.special === "ice-axe") hero.pushFrom(this.x,this.y,AXE_PUSH,world);
    if (d.special === "snow-fist") hero.pushFrom(this.x,this.y,SNOW_FIST_PUSH,world);
    // O pisão do Ent Ancião atordoa quem está perto; as raízes (de perto ou de longe) já vêm do status da ficha.
    if (d.special === "root-quake" && Math.hypot(hero.x-this.x,hero.y-this.y)<54)
      hero.applyStatus("stun",.6);
    if (d.special === "trample" && Math.hypot(hero.x-this.x,hero.y-this.y)<54)
      hero.applyStatus("stun",.75);
    // Ink is a local accuracy/visibility effect; no random global RNG.
    if (d.special === "ink") hero.applyStatus("blind",4);
    // O grito do Espectro do Nevoeiro (ADR 0218): a nuvem cega (status da ficha) e, de perto, o grito atordoa.
    if (d.special === "mist-scream" && Math.hypot(hero.x-this.x,hero.y-this.y)<MIST_SCREAM_RADIUS) hero.applyStatus("stun",MIST_SCREAM_STUN);
    // O pisão do Gigante de Gelo (ADR 0222): o toque, e o bloco que cai perto, atordoam quem está dentro do raio.
    if (d.special === "boulder-stomp" && Math.hypot(hero.x-this.x,hero.y-this.y)<GIANT_STOMP_RADIUS) hero.applyStatus("stun",GIANT_STOMP_STUN);
    if (d.special === "lava-burst") hero.applyStatus("burn",4);
  }
  /** O Escaravelho explode e o Elemental de Gelo se estilhaça, uma única vez, ao morrer. */
  deathBurst(hero: Player, world: CollisionMap, defense = 0, protectVillage = true): void {
    if (protectVillage && protectedSurfaceTile(Math.floor(hero.x/TILE_SIZE),Math.floor(hero.y/TILE_SIZE)))return;
    if (this.definition.special === "solar-burst" &&
        Math.hypot(hero.x - this.x, hero.y - this.y) < 72 &&
        clearPath(this, hero, world))
      hero.takeDamage(Math.max(1, 24 - defense), this.x, this.y);
    // O elemental se estilhaça ao morrer (ADR 0215): quem está perto leva os cacos, sem parede no meio.
    if (this.definition.special === "shard-burst" &&
        Math.hypot(hero.x - this.x, hero.y - this.y) < ICE_SHATTER_RADIUS &&
        clearPath(this, hero, world))
      hero.takeDamage(Math.max(1, ICE_SHATTER_DAMAGE - defense), this.x, this.y);
  }
  get iceSpeedBoost(): boolean { return this.frozenFloor; }
}
/** Seed e células determinam espécies, sem alocação para o mundo inteiro. */
export function regionalSurfaceSpawns(cx: number, cy: number, seed: number): RegionalMonster[] {
  const tx = cx * CHUNK_TILES + Math.floor(CHUNK_TILES / 2);
  const ty = cy * CHUNK_TILES + Math.floor(CHUNK_TILES / 2);
  if (getWorldRegion(tx,ty) === "center" || hash2(cx,cy,seed+441) > .42) return [];
  const monsters: RegionalMonster[] = [];
  for (let n = 0; n < (hash2(cx, cy, seed + 453) > .81 ? 2 : 1); n++) {
    const sx = cx * CHUNK_TILES + Math.floor(hash2(cx + n * 13, cy, seed + 469) * CHUNK_TILES);
    const sy = cy * CHUNK_TILES + Math.floor(hash2(cx, cy + n * 17, seed + 479) * CHUNK_TILES);
    const region=getWorldRegion(sx,sy);
    if (region==="center" || protectedSurfaceTile(sx,sy) ||
        !canWalkOnSeed((sx + .5) * TILE_SIZE, (sy + .5) * TILE_SIZE, seed)) continue;
    const biome=getBiomeAt(sx,sy,seed);
    const marsh=caveThemeAt(sx,sy)==="marsh";
    const candidates=REGIONAL_CREATURE_KINDS.filter(kind=>{
      const def=CREATURE_CATALOG[kind];
      return marsh ? def.caveThemes.includes("marsh") :
        def.region===region && def.biomes.includes(biome) &&
        !def.caveThemes.includes("marsh");
    });
    if (!candidates.length) continue;
    const kind=candidates[Math.floor(hash2(cx+n*13,cy+n*17,seed+449)*candidates.length)]!;
    // Habitat and collision are verified at the actual spawn tile, not the chunk center.
    const x = (sx + .5) * TILE_SIZE, y = (sy + .5) * TILE_SIZE;
    monsters.push(new RegionalMonster("regional:" + seed + ":" + cx + ":" + cy + ":" + n,
      kind, x, y));
  }
  return monsters;
}
/** Cavernas da região só recebem suas próprias espécies, com população limitada. */
export function caveMonsterKinds(theme: CaveTheme): readonly RegionalCreatureKind[] {
  return REGIONAL_CREATURE_KINDS.filter(kind => CREATURE_CATALOG[kind].caveThemes.includes(theme));
}
export function rollCreatureLoot(kind: RegionalCreatureKind, id: string): string[] {
  const def = CREATURE_CATALOG[kind];
  const salt = [...id].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261);
  return def.loot.filter((entry, i) => hash2(salt, i, 811) < entry.chance).map(entry => entry.item);
}

/** Starter/intermediate South population: many cheap creatures, distinct IDs from elites.
 * Spawns use actual tile biomes, collision and region, never a fabricated landmark.
 * At most three attempts per chunk, independent of camera frame timing.
 */
export function southCommonSpawns(cx:number,cy:number,seed:number): RegionalMonster[] {
  if(![cx,cy,seed].every(Number.isSafeInteger))return [];
  const centerX=cx*CHUNK_TILES+Math.floor(CHUNK_TILES/2);
  const centerY=cy*CHUNK_TILES+Math.floor(CHUNK_TILES/2);
  if(getWorldRegion(centerX,centerY)!=="south" ||
     hash2(cx,cy,seed+23331)>.86)return [];
  const out:RegionalMonster[]=[];
  const count=hash2(cx,cy,seed+23337)<.32?3:2;
  for(let i=0;i<count;i++){
    const tx=cx*CHUNK_TILES+Math.floor(hash2(cx*17+i*5,cy,seed+23341)*CHUNK_TILES);
    const ty=cy*CHUNK_TILES+Math.floor(hash2(cx,cy*19+i*7,seed+23343)*CHUNK_TILES);
    if(getWorldRegion(tx,ty)!=="south" || protectedSurfaceTile(tx,ty) ||
       !canWalkOnSeed((tx+.5)*TILE_SIZE,(ty+.5)*TILE_SIZE,seed))continue;
    const theme=caveThemeAt(tx,ty),biome=getBiomeAt(tx,ty,seed);
    const eligible=[...SOUTH_COMMON_KINDS,...SOUTH_SURFACE_KINDS].filter(kind=>{
      const def=CREATURE_CATALOG[kind];
      if (kind === "sand-beetle")
        return theme === "desert" && (def.biomes.includes(biome) ||
          getTile(tx,ty,seed).ground === "path");
      return def.caveThemes.includes(theme) && def.biomes.includes(biome);
    });
    if(!eligible.length)continue;
    const pick=Math.floor(hash2(cx*7+i*11,cy*13+i*17,seed+23347)*eligible.length);
    const kind=eligible[pick]!;
    out.push(new RegionalMonster("south-common:"+seed+":"+cx+":"+cy+":"+i,
      kind,(tx+.5)*TILE_SIZE,(ty+.5)*TILE_SIZE));
  }
  return out;
}
