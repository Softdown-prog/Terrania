import { mageV03Kit } from "../../render/hero/sprites/mageV03.ts";
import { applyCaveGathering, applyCaveVictories } from "../../engine/rooms/CaveRewards.ts";
import { collectDrops } from "../../engine/character/loot.ts";
import type { CaveRoom } from "../../engine/rooms/CaveRoom.ts";
import { nearbyStairsMove, reachedStairsMove } from "../../engine/rooms/caveStairs.ts";
import { TILE_SIZE } from "../../world/terrain.ts";
import { NO_AMMO_MESSAGE } from "../messages/noAmmo.ts";
import { NO_MANA_MESSAGE } from "../messages/noMana.ts";
import type { Frame, ModeHost } from "./types.ts";
import { heroClassLook } from "../heroLook.ts";
import { companionView } from "../../render/companion/companionView.ts";

/** Um quadro na caverna: `true` = terminou aqui; `false` = o herói saiu (escada ou queda) e a superfície ainda roda NESTE quadro. */
export function tickCave(host: ModeHost, cave: CaveRoom, frame: Frame): boolean {
  const { dt, paused, movement, attack, manualActive } = frame;
  const { timers } = host;
  timers.accumulator=0;
  if (!paused && dt > 0) {
    const focused = host.travel.combat.targetId;
    const profile = host.sim.combatProfile;
    const classicStrike = host.travel.combat.tick(dt,cave.player,cave.monsters,
      cave.collision,profile.interval,profile.weapon,profile.ranged);
    // Ao alcance e sem mana: a magia não sai e a tela avisa uma vez (ADR 0069).
    const blocked = host.travel.combat.takeBlocked();
    if (blocked) host.hud.setTravelNotice(blocked === "no-ammo" ? NO_AMMO_MESSAGE : NO_MANA_MESSAGE);
    const follow = host.travel.autoFollow && !manualActive && host.travel.navigator.target === null;
    const caveMovement = follow
      ? host.travel.pursuit.direction(dt,cave.player,focused,cave.monsters,cave.collision,false,null,profile.followStop)
      : movement;
    // Os pontos de coleta só dão o que cabe na bolsa; a pergunta vale já neste quadro, antes de a caverna andar (ADR 0105).
    cave.canGather = item => host.sim.inventory.canAddMaterial(item);
    cave.update(dt,caveMovement,attack || classicStrike,
      host.sim.inventory.loadout.equipped,host.sim.inventory.defense,
      // O alvo do golpe vai em TODOS os quadros, como na superfície: a magia sai depois do preparo, em outro quadro que o do pedido.
      host.travel.combat.strikeTargetId,
      host.sim.usesMana ? { staff: host.sim.equippedCaster, spend: cost => host.sim.spendMana(cost), gain: amount => host.sim.gainMana(amount), damagePercent: host.sim.gearBonus.damage } : undefined,
      // O Arqueiro atira o arco e gasta as flechas da aljava (ADR 0111).
      host.sim.heroClass === "archer" ? { bow: host.sim.equippedBow, arrow: host.sim.inventory.quiver.equipped, spend: arrows => host.sim.inventory.spendArrows(arrows) } : undefined);
    host.input.acknowledgeMovement();
    host.sim.advanceClock(dt); // o tempo de volta dos monstros também anda dentro da masmorra (ADR 0029)
    // A magia do Mago também se vê na caverna: o projétil voa e o estouro mostra o dano (ADR 0070).
    // O golpe, o dano nos monstros e o dano no herói têm o mesmo retorno visual da superfície: faíscas, números e tremor de tela (ADR 0178). Isto também anda a magia.
    const feedback = host.effects.update(paused ? 0 : dt, cave.player, [...cave.monsters.values()],
      host.sim.heroClass === "mage" && cave.player.hurtTime <= 0 && cave.player.hp > 0 &&
      host.sim.equippedCaster === "apprentice" && mageV03Kit(host.sim.inventory.gear, host.sim.equippedCaster));
    if (feedback.hit) host.camera.shake(0.25);
    if (feedback.hurt) host.camera.shake(0.65);
    // O que as criaturas derrubadas deixam no chão da caverna é recolhido ao chegar perto, como na superfície (ADR 0084).
    const changed = applyCaveVictories(host.sim, cave);
    // O que foi colhido vai para a bolsa e a tela avisa (ADR 0105).
    const gathered = applyCaveGathering(host.sim, cave);
    if (gathered.length) { host.hud.setTravelNotice(`Você colheu: ${gathered.join(", ")}.`); host.updateHud(); }
    cave.respawnTick(dt, () => host.sim.expireDefeats()); // quem já pode voltar reaparece no lugar onde nasceu, com o herói longe (ADR 0029)
    const collected = collectDrops(cave.drops, cave.player, host.sim.inventory);
    if(changed || collected || gathered.length)host.save();
  }
  const stairs=reachedStairsMove(cave);
  if(cave.player.hp<=0){
    host.leaveCave();
    host.sim.player.hp=0;
    host.save();
    host.hud.setTravelNotice("Você tombou na caverna. Renasça para continuar.");
  } else if(stairs==="leave"){
    host.leaveCave();
  } else if(stairs!==null){
    // Pisar na escada troca de andar; o quadro termina aqui e o novo andar aparece no próximo.
    host.changeCaveFloor(stairs);
    return true;
  } else {
    timers.saveClock += dt;
    if(timers.saveClock>12){timers.saveClock=0;host.save();}
    host.updateHud();
    host.hud.setCave({floor:cave.floor,floorIndex:cave.floorIndex,floorCount:cave.floorCount,
      floorName:cave.floorName,tileX:Math.floor(cave.player.x/TILE_SIZE),tileY:Math.floor(cave.player.y/TILE_SIZE)});
    host.hud.setNearbyAction(nearbyStairsMove(cave));
    if(timers.battleClock>=0.2){
      timers.battleClock=0;
      host.hud.setBattleCreatures(host.hudBattleRows(),host.travel.combat.targetId);
      host.hud.setCombatTarget(host.travel.combat.label(cave.monsters));
    }
    host.scene.renderCave(cave,host.camera.zoom,timers.clock,host.travel.navigator.target,
      host.sim.inventory.gear,host.sim.inventory.loadout.equipped,
      heroClassLook(host.sim),host.effects,
      host.sim.companion && !host.sim.companion.down ? companionView(host.sim.companion) : undefined,
      host.travel.combat.targetId);
    return true;
  }
  return false;
}
