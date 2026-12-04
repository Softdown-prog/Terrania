import { resolveSwordStrike, swordStrikeTargets } from "../combat/SwordCombat.ts";
import { SOUTH_COMMON_KINDS, type CreatureKind, type RegionalCreatureKind } from "../../actors/CreatureCatalog.ts";
import { Slime } from "../../actors/Slime.ts";
import { caveDefeatDrops } from "./CaveLoot.ts";
import { CaveChests } from "./CaveChests.ts";
import { CaveGathering, GATHER_PER_FLOOR, gatherKindOf } from "./CaveGathering.ts";
import { caveReach } from "../../world/caveReach.ts";
import { MAX_WORLD_DROPS, type LootDrop } from "../character/loot.ts";
import { AELA_SLIME_GOAL } from "../../world/aelaQuest.ts";
import { RegionalMonster, caveMonsterKinds } from "../../actors/RegionalMonster.ts";
import { faceTarget } from "../combat/combat.ts";
import { resolveSpellStrike, spellStrikeTargets } from "../combat/SpellCombat.ts";
import { arrowStrikeTarget, resolveArrowStrike } from "../combat/ArrowCombat.ts";
import type { CasterId } from "../character/Casters.ts";
import type { BowId } from "../character/Bows.ts";
import { DEFAULT_ARROW, type ArrowId } from "../character/Arrows.ts";
import type { WeaponId } from "../character/Weapons.ts";

import { Player } from "../../actors/Player.ts";
import type { CollisionMap } from "../../world/collision.ts";
import { CAVE_EXIT, CAVE_HEIGHT, CAVE_STAIRS_DOWN, CAVE_WIDTH, CaveFloor } from "../../world/caveFloor.ts";
import { caveFloorCount, dungeonFloor } from "../../dungeons/index.ts";
import { TILE_SIZE } from "../../world/terrain.ts";
import { hash2 } from "../../world/random.ts";
import type { CaveEntrance } from "../../world/caves.ts";
import type { Companion } from "../companion/Companion.ts";

/** De onde o herói chega ao andar: de cima (desceu ou entrou pela superfície) ou de baixo (subiu). */
export type CaveArrival = "above" | "below";
export interface CaveRoomOptions {
  /** 1 = o andar da entrada. */
  readonly floorIndex?: number;
  readonly arrivedFrom?: CaveArrival;
}
/** De quanto em quanto tempo o andar confere quem já pode voltar, e a que distância do herói alguém pode reaparecer (a mesma da primeira povoação). */
export const RESPAWN_SCAN_SECONDS = 1;
export const RESPAWN_MIN_DISTANCE = 170;
const pixel = (tile: { readonly x: number; readonly y: number }): { x: number; y: number } =>
  ({ x: (tile.x + .5) * TILE_SIZE, y: (tile.y + .5) * TILE_SIZE });
