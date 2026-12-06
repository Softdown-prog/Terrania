import { computed, Injectable, signal } from '@angular/core';
import type { CaveMapState, CompanionHud, CompanionOffer, GameUi, HeroHudState, NearbyAction, NpcOffer, Preferences } from '../ui/GameUi.ts';
import { MOUNTS, MOUNT_IDS, RIDING_LEVEL, STABLE_UPGRADE_PRICE, type MountId } from '../actors/MountCatalog.ts';
import { HALTER_GEL_COST, type MountAction, type MountView } from '../engine/mounts/MountStable.ts';
import { WEAPONS, WEAPON_IDS, weaponUnlocked, type WeaponId, type WeaponLoadout } from '../engine/character/Weapons.ts';
import { EQUIPMENT_SLOTS, GEAR, gearDefense, gearIdsFor, gearLevel, gearSetName, gearUnlocked, type GearDefinition, type EquipmentSlot, type GearId, type GearSlot, type GearState } from '../engine/character/Equipment.ts';
import type { BattleCreature } from '../engine/combat/ClassicBattleList.ts';
import { questGuide, questPanel, trackedEntry, type JournalEntry, type JournalPlace, type QuestGuide } from '../engine/quests/journal/index.ts';
import { questPanelReveal } from '../engine/quests/journal/panelReveal.ts';
import type { ExperienceProgress } from '../engine/character/Experience.ts';
import { bowItemIcon, crookItemIcon, foodItemIcon, gearItemIcon, slotItemIcon, staffItemIcon, weaponItemIcon, type ItemIconId } from './item-icon.component.ts';
import { ARROWS, ARROW_IDS, arrowPurchase, type ArrowId } from '../engine/character/Arrows.ts';
import { BOWS, BOW_IDS, DEFAULT_BOW, bowUnlocked, type BowId } from '../engine/character/Bows.ts';
import { CROOKS, CROOK_IDS, DEFAULT_CROOK, crookUnlocked, type CrookId } from '../engine/character/Crooks.ts';
import { EMPTY_QUIVER, type Quiver } from '../engine/character/Quiver.ts';
import { DEFAULT_STAFF, STAFF_IDS, STAVES, isStaffId, staffUnlocked, type StaffId } from '../engine/character/Staves.ts';
import type { StaffLoadout } from '../engine/character/StaffLoadout.ts';
import { southRareLootByName } from '../monsters/rareLoot.ts';
import { SOUTH_MOUNT_SALES } from '../engine/mounts/southMountSales.ts';
import { BANK_STEPS } from '../engine/character/center/bank/index.ts';
import { DEFAULT_STATION, destinationsFrom, type StationId } from '../engine/travel/fastTravel/index.ts';
import { DEFAULT_RESPAWN_POINT, RESPAWN_POINTS, type RespawnPointId } from '../engine/character/center/shrine/index.ts';
import { HERO_CLASSES, HERO_CLASS_IDS, isHeroClassPlayable, sameManaMeter, type HeroClassId, type ManaMeter } from '../engine/character/classes/index.ts';
import { describeStaffEffect } from '../game/messages/staffEffects.ts';
import { themeOfPiece, type MageSetTheme } from '../render/hero/mage/sets/index.ts';
import { describeGearBonus, describeGearTotals } from '../game/messages/gearBonus.ts';
import { NO_GEAR_BONUS, gearBonus } from '../engine/character/gearBonus.ts';
import { HERO_CLASS_HINT, HERO_CLASS_INTRO, HERO_CLASS_LOCKED, HERO_CLASS_TITLE } from '../game/messages/classIntro.ts';
import { COIN_TIERS, coinBreakdown, describeCoins, marketFor, materialSalePrice, type MarketId } from '../engine/character/coins/index.ts';
import { ELIXIR_RECIPES, craftPlan, elixirRecipe, emptyElixirCounts, type ElixirCounts, type ElixirId } from '../engine/character/south/alchemy/index.ts';
import { clampQuantity } from '../engine/character/trade/bulkTrade.ts';
import { planSellAll, type SellAllPlan } from '../engine/character/trade/sellAll.ts';
import { INITIAL_TRADE_QUANTITY, foodPlanFor, foodTotalCost, potionGelCostOf, foodQuantityShown, maxFoodQuantity, maxPotionQuantity, potionPlanFor, potionQuantityShown, setFoodQuantity, setPotionQuantity, stepFoodQuantity, stepPotionQuantity, type TradeQuantityState, type TradeWallet } from './tradeQuantity.ts';
import { FOOD_IDS, FOODS, MAX_NUTRITION, emptyFoodCounts, type FoodCounts, type FoodId, type NutritionState } from '../engine/character/Food.ts';

const ACTION_LABELS: Record<NearbyAction, string> = {
  talk: 'Conversar',
  read: 'Ler',
  enter: 'Entrar',
  leave: 'Subir',
  ascend: 'Subir',
  descend: 'Descer',
  tracks: 'Examinar pegadas',
  tame: 'Acalmar cavalo',
};

/** Somente a visualização da bolsa; quantidades e propriedade vêm do motor. */
export interface BackpackItemView {
  readonly id: string;
  readonly kind: 'material' | 'potion' | 'food' | 'gear' | 'weapon' | 'coin' | 'elixir';
  readonly name: string;
  readonly description: string;
  readonly icon: ItemIconId;
  /** O nome do item de monstro, quando ele é desenhado por `app-loot-icon` (ADR 0239) em vez de `icon`. */
  readonly loot?: string;
  /** A ficha de cor do conjunto, nas roupas do Mago (ADR 0080). */
  readonly iconSet?: MageSetTheme | null;
  readonly quantity: number;
  readonly rarity?: 'rare';
  readonly foodId?: FoodId;
  readonly elixirId?: ElixirId;
  readonly gearId?: GearId;
  readonly weaponId?: WeaponId;
  readonly defense?: number;
  readonly comparedDefense?: number;
  readonly damage?: number;
  readonly comparedDamage?: number;
}
type BackpackFilter = 'all' | 'supplies' | 'gear';
type InventoryTab = 'bag' | 'equipment' | 'map' | 'quests';

