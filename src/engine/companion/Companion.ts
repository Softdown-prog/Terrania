import { clearPath, freeSpotNear, moveBody, type CollisionMap } from "../../world/collision.ts";
import type { HeroClassId } from "../character/classes/index.ts";
import { ATTACK_DURATION } from "../combat/combat.ts";
import { companionProfile, type CompanionProfile } from "./CompanionProfile.ts";
import { chooseTarget } from "./companionTarget.ts";
import type { CompanionOrder } from "./companionOrder.ts";
import { COMPANION_CONTACT_RANGE, COMPANION_HURT_INTERVAL, COMPANION_REGEN_DELAY, COMPANION_REGEN_PERCENT_PER_SECOND, COMPANION_REVIVE_SECONDS, companionMaxHp } from "./companionHealth.ts";

/** Um monstro como o companheiro o vê e o fere: a posição, a vida, a defesa e o golpe que recebe (a classe `Slime` e as espécies regionais cumprem isto). */
export interface CompanionMonster {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly hp: number;
  readonly defense: number;
  /** O golpe de contato dele antes da defesa; sem isto (ou 0) ele não fere o companheiro. */
  readonly contactPower?: number;
  takeHit(sourceX: number, sourceY: number, damage?: number): void;
}
/** O que o mundo diz ao companheiro a cada passo. */
export interface CompanionWorld {
  readonly hero: { readonly x: number; readonly y: number };
  readonly level: number;
  /** Os monstros por id (o mapa da simulação), para achar o alvo sem percorrer todos a cada passo. */
  readonly monsters: ReadonlyMap<string, CompanionMonster>;
  readonly collision: CollisionMap;
  /** O alvo que o herói marcou, se houver. */
  readonly preferredTargetId?: string | null;
  /** O herói está num lugar seguro (a vila): o companheiro não ataca. */
  readonly safeZone?: boolean;
}

/** A velocidade com que o companheiro anda, em pixels por segundo (a do herói a pé). */
export const COMPANION_SPEED = 126;
/** A distância do herói em que o companheiro começa a segui-lo, e a em que para (pixels). */
export const COMPANION_FOLLOW_START = 72;
export const COMPANION_FOLLOW_STOP = 48;
/** Longe demais (16 tiles) ou preso por tempo demais, o companheiro reaparece junto do herói. */
export const COMPANION_TELEPORT_DISTANCE = 512;
export const COMPANION_STUCK_SECONDS = 2.5;
/** A cada quantos segundos ele reconsidera o alvo (a busca percorre os monstros; não precisa ser a cada quadro). */
const RETARGET_SECONDS = 0.3;
const MAX_STEP = 0.1;

/**
 * O companheiro (ADR 0133, lote C1a de `docs/COMPANHEIROS.md`): um personagem da simulação que segue o herói e o ajuda a lutar no estilo da vocação dele. Decide por regras simples e
 * **determinísticas** (sem sorteio, sem relógio de parede): seguir, perseguir o alvo até o alcance da arma, atacar de tempos em tempos. Sobe junto com o herói (a arma vem do catálogo, ver
 * `companionProfile`). **Ainda não leva dano**: morrer e voltar no Templo vêm no C2.
 */
export class Companion {
  readonly heroClass: HeroClassId;
  x: number;
  y: number;
  faceX = 1;
  faceY = 0;
  /** Cresce enquanto ele anda (o desenho usa para o balanço dos passos) e quanto ele andou neste passo (0 ou 1). */
  walkTime = 0;
  moving = 0;
  /** Segundos que faltam do golpe em andamento (o desenho usa para a pose de atacar). */
  attackTime = 0;
  /** O id do alvo atual, para a tela e os testes. */
  targetId: string | null = null;
  /** A vida do companheiro e o máximo do nível (ADR 0143). Caído (`down`), ele some do jogo até voltar. */
  hp: number;
  maxHp: number;
  down = false;
  /** Segundos de espera até o próximo golpe que ele leva, desde o último golpe, e há quanto tempo está caído. */
  private hurtCooldown = 0;
  private sinceHurt = Infinity;
  private downTime = 0;
  /** A ordem do jogador (ADR 0142): `follow` (padrão) ou `wait` (fica onde está e só luta contra o que chega ao alcance dele). */
  order: CompanionOrder = "follow";
  private cooldown = 0;
  private retarget = 0;
  private stuck = 0;
  private level = 0;
  private cached: CompanionProfile;

