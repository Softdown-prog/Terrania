import { renderBasaltGolemCreature } from "../../src/render/creatures/west/golems/basaltGolem.ts";
import { renderCliffDraconidCreature } from "../../src/render/creatures/west/draconids/cliffDraconid.ts";
import { renderMireHydraCreature } from "../../src/render/creatures/south/hydras/mireHydra.ts";
import { renderDuneScorpionCreature } from "../../src/render/creatures/south/scorpions/duneScorpion.ts";
import { renderSolarScarabCreature } from "../../src/render/creatures/south/beetles/solarScarab.ts";
import { renderBorealYetiCreature, drawBorealYeti, CREATURE_PALETTE as BOREAL_YETI_PALETTE } from "../../src/render/creatures/north/yetis/borealYeti.ts";
import { renderGlacialWolfCreature, drawGlacialWolf, CREATURE_PALETTE as GLACIAL_WOLF_PALETTE } from "../../src/render/creatures/north/wolves/glacialWolf.ts";
import { renderFrostSpiritCreature, drawFrostSpirit, CREATURE_PALETTE as FROST_SPIRIT_PALETTE } from "../../src/render/creatures/north/spirits/frostSpirit.ts";
import { renderCoralCrabCreature } from "../../src/render/creatures/east/crabs/coralCrab.ts";
import { renderStormSerpentCreature } from "../../src/render/creatures/east/serpents/stormSerpent.ts";
import { renderSummitGriffinCreature } from "../../src/render/creatures/west/griffins/summitGriffin.ts";
import { renderMagmaSalamanderCreature } from "../../src/render/creatures/west/salamanders/magmaSalamander.ts";
import { renderRottenMarshEntCreature } from "../../src/render/creatures/south/ents/rottenMarshEnt.ts";
import { renderPoisonScoutToadCreature } from "../../src/render/creatures/south/toads/poisonScoutToad.ts";
import { renderCarrionSandwormCreature } from "../../src/render/creatures/south/worms/carrionSandworm.ts";
import { renderTundraMammothCreature, drawTundraMammoth, CREATURE_PALETTE as TUNDRA_MAMMOTH_PALETTE } from "../../src/render/creatures/north/mammoths/tundraMammoth.ts";
import { renderFrostBansheeCreature, drawFrostBanshee, CREATURE_PALETTE as FROST_BANSHEE_PALETTE } from "../../src/render/creatures/north/banshees/frostBanshee.ts";
import { renderRunicPolarBearCreature, drawRunicPolarBear, CREATURE_PALETTE as RUNIC_POLAR_BEAR_PALETTE } from "../../src/render/creatures/north/bears/runicPolarBear.ts";
import { renderAbyssalOctopusCreature } from "../../src/render/creatures/east/octopuses/abyssalOctopus.ts";
import { renderTideHunterTritonCreature } from "../../src/render/creatures/east/tritons/tideHunterTriton.ts";
import { renderMossSlimeCreature, drawMossSlime, CREATURE_PALETTE as MOSS_SLIME_PALETTE } from "../../src/render/creatures/center/slimes/mossSlime.ts";
import { renderVineSnakeCreature, drawVineSnake, CREATURE_PALETTE as VINE_SNAKE_PALETTE } from "../../src/render/creatures/center/snakes/vineSnake.ts";
import { renderRootBeetleCreature, drawRootBeetle, CREATURE_PALETTE as ROOT_BEETLE_PALETTE } from "../../src/render/creatures/center/beetles/rootBeetle.ts";
import { drawApple, drawAppleTreeFruit } from "../../src/render/props/appleFruit.ts";
import { drawLeg, legPose, type LegSpec } from "../../src/render/creatures/shared/anatomy/limbs.ts";
import { furAlong, furFlow } from "../../src/render/creatures/shared/anatomy/fur.ts";
import { CREATURE_PALETTE as WOLF_FUR_PALETTE } from "../../src/render/creatures/center/wolves/grayWolf.ts";
import { CREATURE_PALETTE as BOAR_FUR_PALETTE } from "../../src/render/creatures/center/boars/wildBoar.ts";
import { CREATURE_PALETTE as RAT_FUR_PALETTE } from "../../src/render/creatures/center/rats/giantRat.ts";
import { drawTorso, torsoPath } from "../../src/render/creatures/shared/anatomy/torso.ts";
import { drawNeck, drawMane, type NeckSpec } from "../../src/render/creatures/mounts/neck.ts";
import { drawEquineHead } from "../../src/render/creatures/mounts/equineHead.ts";
import { drawSaddle } from "../../src/render/creatures/mounts/saddle.ts";
import { drawQuadruped } from "../../src/render/creatures/shared/anatomy/quadruped.ts";
import { WARHORSE_BODY } from "../../src/render/creatures/mounts/warhorse.ts";
import { drawWarhorseFront, drawWarhorseRear } from "../../src/render/creatures/mounts/warhorseAxial.ts";
import { drawWarhorseFrontQuarter, drawWarhorseRearQuarter, WARHORSE_QUARTER } from "../../src/render/creatures/mounts/warhorseDiagonal.ts";
import { drawLionFrontQuarter, drawLionRearQuarter } from "../../src/render/creatures/mounts/fireLionDiagonal.ts";
import { drawElkFrontQuarter, drawElkRearQuarter } from "../../src/render/creatures/mounts/imperialElkDiagonal.ts";
import { drawUnicornFrontQuarter, drawUnicornRearQuarter } from "../../src/render/creatures/mounts/silverUnicornDiagonal.ts";
import { drawGoatFrontQuarter, drawGoatRearQuarter } from "../../src/render/creatures/mounts/mountainGoatDiagonal.ts";
import { drawBearFrontQuarter, drawBearRearQuarter } from "../../src/render/creatures/mounts/cavernBearDiagonal.ts";
import { drawGriffinFrontQuarter, drawGriffinRearQuarter } from "../../src/render/creatures/mounts/darkGriffinDiagonal.ts";
import { drawBasiliskFrontQuarter, drawBasiliskRearQuarter } from "../../src/render/creatures/mounts/sandBasiliskDiagonal.ts";
import { drawBeetleFrontQuarter, drawBeetleRearQuarter } from "../../src/render/creatures/mounts/cargoBeetleDiagonal.ts";
import { drawHippocampusFrontQuarter, drawHippocampusRearQuarter } from "../../src/render/creatures/mounts/tidalHippocampusDiagonal.ts";
import { drawQuarterBody } from "../../src/render/creatures/shared/anatomy/quarter.ts";
import { drawBearFront, drawBearRear } from "../../src/render/creatures/mounts/cavernBearAxial.ts";
import { drawGoatFront, drawGoatRear } from "../../src/render/creatures/mounts/mountainGoatAxial.ts";
import { drawGriffinFront, drawGriffinRear } from "../../src/render/creatures/mounts/darkGriffinAxial.ts";
import { drawHippocampusFront, drawHippocampusRear } from "../../src/render/creatures/mounts/tidalHippocampusAxial.ts";
import { drawTidalHippocampusLayers } from "../../src/render/creatures/mounts/tidalHippocampus.ts";
import { drawBeetleFront, drawBeetleRear } from "../../src/render/creatures/mounts/cargoBeetleAxial.ts";
import { drawBasiliskFront, drawBasiliskRear } from "../../src/render/creatures/mounts/sandBasiliskAxial.ts";
import { drawElkFront, drawElkRear } from "../../src/render/creatures/mounts/imperialElkAxial.ts";
import { drawUnicornFront, drawUnicornRear } from "../../src/render/creatures/mounts/silverUnicornAxial.ts";
import { equineFront, equineRear } from "../../src/render/creatures/mounts/warhorseAxial.ts";
import { drawLionFront, drawLionRear } from "../../src/render/creatures/mounts/fireLionAxial.ts";
import { axialBlob, axialMuscle, drawAxialLeg } from "../../src/render/creatures/shared/anatomy/axial.ts";
import { PALETTES as MOUNT_PALETTES } from "../../src/render/creatures/mounts/geometry.ts";
import { renderWildBoarCreature, drawWildBoar, CREATURE_PALETTE as WILD_BOAR_PALETTE } from "../../src/render/creatures/center/boars/wildBoar.ts";
import { renderGrayWolfCreature, drawGrayWolf, CREATURE_PALETTE as GRAY_WOLF_PALETTE } from "../../src/render/creatures/center/wolves/grayWolf.ts";
import { renderSnowHareCreature, drawSnowHare, CREATURE_PALETTE as SNOW_HARE_PALETTE } from "../../src/render/creatures/north/hares/snowHare.ts";
import { renderArcticFoxCreature, drawArcticFox, CREATURE_PALETTE as ARCTIC_FOX_PALETTE } from "../../src/render/creatures/north/foxes/arcticFox.ts";
import { renderBlizzardCrowCreature, drawBlizzardCrow, CREATURE_PALETTE as BLIZZARD_CROW_PALETTE } from "../../src/render/creatures/north/crows/blizzardCrow.ts";
import { renderBrutalWalrusCreature, drawBrutalWalrus, CREATURE_PALETTE as BRUTAL_WALRUS_PALETTE } from "../../src/render/creatures/north/walruses/brutalWalrus.ts";
import { renderEskimoHunterCreature, drawEskimoHunter, CREATURE_PALETTE as ESKIMO_HUNTER_PALETTE } from "../../src/render/creatures/north/eskimos/eskimoHunter.ts";
import { renderSnowBerserkerCreature, drawSnowBerserker, CREATURE_PALETTE as SNOW_BERSERKER_PALETTE } from "../../src/render/creatures/north/barbarians/snowBerserker.ts";
import { renderSnowGolemCreature, drawSnowGolem, CREATURE_PALETTE as SNOW_GOLEM_PALETTE } from "../../src/render/creatures/north/golems/snowGolem.ts";
import { renderIceTrollCreature, drawIceTroll, CREATURE_PALETTE as ICE_TROLL_PALETTE } from "../../src/render/creatures/north/trolls/iceTroll.ts";
import { renderIceDragonCreature, drawIceDragon, CREATURE_PALETTE as ICE_DRAGON_PALETTE } from "../../src/render/creatures/north/dragons/iceDragon.ts";
import { renderIceGiantCreature, drawIceGiant, CREATURE_PALETTE as ICE_GIANT_PALETTE } from "../../src/render/creatures/north/giants/iceGiant.ts";
import { renderFrozenKnightCreature, drawFrozenKnight, CREATURE_PALETTE as FROZEN_KNIGHT_PALETTE } from "../../src/render/creatures/north/knights/frozenKnight.ts";
import { renderMistSpecterCreature, drawMistSpecter, CREATURE_PALETTE as MIST_SPECTER_PALETTE } from "../../src/render/creatures/north/specters/mistSpecter.ts";
import { renderMountainGhostCreature, drawMountainGhost, CREATURE_PALETTE as MOUNTAIN_GHOST_PALETTE } from "../../src/render/creatures/north/ghosts/mountainGhost.ts";
import { renderIceElementalCreature, drawIceElemental, CREATURE_PALETTE as ICE_ELEMENTAL_PALETTE } from "../../src/render/creatures/north/elementals/iceElemental.ts";
import { renderSnowArcherCreature, drawSnowArcher, CREATURE_PALETTE as SNOW_ARCHER_PALETTE } from "../../src/render/creatures/north/barbarians/snowArcher.ts";
import { renderSnowBarbarianCreature, drawSnowBarbarian, CREATURE_PALETTE as SNOW_BARBARIAN_PALETTE } from "../../src/render/creatures/north/barbarians/snowBarbarian.ts";
import { renderEskimoShamanCreature, drawEskimoShaman, CREATURE_PALETTE as ESKIMO_SHAMAN_PALETTE } from "../../src/render/creatures/north/eskimos/eskimoShaman.ts";
import { renderLeopardSealCreature, drawLeopardSeal, CREATURE_PALETTE as LEOPARD_SEAL_PALETTE } from "../../src/render/creatures/north/seals/leopardSeal.ts";
import { renderWalkingMushroomCreature, drawWalkingMushroom, CREATURE_PALETTE as WALKING_MUSHROOM_PALETTE } from "../../src/render/creatures/center/mushrooms/walkingMushroom.ts";
import { renderRootedFeet } from "../../src/render/rootedFeet.ts";
import { renderHealGlow } from "../../src/render/healGlow.ts";
import { renderCompanionMarker } from "../../src/render/companion/companionMarker.ts";
import { renderLivingRootCreature, drawLivingRoot, CREATURE_PALETTE as LIVING_ROOT_PALETTE } from "../../src/render/creatures/center/roots/livingRoot.ts";
import { renderElderCaveEntCreature, drawElderCaveEnt, CREATURE_PALETTE as ELDER_CAVE_ENT_PALETTE } from "../../src/render/creatures/center/ents/elderCaveEnt.ts";
import { renderGiantRatCreature, drawGiantRat, CREATURE_PALETTE as GIANT_RAT_PALETTE } from "../../src/render/creatures/center/rats/giantRat.ts";
import { renderCaveBatCreature, drawCaveBat, CREATURE_PALETTE as CAVE_BAT_PALETTE } from "../../src/render/creatures/center/bats/caveBat.ts";
import { renderRootSpiderCreature, drawRootSpider, CREATURE_PALETTE as ROOT_SPIDER_PALETTE } from "../../src/render/creatures/center/spiders/rootSpider.ts";
import { renderDuneRatCreature } from "../../src/render/creatures/south/rats/duneRat.ts";
import { renderSandGoblinCreature } from "../../src/render/creatures/south/goblins/sandGoblin.ts";
import { renderDesertOrcCreature } from "../../src/render/creatures/south/orcs/desertOrc.ts";
import { renderClayTrollCreature } from "../../src/render/creatures/south/trolls/clayTroll.ts";
import { renderDuneScoutCreature } from "../../src/render/creatures/south/smallfolk/duneScout.ts";
import { renderOasisElfCreature } from "../../src/render/creatures/south/elves/oasisElf.ts";
import { renderMirageImpCreature } from "../../src/render/creatures/south/demons/mirageImp.ts";
import { renderHornedViperCreature } from "../../src/render/creatures/south/snakes/hornedViper.ts";
import { renderCarrionVultureCreature } from "../../src/render/creatures/south/vultures/carrionVulture.ts";
import { renderCactusSproutCreature } from "../../src/render/creatures/south/plants/cactusSprout.ts";
import { renderRegionalFrame } from "../../src/render/creatures/shared/regionalFrame.ts";
import { renderWave2Frame } from "../../src/render/creatures/shared/wave2Frame.ts";
import { renderWave3Frame } from "../../src/render/creatures/shared/wave3Frame.ts";
import { griffin } from "../../src/render/creatures/west/griffins/summitGriffin.ts";
import { rat } from "../../src/render/creatures/south/rats/duneRat.ts";
import { renderDuneRatDetail } from "../../src/render/creatures/south/rats/duneRat.ts";
import { renderSandGoblinDetail } from "../../src/render/creatures/south/goblins/sandGoblin.ts";
import { renderDesertOrcDetail } from "../../src/render/creatures/south/orcs/desertOrc.ts";
import { drawSandBasiliskHead, renderSandBasiliskDetail } from "../../src/render/creatures/mounts/sandBasilisk.ts";
import { drawCargoBeetleHead, renderCargoBeetleDetail } from "../../src/render/creatures/mounts/cargoBeetle.ts";
import { renderSandBeetle } from "../../src/render/creatures/south/beetles/sandBeetle.ts";
import { drawKnightSword } from "../../src/render/swords.ts";
import { WEAPON_IDS } from "../../src/engine/character/Weapons.ts";
import { renderWave3Creature } from "../../src/render/regionalWave3.ts";
import { renderWave2Creature } from "../../src/render/regionalWave2.ts";
/**
 * Registro das peças de arte procedural auditadas por tests/art-contract.test.ts.
 * Todo desenhador novo (`render*` ou `draw*` exportado em src/render) DEVE entrar aqui, com sua categoria.
 * Os pisos abaixo são ~80 % do pior caso das peças boas que já existem: mínimo de acabamento, não meta.
 */