@Injectable()
export class HudService implements GameUi {
  readonly mountCatalog = MOUNTS;
  /** O que o Domador Rukh vende no Poço Negro (ADR 0028). */
  readonly mountSales = SOUTH_MOUNT_SALES;
  buyMount(id: MountId): void { this.mountAction(`buy:${id}`); }
  rideMount(id: MountId): void { this.mountAction(`mount:${id}`); }
  readonly ridingLevelRequirement = RIDING_LEVEL;
  readonly stableUpgradeCost = STABLE_UPGRADE_PRICE;
  /** Valor em moedas para a tela, como "2 Cripta Coin e 50 Terrania Gold" (ADR 0025). */
  coinText(amount: number): string { return describeCoins(amount); }
  readonly mountIds = MOUNT_IDS;
  readonly mountView = signal<MountView>({
    stableTier:0,ridingTier:0,owned:[],active:null,stamina:0,maxStamina:0,
    quest:null,questHint:'Procure o Mestre de Estábulos na vila.',
  },{equal:(a,b)=>a.stableTier===b.stableTier&&a.ridingTier===b.ridingTier&&
    a.active===b.active&&Math.round(a.stamina)===Math.round(b.stamina)&&
    a.questHint===b.questHint&&a.quest?.id===b.quest?.id&&
    a.quest?.step===b.quest?.step&&a.quest?.count===b.quest?.count&&
    a.owned.join(',')===b.owned.join(',')});
  readonly mountFeedback = signal('');
  readonly travelNotice = signal('');
  private travelNoticeTimer: ReturnType<typeof setTimeout> | null = null;
  readonly targetCombat = signal(false);
  readonly combatTarget = signal<string | null>(null);
  readonly battleCreatures = signal<readonly BattleCreature[]>([]);
  readonly battleTargetId = signal<string | null>(null);
  readonly hp = signal(100);
  readonly awaitingRespawn = signal(false);
  readonly maxHp = signal(100);
  /** A barra de mana do Mago (ADR 0071); `null` esconde a barra. Só muda quando o número inteiro, a porcentagem ou o aviso mudam. */
  readonly mana = signal<ManaMeter | null>(null, { equal: sameManaMeter });
  readonly progression = signal<ExperienceProgress | null>(null, {
    equal: (previous, next) => previous === next || (previous !== null && next !== null &&
      previous.level === next.level && previous.earned === next.earned && previous.needed === next.needed),
  });
  readonly quest = signal('Nenhuma missão em andamento');
  readonly questProgress = signal('');
  readonly questPercent = signal(0);
  /** O rótulo do painel de missão da tela: "MISSÃO" (com quantas outras estão em andamento) ou "MISSÕES" quando nenhuma está (ADR 0100). */
  readonly questHeading = signal('MISSÃO');
  /** Onde fazer a etapa atual da missão do painel (ADR 0136), em unidades do mundo; `null` quando não se sabe. */
  readonly questPlace = signal<JournalPlace | null>(null);
  /** Para onde e a que distância fica esse lugar, a partir de onde o herói está; `null` sem lugar. Só vale na superfície (na caverna as coordenadas são outras). */
  readonly questGuide = computed<QuestGuide | null>(() => { const place = this.questPlace(); return place && !this.cave() ? questGuide(this.mapTile(), place) : null; });
  /** O diário de missões (ADR 0100) e a missão que o jogador escolheu acompanhar na tela. */
  readonly journal = signal<readonly JournalEntry[]>([], { equal: (a, b) => JSON.stringify(a) === JSON.stringify(b) });
  readonly trackedQuestId = signal<string | null>(null);
  readonly trackedQuest = computed(() => trackedEntry(this.journal(), this.trackedQuestId()));
  readonly warhorseJournal = computed(() => this.journal().find(entry => entry.id === 'warhorse'));
  readonly halterGelCost = HALTER_GEL_COST;
  readonly stableUpgradeReason = computed(() => {
    const tier = this.mountView().stableTier;
    if (tier === 3) return '';
    const next = tier === 0 ? 1 : tier === 1 ? 2 : 3;
    const level = RIDING_LEVEL[next], price = STABLE_UPGRADE_PRICE[next];
    if ((this.progression()?.level ?? 1) < level) return `Requer nível ${level}.`;
    const missing = price - this.coins();
    return missing > 0 ? `Consiga mais ${this.coinText(missing)}.` : '';
  });
  readonly ridingTrainingReason = computed(() => {
    const tier = this.mountView().ridingTier;
    const required = RIDING_LEVEL[tier === 0 ? 1 : tier === 1 ? 2 : 3];
    return (this.progression()?.level ?? 1) < required ? `Requer nível ${required}.` : '';
  });
  readonly warhorseStartReason = computed(() => {
    if ((this.progression()?.level ?? 1) < MOUNTS.warhorse.level) return `Requer nível ${MOUNTS.warhorse.level}.`;
    return this.mountView().ridingTier < 1 ? 'Treine Cavalaria I com Eron.' : '';
  });
  readonly journalActive = computed(() => this.journal().filter(entry => entry.status === 'active'));
  readonly journalAvailable = computed(() => this.journal().filter(entry => entry.status === 'available'));
  readonly journalCompleted = computed(() => this.journal().filter(entry => entry.status === 'completed'));
  readonly coords = signal('X 0 · Y 0');
  readonly mapTile = signal({ x: 0, y: 0 }, { equal: (a, b) => a.x === b.x && a.y === b.y });
  readonly seed = signal(842136);
  readonly cave = signal<CaveMapState | null>(null, {equal:(a,b)=> a===b ||
    (a!==null && b!==null && a.floor===b.floor && a.floorIndex===b.floorIndex && a.tileX===b.tileX && a.tileY===b.tileY)});
  readonly gel = signal(0);
  /** Dinheiro em Terrania Gold; as moedas maiores são calculadas por `coinBreakdown`. */
  readonly coins = signal(0);
  /** Saldo do banco da capital, em Terrania Gold (ADR 0063). */
  readonly bankBalance = signal(0);
  readonly bankSteps = BANK_STEPS;
  /** Tela de escolha do herói (ADR 0066): aberta enquanto o jogador ainda não escolheu. */
  readonly heroClassPrompt = signal(false);
  readonly heroClassIds = HERO_CLASS_IDS;
  readonly heroClasses = HERO_CLASSES;
  readonly heroClassIntro = HERO_CLASS_INTRO;
  readonly heroClassText = { locked: HERO_CLASS_LOCKED, title: HERO_CLASS_TITLE, hint: HERO_CLASS_HINT };
  /** Onde o herói renasce (ADR 0064): a Vila ou o Templo da capital. */
  readonly respawnPoint = signal<RespawnPointId>(DEFAULT_RESPAWN_POINT);
  readonly respawnPoints = RESPAWN_POINTS;
  /** As estações da viagem rápida que o herói conhece (ADR 0183). */
  readonly knownStations = signal<readonly StationId[]>([DEFAULT_STATION]);
  readonly creatureMaterials = signal<Readonly<Record<string,number>>>({}, {
    equal: (a,b) => a===b || (Object.keys(a).length===Object.keys(b).length &&
      Object.entries(a).every(([key,quantity])=>b[key]===quantity)),
  });
  readonly potions = signal(0);
  readonly elixirs = signal<ElixirCounts>(emptyElixirCounts());
  readonly elixirRecipes = ELIXIR_RECIPES;
  readonly foodIds = FOOD_IDS;
  readonly foodCatalog = FOODS;
  readonly food = signal<FoodCounts>(emptyFoodCounts());
  readonly nutrition = signal<NutritionState>({ reserve: 0, elapsed: 0, cooldown: 0 });
  readonly inventoryFeedback = signal('');
  readonly quickPotionFeedback = signal('');
  /** Tiles que faltam da viagem pelo mapa (ADR 0099); `null` sem viagem. */
  readonly journeyRemaining = signal<number | null>(null);
  readonly weapons = WEAPONS;
  readonly availableWeapons = computed<readonly WeaponId[]>(() => {
    const level=this.progression()?.level ?? 1;
    const forged=this.loadout()?.forged ?? false;
    return WEAPON_IDS.filter(id=>weaponUnlocked(id,level,forged));
  });
  /** Todos os modelos ficam visíveis mesmo quando o jogador ainda não pode equipá-los. */
  readonly swordIds = WEAPON_IDS;
  weaponIcon(id: WeaponId): ItemIconId { return weaponItemIcon(id); }
  readonly equipmentSlots = EQUIPMENT_SLOTS;
  /** A vocação do herói e o cajado em mãos (ADR 0072): o inventário mostra o que é de cada um. */
  readonly heroClass = signal<HeroClassId>('knight');
  readonly staff = signal<StaffId>(DEFAULT_STAFF);
  readonly usesSwords = computed(() => HERO_CLASSES[this.heroClass()].usesSwords);
  /** Com o que o herói luta (ADR 0113): decide o painel da arma, o ícone e o nome do espaço. */
  readonly weaponKind = computed(() => HERO_CLASSES[this.heroClass()].weapon);
  /** O bordão em mãos do Druida (ADR 0128, troca por nível no ADR 0131). */
  readonly crook = signal<CrookId>(DEFAULT_CROOK);
  readonly equippedCrook = computed(() => CROOKS[this.crook()]);
  readonly crookIds = CROOK_IDS;
  crookIcon(id: CrookId): ItemIconId { return crookItemIcon(id); }
  readonly crookEffectText = computed(() => describeStaffEffect(CROOKS[this.crook()].effect));
  /** Os bordões do Druida para a tela, na ordem do catálogo: em mãos, disponível ou bloqueado pelo nível (ADR 0131). */
  readonly crookRows = computed(() => {
    const level = this.progression()?.level ?? 1;
    return CROOK_IDS.map(id => ({ id, def: CROOKS[id], status: id === this.crook() ? 'equipped' as const : crookUnlocked(id, level) ? 'available' as const : 'locked' as const }));
  });
  /** O arco em mãos e a aljava do Arqueiro (ADR 0113). */
  readonly bow = signal<BowId>(DEFAULT_BOW);
  readonly quiver = signal<Quiver>(EMPTY_QUIVER);
  readonly equippedBow = computed(() => BOWS[this.bow()]);
  readonly bowIds = BOW_IDS;
  bowIcon(id: BowId): ItemIconId { return bowItemIcon(id); }
  /** Os arcos do Arqueiro para a tela, na ordem do catálogo: em mãos, disponível ou bloqueado pelo nível (ADR 0120). */
  readonly bowRows = computed(() => {
    const level = this.progression()?.level ?? 1;
    return BOW_IDS.map(id => ({ id, def: BOWS[id], status: id === this.bow() ? 'equipped' as const : bowUnlocked(id, level) ? 'available' as const : 'locked' as const }));
  });
  readonly arrowIds = ARROW_IDS;
  arrowName(id: ArrowId): string { return ARROWS[id].name; }
  /** Quantas flechas há de cada tipo e no total. */
  arrowCount(id: ArrowId): number { return this.quiver().counts[id]; }
  /** As flechas à venda na Irmandade (ADR 0118): o que cada tipo faz, o preço de cada flecha e do pacote, quantas há e quantas ainda cabem. */
  private readonly arrowPacks = signal<Partial<Record<ArrowId, number>>>({});
  readonly arrowRows = computed(() => ARROW_IDS.map(id => {
    const count = this.quiver().counts[id], def = ARROWS[id];
    const plan = arrowPurchase(id, count, this.coins(), this.arrowPacks()[id]);
    return { id, name: def.name, bonus: def.bonusDamage, price: def.price, ...plan, count, equipped: this.quiver().equipped === id };
  }));
  readonly arrowTotal = computed(() => ARROW_IDS.reduce((sum, id) => sum + this.quiver().counts[id], 0));
  readonly wearsArmor = computed(() => HERO_CLASSES[this.heroClass()].wearsArmor);
  /** Os espaços de equipamento da vocação (o Cavaleiro tem os dez; o Mago, o cajado e as sete roupas), na ordem da ficha dela (ADR 0078). */
  readonly visibleEquipmentSlots = computed(() => HERO_CLASSES[this.heroClass()].equipmentSlots.flatMap(id => EQUIPMENT_SLOTS.filter(slot => slot.id === id)));
  /** As peças que a vocação pode vestir (o kit do Cavaleiro ou o conjunto do Aprendiz do Mago). */
  private readonly kitIds = computed(() => gearIdsFor(this.heroClass()));
  readonly heroName = computed(() => HERO_CLASSES[this.heroClass()].name.toLowerCase());
  readonly equippedStaff = computed(() => STAVES[this.staff()]);
  /** Os cajados comprados (ids separados por vírgula: o texto só muda quando a lista muda, e o HUD não se redesenha à toa). */
  readonly staffBought = signal('');
  readonly staffIds = STAFF_IDS;
  /** Os cajados que a Academia Arcana vende (os com preço) e se o Mago já comprou cada um (ADR 0074). */
  readonly staffForSale = computed(() => {
    const bought = this.staffBought().split(',');
    return STAFF_IDS.flatMap(id => { const price = STAVES[id].price; return price === undefined ? [] : [{ id, def: STAVES[id], price, owned: bought.includes(id) }]; });
  });
  staffName(id: StaffId): string { return STAVES[id].name; }
  staffEffectOf(id: StaffId): string { return describeStaffEffect(STAVES[id].effect); }
  readonly staffEffectText = computed(() => describeStaffEffect(STAVES[this.staff()].effect));
  staffIcon(id: StaffId): ItemIconId { return staffItemIcon(id); }
  /** Os cajados do Mago para a tela, na ordem do catálogo: em mãos, disponível, à venda (nível alcançado, falta comprar) ou bloqueado pelo nível. */
  readonly staffRows = computed(() => {
    const level = this.progression()?.level ?? 1, bought = this.staffBought().split(',').filter((id): id is StaffId => isStaffId(id));
    return STAFF_IDS.map(id => {
      const def = STAVES[id];
      const status = id === this.staff() ? 'equipped' as const : staffUnlocked(id, level, bought) ? 'available' as const
        : level >= def.level ? 'for-sale' as const : 'locked' as const;
      return { id, def, status };
    });
  });
  slotLabel(slot: EquipmentSlot): string {
    return HERO_CLASSES[this.heroClass()].slotLabels[slot] ?? EQUIPMENT_SLOTS.find(item => item.id === slot)?.label ?? slot;
  }
  readonly gearCatalog = GEAR;
  /** Os bônus das roupas do Mago vestidas e o texto deles (ADR 0079); zeros para quem não usa mana. */
  readonly gearBonusTotal = computed(() => this.heroClass() === 'mage' ? gearBonus(this.gear() ?? {}) : NO_GEAR_BONUS);
  readonly gearBonusText = computed(() => describeGearTotals(this.gearBonusTotal()));
  /** A peça ainda está bloqueada pelo nível do herói (ADR 0080)? */
  gearLocked(id: GearId): boolean { return !gearUnlocked(id, this.progression()?.level ?? 1); }
  gearLevelOf(id: GearId): number { return gearLevel(id); }
  gearSetOf(id: GearId): string { return gearSetName(id); }
  /** A ficha de cor do conjunto da peça (para tingir o ícone), ou `null` nas peças do Cavaleiro. */
  gearIconSet(id: GearId): MageSetTheme | null { return themeOfPiece(id); }
  /** O conjunto da peça vestida no espaço, para o ícone do espaço. */
  slotIconSet(slot: EquipmentSlot): MageSetTheme | null { return slot === 'weapon' ? null : themeOfPiece(this.gear()?.[slot]); }
  gearBonusLabel(id: GearId): string { return describeGearBonus((GEAR[id] as GearDefinition).bonus); }
  readonly gear = signal<GearState | null>(null, { equal: (a, b) => a === b ||
    (a !== null && b !== null && EQUIPMENT_SLOTS.every(({ id }) => id === 'weapon' || a[id] === b[id])) });
  readonly selectedSlot = signal<EquipmentSlot>('weapon');
  readonly inventoryTab = signal<InventoryTab>('bag');
  readonly bagFilter = signal<BackpackFilter>('all');
  readonly selectedBagId = signal('potion');
  readonly backpackItems = computed<readonly BackpackItemView[]>(() => {
    const result: BackpackItemView[] = [
      { id: 'gel', kind: 'material', name: 'Gel de slime', icon: 'gel', quantity: this.gel(),
        description: 'Recurso de troca com Lina e Toren na vila.' },
      { id: 'potion', kind: 'potion', name: 'Poção de cura', icon: 'potion', quantity: this.potions(),
        description: 'Recupera 35 HP imediatamente, sem ultrapassar a vida máxima.' },
    ];
    // Moedas (ADR 0023): só aparecem as que o total forma; a Terrania Gold fica sempre, mesmo zerada.
    for (const { id, count } of coinBreakdown(this.coins())) {
      if (count <= 0 && id !== 'terrania-gold') continue;
      const coin = COIN_TIERS.find(tier => tier.id === id)!;
      result.push({ id: 'coin-' + id, kind: 'coin', name: coin.name, icon: id, quantity: count, description: coin.description });
    }
    const elixirs = this.elixirs();
    for (const recipe of ELIXIR_RECIPES) {
      result.push({ id: 'elixir-' + recipe.id, kind: 'elixir', name: recipe.name, icon: recipe.id,
        quantity: elixirs[recipe.id], elixirId: recipe.id, description: recipe.description });
    }
    for (const [name,quantity] of Object.entries(this.creatureMaterials()).sort(([a],[b])=>a.localeCompare(b))) {
      if (quantity <= 0) continue;
      const rare=southRareLootByName(name);
      result.push({id:'creature-material:'+name,kind:'material',name,
        icon:rare?.id ?? 'material', quantity,
        ...(rare ? {rarity:'rare' as const} : {loot:name}),
        description:rare ? 'ITEM RARO · Região Sul. '+rare.description :
          'Material obtido de uma criatura regional. Guardado na bolsa.'});
    }
    const food = this.food();
    for (const id of FOOD_IDS) {
      const item = FOODS[id];
      result.push({ id: 'food-' + id, kind: 'food', name: item.name, icon: foodItemIcon(id),
        quantity: food[id], foodId: id, description: 'Recupera até ' + item.healBudget + ' HP aos poucos' + (HERO_CLASSES[this.heroClass()].usesMana ? ' e ' + item.manaPercent + '% da mana na hora.' : '.') });
    }
    const gear = this.gear();
    if (gear !== null && this.wearsArmor()) {
      const mage = this.heroClass() !== 'knight';
      for (const id of this.kitIds()) {
        const item = GEAR[id];
        if (gear[item.slot] === id || !gearUnlocked(id, this.progression()?.level ?? 1)) continue;
        const current = gear[item.slot];
        result.push({ id: 'gear-' + id, kind: 'gear', gearId: id, name: item.name,
          icon: gearItemIcon(item.slot, this.heroClass()), iconSet: themeOfPiece(id),
          quantity: 1, defense: item.defense, comparedDefense: current ? GEAR[current].defense : 0,
          description: 'Conjunto ' + (mage ? gearSetName(id) : 'inicial') + ' · ' + (item.defense > 0 ? 'Defesa +' + item.defense : 'Acessório') + (this.gearBonusLabel(id) ? ' · ' + this.gearBonusLabel(id) : '') });
      }
    }
    const loadout = this.loadout();
    if (loadout && this.usesSwords()) {
      for (const id of this.availableWeapons()) {
        if (id === loadout.equipped) continue;
        const item = WEAPONS[id];
        result.push({ id: 'weapon-' + id, kind: 'weapon', weaponId: id, name: item.name,
          icon: weaponItemIcon(id), quantity: 1, damage: item.damage,
          comparedDamage: WEAPONS[loadout.equipped].damage,
          description: item.damage + ' de ataque · Nível ' + item.level + ' · ' + item.interval + 's entre golpes' });
      }
    }
    return result;
  });
  readonly visibleBackpackItems = computed(() => this.backpackItems().filter(item => {
    const filter = this.bagFilter();
    return filter === 'all' || (filter === 'gear'
      ? item.kind === 'gear' || item.kind === 'weapon'
      : item.kind !== 'gear' && item.kind !== 'weapon');
  }));
  readonly ownedBackpackCount = computed(() => this.backpackItems().filter(item => item.quantity > 0).length);
  readonly selectedBagItem = computed(() =>
    this.visibleBackpackItems().find(item => item.id === this.selectedBagId()) ?? null);
  readonly canUseSelectedBagItem = computed(() => {
    const item = this.selectedBagItem();
    if (!item || this.hp() <= 0) return false;
    if (item.kind === 'material' || item.kind === 'coin') return false;
    if (item.kind === 'potion') return item.quantity > 0 && this.hp() < this.maxHp();
    if (item.kind === 'elixir') return item.quantity > 0;
    if (item.kind === 'food') {
      return item.quantity > 0 && this.nutrition().cooldown <= 0 &&
        this.nutrition().reserve + (item.foodId ? FOODS[item.foodId].healBudget : 0) <= MAX_NUTRITION;
    }
    return item.quantity > 0;
  });
  readonly selectedGearOptions = computed(() => this.kitIds().filter(id => GEAR[id].slot === this.selectedSlot()));
  readonly defense = computed(() => gearDefense(this.gear() ?? {}));
  readonly loadout = signal<WeaponLoadout | null>(null, { equal: (a, b) =>
    a?.forged === b?.forged && a?.equipped === b?.equipped });
  readonly talkVisible = signal(false);
  readonly talkLabel = signal('Conversar (E)');
  readonly npcName = signal('');
  readonly npcRole = signal('');
  readonly npcSpeech = signal('');
  readonly npcStep = signal('');
  readonly npcLast = signal(false);
  readonly npcOffer = signal<NpcOffer | null>(null);
  /** O companheiro que a guilda da conversa aberta oferece (ADR 0140), e o que o jogador tem agora. */
  readonly npcCompanionOffer = signal<CompanionOffer | null>(null);
  readonly companion = signal<CompanionHud | null>(null);
  private companionRecruitCallback: () => string = () => '';
  private companionDismissCallback: () => string = () => '';
  private companionOrderCallback: () => void = () => undefined;
  readonly npcTradeFeedback = signal('');
  readonly dialogueRequested = signal(0);
  readonly preferences = signal<Preferences>({ zoom: 1.65, effects: true, cameraMotion: true, questPanel: true });
  menuOpen = false;
  private npcLines: readonly string[] = [];
  private npcPage = 0;
  private preferencesCallback: (value: Preferences) => void = () => {};
  private newWorldCallback: () => void = () => {};
  private talkCallback: () => void = () => {};
  private potionTradeCallback: (quantity: number) => string = () => '';
  private innRestCallback: () => string = () => '';
  private heroClassCallback: (heroClass: HeroClassId) => void = () => {};
  private shrineChooseCallback: (point: RespawnPointId) => string = () => '';
  private travelCallback: (to: StationId) => string = () => '';
  private bankDepositCallback: (amount: number | 'all') => string = () => '';
  private bankWithdrawCallback: (amount: number | 'all') => string = () => '';
  private elixirCraftCallback: (id: ElixirId, quantity: number) => string = () => '';
  private elixirUseCallback: (id: ElixirId) => string = () => '';
  private materialSaleCallback: (market: MarketId, material: string, quantity: number) => string = () => '';
  private materialSellAllCallback: (market: MarketId) => string = () => '';
  private potionCallback: () => string = () => '';
  private journeyStartCallback: (tileX: number, tileY: number) => string = () => '';
  private journeyCancelCallback: () => void = () => undefined;
  private foodCallback: (id: FoodId) => string = () => '';
  private foodTradeCallback: (id: FoodId, quantity: number) => string = () => '';
  private swordPurchaseCallback: () => string = () => '';
  private weaponEquipCallback: (weapon: WeaponId) => string = () => '';
  private staffEquipCallback: (staff: StaffId) => string = () => '';
  private bowEquipCallback: (bow: BowId) => string = () => '';
  private crookEquipCallback: (crook: CrookId) => string = () => '';
  private staffBuyCallback: (staff: StaffId) => string = () => '';
  private arrowBuyCallback: (arrow: ArrowId, packs: number) => string = () => '';
  private arrowEquipCallback: (arrow: ArrowId) => string = () => '';
  private gearEquipCallback: (slot: GearSlot, item: GearId | null) => string = () => '';
  private respawnCallback: () => void = () => {};
  private mountActionCallback: (action: MountAction) => string = () => '';
  private stopCombatCallback: () => void = () => {};
  private battleSelectCallback: (id: string) => void = () => {};