  constructor(heroClass: HeroClassId, x: number, y: number, level = 1) {
    this.heroClass = heroClass; this.x = x; this.y = y; this.level = level;
    this.cached = companionProfile(heroClass, level);
    this.maxHp = companionMaxHp(heroClass, level); this.hp = this.maxHp;
  }
  /** A arma e os números dele neste nível. */
  get profile(): CompanionProfile { return this.cached; }

  /** Põe o companheiro junto do herói, no ponto livre mais perto (ou em cima dele, se não houver). */
  private snapTo(world: Pick<CompanionWorld, "hero" | "collision">): void {
    const spot = freeSpotNear((x, y) => world.collision.canMove(x, y), world.hero.x + 28, world.hero.y + 12, 96) ?? { x: world.hero.x, y: world.hero.y };
    this.x = spot.x; this.y = spot.y; this.stuck = 0;
  }
  /**
   * O herói mudou de lugar (entrou numa caverna, trocou de andar, voltou à superfície): o companheiro chega junto dele, no ponto livre mais perto, sem alvo nem golpe
   * em andamento (o alvo era de outro lugar). ADR 0141.
   */
  joinHero(hero: { readonly x: number; readonly y: number }, collision: CollisionMap): void {
    this.snapTo({ hero, collision });
    this.targetId = null; this.retarget = 0; this.attackTime = 0; this.moving = 0;
  }
  /** Volta ao jogo inteiro, junto do herói (o herói renasceu no Templo, ou ele descansou em lugar seguro). */
  revive(hero: { readonly x: number; readonly y: number }, collision: CollisionMap): void {
    this.hp = this.maxHp; this.down = false; this.downTime = 0; this.hurtCooldown = 0; this.sinceHurt = Infinity;
    this.joinHero(hero, collision);
  }
  /** O golpe de contato mais forte entre os monstros colados nele (e à vista); o intervalo entre golpes é `COMPANION_HURT_INTERVAL`. Se zera a vida, ele cai. */
  private takeContact(monsters: ReadonlyMap<string, CompanionMonster>, collision: CollisionMap): void {
    if (this.hurtCooldown > 0) return;
    let power = 0;
    for (const mob of monsters.values()) {
      const strike = mob.contactPower ?? 0;
      if (!(mob.hp > 0) || strike <= power) continue;
      if (Math.hypot(mob.x - this.x, mob.y - this.y) <= COMPANION_CONTACT_RANGE && clearPath(this, mob, collision)) power = strike;
    }
    if (power <= 0) return;
    this.hp = Math.max(0, this.hp - power);
    this.hurtCooldown = COMPANION_HURT_INTERVAL; this.sinceHurt = 0;
    if (this.hp <= 0) this.fall();
  }
  private fall(): void {
    this.down = true; this.downTime = 0; this.targetId = null; this.attackTime = 0; this.moving = 0;
  }
  private face(dx: number, dy: number): void {
    const length = Math.hypot(dx, dy);
    if (length > 1e-6) { this.faceX = dx / length; this.faceY = dy / length; }
  }