import { renderRegionalCreature } from "../../src/render/regionalCreatures.ts";
import { renderMount, renderMountTracks, renderStableFence } from "../../src/render/mounts.ts";
import { MOUNTS, MOUNT_IDS } from "../../src/actors/MountCatalog.ts";
import { REGIONAL_CREATURE_KINDS, SECOND_WAVE_KINDS, SOUTH_COMMON_KINDS, CREATURE_CATALOG } from "../../src/actors/CreatureCatalog.ts";
import { renderHero, renderSlime } from "../../src/render/actors.ts";
import type { HeroDrawContext } from "../../src/render/hero/context.ts";
import { STAFF_IDS, STAVES } from "../../src/engine/character/Staves.ts";
import { drawMageStaff } from "../../src/render/staves.ts";
import { paintStaffShaft } from "../../src/render/staves/shaft.ts";
import { paintStaffMotif } from "../../src/render/staves/motif.ts";
import { paintFeatherMotif } from "../../src/render/staves/motifs/feather.ts";
import { paintStoneMotif } from "../../src/render/staves/motifs/stone.ts";
import { paintCoralMotif } from "../../src/render/staves/motifs/coral.ts";
import { paintEmberMotif } from "../../src/render/staves/motifs/ember.ts";
import { paintThornMotif } from "../../src/render/staves/motifs/thorn.ts";
import { paintCrystalMotif } from "../../src/render/staves/motifs/crystal.ts";
import { paintSunMotif } from "../../src/render/staves/motifs/sun.ts";
import { paintMoonMotif } from "../../src/render/staves/motifs/moon.ts";
import { paintCoilMotif } from "../../src/render/staves/motifs/coil.ts";
import { paintAstralMotif } from "../../src/render/staves/motifs/astral.ts";
import { drawArrowShot } from "../../src/render/arrows/arrow.ts";
import { drawBow } from "../../src/render/bows/bow.ts";
import { drawNockedArrow } from "../../src/render/bows/nock.ts";
import { drawArrowHit } from "../../src/render/arrows/hit.ts";
import { drawSpellBolt } from "../../src/render/spells/bolt.ts";
import { drawSpellBurst } from "../../src/render/spells/burst.ts";
import { paintStaffHead } from "../../src/render/staves/head.ts";
import { drawArcherHead } from "../../src/render/hero/archer/head.ts";
import { drawArcherQuiver } from "../../src/render/hero/archer/quiver.ts";
import { drawArcherTorso } from "../../src/render/hero/archer/torso.ts";
import { drawDruidHead } from "../../src/render/hero/druid/head.ts";
import { drawDruidTorso } from "../../src/render/hero/druid/torso.ts";
import { drawCrook } from "../../src/render/crooks/crook.ts";
import { drawWizardHat } from "../../src/render/hero/mage/hat.ts";
import { drawMageCloak } from "../../src/render/hero/mage/cloak.ts";
import { drawMageHead } from "../../src/render/hero/mage/head.ts";
import { drawMageRobe } from "../../src/render/hero/mage/robe.ts";
import { drawMageTorso } from "../../src/render/hero/mage/torso.ts";
import { drawMageBook } from "../../src/render/hero/mage/gear/book.ts";
import { drawMageRing } from "../../src/render/hero/mage/gear/ring.ts";
import { drawMagePendant } from "../../src/render/hero/mage/gear/pendant.ts";
import { BREEZE_THEME } from "../../src/render/hero/mage/sets/index.ts";
import { renderNpc } from "../../src/render/npcs.ts";
import { clearSceneryCache, renderScenery } from "../../src/render/scenery.ts";
import { renderBarrelReference } from "../../src/render/reference/barrelReference.ts";
import { paintRegionalLandmark } from "../../src/render/regionalLandmarkArt.ts";
import { paintSouthRuin, paintRuinClayFloor, paintRuinColumn, paintRuinDrum, paintRuinGround, paintRuinOven, paintRuinPillar,
  paintRuinPot, paintRuinSteps, paintRuinTowerFloor, paintRuinWall } from "../../src/render/south/ruins/index.ts";
import { MUDBRICK, SANDSTONE } from "../../src/render/south/ruins/palette.ts";
import { TOWER_PAINTERS } from "../../src/render/south/towers/index.ts";
import { TOWERS } from "../../src/world/towers/index.ts";
import { renderCoinDrop } from "../../src/render/coinDrop.ts";
import { COIN_TIERS } from "../../src/engine/character/coins/index.ts";
import { TOWER_INTERIOR_STYLES } from "../../src/render/south/towers/interior/index.ts";
import { drawTowerSconce } from "../../src/render/south/towers/interior/sconce.ts";
import { drawTowerWallFace } from "../../src/render/south/towers/interior/wallFace.ts";
import { drawTowerWindow } from "../../src/render/south/towers/interior/window.ts";
import { RUIN_NAMES, RUIN_PIECES, type RuinVariant } from "../../src/world/southRuins.ts";
import { paintNorthCamp, paintCampPiece, paintCampBench, paintCampFire, paintCampGround, paintCampRack, paintCampSled, paintCampStake, paintCampTent, paintCampTotem } from "../../src/render/north/camps/index.ts";
import { CAMP_NAMES, CAMP_PIECES, type CampVariant } from "../../src/world/north/camps.ts";
import { paintIceRuin, paintIceRuinPiece, paintIceRuinBrazier, paintIceRuinGround, paintIceRuinPillar, paintIceRuinRubble, paintIceRuinStatue, paintIceRuinWall } from "../../src/render/north/ruins/index.ts";
import { ICE_RUIN_NAMES, ICE_RUIN_PIECES, type IceRuinVariant } from "../../src/world/north/ruins.ts";
import { paintCityPaving } from "../../src/render/south/city/paving/index.ts";
import { paintCapitalBench, paintCapitalGate, paintCapitalLamp, paintCapitalMonument, paintCapitalTower, paintCapitalTree, paintCapitalWall, paintCapitalWallSide } from "../../src/render/center/capital/props/index.ts";
import { paintCapitalPaving } from "../../src/render/center/capital/paving/index.ts";
import { paintArcaneAcademy, paintArchersLodge, paintConcordTemple, paintCouncilHall, paintGuardBarracks, paintKnightsHall, paintMintHall, paintTravelersInn } from "../../src/render/center/capital/buildings/index.ts";
import { paintCityArena, paintCityBarrel, paintCityBones, paintCityCorral, paintCityGate, paintCityPalm, paintCityPropAnimation, paintCitySign,
  paintCityStall, paintCityTent, paintCityTorch, paintCityWall, paintCityWatchtower, paintCityWell } from "../../src/render/south/city/props/index.ts";
import { paintBarracaSobreEstacas, paintBazar, paintBuildingFlame, paintCasaDeArgila, paintCasaDeVenenos, paintCasebreDeOssos, paintEstabulo,
  paintFornalha, paintFortaleza, paintHospedaria, paintOssuario, paintTemplo, paintTendaDeCouro } from "../../src/render/south/city/buildings/index.ts";
import type { SouthCityPropKind } from "../../src/world/southCity.ts";
import { drawCaveEntrance } from "../../src/render/cave.ts";
import { drawCaveExitStair, drawCaveFormation, drawCaveWallFace } from "../../src/render/caveDetails.ts";
import { drawCaveDownStair } from "../../src/render/caveStairsDownArt.ts";
import { drawCaveChest } from "../../src/render/caveChestArt.ts";
import { drawCaveHerb } from "../../src/render/caveHerbArt.ts";
import { drawBones, drawCrackedEarth, drawDesertCactus, drawDesertShrub, drawDryGrass } from "../../src/render/south/decor/index.ts";
import { drawMossRock } from "../../src/render/rocks/mossRock.ts";
import { drawSandstoneRock } from "../../src/render/south/rocks/sandstoneRock.ts";
import { drawFrostRock } from "../../src/render/north/rocks/frostRock.ts";
import { drawIceBlock } from "../../src/render/north/rocks/iceBlock.ts";
import { drawWinterPine, drawWinterTrunk } from "../../src/render/north/trees/winterPine.ts";
import { paintSnowGround } from "../../src/render/north/terrain/snowGround.ts";
import { drawWheelRut } from "../../src/render/roads/wheelRut.ts";
import { drawRoadStones } from "../../src/render/roads/roadStones.ts";
import { drawRoadVerge } from "../../src/render/roads/roadVerge.ts";
import { drawGlowMushroom } from "../../src/render/caveStyles/luminous/mushroom.ts";
import { drawGlowPool } from "../../src/render/caveStyles/luminous/glowPool.ts";
import { drawGlowPuddle } from "../../src/render/caveStyles/luminous/glowPuddle.ts";
import { drawFairyRing } from "../../src/render/caveStyles/luminous/fairyRing.ts";
import type { CaveTheme, CaveEntranceKind, CaveEntrance } from "../../src/world/caves.ts";
import type { RegionalLandmarkKind } from "../../src/world/regionalLandmarks.ts";
import { NPCS } from "../../src/world/npcs.ts";

export type Tier = "character" | "creature" | "prop" | "structure";
export interface Floors { paintOps: number; colors: number; gradients: number; strokes: number; curves: number }
export interface ArtAsset { id: string; tier: Tier; fn: string; draw(ctx: CanvasRenderingContext2D): void }

/** Mínimos por categoria. Subir um piso exige que todas as peças existentes continuem passando. */
export const FLOORS: Record<Tier, Floors> = {
  character: { paintOps: 25, colors: 20, gradients: 2, strokes: 4, curves: 20 },
  creature: { paintOps: 14, colors: 8, gradients: 1, strokes: 2, curves: 30 },
  prop: { paintOps: 11, colors: 10, gradients: 1, strokes: 2, curves: 3 },
  structure: { paintOps: 28, colors: 15, gradients: 1, strokes: 0, curves: 6 },
};
/** Regras de contraste para toda peça: precisa ter um tom bem escuro (contorno/sombra) e um claro (brilho). */
export const DARKEST_MAX = 0.2;
export const LIGHTEST_MIN = 0.85;

const hero = { faceX: 0, faceY: 1, walkTime: 0.3, attackTime: 0 };
/** O quadro de um herói parado, de frente, para desenhar uma peça do Mago sozinha. */
const mageCtx = (extra: Partial<HeroDrawContext> = {}): HeroDrawContext => ({ tone: c => c, wf: 1, side: 0, back: false, faceX: 0, faceY: 1, mvx: 0, mvy: 1,
  trailX: 0, trailY: 0, walkTime: 0.3, moving: 0, liftA: 0, liftB: 0, headX: 0, headY: -31.5, tailSway: 0, time: 1, closed: 0, fierce: 0, shout: false, hurting: false, ...extra });
const kit = { head: "trail-helm", shield: "willow-shield", chest: "quilted-vest", feet: "trail-boots",
  legs: "travel-trousers", backpack: "canvas-pack", neck: "river-pendant" } as const;

/** Roda uma peça de ruína e, em seguida, os brilhos que ela deixou para o fim. */
const withGlints = (paint: (glints: Array<() => void>) => void): void => { const glints: Array<() => void> = []; paint(glints); for (const glint of glints) glint(); };

