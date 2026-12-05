import type { RegionalCreatureKind } from "../actors/CreatureCatalog.ts";
import { renderSandBeetle } from "./creatures/south/beetles/sandBeetle.ts";
import { renderBasaltGolemCreature } from "./creatures/west/golems/basaltGolem.ts";
import { renderCliffDraconidCreature } from "./creatures/west/draconids/cliffDraconid.ts";
import { renderMireHydraCreature } from "./creatures/south/hydras/mireHydra.ts";
import { renderDuneScorpionCreature } from "./creatures/south/scorpions/duneScorpion.ts";
import { renderSolarScarabCreature } from "./creatures/south/beetles/solarScarab.ts";
import { renderBorealYetiCreature } from "./creatures/north/yetis/borealYeti.ts";
import { renderSnowHareCreature } from "./creatures/north/hares/snowHare.ts";
import { renderArcticFoxCreature } from "./creatures/north/foxes/arcticFox.ts";
import { renderEskimoHunterCreature } from "./creatures/north/eskimos/eskimoHunter.ts";
import { renderEskimoShamanCreature } from "./creatures/north/eskimos/eskimoShaman.ts";
import { renderSnowBarbarianCreature } from "./creatures/north/barbarians/snowBarbarian.ts";
import { renderSnowBerserkerCreature } from "./creatures/north/barbarians/snowBerserker.ts";
import { renderSnowArcherCreature } from "./creatures/north/barbarians/snowArcher.ts";
import { renderSnowGolemCreature } from "./creatures/north/golems/snowGolem.ts";
import { renderIceTrollCreature } from "./creatures/north/trolls/iceTroll.ts";
import { renderMountainGhostCreature } from "./creatures/north/ghosts/mountainGhost.ts";
import { renderMistSpecterCreature } from "./creatures/north/specters/mistSpecter.ts";
import { renderFrozenKnightCreature } from "./creatures/north/knights/frozenKnight.ts";
import { renderIceGiantCreature } from "./creatures/north/giants/iceGiant.ts";
import { renderIceDragonCreature } from "./creatures/north/dragons/iceDragon.ts";
import { renderIceElementalCreature } from "./creatures/north/elementals/iceElemental.ts";
import { renderBlizzardCrowCreature } from "./creatures/north/crows/blizzardCrow.ts";
import { renderBrutalWalrusCreature } from "./creatures/north/walruses/brutalWalrus.ts";
import { renderLeopardSealCreature } from "./creatures/north/seals/leopardSeal.ts";
import { renderGlacialWolfCreature } from "./creatures/north/wolves/glacialWolf.ts";
import { renderFrostSpiritCreature } from "./creatures/north/spirits/frostSpirit.ts";
import { renderCoralCrabCreature } from "./creatures/east/crabs/coralCrab.ts";
import { renderStormSerpentCreature } from "./creatures/east/serpents/stormSerpent.ts";
import { renderSummitGriffinCreature } from "./creatures/west/griffins/summitGriffin.ts";
import { renderMagmaSalamanderCreature } from "./creatures/west/salamanders/magmaSalamander.ts";
import { renderRottenMarshEntCreature } from "./creatures/south/ents/rottenMarshEnt.ts";
import { renderPoisonScoutToadCreature } from "./creatures/south/toads/poisonScoutToad.ts";
import { renderCarrionSandwormCreature } from "./creatures/south/worms/carrionSandworm.ts";
import { renderTundraMammothCreature } from "./creatures/north/mammoths/tundraMammoth.ts";
import { renderFrostBansheeCreature } from "./creatures/north/banshees/frostBanshee.ts";
import { renderRunicPolarBearCreature } from "./creatures/north/bears/runicPolarBear.ts";
import { renderAbyssalOctopusCreature } from "./creatures/east/octopuses/abyssalOctopus.ts";
import { renderTideHunterTritonCreature } from "./creatures/east/tritons/tideHunterTriton.ts";
import { renderDuneRatCreature } from "./creatures/south/rats/duneRat.ts";
import { renderSandGoblinCreature } from "./creatures/south/goblins/sandGoblin.ts";
import { renderDesertOrcCreature } from "./creatures/south/orcs/desertOrc.ts";
import { renderClayTrollCreature } from "./creatures/south/trolls/clayTroll.ts";
import { renderDuneScoutCreature } from "./creatures/south/smallfolk/duneScout.ts";
import { renderOasisElfCreature } from "./creatures/south/elves/oasisElf.ts";
import { renderMirageImpCreature } from "./creatures/south/demons/mirageImp.ts";
import { renderHornedViperCreature } from "./creatures/south/snakes/hornedViper.ts";
import { renderCarrionVultureCreature } from "./creatures/south/vultures/carrionVulture.ts";
import { renderCactusSproutCreature } from "./creatures/south/plants/cactusSprout.ts";
import { renderGiantRatCreature } from "./creatures/center/rats/giantRat.ts";
import { renderCaveBatCreature } from "./creatures/center/bats/caveBat.ts";
import { renderRootSpiderCreature } from "./creatures/center/spiders/rootSpider.ts";
import { renderMossSlimeCreature } from "./creatures/center/slimes/mossSlime.ts";
import { renderVineSnakeCreature } from "./creatures/center/snakes/vineSnake.ts";
import { renderRootBeetleCreature } from "./creatures/center/beetles/rootBeetle.ts";
import { renderWildBoarCreature } from "./creatures/center/boars/wildBoar.ts";
import { renderGrayWolfCreature } from "./creatures/center/wolves/grayWolf.ts";
import { renderWalkingMushroomCreature } from "./creatures/center/mushrooms/walkingMushroom.ts";
import { renderLivingRootCreature } from "./creatures/center/roots/livingRoot.ts";
import { renderElderCaveEntCreature } from "./creatures/center/ents/elderCaveEnt.ts";
import { stepTime, stepVisual, stepStagger } from "./lighting/visualKey.ts";
/** Dados visuais de leitura: renderização não aplica dano ou loot. */
export interface RegionalCreatureVisual {
 readonly kind:RegionalCreatureKind;
 readonly hp:number;
 readonly id?:string;
 readonly hurtTime?:number;
 readonly casting?:number;
 readonly motionPhase?:number;
 readonly moving?:number;
 /** Para que lado a criatura olha (-1 esquerda, 1 direita); as espécies de perfil são espelhadas quando olham para o lado contrário ao do desenho. */
 readonly facing?:number;
 /** Vista de quem anda: -1 de costas, 0 de lado, 1 de frente (só as espécies de sprite 3D leem; ADR 0224). */
 readonly vertical?:number;
 /** Opacidade de 0 a 1 (só desenho): o Fantasma da Montanha esmaece e volta (ADR 0217); ausente = opaco. */
 readonly fade?:number;
}
type CreatureRenderer=(ctx:CanvasRenderingContext2D,creature:RegionalCreatureVisual,
 sx:number,sy:number,time:number)=>void;