  /** Um passo da simulação. `onKill` é chamado com o monstro que o companheiro derrubou (o mundo dá o saque e a experiência ao herói). */
  update(rawDt: number, world: CompanionWorld, onKill: (mob: CompanionMonster) => void): void {
    if (!Number.isFinite(rawDt) || rawDt <= 0) return;
    const dt = Math.min(rawDt, MAX_STEP);
    if (world.level !== this.level) {
      // subir de nível aumenta a vida máxima e dá a diferença de vida (caído, continua caído)
      const before = this.maxHp;
      this.level = world.level; this.cached = companionProfile(this.heroClass, world.level);
      this.maxHp = companionMaxHp(this.heroClass, world.level);
      if (!this.down) this.hp = Math.min(this.maxHp, this.hp + Math.max(0, this.maxHp - before));
    }
    if (this.down) {
      // caído, ele não faz nada; com o herói num lugar seguro, volta depois de alguns segundos, inteiro
      this.downTime = world.safeZone ? this.downTime + dt : 0;
      if (this.downTime >= COMPANION_REVIVE_SECONDS) this.revive(world.hero, world.collision);
      return;
    }
    this.hurtCooldown = Math.max(0, this.hurtCooldown - dt);
    this.sinceHurt += dt;
    if (!world.safeZone) this.takeContact(world.monsters, world.collision);
    if (this.down) return;
    if (this.sinceHurt >= COMPANION_REGEN_DELAY && this.hp < this.maxHp) this.hp = Math.min(this.maxHp, this.hp + this.maxHp * COMPANION_REGEN_PERCENT_PER_SECOND / 100 * dt);
    const profile = this.cached;
    this.attackTime = Math.max(0, this.attackTime - dt);
    this.cooldown = Math.max(0, this.cooldown - dt);
    this.retarget -= dt;
    const heroDistance = Math.hypot(world.hero.x - this.x, world.hero.y - this.y);
    const waiting = this.order === "wait";
    // esperando, ele não corre atrás do herói nem reaparece perto dele; só um corpo quebrado (coordenada inválida) é recolocado
    if ((!waiting && heroDistance > COMPANION_TELEPORT_DISTANCE) || !Number.isFinite(this.x) || !Number.isFinite(this.y)) this.snapTo(world);

    // 1) o alvo: reconsiderado de vez em quando, e na hora se o atual caiu
    const current = this.targetId === null ? undefined : world.monsters.get(this.targetId);
    if (world.safeZone) this.targetId = null;
    else if (this.retarget <= 0 || !current || !(current.hp > 0)) {
      this.retarget = RETARGET_SECONDS;
      // esperando, o "em volta" é ele mesmo (o herói pode estar longe) e o alvo marcado pelo herói não o puxa
      this.targetId = chooseTarget(waiting ? this : world.hero, this, world.monsters.values(), waiting ? null : world.preferredTargetId, this.targetId);
    }
    const target = this.targetId === null ? undefined : world.monsters.get(this.targetId);

    // 2) o movimento: perseguir o alvo até o alcance, ou seguir o herói
    const before = { x: this.x, y: this.y };
    let toX = 0, toY = 0, wantsToMove = false;
    if (target) {
      const dx = target.x - this.x, dy = target.y - this.y, d = Math.hypot(dx, dy);
      const hold = profile.ranged ? profile.reach * 0.8 : profile.reach * 0.75;
      const blocked = profile.ranged && !clearPath(this, target, world.collision);
      if (!waiting && (d > hold || blocked)) { toX = dx / (d || 1); toY = dy / (d || 1); wantsToMove = d > 4; }
      this.face(dx, dy);
    } else {
      const dx = world.hero.x - this.x, dy = world.hero.y - this.y, d = Math.hypot(dx, dy);
      const limit = this.moving > 0 ? COMPANION_FOLLOW_STOP : COMPANION_FOLLOW_START;
      if (!waiting && d > limit) { toX = dx / d; toY = dy / d; wantsToMove = true; this.face(dx, dy); }
    }
    if (wantsToMove) {
      // quanto mais longe do herói, mais depressa (para acompanhar a montaria)
      const catchUp = 1 + Math.min(1.5, Math.max(0, heroDistance - 96) / 128);
      const step = COMPANION_SPEED * catchUp * (world.collision.speedAt?.(this.x, this.y) ?? 1) * dt;
      moveBody(this, toX * step, toY * step, world.collision);
    }
    const moved = Math.hypot(this.x - before.x, this.y - before.y);
    this.moving = moved > 0.01 ? 1 : 0;
    if (this.moving) this.walkTime += dt;
    // preso (sem sair do lugar e longe do herói) por tempo demais: reaparece junto dele
    if (wantsToMove && moved < 0.01 && heroDistance > COMPANION_FOLLOW_START * 1.5) { this.stuck += dt; if (this.stuck >= COMPANION_STUCK_SECONDS) this.snapTo(world); }
    else this.stuck = 0;

    // 3) o golpe: no alcance, com o caminho livre e a espera cumprida
    if (target && this.cooldown <= 0 && Math.hypot(target.x - this.x, target.y - this.y) <= profile.reach && clearPath(this, target, world.collision)) {
      this.face(target.x - this.x, target.y - this.y);
      this.attackTime = ATTACK_DURATION;
      this.cooldown = profile.interval;
      target.takeHit(this.x, this.y, Math.max(1, profile.damage - target.defense));
      if (!(target.hp > 0)) { this.targetId = null; onKill(target); }
    }
  }
}