export const ASSETS: ArtAsset[] = [
  { id: "hero", tier: "character", fn: "renderHero", draw: c => renderHero(c, hero, 0, 0, 1) },
  { id: "hero com conjunto", tier: "character", fn: "renderHero", draw: c => renderHero(c, { ...hero, gear: kit }, 0, 0, 1) },
  // O herói Mago (ADR 0067): a mistura de túnica azul-violeta, manto escuro e chapéu pontudo, nas quatro leituras que importam.
  { id: "hero mago de frente", tier: "character", fn: "renderHero", draw: c => renderHero(c, { ...hero, heroClass: "mage" }, 0, 0, 1) },
  { id: "hero mago de costas", tier: "character", fn: "renderHero", draw: c => renderHero(c, { ...hero, faceY: -1, heroClass: "mage" }, 0, 0, 1) },
  { id: "hero mago de lado", tier: "character", fn: "renderHero", draw: c => renderHero(c, { ...hero, faceX: 1, faceY: 0, heroClass: "mage" }, 0, 0, 1) },
  // As quatro peças que só o Mago veste, sozinhas, cada uma cumprindo o piso das peças pequenas (ADR 0067).
  { id: "mago: cabeça jovem de frente", tier: "prop", fn: "drawMageHead", draw: c => drawMageHead(c, mageCtx()) },
  { id: "mago: cabeça jovem de lado", tier: "prop", fn: "drawMageHead", draw: c => drawMageHead(c, mageCtx({ side: 1, faceX: 1, faceY: 0 })) },
  { id: "macieira: maçã", tier: "prop", fn: "drawApple", draw: c => drawApple(c, 0, -8, 4.2) },
  { id: "macieira: maçãs na copa", tier: "prop", fn: "drawAppleTreeFruit", draw: c => drawAppleTreeFruit(c, 0, 0, 1234, 5678, 0.5, false) },
  { id: "arqueiro: cabeça de frente", tier: "prop", fn: "drawArcherHead", draw: c => drawArcherHead(c, mageCtx()) },
  { id: "arqueiro: cabeça de lado", tier: "prop", fn: "drawArcherHead", draw: c => drawArcherHead(c, mageCtx({ side: 1, faceX: 1, faceY: 0 })) },
  { id: "arqueiro: cabeça de costas", tier: "prop", fn: "drawArcherHead", draw: c => drawArcherHead(c, mageCtx({ back: true, faceY: -1 })) },
  { id: "arqueiro: aljava de frente", tier: "prop", fn: "drawArcherQuiver", draw: c => drawArcherQuiver(c, mageCtx()) },
  { id: "arqueiro: aljava de costas", tier: "prop", fn: "drawArcherQuiver", draw: c => drawArcherQuiver(c, mageCtx({ back: true })) },
  { id: "arqueiro: tronco de frente", tier: "prop", fn: "drawArcherTorso", draw: c => drawArcherTorso(c, mageCtx()) },
  { id: "arqueiro: tronco de costas", tier: "prop", fn: "drawArcherTorso", draw: c => drawArcherTorso(c, mageCtx({ back: true })) },
  { id: "hero druida de frente", tier: "character", fn: "renderHero", draw: c => renderHero(c, { ...hero, heroClass: "druid" }, 0, 0, 1) },
  { id: "hero druida de costas", tier: "character", fn: "renderHero", draw: c => renderHero(c, { ...hero, faceY: -1, heroClass: "druid" }, 0, 0, 1) },
  { id: "druida: cabeça de frente", tier: "prop", fn: "drawDruidHead", draw: c => drawDruidHead(c, mageCtx()) },
  { id: "druida: cabeça de lado", tier: "prop", fn: "drawDruidHead", draw: c => drawDruidHead(c, mageCtx({ side: 1, faceX: 1, faceY: 0 })) },
  { id: "druida: cabeça de costas", tier: "prop", fn: "drawDruidHead", draw: c => drawDruidHead(c, mageCtx({ back: true, faceY: -1 })) },
  { id: "druida: tronco de frente", tier: "prop", fn: "drawDruidTorso", draw: c => drawDruidTorso(c, mageCtx()) },
  { id: "druida: tronco de costas", tier: "prop", fn: "drawDruidTorso", draw: c => drawDruidTorso(c, mageCtx({ back: true })) },
  { id: "mago: chapéu pontudo", tier: "prop", fn: "drawWizardHat", draw: c => drawWizardHat(c, mageCtx()) },
  { id: "mago: manto escuro com capuz", tier: "prop", fn: "drawMageCloak", draw: c => drawMageCloak(c, mageCtx({ back: true })) },
  { id: "mago: barra da túnica", tier: "prop", fn: "drawMageRobe", draw: c => drawMageRobe(c, mageCtx()) },
  { id: "mago: detalhes do tronco", tier: "prop", fn: "drawMageTorso", draw: c => drawMageTorso(c, mageCtx()) },
  { id: "mago: livro de magias do Aprendiz", tier: "prop", fn: "drawMageBook", draw: c => drawMageBook(c, 20, 24, 1, 0.5, t => t) },
  { id: "mago: anel de latão", tier: "prop", fn: "drawMageRing", draw: c => drawMageRing(c, 20, 24, t => t) },
  { id: "mago: pingente de cristal baço", tier: "prop", fn: "drawMagePendant", draw: c => drawMagePendant(c, 1, false, t => t) },
  { id: "mago: Chapéu de Penas (Brisa)", tier: "prop", fn: "drawWizardHat", draw: c => drawWizardHat(c, mageCtx(), BREEZE_THEME) },
  { id: "mago: manto da Brisa", tier: "prop", fn: "drawMageCloak", draw: c => drawMageCloak(c, mageCtx({ back: true }), BREEZE_THEME) },
  { id: "mago: barra da Túnica da Brisa", tier: "prop", fn: "drawMageRobe", draw: c => drawMageRobe(c, mageCtx(), BREEZE_THEME) },
  { id: "mago: tronco da Túnica da Brisa", tier: "prop", fn: "drawMageTorso", draw: c => drawMageTorso(c, mageCtx(), BREEZE_THEME) },
  { id: "mago: Compêndio das Brisas", tier: "prop", fn: "drawMageBook", draw: c => drawMageBook(c, 20, 24, 1, 0.5, t => t, BREEZE_THEME) },
  { id: "mago: Anel do Sopro", tier: "prop", fn: "drawMageRing", draw: c => drawMageRing(c, 20, 24, t => t, BREEZE_THEME) },
  { id: "mago: Colar de Pena e Vidro", tier: "prop", fn: "drawMagePendant", draw: c => drawMagePendant(c, 1, false, t => t, BREEZE_THEME) },
  // O cajado do Mago (ADR 0068): o cajado inteiro de cada ficha e as duas peças que o compõem, cada uma cumprindo o piso das peças pequenas.
  ...STAFF_IDS.map<ArtAsset>(kind => ({ id: "Cajado procedural " + kind, tier: "prop", fn: "drawMageStaff", draw: c => drawMageStaff(c, kind, 1) })),
  { id: "cajado: haste de carvalho", tier: "prop", fn: "paintStaffShaft", draw: c => paintStaffShaft(c, STAVES.apprentice.visual, t => t) },
  { id: "cajado: engaste com gema", tier: "prop", fn: "paintStaffHead", draw: c => paintStaffHead(c, STAVES.apprentice.visual, t => t, 1) },
  ...STAFF_IDS.filter(kind => STAVES[kind].visual.motif !== "oak").map<ArtAsset>(kind => ({ id: "cajado: matéria própria de " + kind, tier: "prop", fn: "paintStaffMotif", draw: c => { paintStaffMotif(c, STAVES[kind].visual, t => t, 1, "back"); paintStaffMotif(c, STAVES[kind].visual, t => t, 1, "front"); } })),
  { id: "cajado da Brisa: penas do vento", tier: "prop", fn: "paintFeatherMotif", draw: c => { paintFeatherMotif(c, STAVES.breeze.visual, t => t, 1, "back"); paintFeatherMotif(c, STAVES.breeze.visual, t => t, 1, "front"); } },
  { id: "cajado de Rocha Viva: lascas e cacos de pedra", tier: "prop", fn: "paintStoneMotif", draw: c => { paintStoneMotif(c, STAVES.stone.visual, t => t, 1, "back"); paintStoneMotif(c, STAVES.stone.visual, t => t, 1, "front"); } },
  { id: "cajado das Marés: ramos de coral e bolhas", tier: "prop", fn: "paintCoralMotif", draw: c => { paintCoralMotif(c, STAVES.tide.visual, t => t, 1, "back"); paintCoralMotif(c, STAVES.tide.visual, t => t, 1, "front"); } },
  { id: "cajado de Brasa Rubra: chamas, brasas e fagulhas", tier: "prop", fn: "paintEmberMotif", draw: c => { paintEmberMotif(c, STAVES.ember.visual, t => t, 1, "back"); paintEmberMotif(c, STAVES.ember.visual, t => t, 1, "front"); } },
  { id: "cajado do Espinheiro: folhas, espinhos e flor", tier: "prop", fn: "paintThornMotif", draw: c => { paintThornMotif(c, STAVES.thorn.visual, t => t, 1, "back"); paintThornMotif(c, STAVES.thorn.visual, t => t, 1, "front"); } },
  { id: "cajado do Sol Nascente: disco solar, raios e grãos de luz", tier: "prop", fn: "paintSunMotif", draw: c => { paintSunMotif(c, STAVES.sun.visual, t => t, 1, "back"); paintSunMotif(c, STAVES.sun.visual, t => t, 1, "front"); } },
  { id: "cajado da Lua Negra: lua crescente, runas e fitas de sombra", tier: "prop", fn: "paintMoonMotif", draw: c => { paintMoonMotif(c, STAVES.moon.visual, t => t, 1, "back"); paintMoonMotif(c, STAVES.moon.visual, t => t, 1, "front"); } },
  { id: "cajado da Tempestade: bobina, pólos e arcos elétricos", tier: "prop", fn: "paintCoilMotif", draw: c => { paintCoilMotif(c, STAVES.storm.visual, t => t, 1, "back"); paintCoilMotif(c, STAVES.storm.visual, t => t, 1, "front"); } },
  { id: "cajado Astral de Terrania: estrela grande, órbita e constelação", tier: "prop", fn: "paintAstralMotif", draw: c => { paintAstralMotif(c, STAVES.astral.visual, t => t, 1, "back"); paintAstralMotif(c, STAVES.astral.visual, t => t, 1, "front"); } },
  { id: "cajado da Geada Boreal: estilhaços e faíscas de gelo", tier: "prop", fn: "paintCrystalMotif", draw: c => { paintCrystalMotif(c, STAVES.frost.visual, t => t, 1, "back"); paintCrystalMotif(c, STAVES.frost.visual, t => t, 1, "front"); } },
  { id: "cajado: engaste carregando a magia", tier: "prop", fn: "paintStaffHead", draw: c => paintStaffHead(c, STAVES.apprentice.visual, t => t, 1, 1) },
  ...STAFF_IDS.map<ArtAsset>(kind => ({ id: "magia: projétil " + kind, tier: "prop", fn: "drawSpellBolt", draw: c => drawSpellBolt(c, kind, 0.5, 1) })),
  ...STAFF_IDS.map<ArtAsset>(kind => ({ id: "magia: estouro " + kind, tier: "prop", fn: "drawSpellBurst", draw: c => drawSpellBurst(c, kind, 0.2) })),
  ...STAFF_IDS.map<ArtAsset>(kind => ({ id: "magia: estouro de abate " + kind, tier: "prop", fn: "drawSpellBurst", draw: c => drawSpellBurst(c, kind, 0.2, true) })),
  { id: "druida: Bordão de Galho parado", tier: "prop", fn: "drawCrook", draw: c => drawCrook(c, "branch", 0, t => t, 0) },
  { id: "druida: Bordão de Galho com a magia carregada", tier: "prop", fn: "drawCrook", draw: c => drawCrook(c, "branch", 1.2, t => t, 1) },
  { id: "druida: Bordão de Hera parado", tier: "prop", fn: "drawCrook", draw: c => drawCrook(c, "ivy", 0, t => t, 0) },
  { id: "druida: Bordão de Hera com a magia carregada", tier: "prop", fn: "drawCrook", draw: c => drawCrook(c, "ivy", 1.2, t => t, 1) },
  { id: "druida: Bordão de Salgueiro parado", tier: "prop", fn: "drawCrook", draw: c => drawCrook(c, "willow", 0, t => t, 0) },
  { id: "druida: Bordão de Salgueiro com a magia carregada", tier: "prop", fn: "drawCrook", draw: c => drawCrook(c, "willow", 1.2, t => t, 1) },
  { id: "druida: Bordão de Musgo parado", tier: "prop", fn: "drawCrook", draw: c => drawCrook(c, "moss", 0, t => t, 0) },
  { id: "druida: Bordão de Musgo com a magia carregada", tier: "prop", fn: "drawCrook", draw: c => drawCrook(c, "moss", 1.2, t => t, 1) },
  { id: "arqueiro: Arco de Caça em repouso", tier: "prop", fn: "drawBow", draw: c => drawBow(c, "hunting", 0, t => t) },
  { id: "arqueiro: Arco de Caça com a corda puxada", tier: "prop", fn: "drawBow", draw: c => drawBow(c, "hunting", 1, t => t) },
  { id: "arqueiro: flecha encaixada", tier: "prop", fn: "drawNockedArrow", draw: c => drawNockedArrow(c, -8, 10, t => t) },
  { id: "arqueiro: flecha de junco em voo", tier: "prop", fn: "drawArrowShot", draw: c => drawArrowShot(c, 0.5) },
  { id: "arqueiro: impacto da flecha", tier: "prop", fn: "drawArrowHit", draw: c => drawArrowHit(c, 0.3) },
  { id: "arqueiro: impacto da flecha que derruba", tier: "prop", fn: "drawArrowHit", draw: c => drawArrowHit(c, 0.3, true) },
  { id: "hero mago andando", tier: "character", fn: "renderHero", draw: c => renderHero(c, { ...hero, walkTime: 0.9, vx: 70, vy: 0, faceX: 1, faceY: 0, heroClass: "mage" }, 0, 0, 1) },
  ...WEAPON_IDS.map<ArtAsset>(kind => ({
    id:"Espada procedural "+kind,tier:"prop",fn:"drawKnightSword",
    draw:c=>drawKnightSword(c,kind,1)
  })),
  { id: "slime", tier: "creature", fn: "renderSlime", draw: c => renderSlime(c, { hp: 3, bounce: 0.2, id: "s1" }, 0, 0, {}) },
  { id: "Besouro da Areia 9x10", tier: "creature", fn: "renderSandBeetle",
    draw: c => renderSandBeetle(c, { hp: 40 }, 0, 0, 1) },
  ...MOUNT_IDS.map<ArtAsset>(id => ({
    id:"montaria "+id,tier:"creature",fn:"renderMount",
    draw:c=>renderMount(c,id,0,0,1),
  })),
  {id:"acabamento do Rato das Dunas",tier:"creature",fn:"renderDuneRatDetail",
    draw:c=>renderDuneRatDetail(c,{kind:"dune-rat",hp:35,id:"rat-special",moving:.8,motionPhase:3,casting:.5},2)},
  {id:"acabamento do Goblin Saqueador",tier:"creature",fn:"renderSandGoblinDetail",
    draw:c=>renderSandGoblinDetail(c,{kind:"sand-goblin",hp:47,id:"goblin-special",moving:1,motionPhase:3,casting:.4},2)},
  {id:"acabamento do Orc Nômade",tier:"creature",fn:"renderDesertOrcDetail",
    draw:c=>renderDesertOrcDetail(c,{kind:"desert-orc",hp:60,id:"orc-special",moving:1,motionPhase:3,casting:.8},2)},
  {id:"acabamento do Lagarto das Areias",tier:"creature",fn:"renderSandBasiliskDetail",
    draw:c=>renderSandBasiliskDetail(c,2)},
  {id:"acabamento do Escaravelho de Carga",tier:"creature",fn:"renderCargoBeetleDetail",
    draw:c=>renderCargoBeetleDetail(c,2)},
  {id:"cercado de estábulo",tier:"structure",fn:"renderStableFence",
    draw:c=>renderStableFence(c,0,0,true)},
  {id:"pegadas do Garrano",tier:"prop",fn:"renderMountTracks",
    draw:c=>renderMountTracks(c,0,0)},
  ...REGIONAL_CREATURE_KINDS.map<ArtAsset>(kind => ({id:"monstro "+kind,tier:"creature",fn:"renderRegionalCreature",
    draw:c=>renderRegionalCreature(c,{kind,hp:CREATURE_CATALOG[kind].maxHp,id:"art-"+kind},0,0,1)})),
  {id:"render individual basalt-golem",tier:"creature",fn:"renderBasaltGolemCreature",
    draw:c=>renderBasaltGolemCreature(c,{kind:"basalt-golem",hp:CREATURE_CATALOG["basalt-golem"].maxHp,id:"art-individual-basalt-golem"},0,0,1)},
  {id:"render individual cliff-draconid",tier:"creature",fn:"renderCliffDraconidCreature",
    draw:c=>renderCliffDraconidCreature(c,{kind:"cliff-draconid",hp:CREATURE_CATALOG["cliff-draconid"].maxHp,id:"art-individual-cliff-draconid"},0,0,1)},
  {id:"render individual mire-hydra",tier:"creature",fn:"renderMireHydraCreature",
    draw:c=>renderMireHydraCreature(c,{kind:"mire-hydra",hp:CREATURE_CATALOG["mire-hydra"].maxHp,id:"art-individual-mire-hydra"},0,0,1)},
  {id:"render individual dune-scorpion",tier:"creature",fn:"renderDuneScorpionCreature",
    draw:c=>renderDuneScorpionCreature(c,{kind:"dune-scorpion",hp:CREATURE_CATALOG["dune-scorpion"].maxHp,id:"art-individual-dune-scorpion"},0,0,1)},
  {id:"render individual solar-scarab",tier:"creature",fn:"renderSolarScarabCreature",
    draw:c=>renderSolarScarabCreature(c,{kind:"solar-scarab",hp:CREATURE_CATALOG["solar-scarab"].maxHp,id:"art-individual-solar-scarab"},0,0,1)},
  {id:"render individual boreal-yeti",tier:"creature",fn:"renderBorealYetiCreature",
    draw:c=>renderBorealYetiCreature(c,{kind:"boreal-yeti",hp:CREATURE_CATALOG["boreal-yeti"].maxHp,id:"art-individual-boreal-yeti"},0,0,1)},
  {id:"render individual glacial-wolf",tier:"creature",fn:"renderGlacialWolfCreature",
    draw:c=>renderGlacialWolfCreature(c,{kind:"glacial-wolf",hp:CREATURE_CATALOG["glacial-wolf"].maxHp,id:"art-individual-glacial-wolf"},0,0,1)},
  {id:"render individual frost-spirit",tier:"creature",fn:"renderFrostSpiritCreature",
    draw:c=>renderFrostSpiritCreature(c,{kind:"frost-spirit",hp:CREATURE_CATALOG["frost-spirit"].maxHp,id:"art-individual-frost-spirit"},0,0,1)},
  {id:"render individual coral-crab",tier:"creature",fn:"renderCoralCrabCreature",
    draw:c=>renderCoralCrabCreature(c,{kind:"coral-crab",hp:CREATURE_CATALOG["coral-crab"].maxHp,id:"art-individual-coral-crab"},0,0,1)},
  {id:"render individual storm-serpent",tier:"creature",fn:"renderStormSerpentCreature",
    draw:c=>renderStormSerpentCreature(c,{kind:"storm-serpent",hp:CREATURE_CATALOG["storm-serpent"].maxHp,id:"art-individual-storm-serpent"},0,0,1)},
  {id:"render individual summit-griffin",tier:"creature",fn:"renderSummitGriffinCreature",
    draw:c=>renderSummitGriffinCreature(c,{kind:"summit-griffin",hp:CREATURE_CATALOG["summit-griffin"].maxHp,id:"art-individual-summit-griffin"},0,0,1)},
  {id:"render individual magma-salamander",tier:"creature",fn:"renderMagmaSalamanderCreature",
    draw:c=>renderMagmaSalamanderCreature(c,{kind:"magma-salamander",hp:CREATURE_CATALOG["magma-salamander"].maxHp,id:"art-individual-magma-salamander"},0,0,1)},
  {id:"render individual rotten-marsh-ent",tier:"creature",fn:"renderRottenMarshEntCreature",
    draw:c=>renderRottenMarshEntCreature(c,{kind:"rotten-marsh-ent",hp:CREATURE_CATALOG["rotten-marsh-ent"].maxHp,id:"art-individual-rotten-marsh-ent"},0,0,1)},
  {id:"render individual poison-scout-toad",tier:"creature",fn:"renderPoisonScoutToadCreature",
    draw:c=>renderPoisonScoutToadCreature(c,{kind:"poison-scout-toad",hp:CREATURE_CATALOG["poison-scout-toad"].maxHp,id:"art-individual-poison-scout-toad"},0,0,1)},
  {id:"render individual carrion-sandworm",tier:"creature",fn:"renderCarrionSandwormCreature",
    draw:c=>renderCarrionSandwormCreature(c,{kind:"carrion-sandworm",hp:CREATURE_CATALOG["carrion-sandworm"].maxHp,id:"art-individual-carrion-sandworm"},0,0,1)},
  {id:"render individual tundra-mammoth",tier:"creature",fn:"renderTundraMammothCreature",
    draw:c=>renderTundraMammothCreature(c,{kind:"tundra-mammoth",hp:CREATURE_CATALOG["tundra-mammoth"].maxHp,id:"art-individual-tundra-mammoth"},0,0,1)},
  {id:"render individual frost-banshee",tier:"creature",fn:"renderFrostBansheeCreature",
    draw:c=>renderFrostBansheeCreature(c,{kind:"frost-banshee",hp:CREATURE_CATALOG["frost-banshee"].maxHp,id:"art-individual-frost-banshee"},0,0,1)},
  {id:"render individual runic-polar-bear",tier:"creature",fn:"renderRunicPolarBearCreature",
    draw:c=>renderRunicPolarBearCreature(c,{kind:"runic-polar-bear",hp:CREATURE_CATALOG["runic-polar-bear"].maxHp,id:"art-individual-runic-polar-bear"},0,0,1)},
  {id:"render individual abyssal-octopus",tier:"creature",fn:"renderAbyssalOctopusCreature",
    draw:c=>renderAbyssalOctopusCreature(c,{kind:"abyssal-octopus",hp:CREATURE_CATALOG["abyssal-octopus"].maxHp,id:"art-individual-abyssal-octopus"},0,0,1)},
  {id:"render individual tide-hunter-triton",tier:"creature",fn:"renderTideHunterTritonCreature",
    draw:c=>renderTideHunterTritonCreature(c,{kind:"tide-hunter-triton",hp:CREATURE_CATALOG["tide-hunter-triton"].maxHp,id:"art-individual-tide-hunter-triton"},0,0,1)},
  {id:"render individual dune-rat",tier:"creature",fn:"renderDuneRatCreature",
    draw:c=>renderDuneRatCreature(c,{kind:"dune-rat",hp:CREATURE_CATALOG["dune-rat"].maxHp,id:"art-individual-dune-rat"},0,0,1)},
  {id:"render individual sand-goblin",tier:"creature",fn:"renderSandGoblinCreature",
    draw:c=>renderSandGoblinCreature(c,{kind:"sand-goblin",hp:CREATURE_CATALOG["sand-goblin"].maxHp,id:"art-individual-sand-goblin"},0,0,1)},
  {id:"render individual desert-orc",tier:"creature",fn:"renderDesertOrcCreature",
    draw:c=>renderDesertOrcCreature(c,{kind:"desert-orc",hp:CREATURE_CATALOG["desert-orc"].maxHp,id:"art-individual-desert-orc"},0,0,1)},
  {id:"render individual clay-troll",tier:"creature",fn:"renderClayTrollCreature",
    draw:c=>renderClayTrollCreature(c,{kind:"clay-troll",hp:CREATURE_CATALOG["clay-troll"].maxHp,id:"art-individual-clay-troll"},0,0,1)},
  {id:"render individual dune-scout",tier:"creature",fn:"renderDuneScoutCreature",
    draw:c=>renderDuneScoutCreature(c,{kind:"dune-scout",hp:CREATURE_CATALOG["dune-scout"].maxHp,id:"art-individual-dune-scout"},0,0,1)},
  {id:"render individual oasis-elf",tier:"creature",fn:"renderOasisElfCreature",
    draw:c=>renderOasisElfCreature(c,{kind:"oasis-elf",hp:CREATURE_CATALOG["oasis-elf"].maxHp,id:"art-individual-oasis-elf"},0,0,1)},
  {id:"render individual mirage-imp",tier:"creature",fn:"renderMirageImpCreature",
    draw:c=>renderMirageImpCreature(c,{kind:"mirage-imp",hp:CREATURE_CATALOG["mirage-imp"].maxHp,id:"art-individual-mirage-imp"},0,0,1)},
  {id:"render individual horned-viper",tier:"creature",fn:"renderHornedViperCreature",
    draw:c=>renderHornedViperCreature(c,{kind:"horned-viper",hp:CREATURE_CATALOG["horned-viper"].maxHp,id:"art-individual-horned-viper"},0,0,1)},
  {id:"render individual carrion-vulture",tier:"creature",fn:"renderCarrionVultureCreature",
    draw:c=>renderCarrionVultureCreature(c,{kind:"carrion-vulture",hp:CREATURE_CATALOG["carrion-vulture"].maxHp,id:"art-individual-carrion-vulture"},0,0,1)},
  {id:"render individual cactus-sprout",tier:"creature",fn:"renderCactusSproutCreature",
    draw:c=>renderCactusSproutCreature(c,{kind:"cactus-sprout",hp:CREATURE_CATALOG["cactus-sprout"].maxHp,id:"art-individual-cactus-sprout"},0,0,1)},
  ...(["giant-rat","cave-bat","root-spider","moss-slime","vine-snake","root-beetle","wild-boar","gray-wolf","walking-mushroom","living-root","elder-cave-ent"] as const).map<ArtAsset>(kind=>({
    id:"centro "+kind,tier:"creature",
    fn:{"giant-rat":"renderGiantRatCreature","cave-bat":"renderCaveBatCreature","root-spider":"renderRootSpiderCreature",
      "moss-slime":"renderMossSlimeCreature","vine-snake":"renderVineSnakeCreature","root-beetle":"renderRootBeetleCreature",
      "wild-boar":"renderWildBoarCreature","gray-wolf":"renderGrayWolfCreature","walking-mushroom":"renderWalkingMushroomCreature",
      "living-root":"renderLivingRootCreature","elder-cave-ent":"renderElderCaveEntCreature"}[kind],
    draw:c=>({"giant-rat":renderGiantRatCreature,"cave-bat":renderCaveBatCreature,"root-spider":renderRootSpiderCreature,
      "moss-slime":renderMossSlimeCreature,"vine-snake":renderVineSnakeCreature,"root-beetle":renderRootBeetleCreature,
      "wild-boar":renderWildBoarCreature,"gray-wolf":renderGrayWolfCreature,"walking-mushroom":renderWalkingMushroomCreature,
      "living-root":renderLivingRootCreature,"elder-cave-ent":renderElderCaveEntCreature})[kind](c,
      {kind,hp:CREATURE_CATALOG[kind].maxHp,id:"art-center-"+kind,moving:.6,motionPhase:1.4},0,0,1)
  })),
  {id:"desenho do Rato Gigante (sem moldura)",tier:"creature",fn:"drawGiantRat",
    draw:c=>drawGiantRat(c,GIANT_RAT_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.5,wound:.4})},
  {id:"desenho do Morcego de Caverna (sem moldura)",tier:"creature",fn:"drawCaveBat",
    draw:c=>drawCaveBat(c,CAVE_BAT_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.5,wound:.4})},
  {id:"desenho da Aranha das Raízes (sem moldura)",tier:"creature",fn:"drawRootSpider",
    draw:c=>drawRootSpider(c,ROOT_SPIDER_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.5,wound:.4})},
  {id:"desenho do Slime de Musgo (sem moldura)",tier:"creature",fn:"drawMossSlime",
    draw:c=>drawMossSlime(c,MOSS_SLIME_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.5,wound:.4})},
  {id:"desenho da Cobra-Cipó (sem moldura)",tier:"creature",fn:"drawVineSnake",
    draw:c=>drawVineSnake(c,VINE_SNAKE_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.5,wound:.4})},
  {id:"desenho do Besouro de Raiz (sem moldura)",tier:"creature",fn:"drawRootBeetle",
    draw:c=>drawRootBeetle(c,ROOT_BEETLE_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.5,wound:.4})},
  {id:"desenho do Javali Selvagem (sem moldura)",tier:"creature",fn:"drawWildBoar",
    draw:c=>drawWildBoar(c,WILD_BOAR_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.5,wound:.4})},
  {id:"norte snow-hare",tier:"creature",fn:"renderSnowHareCreature",
    draw:c=>renderSnowHareCreature(c,{kind:"snow-hare",hp:CREATURE_CATALOG["snow-hare"].maxHp,id:"art-north-snow-hare",moving:.6,motionPhase:1.4},0,0,1)},
  {id:"norte arctic-fox",tier:"creature",fn:"renderArcticFoxCreature",
    draw:c=>renderArcticFoxCreature(c,{kind:"arctic-fox",hp:CREATURE_CATALOG["arctic-fox"].maxHp,id:"art-north-arctic-fox",moving:.6,motionPhase:1.4},0,0,1)},
  {id:"norte blizzard-crow",tier:"creature",fn:"renderBlizzardCrowCreature",
    draw:c=>renderBlizzardCrowCreature(c,{kind:"blizzard-crow",hp:CREATURE_CATALOG["blizzard-crow"].maxHp,id:"art-north-blizzard-crow",moving:.6,motionPhase:1.4},0,0,1)},
  {id:"norte brutal-walrus",tier:"creature",fn:"renderBrutalWalrusCreature",
    draw:c=>renderBrutalWalrusCreature(c,{kind:"brutal-walrus",hp:CREATURE_CATALOG["brutal-walrus"].maxHp,id:"art-north-brutal-walrus",moving:.6,motionPhase:1.4},0,0,1)},
  {id:"norte leopard-seal",tier:"creature",fn:"renderLeopardSealCreature",
    draw:c=>renderLeopardSealCreature(c,{kind:"leopard-seal",hp:CREATURE_CATALOG["leopard-seal"].maxHp,id:"art-north-leopard-seal",moving:.6,motionPhase:1.4},0,0,1)},
  {id:"norte eskimo-hunter",tier:"creature",fn:"renderEskimoHunterCreature",
    draw:c=>renderEskimoHunterCreature(c,{kind:"eskimo-hunter",hp:CREATURE_CATALOG["eskimo-hunter"].maxHp,id:"art-north-eskimo-hunter",moving:.6,motionPhase:1.4},0,0,1)},
  {id:"desenho do Esquimó Caçador (sem moldura)",tier:"creature",fn:"drawEskimoHunter",
    draw:c=>drawEskimoHunter(c,ESKIMO_HUNTER_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.5,wound:.4})},
  {id:"norte eskimo-shaman",tier:"creature",fn:"renderEskimoShamanCreature",
    draw:c=>renderEskimoShamanCreature(c,{kind:"eskimo-shaman",hp:CREATURE_CATALOG["eskimo-shaman"].maxHp,id:"art-north-eskimo-shaman",moving:.6,motionPhase:1.4},0,0,1)},
  {id:"desenho do Esquimó Xamã (sem moldura)",tier:"creature",fn:"drawEskimoShaman",
    draw:c=>drawEskimoShaman(c,ESKIMO_SHAMAN_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.5,wound:.4})},
  {id:"norte snow-barbarian",tier:"creature",fn:"renderSnowBarbarianCreature",
    draw:c=>renderSnowBarbarianCreature(c,{kind:"snow-barbarian",hp:CREATURE_CATALOG["snow-barbarian"].maxHp,id:"art-north-snow-barbarian",moving:.6,motionPhase:1.4},0,0,1)},
  {id:"desenho do Bárbaro da Neve (sem moldura)",tier:"creature",fn:"drawSnowBarbarian",
    draw:c=>drawSnowBarbarian(c,SNOW_BARBARIAN_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.5,wound:.4})},
  {id:"norte snow-berserker",tier:"creature",fn:"renderSnowBerserkerCreature",
    draw:c=>renderSnowBerserkerCreature(c,{kind:"snow-berserker",hp:CREATURE_CATALOG["snow-berserker"].maxHp,id:"art-north-snow-berserker",moving:.6,motionPhase:1.4},0,0,1)},
  {id:"desenho do Bárbaro Berserker (sem moldura)",tier:"creature",fn:"drawSnowBerserker",
    draw:c=>drawSnowBerserker(c,SNOW_BERSERKER_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.5,wound:.6})},
  {id:"norte snow-archer",tier:"creature",fn:"renderSnowArcherCreature",
    draw:c=>renderSnowArcherCreature(c,{kind:"snow-archer",hp:CREATURE_CATALOG["snow-archer"].maxHp,id:"art-north-snow-archer",moving:.6,motionPhase:1.4},0,0,1)},
  {id:"desenho do Arqueiro Bárbaro (sem moldura)",tier:"creature",fn:"drawSnowArcher",
    draw:c=>drawSnowArcher(c,SNOW_ARCHER_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.5,wound:.6})},
  {id:"norte snow-golem",tier:"creature",fn:"renderSnowGolemCreature",
    draw:c=>renderSnowGolemCreature(c,{kind:"snow-golem",hp:CREATURE_CATALOG["snow-golem"].maxHp,id:"art-north-snow-golem",moving:.6,motionPhase:1.4},0,0,1)},
  {id:"desenho do Golem de Neve (sem moldura)",tier:"creature",fn:"drawSnowGolem",
    draw:c=>drawSnowGolem(c,SNOW_GOLEM_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.5,wound:.6})},
  {id:"norte ice-troll",tier:"creature",fn:"renderIceTrollCreature",
    draw:c=>renderIceTrollCreature(c,{kind:"ice-troll",hp:CREATURE_CATALOG["ice-troll"].maxHp,id:"art-north-ice-troll",moving:.6,motionPhase:1.4},0,0,1)},
  {id:"desenho do Troll do Gelo (sem moldura)",tier:"creature",fn:"drawIceTroll",
    draw:c=>drawIceTroll(c,ICE_TROLL_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.5,wound:.6})},
  {id:"norte ice-elemental",tier:"creature",fn:"renderIceElementalCreature",
    draw:c=>renderIceElementalCreature(c,{kind:"ice-elemental",hp:CREATURE_CATALOG["ice-elemental"].maxHp,id:"art-north-ice-elemental",moving:.6,motionPhase:1.4},0,0,1)},
  {id:"desenho do Elemental de Gelo (sem moldura)",tier:"creature",fn:"drawIceElemental",
    draw:c=>drawIceElemental(c,ICE_ELEMENTAL_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.5,wound:.6})},
  {id:"norte mountain-ghost",tier:"creature",fn:"renderMountainGhostCreature",
    draw:c=>renderMountainGhostCreature(c,{kind:"mountain-ghost",hp:CREATURE_CATALOG["mountain-ghost"].maxHp,id:"art-north-mountain-ghost",moving:.6,motionPhase:1.4},0,0,1)},
  {id:"desenho do Fantasma da Montanha (sem moldura)",tier:"creature",fn:"drawMountainGhost",
    draw:c=>drawMountainGhost(c,MOUNTAIN_GHOST_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.5,wound:.6})},
  {id:"norte mist-specter",tier:"creature",fn:"renderMistSpecterCreature",
    draw:c=>renderMistSpecterCreature(c,{kind:"mist-specter",hp:CREATURE_CATALOG["mist-specter"].maxHp,id:"art-north-mist-specter",moving:.6,motionPhase:1.4},0,0,1)},
  {id:"desenho do Espectro do Nevoeiro (sem moldura)",tier:"creature",fn:"drawMistSpecter",
    draw:c=>drawMistSpecter(c,MIST_SPECTER_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.5,wound:.6})},
  {id:"norte frozen-knight",tier:"creature",fn:"renderFrozenKnightCreature",
    draw:c=>renderFrozenKnightCreature(c,{kind:"frozen-knight",hp:CREATURE_CATALOG["frozen-knight"].maxHp,id:"art-north-frozen-knight",moving:.6,motionPhase:1.4},0,0,1)},
  {id:"desenho do Cavaleiro Congelado (sem moldura)",tier:"creature",fn:"drawFrozenKnight",
    draw:c=>drawFrozenKnight(c,FROZEN_KNIGHT_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.5,wound:.6})},
  {id:"norte ice-giant",tier:"creature",fn:"renderIceGiantCreature",
    draw:c=>renderIceGiantCreature(c,{kind:"ice-giant",hp:CREATURE_CATALOG["ice-giant"].maxHp,id:"art-north-ice-giant",moving:.6,motionPhase:1.4},0,0,1)},
  {id:"desenho do Gigante de Gelo (sem moldura)",tier:"creature",fn:"drawIceGiant",
    draw:c=>drawIceGiant(c,ICE_GIANT_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.6,wound:.6})},
  {id:"norte ice-dragon",tier:"creature",fn:"renderIceDragonCreature",
    draw:c=>renderIceDragonCreature(c,{kind:"ice-dragon",hp:CREATURE_CATALOG["ice-dragon"].maxHp,id:"art-north-ice-dragon",moving:.6,motionPhase:1.4},0,0,1)},
  {id:"desenho do Dragão de Gelo Jovem (sem moldura)",tier:"creature",fn:"drawIceDragon",
    draw:c=>drawIceDragon(c,ICE_DRAGON_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.6,wound:.7})},
  {id:"desenho da Foca-Leopardo (sem moldura)",tier:"creature",fn:"drawLeopardSeal",
    draw:c=>drawLeopardSeal(c,LEOPARD_SEAL_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.5,wound:.4})},
  {id:"desenho do Urso Polar Rúnico (sem moldura)",tier:"creature",fn:"drawRunicPolarBear",
    draw:c=>drawRunicPolarBear(c,RUNIC_POLAR_BEAR_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.5,wound:.4})},
  {id:"desenho do Lobo Glacial (sem moldura)",tier:"creature",fn:"drawGlacialWolf",
    draw:c=>drawGlacialWolf(c,GLACIAL_WOLF_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.5,wound:.4})},
  {id:"desenho da Banshee da Geada (sem moldura)",tier:"creature",fn:"drawFrostBanshee",
    draw:c=>drawFrostBanshee(c,FROST_BANSHEE_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.5,wound:.4})},
  {id:"desenho do Espírito da Geada (sem moldura)",tier:"creature",fn:"drawFrostSpirit",
    draw:c=>drawFrostSpirit(c,FROST_SPIRIT_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.5,wound:.4})},
  {id:"desenho do Yeti Boreal (sem moldura)",tier:"creature",fn:"drawBorealYeti",
    draw:c=>drawBorealYeti(c,BOREAL_YETI_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.5,wound:.4})},
  {id:"desenho do Mamute Blindado (sem moldura)",tier:"creature",fn:"drawTundraMammoth",
    draw:c=>drawTundraMammoth(c,TUNDRA_MAMMOTH_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.5,wound:.4})},
  {id:"desenho da Morsa Brutal (sem moldura)",tier:"creature",fn:"drawBrutalWalrus",
    draw:c=>drawBrutalWalrus(c,BRUTAL_WALRUS_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.5,wound:.4})},
  {id:"desenho do Corvo da Nevasca (sem moldura)",tier:"creature",fn:"drawBlizzardCrow",
    draw:c=>drawBlizzardCrow(c,BLIZZARD_CROW_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.5,wound:.4})},
  {id:"desenho da Raposa Ártica (sem moldura)",tier:"creature",fn:"drawArcticFox",
    draw:c=>drawArcticFox(c,ARCTIC_FOX_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.5,wound:.4})},
  {id:"desenho da Lebre da Neve (sem moldura)",tier:"creature",fn:"drawSnowHare",
    draw:c=>drawSnowHare(c,SNOW_HARE_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.5,wound:.4})},
  {id:"desenho do Lobo Cinzento (sem moldura)",tier:"creature",fn:"drawGrayWolf",
    draw:c=>drawGrayWolf(c,GRAY_WOLF_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.5,wound:.4})},
  {id:"desenho do Cogumelo Andante (sem moldura)",tier:"creature",fn:"drawWalkingMushroom",
    draw:c=>drawWalkingMushroom(c,WALKING_MUSHROOM_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.5,wound:.4})},
  {id:"herói enraizado: raízes nos pés (começo, meio e fim do efeito)",tier:"prop",fn:"renderRootedFeet",
    draw:c=>{
      // as botas do herói por baixo e as raízes por cima: começo (crescendo), meio e fim (murchando) do efeito
      for(const [i,[boot,toe,cuff]] of [["#4c3a2d","#7a5c40","#2c3f48"],["#3f4a52","#8a96a0","#2c3f48"],["#6d5238","#a98859","#3f2f22"]].entries()){
        const x=i*24-24;c.fillStyle=boot;c.fillRect(x-4,-5,8,4);c.fillStyle=cuff;c.fillRect(x-3.4,-8,6.8,3.4);
        c.fillStyle=toe;c.beginPath();c.ellipse(x+1.4,-.8,5,2.5,0,0,Math.PI*2);c.fill();
      }
      renderRootedFeet(c,-24,0,1,2.2);renderRootedFeet(c,0,0,1.4,1.2);renderRootedFeet(c,24,0,1.8,.3);
    }},
  {id:"herói curado: brilho da poção (chão e coluna, aura e faíscas, no começo, meio e fim)",tier:"prop",fn:"renderHealGlow",
    draw:c=>{
      // o herói de bota e túnica entre as duas camadas: começo (clarão), meio e fim (apagando) do brilho
      for(const [i,[seconds,time]] of [[1.55,1],[.9,1.4],[.25,1.8]].entries()){
        const x=i*40-40;renderHealGlow(c,x,0,time!,seconds!,"back");
        c.fillStyle="#1b1410";c.fillRect(x-6,-6,12,6);c.fillStyle="#4c3a2d";c.fillRect(x-5,-5,10,4);c.fillStyle="#1f3558";c.fillRect(x-7,-27,14,24);c.fillStyle="#35568a";c.fillRect(x-6,-26,12,22);c.fillStyle="#7a5c40";c.fillRect(x-6,-14,12,2);c.fillStyle="#e1b48c";c.beginPath();c.arc(x,-31,5,0,Math.PI*2);c.fill();c.fillStyle="#6b3f24";c.beginPath();c.arc(x,-33,5,Math.PI,0);c.fill();
        renderHealGlow(c,x,0,time!,seconds!,"front");
      }
      renderHealGlow(c,0,0,1,.9,"front",12);
    }},
  {id:"companheiro: marca verde-água (anel no chão e seta sobre a cabeça, em três momentos)",tier:"prop",fn:"renderCompanionMarker",
    draw:c=>{
      // o herói de bota e túnica entre as duas camadas, em três momentos da respiração do anel e da flutuação da seta
      for(const [i,time] of [0,1.3,2.6].entries()){
        const x=i*44-44;renderCompanionMarker(c,x,0,time,"ground");
        c.fillStyle="#1b1410";c.fillRect(x-6,-6,12,6);c.fillStyle="#4c3a2d";c.fillRect(x-5,-5,10,4);c.fillStyle="#1f3558";c.fillRect(x-7,-27,14,24);c.fillStyle="#35568a";c.fillRect(x-6,-26,12,22);
        renderCompanionMarker(c,x,0,time,"above");
      }
      renderCompanionMarker(c,0,0,.7,"above",12);
    }},
  {id:"desenho da Raiz-Viva (sem moldura)",tier:"creature",fn:"drawLivingRoot",
    draw:c=>drawLivingRoot(c,LIVING_ROOT_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.5,wound:.4})},
  {id:"desenho do Ent Ancião da Gruta (sem moldura)",tier:"creature",fn:"drawElderCaveEnt",
    draw:c=>drawElderCaveEnt(c,ELDER_CAVE_ENT_PALETTE,1,{seed:.3,phase:1.4,moving:.6,bite:.5,wound:.4})},
  {id:"montaria: pernas articuladas (casco, casco fendido, pata)",tier:"prop",fn:"drawLeg",
    draw:c=>{
      const mk=(foot:LegSpec["foot"],x:number):LegSpec=>({hipX:x,hipY:-30,upper:15,lower:15,widthTop:7.5,widthKnee:4.6,widthAnkle:3,front:true,far:false,foot,stride:6,lift:5.5});
      for(const [id,foot,x] of [["warhorse","hoof",-26],["mountain-goat","cloven",0],["fire-lion","paw",26]] as const){const spec=mk(foot,x);drawLeg(c,MOUNT_PALETTES[id],spec,legPose(spec,1.1));}
    }},
  {id:"montaria: troncos de cavalo e de leão (músculo, costelas, silhueta)",tier:"prop",fn:"drawTorso",
    draw:c=>{drawTorso(c,MOUNT_PALETTES.warhorse,WARHORSE_BODY.torso);c.save();c.translate(0,-2);drawTorso(c,MOUNT_PALETTES["fire-lion"],{...WARHORSE_BODY.torso,withers:-36,back:-33,croup:-35,bellyFront:-19,bellyRear:-25});c.restore();}},
  {id:"montaria: silhuetas do tronco (caminho) em três espécies",tier:"prop",fn:"torsoPath",
    draw:c=>{
      for(const [i,id] of (["warhorse","cavern-bear","silver-unicorn","imperial-elk"] as const).entries()){
        const pal=MOUNT_PALETTES[id];c.save();c.translate(0,-i*3);torsoPath(c,WARHORSE_BODY.torso);
        const g=c.createLinearGradient(0,-45,0,-24);g.addColorStop(0,pal.light);g.addColorStop(.5,pal.base);g.addColorStop(1,pal.dark);c.fillStyle=g;c.fill();
        c.strokeStyle=pal.dark;c.lineWidth=1.4;c.stroke();c.strokeStyle=pal.accent;c.lineWidth=.8;c.stroke();c.restore();
      }
    }},
  {id:"montaria: pescoços afilados de cavalo, alce e unicórnio",tier:"prop",fn:"drawNeck",
    draw:c=>{for(const [i,id] of (["warhorse","imperial-elk","silver-unicorn"] as const).entries())drawNeck(c,MOUNT_PALETTES[id],{baseX:14,baseY:-34,baseWidth:17,topX:28,topY:-57,topWidth:8.5,arch:2.5-i});}},
  {id:"montaria: crinas em fios",tier:"prop",fn:"drawMane",
    draw:c=>{for(const [i,id] of (["warhorse","silver-unicorn","imperial-elk"] as const).entries()){const n:NeckSpec={baseX:14,baseY:-34,baseWidth:17,topX:28,topY:-57,topWidth:8.5,arch:2.5};
      c.save();c.translate(0,-i*4);drawNeck(c,MOUNT_PALETTES[id],n);drawMane(c,MOUNT_PALETTES[id],n,1.3+i,17,10);c.restore();}}},
  {id:"montaria: cabeça de cavalo",tier:"prop",fn:"drawEquineHead",
    draw:c=>drawEquineHead(c,MOUNT_PALETTES.warhorse,{x:0,y:-30,time:1.3})},
  {id:"montaria: sela comum",tier:"prop",fn:"drawSaddle",
    draw:c=>{drawTorso(c,MOUNT_PALETTES.warhorse,WARHORSE_BODY.torso);drawSaddle(c,MOUNT_PALETTES.warhorse,WARHORSE_BODY.torso);}},
  {id:"pelagem em mechas: linha do dorso e do peito (lobo, javali e rato)",tier:"prop",fn:"furAlong",
    draw:c=>{
      for(const [i,p] of [WOLF_FUR_PALETTE,BOAR_FUR_PALETTE,RAT_FUR_PALETTE].entries()){
        c.save();c.translate(i*34-34,0);
        const body=c.createLinearGradient(-14,-30,14,-6);body.addColorStop(0,p.light);body.addColorStop(.5,p.base);body.addColorStop(1,p.dark);
        c.fillStyle=body;c.beginPath();c.moveTo(-14,-14);c.quadraticCurveTo(-12,-30,0,-30);c.quadraticCurveTo(12,-30,14,-14);c.quadraticCurveTo(0,-6,-14,-14);c.closePath();c.fill();
        c.strokeStyle="#142a2a";c.lineWidth=1.2;c.stroke();
        furAlong(c,[[-12,-24],[-4,-29.4],[4,-29.4],[12,-24]],-1,{seed:5+i,count:12,length:3.4,sweep:-.4,dark:p.extra,light:p.light});
        furAlong(c,[[12,-24],[13.4,-17]],-1,{seed:9+i,count:4,length:2.6,sweep:-.3,dark:p.dark,light:p.accent});
        c.restore();
      }
    }},
  {id:"pelagem em mechas: flanco deitado dentro do contorno (lobo, javali e rato)",tier:"prop",fn:"furFlow",
    draw:c=>{
      for(const [i,p] of [WOLF_FUR_PALETTE,BOAR_FUR_PALETTE,RAT_FUR_PALETTE].entries()){
        c.save();c.translate(i*34-34,0);
        const body=c.createLinearGradient(-14,-30,14,-6);body.addColorStop(0,p.light);body.addColorStop(.5,p.base);body.addColorStop(1,p.dark);
        c.fillStyle=body;c.beginPath();c.moveTo(-14,-14);c.quadraticCurveTo(-12,-30,0,-30);c.quadraticCurveTo(12,-30,14,-14);c.quadraticCurveTo(0,-6,-14,-14);c.closePath();c.fill();
        c.strokeStyle="#142a2a";c.lineWidth=1.2;c.stroke();
        c.save();c.clip();furFlow(c,{x0:-14,y0:-30,x1:14,y1:-8},{seed:3+i,count:18,length:4.4,dx:-1,dy:.3,dark:p.dark,light:p.light});furFlow(c,{x0:-14,y0:-26,x1:14,y1:-10},{seed:7+i,count:8,length:3,dx:-1,dy:.6,bend:.5,dark:p.extra,light:p.accent});c.restore();
        c.restore();
      }
    }},
  {id:"montaria: corpo de quatro patas montado",tier:"creature",fn:"drawQuadruped",
    draw:c=>drawQuadruped(c,MOUNT_PALETTES.warhorse,WARHORSE_BODY,1.2)},
  {id:"montaria: Cavalo de Batalha visto de frente",tier:"creature",fn:"drawWarhorseFront",
    draw:c=>drawWarhorseFront(c,MOUNT_PALETTES.warhorse,1.3,{phase:1,moving:1,facing:1,view:"front"})},
  {id:"montaria: Cavalo de Batalha visto de costas",tier:"creature",fn:"drawWarhorseRear",
    draw:c=>drawWarhorseRear(c,MOUNT_PALETTES.warhorse,1.3,{phase:1,moving:1,facing:1,view:"back"})},
  {id:"montaria: Cavalo de Batalha em três quartos, de frente",tier:"creature",fn:"drawWarhorseFrontQuarter",
    draw:c=>drawWarhorseFrontQuarter(c,MOUNT_PALETTES.warhorse,1.3,{phase:1,moving:1,facing:1,view:"frontSide"})},
  {id:"montaria: Cavalo de Batalha em três quartos, de costas",tier:"creature",fn:"drawWarhorseRearQuarter",
    draw:c=>drawWarhorseRearQuarter(c,MOUNT_PALETTES.warhorse,1.3,{phase:1,moving:1,facing:1,view:"backSide"})},
  {id:"montaria: Leão do Fogo em três quartos, de frente",tier:"creature",fn:"drawLionFrontQuarter",
    draw:c=>drawLionFrontQuarter(c,MOUNT_PALETTES["fire-lion"],1.3,{phase:1,moving:1,facing:1,view:"frontSide"})},
  {id:"montaria: Leão do Fogo em três quartos, de costas",tier:"creature",fn:"drawLionRearQuarter",
    draw:c=>drawLionRearQuarter(c,MOUNT_PALETTES["fire-lion"],1.3,{phase:1,moving:1,facing:1,view:"backSide"})},
  {id:"montaria: Alce Imperial em três quartos, de frente",tier:"creature",fn:"drawElkFrontQuarter",
    draw:c=>drawElkFrontQuarter(c,MOUNT_PALETTES["imperial-elk"],1.3,{phase:1,moving:1,facing:1,view:"frontSide"})},
  {id:"montaria: Alce Imperial em três quartos, de costas",tier:"creature",fn:"drawElkRearQuarter",
    draw:c=>drawElkRearQuarter(c,MOUNT_PALETTES["imperial-elk"],1.3,{phase:1,moving:1,facing:1,view:"backSide"})},
  {id:"montaria: Unicórnio de Prata em três quartos, de frente",tier:"creature",fn:"drawUnicornFrontQuarter",
    draw:c=>drawUnicornFrontQuarter(c,MOUNT_PALETTES["silver-unicorn"],1.3,{phase:1,moving:1,facing:1,view:"frontSide"})},
  {id:"montaria: Unicórnio de Prata em três quartos, de costas",tier:"creature",fn:"drawUnicornRearQuarter",
    draw:c=>drawUnicornRearQuarter(c,MOUNT_PALETTES["silver-unicorn"],1.3,{phase:1,moving:1,facing:1,view:"backSide"})},
  {id:"montaria: Cabra da Montanha em três quartos, de frente",tier:"creature",fn:"drawGoatFrontQuarter",
    draw:c=>drawGoatFrontQuarter(c,MOUNT_PALETTES["mountain-goat"],1.3,{phase:1,moving:1,facing:1,view:"frontSide"})},
  {id:"montaria: Cabra da Montanha em três quartos, de costas",tier:"creature",fn:"drawGoatRearQuarter",
    draw:c=>drawGoatRearQuarter(c,MOUNT_PALETTES["mountain-goat"],1.3,{phase:1,moving:1,facing:1,view:"backSide"})},
  {id:"montaria: Urso das Cavernas em três quartos, de frente",tier:"creature",fn:"drawBearFrontQuarter",
    draw:c=>drawBearFrontQuarter(c,MOUNT_PALETTES["cavern-bear"],1.3,{phase:1,moving:1,facing:1,view:"frontSide"})},
  {id:"montaria: Urso das Cavernas em três quartos, de costas",tier:"creature",fn:"drawBearRearQuarter",
    draw:c=>drawBearRearQuarter(c,MOUNT_PALETTES["cavern-bear"],1.3,{phase:1,moving:1,facing:1,view:"backSide"})},
  {id:"montaria: Grifo Sombrio em três quartos, de frente",tier:"creature",fn:"drawGriffinFrontQuarter",
    draw:c=>drawGriffinFrontQuarter(c,MOUNT_PALETTES["dark-griffin"],1.3,{phase:1,moving:1,facing:1,view:"frontSide"})},
  {id:"montaria: Grifo Sombrio em três quartos, de costas",tier:"creature",fn:"drawGriffinRearQuarter",
    draw:c=>drawGriffinRearQuarter(c,MOUNT_PALETTES["dark-griffin"],1.3,{phase:1,moving:1,facing:1,view:"backSide"})},
  {id:"montaria: Lagarto das Areias em três quartos, de frente",tier:"creature",fn:"drawBasiliskFrontQuarter",
    draw:c=>drawBasiliskFrontQuarter(c,MOUNT_PALETTES["sand-basilisk"],1.3,{phase:1,moving:1,facing:1,view:"frontSide"})},
  {id:"montaria: Lagarto das Areias em três quartos, de costas",tier:"creature",fn:"drawBasiliskRearQuarter",
    draw:c=>drawBasiliskRearQuarter(c,MOUNT_PALETTES["sand-basilisk"],1.3,{phase:1,moving:1,facing:1,view:"backSide"})},
  {id:"cabeça do Lagarto das Areias",tier:"creature",fn:"drawSandBasiliskHead",
    draw:c=>drawSandBasiliskHead(c,2)},
  {id:"montaria: Besouro de Carga em três quartos, de frente",tier:"creature",fn:"drawBeetleFrontQuarter",
    draw:c=>drawBeetleFrontQuarter(c,MOUNT_PALETTES["cargo-beetle"],1.3,{phase:1,moving:1,facing:1,view:"frontSide"})},
  {id:"montaria: Besouro de Carga em três quartos, de costas",tier:"creature",fn:"drawBeetleRearQuarter",
    draw:c=>drawBeetleRearQuarter(c,MOUNT_PALETTES["cargo-beetle"],1.3,{phase:1,moving:1,facing:1,view:"backSide"})},
  {id:"cabeça do Besouro de Carga",tier:"creature",fn:"drawCargoBeetleHead",
    draw:c=>drawCargoBeetleHead(c,2)},
  {id:"montaria: Hipocampo das Marés em três quartos, de frente",tier:"creature",fn:"drawHippocampusFrontQuarter",
    draw:c=>drawHippocampusFrontQuarter(c,MOUNT_PALETTES["tidal-hippocampus"],1.3,{phase:1,moving:1,facing:1,view:"frontSide"})},
  {id:"montaria: Hipocampo das Marés em três quartos, de costas",tier:"creature",fn:"drawHippocampusRearQuarter",
    draw:c=>drawHippocampusRearQuarter(c,MOUNT_PALETTES["tidal-hippocampus"],1.3,{phase:1,moving:1,facing:1,view:"backSide"})},
  {id:"Hipocampo das Marés camada por camada (o desenho de lado)",tier:"creature",fn:"drawTidalHippocampusLayers",
    draw:c=>drawTidalHippocampusLayers(c,MOUNT_PALETTES["tidal-hippocampus"],2,(_layer,paint)=>paint())},
  {id:"montaria: molde do quadrúpede em três quartos",tier:"prop",fn:"drawQuarterBody",
    draw:c=>drawQuarterBody(c,MOUNT_PALETTES.warhorse,1.3,{phase:1,moving:1},1,WARHORSE_QUARTER,{head:()=>{},tail:()=>{},saddle:()=>{}})},
  {id:"montaria: Cabra da Montanha vista de frente",tier:"creature",fn:"drawGoatFront",
    draw:c=>drawGoatFront(c,MOUNT_PALETTES["mountain-goat"],1.3,{phase:1,moving:1,facing:1,view:"front"})},
  {id:"montaria: Cabra da Montanha vista de costas",tier:"creature",fn:"drawGoatRear",
    draw:c=>drawGoatRear(c,MOUNT_PALETTES["mountain-goat"],1.3,{phase:1,moving:1,facing:1,view:"back"})},
  {id:"montaria: Urso das Cavernas visto de frente",tier:"creature",fn:"drawBearFront",
    draw:c=>drawBearFront(c,MOUNT_PALETTES["cavern-bear"],1.3,{phase:1,moving:1,facing:1,view:"front"})},
  {id:"montaria: Urso das Cavernas visto de costas",tier:"creature",fn:"drawBearRear",
    draw:c=>drawBearRear(c,MOUNT_PALETTES["cavern-bear"],1.3,{phase:1,moving:1,facing:1,view:"back"})},
  {id:"montaria: Grifo Sombrio visto de frente",tier:"creature",fn:"drawGriffinFront",
    draw:c=>drawGriffinFront(c,MOUNT_PALETTES["dark-griffin"],1.3,{phase:1,moving:1,facing:1,view:"front"})},
  {id:"montaria: Grifo Sombrio visto de costas",tier:"creature",fn:"drawGriffinRear",
    draw:c=>drawGriffinRear(c,MOUNT_PALETTES["dark-griffin"],1.3,{phase:1,moving:1,facing:1,view:"back"})},
  {id:"montaria: Lagarto das Areias visto de frente",tier:"creature",fn:"drawBasiliskFront",
    draw:c=>drawBasiliskFront(c,MOUNT_PALETTES["sand-basilisk"],1.3,{phase:1,moving:1,facing:1,view:"front"})},
  {id:"montaria: Lagarto das Areias visto de costas",tier:"creature",fn:"drawBasiliskRear",
    draw:c=>drawBasiliskRear(c,MOUNT_PALETTES["sand-basilisk"],1.3,{phase:1,moving:1,facing:1,view:"back"})},
  {id:"montaria: Besouro de Carga visto de frente",tier:"creature",fn:"drawBeetleFront",
    draw:c=>drawBeetleFront(c,MOUNT_PALETTES["cargo-beetle"],1.3,{phase:1,moving:1,facing:1,view:"front"})},
  {id:"montaria: Besouro de Carga visto de costas",tier:"creature",fn:"drawBeetleRear",
    draw:c=>drawBeetleRear(c,MOUNT_PALETTES["cargo-beetle"],1.3,{phase:1,moving:1,facing:1,view:"back"})},
  {id:"montaria: Hipocampo das Marés visto de frente",tier:"creature",fn:"drawHippocampusFront",
    draw:c=>drawHippocampusFront(c,MOUNT_PALETTES["tidal-hippocampus"],1.3,{phase:1,moving:1,facing:1,view:"front"})},
  {id:"montaria: Hipocampo das Marés visto de costas",tier:"creature",fn:"drawHippocampusRear",
    draw:c=>drawHippocampusRear(c,MOUNT_PALETTES["tidal-hippocampus"],1.3,{phase:1,moving:1,facing:1,view:"back"})},
  {id:"montaria: Alce Imperial visto de frente",tier:"creature",fn:"drawElkFront",
    draw:c=>drawElkFront(c,MOUNT_PALETTES["imperial-elk"],1.3,{phase:1,moving:1,facing:1,view:"front"})},
  {id:"montaria: Alce Imperial visto de costas",tier:"creature",fn:"drawElkRear",
    draw:c=>drawElkRear(c,MOUNT_PALETTES["imperial-elk"],1.3,{phase:1,moving:1,facing:1,view:"back"})},
  {id:"montaria: Unicórnio de Prata visto de frente",tier:"creature",fn:"drawUnicornFront",
    draw:c=>drawUnicornFront(c,MOUNT_PALETTES["silver-unicorn"],1.3,{phase:1,moving:1,facing:1,view:"front"})},
  {id:"montaria: Unicórnio de Prata visto de costas",tier:"creature",fn:"drawUnicornRear",
    draw:c=>drawUnicornRear(c,MOUNT_PALETTES["silver-unicorn"],1.3,{phase:1,moving:1,facing:1,view:"back"})},
  {id:"montaria: corpo de cavalo de frente (com crina, escala, chifre e freio opcionais)",tier:"creature",fn:"equineFront",
    draw:c=>equineFront(c,MOUNT_PALETTES.warhorse,1.3,{phase:1,moving:1,facing:1,view:"front"},{hair:{dark:"#d8e4ff",light:"#ffffff"},scale:.95,horn:true,bridle:false})},
  {id:"montaria: corpo de cavalo de costas (com cauda e escala opcionais)",tier:"creature",fn:"equineRear",
    draw:c=>equineRear(c,MOUNT_PALETTES.warhorse,1.3,{phase:1,moving:1,facing:1,view:"back"},{hair:{dark:"#d8e4ff",light:"#ffffff"},scale:.95})},
  {id:"montaria: Leão do Fogo visto de frente",tier:"creature",fn:"drawLionFront",
    draw:c=>drawLionFront(c,MOUNT_PALETTES["fire-lion"],1.3,{phase:1,moving:1,facing:1,view:"front"})},
  {id:"montaria: Leão do Fogo visto de costas",tier:"creature",fn:"drawLionRear",
    draw:c=>drawLionRear(c,MOUNT_PALETTES["fire-lion"],1.3,{phase:1,moving:1,facing:1,view:"back"})},
  {id:"montaria: volume redondo com degradê (tronco, peito, garupa)",tier:"prop",fn:"axialBlob",
    draw:c=>{(["warhorse","fire-lion","silver-unicorn","cavern-bear"] as const).forEach((id,i)=>{c.save();c.translate(-30+i*20,-14);axialBlob(c,MOUNT_PALETTES[id],0,-14,9,8,i*.04);axialBlob(c,MOUNT_PALETTES[id],0,-26,7,5);c.restore();});}},
  {id:"montaria: músculo da coxa vista de frente ou de costas",tier:"prop",fn:"axialMuscle",
    draw:c=>{(["warhorse","fire-lion","silver-unicorn","cavern-bear"] as const).forEach((id,i)=>{c.save();c.translate(-30+i*20,-14);axialBlob(c,MOUNT_PALETTES[id],0,-16,10,9);axialMuscle(c,MOUNT_PALETTES[id],-4,-16,4.4,6.4);axialMuscle(c,MOUNT_PALETTES[id],4,-16,4.4,6.4);c.restore();});}},
  {id:"montaria: perna de frente ou de costas (casco)",tier:"prop",fn:"drawAxialLeg",
    draw:c=>{const spec={x:-8,hipY:-30,top:10,knee:5.4,ankle:3.2,upper:15.5,lower:15,foot:"hoof",far:false,splay:.6} as const;drawAxialLeg(c,MOUNT_PALETTES.warhorse,spec,3);drawAxialLeg(c,MOUNT_PALETTES.warhorse,{...spec,x:8,far:true},0);}},
  {id:"frame de composição regional",tier:"creature",fn:"renderRegionalFrame",
    draw:c=>renderRegionalFrame(c,{kind:"glacial-wolf",hp:CREATURE_CATALOG["glacial-wolf"].maxHp},0,0,1,
      {base:"#368cc4",light:"#a0f0fd",dark:"#24436e",accent:"#5bccf9",eye:"#e9fcfc"},
      (surface,colors,t)=>drawGlacialWolf(surface,{...colors,extra:"#9cc3dc"},t,{seed:.3,phase:0,moving:0,bite:0,wound:0}))},
  {id:"frame de composição segunda leva",tier:"creature",fn:"renderWave2Frame",
    draw:c=>renderWave2Frame(c,{kind:"summit-griffin",hp:CREATURE_CATALOG["summit-griffin"].maxHp},0,0,1,
      {base:"#88909e",dark:"#414957",light:"#d2d6d6",accent:"#d5a24c",eyes:"#ffc866"},griffin)},
  {id:"frame de composição fauna comum",tier:"creature",fn:"renderWave3Frame",
    draw:c=>renderWave3Frame(c,{kind:"dune-rat",hp:CREATURE_CATALOG["dune-rat"].maxHp},0,0,1,
      {base:"#98836b",light:"#ded3ae",dark:"#574c43",accent:"#b87871",eye:"#dfb55c",extra:"#c5aa93"},rat)},
  ...SECOND_WAVE_KINDS.map<ArtAsset>(kind => ({
    id:"nova espécie "+kind,tier:"creature",fn:"renderWave2Creature",
    draw:c=>renderWave2Creature(c,{kind,hp:CREATURE_CATALOG[kind].maxHp,id:"wave2-"+kind},0,0,1)
  })),
  ...SOUTH_COMMON_KINDS.map<ArtAsset>(kind=>({
    id:"sul comum "+kind,tier:"creature",fn:"renderWave3Creature",
    draw:c=>renderWave3Creature(c,{kind,hp:CREATURE_CATALOG[kind].maxHp,id:"wave3-"+kind},0,0,1)
  })),
  ...NPCS.filter(n => n.kind !== "sign" && n.kind !== "door").map<ArtAsset>(npc =>
    ({ id: "npc " + npc.id, tier: "character", fn: "renderNpc", draw: c => renderNpc(c, npc, 0, 0, false, 1) })),
  ...(["tree", "fire", "house", "arch"] as const).map<ArtAsset>(kind => ({ id: "cenário " + kind, tier: "structure",
    fn: "renderScenery", draw: c => { clearSceneryCache(); renderScenery(c, { kind, x: 64, y: 64, variant: 1 }, 0, 0, 1); } })),
  ...(["rock", "sign"] as const).map<ArtAsset>(kind => ({ id: "cenário " + kind, tier: "prop",
    fn: "renderScenery", draw: c => { clearSceneryCache(); renderScenery(c, { kind, x: 64, y: 64, variant: 1 }, 0, 0, 1); } })),
  ...(["ice-spire", "desert-obelisk", "coast-beacon", "mountain-monolith"] as const satisfies readonly RegionalLandmarkKind[])
    .map<ArtAsset>(kind => ({ id: "marco " + kind, tier: "structure", fn: "paintRegionalLandmark",
      draw: c => paintRegionalLandmark(c, kind, 0) })),
  // Acampamentos de gelo do Norte (ADR 0211): cada peça tem o seu arquivo em render/north/camps/ e entra no contrato sozinha, como `prop`.
  ...([0, 1, 2, 3] as const satisfies readonly CampVariant[]).map<ArtAsset>(variant => ({
    id: "acampamento " + CAMP_NAMES[variant], tier: "structure", fn: "paintNorthCamp", draw: c => paintNorthCamp(c, variant) })),
  { id: "acampamento: tenda de pele", tier: "prop", fn: "paintCampTent", draw: c => paintCampTent(c, CAMP_PIECES[0][0]!, 0, 0) },
  { id: "acampamento: tenda larga", tier: "prop", fn: "paintCampTent", draw: c => paintCampTent(c, CAMP_PIECES[1][1]!, 1, 1) },
  { id: "acampamento: fogueira", tier: "prop", fn: "paintCampFire", draw: c => paintCampFire(c, CAMP_PIECES[0][3]!, 0, 3, 0.4) },
  { id: "acampamento: totem", tier: "prop", fn: "paintCampTotem", draw: c => paintCampTotem(c, CAMP_PIECES[1][0]!, 1, 0) },
  { id: "acampamento: varal", tier: "prop", fn: "paintCampRack", draw: c => paintCampRack(c, CAMP_PIECES[0][4]!, 0, 4) },
  { id: "acampamento: trenó", tier: "prop", fn: "paintCampSled", draw: c => paintCampSled(c, CAMP_PIECES[0][5]!, 0, 5) },
  { id: "acampamento: estaca", tier: "prop", fn: "paintCampStake", draw: c => paintCampStake(c, CAMP_PIECES[2][0]!, 2, 0) },
  { id: "acampamento: estaca com pena", tier: "prop", fn: "paintCampStake", draw: c => paintCampStake(c, CAMP_PIECES[2][1]!, 2, 1) },
  { id: "acampamento: chão pisado", tier: "prop", fn: "paintCampGround", draw: c => paintCampGround(c, 1) },
  { id: "acampamento: tronco-banco do Pouso do Viajante", tier: "prop", fn: "paintCampBench", draw: c => paintCampBench(c, CAMP_PIECES[3][4]!, 3, 4) },
  { id: "acampamento: fogueira do Pouso do Viajante", tier: "prop", fn: "paintCampFire", draw: c => paintCampFire(c, CAMP_PIECES[3][3]!, 3, 3, 0.4) },
  // Ruínas geladas do Norte (ADR 0220): cada peça tem o seu arquivo em render/north/ruins/ e entra no contrato sozinha, como `prop`.
  ...([0, 1, 2] as const satisfies readonly IceRuinVariant[]).map<ArtAsset>(variant => ({
    id: "ruína gelada " + ICE_RUIN_NAMES[variant], tier: "structure", fn: "paintIceRuin", draw: c => paintIceRuin(c, variant) })),
  { id: "ruína gelada: lanço de muro", tier: "prop", fn: "paintIceRuinWall", draw: c => paintIceRuinWall(c, ICE_RUIN_PIECES[0][0]!, 0, 0) },
  { id: "ruína gelada: toco de torre", tier: "prop", fn: "paintIceRuinWall", draw: c => paintIceRuinWall(c, ICE_RUIN_PIECES[2][0]!, 2, 0) },
  { id: "ruína gelada: coluna quebrada", tier: "prop", fn: "paintIceRuinPillar", draw: c => paintIceRuinPillar(c, ICE_RUIN_PIECES[0][2]!, 0, 2) },
  { id: "ruína gelada: estátua de cavaleiro", tier: "prop", fn: "paintIceRuinStatue", draw: c => paintIceRuinStatue(c, ICE_RUIN_PIECES[1][2]!, 1, 2) },
  { id: "ruína gelada: estátua sem cabeça", tier: "prop", fn: "paintIceRuinStatue", draw: c => paintIceRuinStatue(c, ICE_RUIN_PIECES[2][7]!, 2, 7) },
  { id: "ruína gelada: braseiro de chama azul", tier: "prop", fn: "paintIceRuinBrazier", draw: c => paintIceRuinBrazier(c, ICE_RUIN_PIECES[0][6]!, 0, 6, 0.4) },
  { id: "ruína gelada: entulho", tier: "prop", fn: "paintIceRuinRubble", draw: c => paintIceRuinRubble(c, ICE_RUIN_PIECES[0][8]!, 0, 8) },
  { id: "ruína gelada: chão de lajes", tier: "prop", fn: "paintIceRuinGround", draw: c => paintIceRuinGround(c, 1) },
  { id: "ruína gelada: peça avulsa", tier: "prop", fn: "paintIceRuinPiece", draw: c => paintIceRuinPiece(c, ICE_RUIN_PIECES[0][0]!, 0, 0) },
  { id: "acampamento: peça avulsa", tier: "prop", fn: "paintCampPiece", draw: c => paintCampPiece(c, CAMP_PIECES[0][0]!, 0, 0) },
  ...([0, 1, 2, 3] as const satisfies readonly RuinVariant[]).map<ArtAsset>(variant => ({
    id: "ruína " + RUIN_NAMES[variant], tier: "structure", fn: "paintSouthRuin",
    draw: c => paintSouthRuin(c, variant, "all") })),
  // Peças das ruínas (ADR 0040): cada uma tem o seu arquivo em render/south/ruins/ e entra no contrato sozinha, como `prop`
  // (a ruína inteira acima segue como `structure`). O brilho é adiado pela ruína; aqui ele roda logo depois da peça.
  ...([1, 3] as const).map<ArtAsset>(v => ({ id: "ruína: parede " + RUIN_NAMES[v], tier: "prop", fn: "paintRuinWall",
    draw: c => withGlints(g => paintRuinWall(c, RUIN_PIECES[v].find(p => p.kind === "wall")!, v, RUIN_PIECES[v].findIndex(p => p.kind === "wall"), v === 3 ? MUDBRICK : SANDSTONE, g)) })),
  { id: "ruína: coluna da colunata", tier: "prop", fn: "paintRuinColumn",
    draw: c => withGlints(g => paintRuinColumn(c, RUIN_PIECES[0][1]!, 0, 1, SANDSTONE, g)) },
  ...[2, 3].map<ArtAsset>(i => ({ id: "ruína: pilar do templo " + (i === 2 ? "(arco)" : "(estandarte)"), tier: "prop", fn: "paintRuinPillar",
    draw: c => withGlints(g => paintRuinPillar(c, RUIN_PIECES[1][i]!, i, SANDSTONE, g)) })),
  { id: "ruína: forno do povoado", tier: "prop", fn: "paintRuinOven", draw: c => withGlints(g => paintRuinOven(c, RUIN_PIECES[3][4]!, g)) },
  { id: "ruína: degraus", tier: "prop", fn: "paintRuinSteps", draw: c => paintRuinSteps(c, RUIN_PIECES[0][0]!, 0) },
  { id: "ruína: piso da torre", tier: "prop", fn: "paintRuinTowerFloor", draw: c => paintRuinTowerFloor(c, RUIN_PIECES[2][0]!, 2) },
  { id: "ruína: piso de barro", tier: "prop", fn: "paintRuinClayFloor", draw: c => paintRuinClayFloor(c, RUIN_PIECES[3][0]!, 3) },
  { id: "ruína: tambor de coluna", tier: "prop", fn: "paintRuinDrum", draw: c => paintRuinDrum(c, RUIN_PIECES[0][7]!, 0, 7) },
  ...[5, 6].map<ArtAsset>(i => ({ id: "ruína: pote " + (i === 5 ? "grande" : "pequeno"), tier: "prop", fn: "paintRuinPot",
    draw: c => paintRuinPot(c, RUIN_PIECES[3][i]!, i === 5 ? 0 : 1) })),
  ...([0, 1, 2, 3] as const).map<ArtAsset>(v => ({ id: "ruína: chão em volta " + RUIN_NAMES[v], tier: "prop", fn: "paintRuinGround",
    draw: c => paintRuinGround(c, v) })),
  // Prédios da cidade do Poço Negro (ADR 0043): um pintor por prédio, cada um no seu arquivo; a chama animada entra junto
  // do prédio que a tem (o corpo fica no cache e só a chama é pintada a cada quadro).
  ...([["Fortaleza do Poço", paintFortaleza, "paintFortaleza"], ["Fornalha dos Trolls", paintFornalha, "paintFornalha"],
    ["Hospedaria Sombra do Escorpião", paintHospedaria, "paintHospedaria"], ["Bazar das Raridades", paintBazar, "paintBazar"],
    ["Casa de Venenos", paintCasaDeVenenos, "paintCasaDeVenenos"], ["Templo do Sol Negro", paintTemplo, "paintTemplo"],
    ["Ossuário", paintOssuario, "paintOssuario"], ["Estábulo de Lagartos", paintEstabulo, "paintEstabulo"],
    ["Casa de Argila", paintCasaDeArgila, "paintCasaDeArgila"], ["Tenda de Couro", paintTendaDeCouro, "paintTendaDeCouro"],
    ["Casebre de Ossos", paintCasebreDeOssos, "paintCasebreDeOssos"], ["Barraca sobre Estacas", paintBarracaSobreEstacas, "paintBarracaSobreEstacas"]] as const)
    .map<ArtAsset>(([name, paint, fn]) => ({ id: "prédio " + name, tier: "structure", fn, draw: c => paint(c) })),
  { id: "prédio com chama: Fornalha dos Trolls", tier: "structure", fn: "paintBuildingFlame",
    draw: c => { paintFornalha(c); paintBuildingFlame(c, 1, 0.4); } },
  { id: "prédio com chama: Casa de Venenos", tier: "structure", fn: "paintBuildingFlame",
    draw: c => { paintCasaDeVenenos(c); paintBuildingFlame(c, 4, 0.4); } },
  // Muralha, portão, torres de guarda e poço da cidade (ADR 0049): um pintor por peça; o fogo e a água animados entram junto.
  ...([0, 1, 2, 3] as const).map<ArtAsset>(v => ({ id: "muralha da cidade " + v, tier: "structure", fn: "paintCityWall", draw: c => paintCityWall(c, v) })),
  ...([0, 1] as const).map<ArtAsset>(v => ({ id: v === 0 ? "Portão das Presas" : "Portão dos Ossos", tier: "structure", fn: "paintCityGate", draw: c => paintCityGate(c, v) })),
  ...([0, 1] as const).map<ArtAsset>(v => ({ id: "torre de guarda " + v, tier: "structure", fn: "paintCityWatchtower", draw: c => paintCityWatchtower(c, v) })),
  { id: "Poço Negro (o poço)", tier: "structure", fn: "paintCityWell", draw: c => paintCityWell(c) },
  // Muralha, portão e torres da capital dos povos humanos (ADR 0056): um pintor por peça, na pasta da região central.
  ...([0, 1, 2, 3, 4, 5, 6, 7] as const).map<ArtAsset>(v => ({ id: v < 4 ? "muralha da capital " + v : "meio trecho da muralha da capital " + (v - 4), tier: "structure", fn: "paintCapitalWall", draw: c => paintCapitalWall(c, v) })),
  ...([0, 1] as const).map<ArtAsset>(v => ({ id: "muro de lado da capital " + v, tier: "structure", fn: "paintCapitalWallSide", draw: c => paintCapitalWallSide(c, v) })),
  { id: "Grande Portão da capital", tier: "structure", fn: "paintCapitalGate", draw: c => paintCapitalGate(c, 0) },
  ...([0, 1] as const).map<ArtAsset>(v => ({ id: v === 0 ? "torre de canto da capital" : "torre do portão da capital", tier: "structure", fn: "paintCapitalTower", draw: c => paintCapitalTower(c, v) })),
  // Piso da capital e o monumento da praça (ADR 0057): as pedras das ruas, o meio-fio, um anel e um raio da rosa dos ventos.
  { id: "piso da capital: pedras da rua", tier: "prop", fn: "paintCapitalPaving", draw: c => paintCapitalPaving(c, { x: 0, y: 0, tx: -1, ty: -830, seed: 842136, plaza: false }) },
  { id: "piso da capital: meio-fio", tier: "prop", fn: "paintCapitalPaving",
    draw: c => paintCapitalPaving(c, { x: 0, y: 0, tx: -1, ty: -830, seed: 842136, plaza: false, edges: { n: true, e: true, s: false, w: true } }) },
  { id: "piso da capital: anel da praça", tier: "prop", fn: "paintCapitalPaving", draw: c => paintCapitalPaving(c, { x: 0, y: 0, tx: -4, ty: -803, seed: 842136, plaza: true }) },
  { id: "piso da capital: raio da praça", tier: "prop", fn: "paintCapitalPaving", draw: c => paintCapitalPaving(c, { x: 0, y: 0, tx: -3, ty: -794, seed: 842136, plaza: true }) },
  { id: "monumento da Concórdia", tier: "structure", fn: "paintCapitalMonument", draw: c => paintCapitalMonument(c, 0) },
  // Vida na capital (ADR 0106): o poste de lampião, o banco de praça e as três árvores dos terrenos sem edifício.
  { id: "poste de lampião da capital", tier: "prop", fn: "paintCapitalLamp", draw: c => paintCapitalLamp(c, 0) },
  ...([0, 1] as const).map<ArtAsset>(v => ({ id: "banco de praça da capital " + v, tier: "prop", fn: "paintCapitalBench", draw: c => paintCapitalBench(c, v) })),
  ...([0, 1, 2] as const).map<ArtAsset>(v => ({ id: ["carvalho", "cipreste", "cerejeira"][v] + " da capital", tier: "prop", fn: "paintCapitalTree", draw: c => paintCapitalTree(c, v) })),
  // Edifícios da Cidadela dos Povos (ADR 0058): um pintor por edifício, na pasta da região central.
  { id: "Salão do Conselho dos Povos", tier: "structure", fn: "paintCouncilHall", draw: paintCouncilHall },
  { id: "Quartel da Guarda", tier: "structure", fn: "paintGuardBarracks", draw: paintGuardBarracks },
  { id: "Salão da Ordem dos Cavaleiros", tier: "structure", fn: "paintKnightsHall", draw: paintKnightsHall },
  { id: "Academia Arcana", tier: "structure", fn: "paintArcaneAcademy", draw: paintArcaneAcademy },
  // Edifícios da Alameda das Guildas (ADR 0060).
  { id: "Irmandade dos Arqueiros", tier: "structure", fn: "paintArchersLodge", draw: paintArchersLodge },
  { id: "Hospedaria dos Viajantes", tier: "structure", fn: "paintTravelersInn", draw: paintTravelersInn },
  { id: "Casa da Moeda e dos Mercadores", tier: "structure", fn: "paintMintHall", draw: paintMintHall },
  { id: "Templo da Concórdia", tier: "structure", fn: "paintConcordTemple", draw: paintConcordTemple },
  { id: "torre de guarda com fogo", tier: "structure", fn: "paintCityPropAnimation", draw: c => { paintCityWatchtower(c, 0); paintCityPropAnimation(c, "tower", 0, 0.4); } },
  { id: "poço com reflexos na água", tier: "structure", fn: "paintCityPropAnimation", draw: c => { paintCityWell(c); paintCityPropAnimation(c, "well", 0, 0.4); } },
  // Piso da cidade do Poço Negro (ADR 0042): um tile de pedra, um com meio-fio e um da praça com o anel de bronze.
  { id: "piso da cidade: lajes", tier: "prop", fn: "paintCityPaving", draw: c => paintCityPaving(c, { x: 0, y: 0, tx: 3, ty: 15493, seed: 842136, plaza: false }) },
  { id: "piso da cidade: meio-fio e areia", tier: "prop", fn: "paintCityPaving",
    draw: c => paintCityPaving(c, { x: 0, y: 0, tx: 3, ty: 15493, seed: 842136, plaza: false, edges: { n: true, e: true, s: false, w: true } }) },
  { id: "piso da cidade: anel de bronze da praça", tier: "prop", fn: "paintCityPaving",
    draw: c => paintCityPaving(c, { x: 0, y: 0, tx: 3, ty: 7756, seed: 842136, plaza: true }) },
  // A feira e a vida da cidade (ADR 0050): tendas, barraca, tochas (com fogo), ossos, barril, placa, palmeira, arena e curral.
  ...([0, 1, 2, 3, 4] as const).map<ArtAsset>(v => ({ id: "tenda da feira " + v, tier: "structure", fn: "paintCityTent", draw: c => paintCityTent(c, v) })),
  { id: "barraca de feira", tier: "structure", fn: "paintCityStall", draw: c => paintCityStall(c) },
  ...([0, 1] as const).map<ArtAsset>(v => ({ id: "tocha da cidade " + v, tier: "prop", fn: "paintCityTorch", draw: c => paintCityTorch(c, v) })),
  { id: "tocha da cidade com fogo", tier: "prop", fn: "paintCityPropAnimation", draw: c => { paintCityTorch(c, 0); paintCityPropAnimation(c, "torch", 0, 0.4); } },
  { id: "ossos espalhados", tier: "prop", fn: "paintCityBones", draw: c => paintCityBones(c) },
  { id: "barril da cidade", tier: "prop", fn: "paintCityBarrel", draw: c => paintCityBarrel(c) },
  { id: "placa da cidade", tier: "prop", fn: "paintCitySign", draw: c => paintCitySign(c) },
  { id: "palmeira do oásis", tier: "structure", fn: "paintCityPalm", draw: c => paintCityPalm(c) },
  { id: "arena de lagartos", tier: "structure", fn: "paintCityArena", draw: c => paintCityArena(c) },
  { id: "curral dos lagartos", tier: "structure", fn: "paintCityCorral", draw: c => paintCityCorral(c) },
  // Uma peça por torre, cada uma com o nome do seu próprio pintor (um arquivo por torre em render/south/towers/).
  ...TOWERS.map<ArtAsset>(tower => ({ id: "torre " + tower.name, tier: "structure",
    fn: ({ "vigia-caida": "paintTorreDoVigiaCaida", miragem: "paintTorreDaMiragem", "sol-negro": "paintTorreDoSolNegro" } as const)[tower.id],
    draw: c => TOWER_PAINTERS[tower.id](c) })),
  // Interior das torres (ADR 0021): três peças físicas por torre, cada torre com o seu estilo em render/south/towers/interior/.
  ...TOWERS.flatMap<ArtAsset>(tower => {
    const style = TOWER_INTERIOR_STYLES[tower.id];
    return [
      ...(["south", "east"] as const).map<ArtAsset>(side => ({ id: `face de tijolo ${tower.name} ${side}`,
        tier: "prop", fn: "drawTowerWallFace", draw: c => drawTowerWallFace(c, style, 0, 0, side, .61) })),
      { id: `fresta de janela ${tower.name}`, tier: "prop", fn: "drawTowerWindow",
        draw: c => drawTowerWindow(c, style, 0, 0, .61) },
      { id: `lampião de parede ${tower.name}`, tier: "prop", fn: "drawTowerSconce",
        draw: c => drawTowerSconce(c, style, 0, 0, .61) },
    ];
  }),
  // Moedas no chão (ADR 0024): uma peça por moeda, com a marca de cada uma.
  ...COIN_TIERS.map<ArtAsset>(coin => ({ id: "moedas no chão " + coin.name, tier: "prop", fn: "renderCoinDrop",
    draw: c => renderCoinDrop(c, coin.id, 0, 0, .6) })),
  // Estradas (ADR 0034): marcas de roda nos dois sentidos e nos dois materiais, pedras e as duas transições.
  ...(["earth", "sand"] as const).flatMap<ArtAsset>(surface => [
    ...(["x", "y"] as const).map<ArtAsset>(axis => ({ id: `marca de roda ${surface} ${axis}`, tier: "prop", fn: "drawWheelRut",
      draw: c => drawWheelRut(c, { kind: "rut", surface, axis, across: 16, shiftA: -1, shiftB: 1.2, fadeA: 1, fadeB: 1, variation: .61 }, 0, 0) })),
    { id: `pedras da estrada ${surface}`, tier: "prop", fn: "drawRoadStones",
      draw: c => drawRoadStones(c, { kind: "stones", surface, x: 16, y: 16, variation: .61 }, 0, 0) },
  ]),
  ...(["grass", "sand"] as const).flatMap<ArtAsset>(edge => ([0, 1, 2, 3] as const).map<ArtAsset>(side => ({
    id: `borda da estrada ${edge} lado ${side}`, tier: "prop", fn: "drawRoadVerge",
    draw: c => drawRoadVerge(c, { kind: "verge", side, edge, variation: .61 }, 0, 0) }))),
  // Pedras (ADR 0035): o formato de cada estilo é uma peça própria.
  ...([0, 1, 2, 3, 4, 5] as const).flatMap<ArtAsset>(shape => [
    { id: `pedra de musgo formato ${shape}`, tier: "prop", fn: "drawMossRock", draw: c => drawMossRock(c, shape) },
    { id: `pedra de arenito formato ${shape}`, tier: "prop", fn: "drawSandstoneRock", draw: c => drawSandstoneRock(c, shape) },
    { id: `pedra de neve formato ${shape}`, tier: "prop", fn: "drawFrostRock", draw: c => drawFrostRock(c, shape) },
    { id: `bloco de geleira formato ${shape}`, tier: "prop", fn: "drawIceBlock", draw: c => drawIceBlock(c, shape) },
  ]),
  // Pinheiros do Norte (ADR 0201): quatro formatos nevados e o tronco sem grama.
  ...([0, 1, 2, 3] as const).map<ArtAsset>(shape => ({ id: `pinheiro nevado formato ${shape}`, tier: "prop", fn: "drawWinterPine", draw: c => drawWinterPine(c, shape) })),
  { id: "tronco do pinheiro nevado", tier: "prop", fn: "drawWinterTrunk", draw: c => drawWinterTrunk(c) },
  // Decoração do deserto do Sul (ADR 0036): cada formato de cada peça é uma peça própria.
  ...([0, 1, 2, 3] as const).flatMap<ArtAsset>(shape => [
    { id: `capim seco formato ${shape}`, tier: "prop", fn: "drawDryGrass", draw: c => drawDryGrass(c, shape) },
    { id: `arbusto seco formato ${shape}`, tier: "prop", fn: "drawDesertShrub", draw: c => drawDesertShrub(c, shape) },
    { id: `ossos formato ${shape}`, tier: "prop", fn: "drawBones", draw: c => drawBones(c, shape) },
    { id: `cacto formato ${shape}`, tier: "prop", fn: "drawDesertCactus", draw: c => drawDesertCactus(c, shape) },
    { id: `terra rachada formato ${shape}`, tier: "prop", fn: "drawCrackedEarth", draw: c => drawCrackedEarth(c, shape) },
  ]),
  { id: "barril de referência", tier: "prop", fn: "renderBarrelReference", draw: c => renderBarrelReference(c, 0, 0, "b1") },
  ...(["verdant", "glacial", "desert", "coastal", "basalt", "marsh"] as const)
    .flatMap<ArtAsset>(theme => [
      { id: "formação subterrânea " + theme, tier: "prop", fn: "drawCaveFormation",
        draw: c => drawCaveFormation(c, theme, 0, 0, .61) },
      { id: "cogumelos luminosos " + theme, tier: "prop", fn: "drawGlowMushroom",
        draw: c => drawGlowMushroom(c, theme, 0, 0, .61) },
      { id: "poça de musgo luminoso " + theme, tier: "prop", fn: "drawGlowPool",
        draw: c => drawGlowPool(c, theme, 0, 0, .61) },
      { id: "poça de água luminosa " + theme, tier: "prop", fn: "drawGlowPuddle",
        draw: c => drawGlowPuddle(c, theme, 0, 0, .61) },
      { id: "círculo de cogumelos " + theme, tier: "prop", fn: "drawFairyRing",
        draw: c => drawFairyRing(c, theme, 0, 0, .61) },
      { id: "escada subterrânea " + theme, tier: "prop", fn: "drawCaveExitStair",
        draw: c => drawCaveExitStair(c, theme, 0, 0) },
      { id: "escada de descida " + theme, tier: "prop", fn: "drawCaveDownStair",
        draw: c => drawCaveDownStair(c, theme, 0, 0) },
      ...(theme === "verdant" ? (["spores", "sap"] as const).map(kind => ({ id: "ponto de coleta " + kind, tier: "prop" as const, fn: "drawCaveHerb",
        draw: (c: CanvasRenderingContext2D) => drawCaveHerb(c, kind, 0, 0, 0) })) : []), // igual em todo tema: duas peças só
      ...(theme === "verdant" ? [{ id: "baú da toca", tier: "prop" as const, fn: "drawCaveChest",
        draw: (c: CanvasRenderingContext2D) => drawCaveChest(c, 0, 0, 0) }] : []), // o baú é igual em todo tema: uma peça só
      ...(["south", "east"] as const).map<ArtAsset>(side => ({
        id: "face rochosa " + theme + " " + side,
        tier: "prop", fn: "drawCaveWallFace",
        draw: c => drawCaveWallFace(c, theme, 0, 0, side, .61),
      })),
    ]),
  ...([
    ["verdant","hole"],["glacial","hole"],["desert","stairs"],
    ["coastal","stairs"],["basalt","ladder"],["marsh","ladder"],
  ] as const satisfies readonly (readonly [CaveTheme,CaveEntranceKind])[])
    .map<ArtAsset>(([theme,kind],i) => {
      const entry:CaveEntrance={id:"cave-test:"+theme,tileX:22+i,tileY:11,
        x:0,y:0,name:"Entrada "+theme,theme,kind,seed:842136};
      return {id:"entrada de caverna "+theme+" ("+kind+")",
        tier:"prop",fn:"drawCaveEntrance",
        draw:c=>drawCaveEntrance(c,entry,0,0,1)};
    }),
];