/** Delegação tipada; arte e paletas moram apenas na pasta da espécie. */
const CREATURE_RENDERERS:Readonly<Record<RegionalCreatureKind,CreatureRenderer>> = {
  "basalt-golem":renderBasaltGolemCreature,
  "cliff-draconid":renderCliffDraconidCreature,
  "mire-hydra":renderMireHydraCreature,
  "dune-scorpion":renderDuneScorpionCreature,
  "solar-scarab":renderSolarScarabCreature,
  "boreal-yeti":renderBorealYetiCreature,
  "glacial-wolf":renderGlacialWolfCreature,
  "frost-spirit":renderFrostSpiritCreature,
  "coral-crab":renderCoralCrabCreature,
  "storm-serpent":renderStormSerpentCreature,
  "summit-griffin":renderSummitGriffinCreature,
  "magma-salamander":renderMagmaSalamanderCreature,
  "rotten-marsh-ent":renderRottenMarshEntCreature,
  "poison-scout-toad":renderPoisonScoutToadCreature,
  "carrion-sandworm":renderCarrionSandwormCreature,
  "tundra-mammoth":renderTundraMammothCreature,
  "frost-banshee":renderFrostBansheeCreature,
  "runic-polar-bear":renderRunicPolarBearCreature,
  "abyssal-octopus":renderAbyssalOctopusCreature,
  "tide-hunter-triton":renderTideHunterTritonCreature,
  "dune-rat":renderDuneRatCreature,
  "sand-goblin":renderSandGoblinCreature,
  "desert-orc":renderDesertOrcCreature,
  "clay-troll":renderClayTrollCreature,
  "dune-scout":renderDuneScoutCreature,
  "oasis-elf":renderOasisElfCreature,
  "mirage-imp":renderMirageImpCreature,
  "horned-viper":renderHornedViperCreature,
  "carrion-vulture":renderCarrionVultureCreature,
  "cactus-sprout":renderCactusSproutCreature,
  "sand-beetle":renderSandBeetle,
  "giant-rat":renderGiantRatCreature,
  "cave-bat":renderCaveBatCreature,
  "root-spider":renderRootSpiderCreature,
  "moss-slime":renderMossSlimeCreature,
  "vine-snake":renderVineSnakeCreature,
  "root-beetle":renderRootBeetleCreature,
  "wild-boar":renderWildBoarCreature,
  "gray-wolf":renderGrayWolfCreature,
  "walking-mushroom":renderWalkingMushroomCreature,
  "living-root":renderLivingRootCreature,
  "elder-cave-ent":renderElderCaveEntCreature,
  "snow-hare":renderSnowHareCreature,
  "arctic-fox":renderArcticFoxCreature,
  "blizzard-crow":renderBlizzardCrowCreature,
  "eskimo-hunter":renderEskimoHunterCreature,
  "eskimo-shaman":renderEskimoShamanCreature,
  "snow-barbarian":renderSnowBarbarianCreature,
  "snow-berserker":renderSnowBerserkerCreature,
  "snow-archer":renderSnowArcherCreature,
  "snow-golem":renderSnowGolemCreature,
  "ice-troll":renderIceTrollCreature,
  "ice-elemental":renderIceElementalCreature,
  "mountain-ghost":renderMountainGhostCreature,
  "mist-specter":renderMistSpecterCreature,
  "frozen-knight":renderFrozenKnightCreature,
  "ice-giant":renderIceGiantCreature,
  "ice-dragon":renderIceDragonCreature,
  "brutal-walrus":renderBrutalWalrusCreature,
  "leopard-seal":renderLeopardSealCreature,
};
export function renderRegionalCreature(ctx:CanvasRenderingContext2D,
 creature:RegionalCreatureVisual,sx:number,sy:number,time=0):void {
 // O estado visual entra em degraus (10 quadros por segundo, oito posições de passada): é o que deixa a luz comum guardar e reaproveitar quadros.
 const fade=typeof creature.fade==="number"&&Number.isFinite(creature.fade)?Math.min(1,Math.max(0,creature.fade)):1;
 if(fade<1){ctx.save();ctx.globalAlpha*=fade;}
 CREATURE_RENDERERS[creature.kind](ctx,stepVisual(creature),sx,sy,stepTime(time+stepStagger(creature)));
 if(fade<1)ctx.restore();
}