export class CaveRoom {
  readonly floor: CaveFloor;
  readonly player: Player;
  readonly monsters = new Map<string, Slime>();
  /** O que as criaturas derrubadas deixaram no chão desta caverna (gel e moedas); o herói recolhe ao chegar perto (ADR 0084). */
  readonly drops = new Map<string, LootDrop>();
  /** Os baús das tocas deste andar (ADR 0103). */
  readonly chests = new CaveChests();
  /** Os pontos de coleta deste andar (ADR 0105). */
  readonly gathering = new CaveGathering();
  /** O companheiro recrutado, quando está neste andar com o herói (ADR 0141); `joinCompanion` o traz e a ligação do jogo o leva embora ao sair. */
  companion: Companion | null = null;
  /** O nível do herói agora (a arma do companheiro vem dele); a ligação do jogo troca por uma leitura da simulação. */
  heroLevel: () => number = () => 1;
  /** Se a bolsa tem lugar para o material de um ponto de coleta; a ligação do jogo troca por `inventory.canAddMaterial` a cada quadro. Sem ligação à bolsa nada se colhe (o material não se perde). */
  canGather: (item: string) => boolean = () => false;
  readonly collision: CollisionMap;
  readonly floorIndex: number;
  readonly floorCount: number;
  /** Nome do andar (da masmorra) ou, em caverna comum, o da própria caverna. */
  readonly floorName: string;
  private readonly victories: Array<{ kind: CreatureKind; id: string }> = [];
  private defeated: ReadonlySet<string>;
  /** De onde cada criatura nasce (o elenco inteiro do andar, inclusive quem já tinha caído): é para lá que ela volta quando o prazo passa (ADR 0029). */
  private readonly spawns = new Map<string, { kind: CreatureKind; x: number; y: number }>();
  private respawnClock = 0;
  constructor(entrance:CaveEntrance, hp = 100, maxHp = 100,
    defeated: ReadonlySet<string> = new Set(), options: CaveRoomOptions = {}) {
    this.defeated=new Set(); // o povoamento sorteia o elenco inteiro; os já derrotados saem logo depois
    this.floorCount=caveFloorCount(entrance);
    this.floorIndex=Math.max(1,Math.min(this.floorCount,Math.floor(options.floorIndex ?? 1)));
    this.floorName=dungeonFloor(entrance,this.floorIndex)?.name ?? entrance.name;
    this.floor=new CaveFloor(entrance,this.floorIndex,this.floorCount);
    this.collision=this.floor.collision;
    this.player=new Player(maxHp);
    this.player.hp=Math.max(1, Math.min(maxHp,hp));
    // Quem sobe chega ao lado da escada que desce; quem desce (ou entra) chega ao pé da escada de saída.
    const below=options.arrivedFrom==="below" && this.floor.hasStairsDown;
    const arrival=below ? pixel({x:CAVE_STAIRS_DOWN.x+3,y:CAVE_STAIRS_DOWN.y}) : pixel({x:CAVE_EXIT.x,y:CAVE_EXIT.y-3});
    this.player.x=arrival.x;
    this.player.y=arrival.y;
    this.player.faceY=below ? 0 : -1;
    this.player.faceX=below ? -1 : 0;
    this.populate(entrance);
    for(const [id,mob] of this.monsters)this.spawns.set(id,{kind:mob.kind,x:mob.x,y:mob.y});
    this.defeated=defeated;
    for(const id of this.spawns.keys())if(defeated.has(id))this.monsters.delete(id);
    this.chests.settle(defeated);
    this.gathering.settle(defeated);
  }
  /**
   * O tempo de volta também corre dentro do andar (ADR 0029): a cada segundo `release` devolve ao mundo quem já pode voltar e quem estava caído reaparece onde
   * nasceu, com a vida cheia e sem o que deixou no chão, desde que o herói esteja longe do lugar (ninguém surge em cima dele). Devolve os ids que voltaram.
   */
  respawnTick(dt:number,release:()=>void):string[] {
    if(!Number.isFinite(dt)||dt<=0)return [];
    this.respawnClock+=dt;
    if(this.respawnClock<RESPAWN_SCAN_SECONDS)return [];
    this.respawnClock=0;
    release();
    const back:string[]=[];
    for(const [id,spawn] of this.spawns){
      if(this.monsters.has(id)||this.defeated.has(id))continue;
      if(Math.hypot(spawn.x-this.player.x,spawn.y-this.player.y)<RESPAWN_MIN_DISTANCE)continue;
      this.monsters.set(id,spawn.kind==="slime" ? new Slime(id,spawn.x,spawn.y) : new RegionalMonster(id,spawn.kind as RegionalCreatureKind,spawn.x,spawn.y));
      this.drops.delete(id);this.drops.delete(id+":coin");
      back.push(id);
    }
    // O baú volta cheio, sem a moeda que o herói deixou para trás.
    for(const id of this.chests.respawn(this.player,this.defeated))this.drops.delete(id+":coin");
    this.gathering.respawn(this.player,this.defeated);
    return back;
  }
  /** O companheiro entra neste andar junto do herói, no ponto livre mais perto, e passa a lutar ao lado dele (ADR 0141). */
  joinCompanion(companion: Companion, heroLevel: () => number): void {
    this.companion = companion;
    this.heroLevel = heroLevel;
    companion.joinHero(this.player, this.collision);
  }
  /** Os baús abertos desde a última chamada (ids); `applyCaveVictories` os anota na simulação, para ficarem no save e voltarem depois. */
  drainOpenings():string[] { return this.chests.drainOpened(); }
  /** O que o herói colheu desde a última chamada (id do ponto e material); `applyCaveGathering` guarda na bolsa e anota no save. */
  drainGathered():Array<{readonly id:string;readonly item:string}> { return this.gathering.drainTaken(); }
  private populate(entrance: CaveEntrance): void {
    // Criatura só nasce em chão que o herói alcança a pé (nada de ilha isolada ou câmara fechada).
    const reaches = caveReach(this.collision, this.player);
    if (entrance.id === `cave:${entrance.seed}:0:0`) {
      // Sete encontros de treino, com locais garantidamente transitáveis.
      const spots: Array<{ x: number; y: number }> = [];
      for (let ty = 5; ty <= 23 && spots.length < AELA_SLIME_GOAL + 2; ty += 2)
        for (let tx = 6; tx <= 36 && spots.length < AELA_SLIME_GOAL + 2; tx += 2) {
          const x = (tx + .5) * TILE_SIZE, y = (ty + .5) * TILE_SIZE;
          if (!this.collision.canMove(x, y) || !reaches(x, y) ||
              Math.hypot(x - this.player.x, y - this.player.y) < 210 ||
              spots.some(point => Math.hypot(x - point.x, y - point.y) < 92)) continue;
          spots.push({ x, y });
        }
      for (const [i, spot] of spots.entries()) {
        const id = this.floor.id + ":slime:" + i;
        if (!this.defeated.has(id)) this.monsters.set(id, new Slime(id, spot.x, spot.y));
      }
      return;
    }
    const plan=dungeonFloor(entrance,this.floorIndex);
    const kinds=plan ? plan.monsters : caveMonsterKinds(entrance.theme);
    if (!kinds.length) return;
    const salt=entrance.seed ^ Math.imul(entrance.tileX,1033) ^ Math.imul(entrance.tileY,2053) ^
      (this.floorIndex===1 ? 0 : Math.imul(this.floorIndex,6361));
    const wanted=plan?.encounters ?? 4;
    const stairs=this.floor.hasStairsDown ? pixel(CAVE_STAIRS_DOWN) : null;
    // Encontros por andar, fora das escadas e somente em solo transitável.
    let viableSpots=0;
    // Cavernas sem masmorra mantêm as 8 tentativas de sempre; as masmorras precisam de mais para os 4 a 5 encontros.
    for(let i=0;i<(plan ? 16 : 8);i++) {
      const tx=4+Math.floor(hash2(i,7,salt+71)*(CAVE_WIDTH-8));
      const ty=4+Math.floor(hash2(i,11,salt+83)*(CAVE_HEIGHT-12));
      const x=(tx+.5)*TILE_SIZE,y=(ty+.5)*TILE_SIZE;
      if (!this.collision.canMove(x,y) || !reaches(x,y) ||
          Math.hypot(x-this.player.x,y-this.player.y)<170 ||
          (stairs && Math.hypot(x-stairs.x,y-stairs.y)<130)) continue;
      if (viableSpots >= wanted) break;
      viableSpots++;
      const commons=kinds.filter(kind=>SOUTH_COMMON_KINDS.some(k=>k===kind));
      const source=!plan && commons.length && hash2(i,17,salt+109)<.76 ? commons : kinds;
      const kind=source[Math.floor(hash2(i,19,salt+91)*source.length)]!;
      const id=this.floor.id+":mob:"+i;
      if (!this.defeated.has(id)) this.monsters.set(id,new RegionalMonster(id,kind,x,y));
    }
    // Cada toca lateral tem o seu guardião, no meio da sala (ADR 0102): quem foge do caminho principal encontra bicho e, depois, o que a toca guarda.
    // (Quem já foi derrotado sai logo depois, junto com os outros, pela lista de `spawns` do construtor.)
    for (const chamber of this.floor.chambers) {
      const x=(chamber.x+.5)*TILE_SIZE,y=(chamber.y+.5)*TILE_SIZE,id=this.floor.id+":den:"+chamber.index;
      if (!this.collision.canMove(x,y)||!reaches(x,y)) continue;
      this.monsters.set(id,new RegionalMonster(id,kinds[Math.floor(hash2(chamber.index,29,salt+137)*kinds.length)]!,x,y));
      // O baú da toca fica a dois tiles do guardião, no primeiro lado livre que o herói alcança (ADR 0103).
      for(const [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]] as const){
        const cx=(chamber.x+dx+.5)*TILE_SIZE,cy=(chamber.y+dy+.5)*TILE_SIZE;
        if(!this.collision.canMove(cx,cy)||!reaches(cx,cy))continue;
        this.chests.place(this.floor.id+":chest:"+chamber.index,cx,cy);
        break;
      }
    }
    // Pontos de coleta: três por andar, em chão que o herói alcança, longe da entrada e da escada e afastados entre si (ADR 0105).
    // (Só a Masmorra das Raízes: as masmorras de outros temas, como a Cripta das Dunas, não têm cogumelo nem raiz do Centro.)
    if (entrance.theme === "verdant") for(let i=0;i<40&&this.gathering.standing.size<GATHER_PER_FLOOR;i++){
      const tx=3+Math.floor(hash2(i,31,salt+211)*(CAVE_WIDTH-6)),ty=3+Math.floor(hash2(i,37,salt+223)*(CAVE_HEIGHT-9));
      const x=(tx+.5)*TILE_SIZE,y=(ty+.5)*TILE_SIZE;
      if(!this.collision.canMove(x,y)||!reaches(x,y)||this.gathering.tooClose(x,y)||
         Math.hypot(x-this.player.x,y-this.player.y)<150||(stairs&&Math.hypot(x-stairs.x,y-stairs.y)<110))continue;
      const index=this.gathering.standing.size;
      this.gathering.place(this.floor.id+":herb:"+index,{x,y,kind:gatherKindOf(index)});
    }
    // O chefe espera na câmara do fundo, onde nos andares de cima fica a escada.
    if (plan?.boss) {
      const id=this.floor.id+":boss", spot=pixel(CAVE_STAIRS_DOWN);
      if (!this.defeated.has(id)) this.monsters.set(id,new RegionalMonster(id,plan.boss,spot.x,spot.y));
    }
    // Garantia de encontro nas câmaras, caso o hash caia só em paredes.
    if(!this.monsters.size && viableSpots===0){
      for(let y=5;y<22 && !this.monsters.size;y++) for(let x=5;x<38 && !this.monsters.size;x++){
        if(!this.collision.canMove((x+.5)*TILE_SIZE,(y+.5)*TILE_SIZE)||!reaches((x+.5)*TILE_SIZE,(y+.5)*TILE_SIZE))continue;
        const kind=kinds[Math.floor(hash2(x,y,salt+99)*kinds.length)]!;
        const id=this.floor.id+":mob:0";
        if (!this.defeated.has(id)) this.monsters.set(id,new RegionalMonster(id,kind,(x+.5)*TILE_SIZE,(y+.5)*TILE_SIZE));
      }
    }
  }
  drainVictories(): Array<{kind:CreatureKind;id:string}> {
    return this.victories.splice(0);
  }
  /** `caster`: o Mago lança a magia do cajado e paga a mana de fora (a mana é da simulação); sem ele, o herói bate com a espada (ADR 0069). */
  update(dt:number,movement:{x:number;y:number},attack=false,weapon:WeaponId="starter",defense=0,
    targetId?: string | null,caster?: { readonly staff: CasterId; readonly spend: (cost: number) => boolean; readonly gain?: (amount: number) => void; readonly damagePercent?: number },
    shooter?: { readonly bow: BowId; readonly arrow: ArrowId; readonly spend: (arrows: number) => boolean }):void {
    if(!Number.isFinite(dt)||dt<=0||this.player.hp<=0)return;
    dt=Math.min(dt,.1);
    this.player.update(dt,movement,this.collision);
    if(attack){
      if(shooter)this.player.startShot(shooter.bow,arrows=>typeof targetId==="string" && shooter.spend(arrows));
      else if(caster)this.player.startCast(caster.staff,cost=>typeof targetId==="string" && caster.spend(cost));
      else this.player.startAttack(weapon);
    }
    for(const [id,monster] of this.monsters){
      monster.update(dt,this.player,this.collision,defense,false);
      if(monster.hp<=0)this.defeat(id,monster,defense);
    }
    this.chests.update(this.player,this.monsters,this.drops,this.floorIndex);
    this.gathering.update(this.player,this.floorIndex,this.canGather);
    // O companheiro (ADR 0141): segue o herói e luta no estilo da vocação dele; o que derruba segue o mesmo caminho do que o herói derruba (saque e experiência ao herói).
    this.companion?.update(dt,{hero:this.player,level:this.heroLevel(),monsters:this.monsters,collision:this.collision,
      preferredTargetId:typeof targetId==="string" ? targetId : null,safeZone:false},
      mob=>{const monster=this.monsters.get(mob.id);if(monster)this.defeat(mob.id,monster,defense);});
    // Como na superfície: o golpe em andamento segue virado para o alvo mesmo com o herói andando (fugir e atacar).
    const focused=typeof targetId==="string" ? this.monsters.get(targetId) : undefined;
    if(focused && this.player.attackTime>0)faceTarget(this.player,focused);
    if(this.player.consumeStrike()){
      const staff=this.player.attackStaff,bow=this.player.attackBow;
      if(bow){
        const target=arrowStrikeTarget(bow,this.player,this.monsters.values(),this.collision,targetId);
        resolveArrowStrike(bow,shooter?.arrow??DEFAULT_ARROW,this.player,target,monster=>this.defeat(monster.id,monster,defense));
        return;
      }
      if(staff){
        const hit=spellStrikeTargets(staff,this.player,this.monsters.values(),this.collision,targetId);
        if(hit[0])faceTarget(this.player,hit[0]);
        resolveSpellStrike(staff,this.player,hit,this.collision,monster=>this.defeat(monster.id,monster,defense),caster?.gain,caster?.damagePercent);
        return;
      }
      const equipped=this.player.attackWeapon;
      const targets=swordStrikeTargets(equipped,this.player,this.monsters.values(),
        this.collision,targetId);
      // O herói encara o alvo principal; os demais do arco astral não giram o golpe.
      if(targets[0])faceTarget(this.player,targets[0]);
      resolveSwordStrike(equipped,this.player,targets,this.monsters,this.collision,
        monster=>this.defeat(monster.id,monster,defense),false);
    }
  }
  /** One kill event even if DOT, direct hit and chained lightning overlap. */
  private defeat(id:string,monster:Slime,defense:number):void {
    if(!this.monsters.has(id))return;
    // A explosão final respeita a armadura, como na superfície.
    if (monster instanceof RegionalMonster)monster.deathBurst(this.player,this.collision,defense,false);
    this.monsters.delete(id);
    this.victories.push({kind:monster.kind,id});
    for(const drop of caveDefeatDrops(monster.kind,id,monster.x,monster.y))
      if(this.drops.size<MAX_WORLD_DROPS)this.drops.set(drop.id,drop);
  }
  /** A escada de saída: no andar 1 leva à superfície; nos de baixo, ao andar de cima. */
  get nearExit():boolean {
    return this.distanceTo(CAVE_EXIT)<52;
  }
  get reachedExit():boolean {
    return this.distanceTo(CAVE_EXIT)<13;
  }
  get nearStairsDown():boolean {
    return this.floor.hasStairsDown && this.distanceTo(CAVE_STAIRS_DOWN)<52;
  }
  get reachedStairsDown():boolean {
    return this.floor.hasStairsDown && this.distanceTo(CAVE_STAIRS_DOWN)<13;
  }
  private distanceTo(tile:{readonly x:number;readonly y:number}):number {
    const at=pixel(tile);
    return Math.hypot(this.player.x-at.x,this.player.y-at.y);
  }
}