  loadPreferences(): Preferences {
    let saved: Partial<Preferences> = {};
    try {
      const raw: unknown = JSON.parse(localStorage.getItem('terrania-preferences-v1') ?? '{}');
      if (raw && typeof raw === 'object') saved = raw;
    } catch { /* Storage is optional. */ }
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const p = {
      zoom: typeof saved.zoom === 'number' && Number.isFinite(saved.zoom) ? Math.min(2.5, Math.max(1, saved.zoom)) : innerWidth < 600 ? 1.5 : 1.65,
      effects: typeof saved.effects === 'boolean' ? saved.effects : !reduce,
      cameraMotion: typeof saved.cameraMotion === 'boolean' ? saved.cameraMotion : !reduce,
      questPanel: typeof saved.questPanel === 'boolean' ? saved.questPanel : true,
    };
    this.preferences.set(p);
    return p;
  }
  changePreferences(value: Preferences): void {
    this.preferences.set(value);
    try { localStorage.setItem('terrania-preferences-v1', JSON.stringify(value)); } catch { /* Optional. */ }
    this.preferencesCallback(value);
  }
  onPreferences(callback: (p: Preferences) => void): void { this.preferencesCallback = callback; }
  /** Esconde ou mostra o painel da missão no alto da tela (ADR 0135); a escolha fica nas preferências do navegador. */
  setQuestPanel(visible: boolean): void {
    if (this.preferences().questPanel !== visible) this.changePreferences({ ...this.preferences(), questPanel: visible });
  }
  onNewWorld(callback: () => void): void { this.newWorldCallback = callback; }
  onTalk(callback: () => void): void { this.talkCallback = callback; }
  onPotionTrade(callback: (quantity: number) => string): void { this.potionTradeCallback = callback; }
  onPotionUse(callback: () => string): void { this.potionCallback = callback; }
  onJourneyStart(callback: (tileX: number, tileY: number) => string): void { this.journeyStartCallback = callback; }
  onJourneyCancel(callback: () => void): void { this.journeyCancelCallback = callback; }
  setJourney(remainingTiles: number | null): void { this.journeyRemaining.set(remainingTiles); }
  /** Viajar até o ponto escolhido no mapa: devolve o aviso (a viagem começou, ou por que não). */
  startJourney(tileX: number, tileY: number): string {
    const message = this.journeyStartCallback(tileX, tileY);
    this.setTravelNotice(message);
    return message;
  }
  cancelJourney(): void { this.journeyCancelCallback(); }
  onElixirCraft(callback: (id: ElixirId, quantity: number) => string): void { this.elixirCraftCallback = callback; }
  onElixirUse(callback: (id: ElixirId) => string): void { this.elixirUseCallback = callback; }
  onFoodUse(callback: (id: FoodId) => string): void { this.foodCallback = callback; }
  onFoodTrade(callback: (id: FoodId, quantity: number) => string): void { this.foodTradeCallback = callback; }
  onSwordPurchase(callback: () => string): void { this.swordPurchaseCallback = callback; }
  onInnRest(callback: () => string): void { this.innRestCallback = callback; }
  onShrineChoose(callback: (point: RespawnPointId) => string): void { this.shrineChooseCallback = callback; }
  onTravel(callback: (to: StationId) => string): void { this.travelCallback = callback; }
  onBankDeposit(callback: (amount: number | 'all') => string): void { this.bankDepositCallback = callback; }
  onBankWithdraw(callback: (amount: number | 'all') => string): void { this.bankWithdrawCallback = callback; }
  onMaterialSale(callback: (market: MarketId, material: string, quantity: number) => string): void { this.materialSaleCallback = callback; }
  onMaterialSellAll(callback: (market: MarketId) => string): void { this.materialSellAllCallback = callback; }
  onWeaponEquip(callback: (weapon: WeaponId) => string): void { this.weaponEquipCallback = callback; }
  onStaffEquip(callback: (staff: StaffId) => string): void { this.staffEquipCallback = callback; }
  onBowEquip(callback: (bow: BowId) => string): void { this.bowEquipCallback = callback; }
  onCrookEquip(callback: (crook: CrookId) => string): void { this.crookEquipCallback = callback; }
  onStaffBuy(callback: (staff: StaffId) => string): void { this.staffBuyCallback = callback; }
  onArrowBuy(callback: (arrow: ArrowId, packs: number) => string): void { this.arrowBuyCallback = callback; }
  onArrowEquip(callback: (arrow: ArrowId) => string): void { this.arrowEquipCallback = callback; }
  onGearEquip(callback: (slot: GearSlot, item: GearId | null) => string): void { this.gearEquipCallback = callback; }
  onRespawn(callback: () => void): void { this.respawnCallback = callback; }
  onMountAction(callback:(action:MountAction)=>string):void {this.mountActionCallback=callback;}
  updateMount(view:MountView):void {this.mountView.set(view);}
  /** Chamado a cada quadro: só troca o sinal quando algo mudou (a vida do companheiro muda o tempo todo, o resto quase nunca). */
  updateCompanion(companion: CompanionHud | null): void {
    const now = this.companion();
    if (now === companion) return;
    if (now && companion && now.heroClass === companion.heroClass && now.className === companion.className && now.weapon === companion.weapon && now.order === companion.order
      && now.hp === companion.hp && now.maxHp === companion.maxHp && now.down === companion.down) return;
    this.companion.set(companion);
  }
  onCompanionRecruit(callback: () => string): void { this.companionRecruitCallback = callback; }
  onCompanionDismiss(callback: () => string): void { this.companionDismissCallback = callback; }
  onCompanionOrder(callback: () => void): void { this.companionOrderCallback = callback; }
  toggleCompanionOrder(): void { this.companionOrderCallback(); }
  recruitCompanion(): void { this.npcTradeFeedback.set(this.companionRecruitCallback()); }
  dismissCompanion(): void { this.npcTradeFeedback.set(this.companionDismissCallback()); }
  mountAction(action:MountAction):void {
    const message=this.mountActionCallback(action);
    this.mountFeedback.set(message);
    this.npcTradeFeedback.set(message);
  }
  onStopCombat(callback: () => void): void { this.stopCombatCallback = callback; }
  onBattleSelect(callback: (id: string) => void): void { this.battleSelectCallback = callback; }
  selectBattleCreature(id: string): void { this.battleSelectCallback(id); }
  setBattleCreatures(creatures: readonly BattleCreature[], targetId: string | null): void {
    const previous = this.battleCreatures();
    const same = creatures.length === previous.length && creatures.every((row, i) => {
      const old = previous[i];
      return old !== undefined && row.id === old.id && row.name === old.name &&
        row.hp === old.hp && row.maxHp === old.maxHp && row.distanceTiles === old.distanceTiles;
    });
    if (!same) this.battleCreatures.set(creatures);
    if (this.battleTargetId() !== targetId) this.battleTargetId.set(targetId);
  }
  stopCombat(): void { this.stopCombatCallback(); }
  newWorld(): void { this.newWorldCallback(); }
  talk(): void { this.talkCallback(); }
  restAtInn(): void { this.npcTradeFeedback.set(this.innRestCallback()); }
  promptHeroClass(onChoose: (heroClass: HeroClassId) => void): void { this.heroClassCallback = onChoose; this.heroClassPrompt.set(true); }
  /** Só uma vocação jogável fecha a tela; a bloqueada ("Em breve") não faz nada. */
  chooseHeroClass(heroClass: HeroClassId): void {
    if (!this.heroClassPrompt() || !isHeroClassPlayable(heroClass)) return;
    this.heroClassPrompt.set(false);
    this.heroClassCallback(heroClass);
  }
  chooseRespawnPoint(point: RespawnPointId): void { this.npcTradeFeedback.set(this.shrineChooseCallback(point)); }
  updateRespawnPoint(point: RespawnPointId): void { this.respawnPoint.set(point); }
  updateStations(known: readonly StationId[]): void { this.knownStations.set(known); }
  /** Os destinos do condutor desta estação, com preço e se o herói já conhece o lugar (a lista da tela de viagem). */
  travelOptions(station: StationId) { return destinationsFrom(station, new Set(this.knownStations())); }
  travelTo(to: StationId): void { this.npcTradeFeedback.set(this.travelCallback(to)); }
  bankDeposit(amount: number | 'all'): void { this.npcTradeFeedback.set(this.bankDepositCallback(amount)); }
  bankWithdraw(amount: number | 'all'): void { this.npcTradeFeedback.set(this.bankWithdrawCallback(amount)); }
  updateBank(balance: number): void { this.bankBalance.set(balance); }
  craftElixir(id: ElixirId, quantity: number): void { this.npcTradeFeedback.set(this.elixirCraftCallback(id, quantity)); }
  drinkElixir(id: ElixirId): void { this.inventoryFeedback.set(this.elixirUseCallback(id)); }
  /** Quantos ingredientes da receita o herói já tem, para a tela da Casa de Venenos. */
  ingredientOwned(material: string): number { return this.creatureMaterials()[material] ?? 0; }
  private readonly elixirQuantities = signal<Partial<Record<ElixirId, number>>>({});
  elixirPlan(id: ElixirId, requested = this.elixirQuantities()[id] ?? 1) {
    return craftPlan(elixirRecipe(id), this.elixirs()[id], this.creatureMaterials(), this.coins(), requested);
  }
  setElixirQuantity(id: ElixirId, requested: number): number {
    const { quantity } = this.elixirPlan(id, requested);
    this.elixirQuantities.update(current => ({ ...current, [id]: quantity }));
    return quantity;
  }
  private readonly materialQuantities = signal<Record<string, number>>({});
  materialQty(name: string): number {
    return clampQuantity(this.materialQuantities()[name] ?? 1, this.ingredientOwned(name));
  }
  setMaterialQty(name: string, requested: number): number {
    const quantity = clampQuantity(requested, this.ingredientOwned(name));
    this.materialQuantities.update(current => ({ ...current, [name]: quantity }));
    return quantity;
  }
  /** Vende `quantity` unidades (ou tudo, com um número grande) do material à banca aberta (ADR 0026). */
  sellMaterial(market: MarketId, material: string, quantity: number): void {
    this.npcTradeFeedback.set(this.materialSaleCallback(market, material, quantity));
  }
  // --- "Vender tudo" (ADR 0138): o total à vista e uma confirmação, porque estes materiais também são ingredientes dos elixires do Ixtal. ---
  /** A banca que está pedindo a confirmação de "Vender tudo" (nenhuma, quase sempre). */
  readonly sellAllPending = signal<MarketId | null>(null);
  /** O que a banca pagaria por tudo o que o herói tem e ela compra, com o total de itens, de tipos e de moedas. */
  sellAllPlan(market: MarketId): SellAllPlan { return planSellAll(this.creatureMaterials(), market); }
  askSellAll(market: MarketId): void { this.sellAllPending.set(market); }
  cancelSellAll(): void { this.sellAllPending.set(null); }
  confirmSellAll(market: MarketId): void {
    this.sellAllPending.set(null);
    this.npcTradeFeedback.set(this.materialSellAllCallback(market));
  }
  /** O que o herói tem e esta banca compra, com o preço de cada unidade em Terrania Gold. */
  sellableMaterials(market: MarketId): ReadonlyArray<{ name: string; quantity: number; price: number }> {
    return Object.entries(this.creatureMaterials())
      .filter(([name, quantity]) => quantity > 0 && marketFor(name) === market)
      .map(([name, quantity]) => ({ name, quantity, price: materialSalePrice(name) ?? 0 }))
      .sort((a, b) => b.price - a.price || a.name.localeCompare(b.name));
  }
  usePotion(): void {
    const message = this.potionCallback();
    this.inventoryFeedback.set(message);
    this.quickPotionFeedback.set(message);
  }
  useFood(id: FoodId): void { this.inventoryFeedback.set(this.foodCallback(id)); }
  // --- Comprar e trocar em quantidade com a Lina (ADR 0137): o seletor − / número / + / máx; a conta é de `tradeQuantity.ts`. ---
  readonly tradeQuantity = signal<TradeQuantityState>(INITIAL_TRADE_QUANTITY);
  private readonly tradeWallet = computed<TradeWallet>(() => ({ coins: this.coins(), gel: this.gel(), potions: this.potions(), food: this.food() }));
  foodQty(id: FoodId): number { return foodQuantityShown(this.tradeQuantity(), this.tradeWallet(), id); }
  /** O "máx" do alimento: o que as moedas pagam e ainda cabe na pilha de 99. */
  foodMax(id: FoodId): number { return foodPlanFor(this.tradeWallet(), id, 1).max; }
  foodTotal(id: FoodId): number { return foodTotalCost(id, this.foodQty(id)); }
  setFoodQty(id: FoodId, value: number | string): void { this.tradeQuantity.update(state => setFoodQuantity(state, this.tradeWallet(), id, Number(value))); }
  stepFoodQty(id: FoodId, delta: number): void { this.tradeQuantity.update(state => stepFoodQuantity(state, this.tradeWallet(), id, delta)); }
  maxFoodQty(id: FoodId): void { this.tradeQuantity.update(state => maxFoodQuantity(state, this.tradeWallet(), id)); }
  tradeFood(id: FoodId): void { this.npcTradeFeedback.set(this.foodTradeCallback(id, this.foodQty(id))); }
  potionQty(): number { return potionQuantityShown(this.tradeQuantity(), this.tradeWallet()); }
  /** O "máx" da troca: quantas poções o gel paga e ainda cabem na pilha. */
  potionMax(): number { return potionPlanFor(this.tradeWallet(), 1).max; }
  potionGelCost(quantity: number): number { return potionGelCostOf(quantity); }
  setPotionQty(value: number | string): void { this.tradeQuantity.update(state => setPotionQuantity(state, this.tradeWallet(), Number(value))); }
  stepPotionQty(delta: number): void { this.tradeQuantity.update(state => stepPotionQuantity(state, this.tradeWallet(), delta)); }
  maxPotionQty(): void { this.tradeQuantity.update(state => maxPotionQuantity(state, this.tradeWallet())); }
  tradePotion(): void { this.npcTradeFeedback.set(this.potionTradeCallback(this.potionQty())); }
  /** "Trocar tudo": todas as poções que o gel paga e a pilha comporta. */
  tradeAllPotions(): void { this.npcTradeFeedback.set(this.potionTradeCallback(Math.max(1, this.potionMax()))); }
  selectBagItem(id: string): void { this.selectedBagId.set(id); }
  /** O clique solicita operações existentes; a UI nunca desconta itens localmente. */
  useSelectedBagItem(): void {
    const item = this.selectedBagItem();
    if (!item || !this.canUseSelectedBagItem()) return;
    if (item.kind === 'potion') this.usePotion();
    else if (item.kind === 'food' && item.foodId) this.useFood(item.foodId);
    else if (item.kind === 'elixir' && item.elixirId) this.drinkElixir(item.elixirId);
    else if (item.kind === 'gear' && item.gearId) this.equipGear(item.gearId);
    else if (item.kind === 'weapon' && item.weaponId) this.equipWeapon(item.weaponId);
  }
  selectEquipmentSlot(slot: EquipmentSlot): void {
    this.selectedSlot.set(slot);
    this.inventoryTab.set('equipment');
  }
  buySword(): void { this.npcTradeFeedback.set(this.swordPurchaseCallback()); }
  equipWeapon(weapon: WeaponId): void { this.inventoryFeedback.set(this.weaponEquipCallback(weapon)); }
  equipStaff(staff: StaffId): void { this.inventoryFeedback.set(this.staffEquipCallback(staff)); }
  equipBow(bow: BowId): void { this.inventoryFeedback.set(this.bowEquipCallback(bow)); }
  equipCrook(crook: CrookId): void { this.inventoryFeedback.set(this.crookEquipCallback(crook)); }
  buyStaff(staff: StaffId): void { this.npcTradeFeedback.set(this.staffBuyCallback(staff)); }
  setArrowPacks(id: ArrowId, requested: number): number {
    const { packs } = arrowPurchase(id, this.quiver().counts[id], this.coins(), requested);
    this.arrowPacks.update(current => ({ ...current, [id]: packs }));
    return packs;
  }
  buyArrows(arrow: ArrowId, packs: number): void { this.npcTradeFeedback.set(this.arrowBuyCallback(arrow, packs)); }
  equipArrow(arrow: ArrowId): void { this.npcTradeFeedback.set(this.arrowEquipCallback(arrow)); }
  equipGear(id: GearId): void {
    const { slot } = GEAR[id];
    this.inventoryFeedback.set(this.gearEquipCallback(slot, this.gear()?.[slot] === id ? null : id));
  }
  /** Ícone do espaço: a arma mostra a espada realmente equipada. */
  slotIcon(slot: EquipmentSlot): ItemIconId {
    if (slot === 'weapon' && this.weaponKind() === 'bow') return bowItemIcon(this.bow());
    if (slot === 'weapon' && this.weaponKind() === 'staff') return staffItemIcon(this.staff());
    if (slot === 'weapon' && this.weaponKind() === 'crook') return crookItemIcon(this.crook());
    return slotItemIcon(slot, this.loadout()?.equipped ?? 'starter', this.heroClass());
  }
  equippedName(slot: EquipmentSlot): string {
    if (slot === 'weapon' && this.weaponKind() === 'bow') return BOWS[this.bow()].name;
    if (slot === 'weapon' && this.weaponKind() === 'staff') return STAVES[this.staff()].name;
    if (slot === 'weapon' && this.weaponKind() === 'crook') return CROOKS[this.crook()].name;
    if (slot === 'ammo' && this.weaponKind() === 'bow') return this.arrowTotal() > 0 ? ARROWS[this.quiver().equipped].name + ' × ' + this.arrowCount(this.quiver().equipped) : '';
    if (slot === 'weapon') {
      const loadout = this.loadout();
      return loadout ? WEAPONS[loadout.equipped].name : '';
    }
    const id = this.gear()?.[slot];
    return id ? GEAR[id].name : '';
  }
  respawn(): void { this.respawnCallback(); }
  updateInventory(gel: number, potions: number, food: FoodCounts,
    materials: Readonly<Record<string,number>> = {}, coins = 0, elixirs: ElixirCounts = emptyElixirCounts()): void {
    this.elixirs.set(elixirs);
    this.gel.set(gel); this.potions.set(potions); this.food.set(food);
    this.coins.set(coins);
    this.creatureMaterials.set(materials);
  }
  updateLoadout(loadout: WeaponLoadout | null): void { this.loadout.set(loadout); }
  updateStaves(loadout: StaffLoadout): void { this.staffBought.set(loadout.bought.join(',')); }
  /** A aljava do Arqueiro (ADR 0113). */
  updateQuiver(quiver: Quiver): void { this.quiver.set(quiver); }
  updateGear(gear: GearState | null): void { this.gear.set(gear); }
  setInventoryFeedback(section: 'bag' | 'npc', message: string): void {
    (section === 'bag' ? this.inventoryFeedback : this.npcTradeFeedback).set(message);
  }
  setQuickPotionFeedback(message: string): void { this.quickPotionFeedback.set(message); }
  setTravelNotice(message: string): void {
    this.dismissTravelNotice();
    if (!message) return;
    this.travelNotice.set(message);
    this.travelNoticeTimer = setTimeout(() => {
      this.travelNotice.set('');
      this.travelNoticeTimer = null;
    }, 6500);
  }
  dismissTravelNotice(): void {
    if (this.travelNoticeTimer !== null) clearTimeout(this.travelNoticeTimer);
    this.travelNoticeTimer = null;
    this.travelNotice.set('');
  }
  setTargetCombat(enabled: boolean): void { this.targetCombat.set(enabled); }
  setCombatTarget(label: string | null): void { this.combatTarget.set(label); }
  setSeed(seed: number): void { this.seed.set(seed); }
  setCave(location:CaveMapState|null):void {
    this.cave.set(location);
    if(location) {
      this.coords.set((location.floor.entrance.tower ? "Torre" : "Subsolo")+" · X "+location.tileX+" · Y "+location.tileY);
      this.quest.set(location.floor.name);
      this.questProgress.set(location.floorCount > 1
        ? "Andar " + location.floorIndex + " de " + location.floorCount + " · " + location.floorName
        : "Andar −1 · retorne pela escada");
    }
  }
  setNearbyAction(action: NearbyAction | null): void {
    this.talkVisible.set(action !== null);
    if (action) this.talkLabel.set(`${ACTION_LABELS[action]} (E)`);
  }
  showNpcDialogue(name: string, role: string, lines: readonly string[], offer?: NpcOffer, companionOffer?: CompanionOffer): void {
    this.npcLines = lines;
    this.npcPage = 0;
    this.npcOffer.set(offer ?? null);
    this.materialQuantities.set({});
    this.arrowPacks.set({});
    this.elixirQuantities.set({});
    this.npcCompanionOffer.set(companionOffer ?? null);
    this.npcTradeFeedback.set('');
    this.sellAllPending.set(null);
    this.npcName.set(name); this.npcRole.set(role); this.updateNpcPage();
    // Pause synchronously; the component opens the native dialog on the next render.
    this.menuOpen = true;
    this.dialogueRequested.update(value => value + 1);
  }
  private updateNpcPage(): void {
    this.npcSpeech.set(this.npcLines[this.npcPage] ?? '');
    this.npcStep.set(`Mensagem ${this.npcPage + 1} de ${this.npcLines.length}`);
    this.npcLast.set(this.npcPage === this.npcLines.length - 1);
  }
  nextNpc(): boolean {
    if (++this.npcPage >= this.npcLines.length) return false;
    this.updateNpcPage(); return true;
  }
  setInterior(name: string, place = 'Vila da Travessia'): void {
    this.talkVisible.set(true); this.talkLabel.set('Sair (E)');
    this.quest.set(name); this.questProgress.set('E ou porta: sair');
    this.coords.set('Interior · ' + place);
  }
  updateHero(hero: HeroHudState): void {
    this.hp.set(hero.hp); this.maxHp.set(hero.maxHp);
    this.mana.set(hero.mana);
    this.heroClass.set(hero.heroClass); this.staff.set(hero.equippedStaff); this.bow.set(hero.equippedBow); this.crook.set(hero.equippedCrook);
    this.nutrition.set(hero.nutrition);
    this.awaitingRespawn.set(hero.awaitingRespawn);
    this.progression.set(hero.progression);
    this.mapTile.set({ x: hero.tileX, y: hero.tileY });
    this.coords.set(`X ${hero.tileX} · Y ${hero.tileY}`);
  }
  /** O diário e o painel da tela: o painel acompanha uma missão em andamento (a escolhida, ou a primeira) e some quando ela termina; sem missão em andamento, aponta para o diário. */
  updateJournal(entries: readonly JournalEntry[]): void {
    this.journal.set(entries);
    // Se a missão mostrada mudou para outra, o painel escondido volta (ADR 0135).
    const shown = trackedEntry(entries, this.trackedQuestId())?.id ?? null;
    if (questPanelReveal(this.shownQuestId, shown)) this.setQuestPanel(true);
    this.shownQuestId = shown;
    const panel = questPanel(entries, this.trackedQuestId());
    this.questHeading.set(panel.heading); this.quest.set(panel.title); this.questProgress.set(panel.progress); this.questPercent.set(panel.percent);
    this.questPlace.set(panel.place ?? null);
  }
  /** O id da missão que o painel mostrou da última vez (`undefined` antes da primeira vez). */
  private shownQuestId: string | null | undefined = undefined;
  trackQuest(id: string): void { this.trackedQuestId.set(id); this.setQuestPanel(true); this.updateJournal(this.journal()); }
}