/** Funções `render*`/`draw*` que NÃO são peças: compõem cenas inteiras. Cada exceção precisa de motivo. */
export const NOT_AN_ASSET: Record<string, string> = {
  paintMageV03: "adaptador de atlas opt-in, auditado no teste de PNG e navegador do Mago V03",
  paintMageV03Bolt: "adaptador de atlas opt-in, auditado no teste de PNG e navegador do Mago V03",
  ellipse: "primitiva compartilhada de draw.ts, usada por todas as peças",
  softShadow: "primitiva compartilhada de draw.ts, usada por todas as peças",
  pill: "primitiva compartilhada de draw.ts, usada por todas as peças",
  limb: "primitiva compartilhada de draw.ts, usada por todas as peças",
  point: "primitiva de círculo do pintor compartilhado, não é uma espada ou peça isolada",
  star: "primitiva de estrela do pintor compartilhado, não é uma peça isolada",
  paintSword: "compositor genérico de uma espada; a peça final drawKnightSword já é auditada para todas as onze armas",
  paintSwordTrail: "pintor compartilhado do rastro do golpe; efeito transitório auditado em testes de regressão",
  drawKnightTrail: "rastro temporário composto com a espada e o golpe do herói; cada lâmina está registrada em ASSETS",
  paintSnowGround: "textura de chão de um tile de neve (ondas de vento, brilhos, capim seco), não uma peça isolada; coberta em tests/regions/north-snow-art.test.ts",
  drawWorldView: "compõe a cena inteira a partir das peças registradas",
  drawWorldAtlas: "cartografia do mapa, não uma peça de arte",
  drawInterior: "composição de ambiente interno; as peças dele devem ser registradas se forem extraídas",
  drawCaveView: "composição de cena com sprites já registrados; teste direto em tests/cave-art-contract.test.ts",
  drawCaveAtlas: "cartografia do andar interno; teste direto em tests/cave-art-contract.test.ts",
};
