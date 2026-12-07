import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { mageIconTint, mageSetTheme, type MageSetId } from './mage-set-icon.ts';
import type { EquipmentSlot, GearSlot } from '../engine/character/Equipment.ts';
import type { FoodId } from '../engine/character/Food.ts';
import type { WeaponId } from '../engine/character/Weapons.ts';
import type { StaffId } from '../engine/character/Staves.ts';
import type { BowId } from '../engine/character/Bows.ts';
import type { CrookId } from '../engine/character/Crooks.ts';
import type { HeroClassId } from '../engine/character/classes/index.ts';
import type { SouthRareLootId } from '../monsters/rareLoot.ts';
import type { CoinId } from '../engine/character/coins/index.ts';
import { ITEM_ATLAS } from './item-icon-atlas.ts';
import { itemAtlasCell, itemAtlasPosition } from './item-icon-3d.ts';

/** Ícones desenhados para o Terrania. Somente apresentação: não carregam regra de jogo. */
export type ItemIconId =
  | 'gel' | 'material' | 'potion' | 'apple' | 'bread' | 'meat'
  | 'sword-starter' | 'sword-forge' | 'sword-common' | 'sword-bronze' | 'sword-copper'
  | 'sword-dunes' | 'sword-boreal' | 'sword-obsidian' | 'sword-marsh'
  | 'sword-tempest' | 'sword-astral'
  | 'staff-apprentice' | 'staff-breeze' | 'staff-stone' | 'staff-tide' | 'staff-ember' | 'staff-thorn' | 'staff-frost' | 'staff-sun' | 'staff-moon' | 'staff-storm' | 'staff-astral'
  | 'crook-branch' | 'crook-ivy' | 'crook-willow' | 'crook-moss'
  | 'bow-hunting' | 'bow-horn' | 'bow-yew' | 'bow-bone' | 'bow-ember' | 'bow-thorn' | 'bow-boreal' | 'bow-sun' | 'bow-moon' | 'bow-storm' | 'bow-astral'
  | 'ring' | 'helm' | 'pendant' | 'shield' | 'chest' | 'pack' | 'legs' | 'arrows' | 'boots'
  | 'mage-hat' | 'mage-robe' | 'mage-trousers' | 'mage-boots' | 'mage-book'
  | 'archer-hood' | 'archer-jerkin' | 'archer-trousers' | 'archer-boots' | 'archer-gloves'
  | 'druid-headdress' | 'druid-vest' | 'druid-trousers' | 'druid-boots' | 'druid-totem'
  | 'greater-potion' | 'antidote'
  | CoinId
  | SouthRareLootId;

const SLOT_ICONS: Record<GearSlot, ItemIconId> = {
  ring: 'ring', head: 'helm', neck: 'pendant', shield: 'shield', chest: 'chest',
  backpack: 'pack', legs: 'legs', ammo: 'arrows', feet: 'boots',
};
/** Os ícones das roupas do Mago (ADR 0078): o anel e o colar usam os mesmos desenhos do Cavaleiro. */
const MAGE_SLOT_ICONS: Record<GearSlot, ItemIconId> = {
  ...SLOT_ICONS, head: 'mage-hat', chest: 'mage-robe', legs: 'mage-trousers', feet: 'mage-boots', shield: 'mage-book',
};
/** Os ícones das roupas do Arqueiro (ADR 0123): capuz, gibão, calça, botas e luvas no lugar do escudo; o anel e o colar usam os mesmos desenhos do Cavaleiro. */
const ARCHER_SLOT_ICONS: Record<GearSlot, ItemIconId> = {
  ...SLOT_ICONS, head: 'archer-hood', chest: 'archer-jerkin', legs: 'archer-trousers', feet: 'archer-boots', shield: 'archer-gloves',
};
/** Os ícones das roupas do Druida (ADR 0130): cocar, peitoral, calça, botas e o totem de mão no lugar do escudo; o anel e o colar usam os mesmos desenhos do Cavaleiro. */
const DRUID_SLOT_ICONS: Record<GearSlot, ItemIconId> = {
  ...SLOT_ICONS, head: 'druid-headdress', chest: 'druid-vest', legs: 'druid-trousers', feet: 'druid-boots', shield: 'druid-totem',
};
const CLASS_SLOT_ICONS: Partial<Record<HeroClassId, Record<GearSlot, ItemIconId>>> = { mage: MAGE_SLOT_ICONS, archer: ARCHER_SLOT_ICONS, druid: DRUID_SLOT_ICONS };
const FOOD_ICONS: Record<FoodId, ItemIconId> = { apple: 'apple', bread: 'bread', meat: 'meat' };

export function slotItemIcon(slot: EquipmentSlot, weapon: WeaponId, heroClass: HeroClassId = 'knight'): ItemIconId {
  return slot === 'weapon' ? weaponItemIcon(weapon) : (CLASS_SLOT_ICONS[heroClass] ?? SLOT_ICONS)[slot];
}
/** O ícone de uma peça de equipamento da vocação. */
export function gearItemIcon(slot: GearSlot, heroClass: HeroClassId): ItemIconId {
  return (CLASS_SLOT_ICONS[heroClass] ?? SLOT_ICONS)[slot];
}
/** O ícone do cajado em mãos (ADR 0072); cada cajado novo ganha o seu `staff-<id>`. */
export function staffItemIcon(staff: StaffId): ItemIconId {
  return `staff-${staff}`;
}
/** O ícone do bordão em mãos (ADR 0128); cada bordão novo ganha o seu `crook-<id>`. */
export function crookItemIcon(crook: CrookId): ItemIconId {
  return `crook-${crook}`;
}
/** O ícone do arco em mãos (ADR 0113); cada arco novo ganha o seu `bow-<id>`. */
export function bowItemIcon(bow: BowId): ItemIconId {
  return `bow-${bow}`;
}
export function weaponItemIcon(weapon: WeaponId): ItemIconId {
  return `sword-${weapon}`;
}
export function foodItemIcon(food: FoodId): ItemIconId { return FOOD_ICONS[food]; }

/**
 * Cada ícone usa um quadro 32 × 32, contorno escuro comum e duas ou três cores planas.
 * Sem gradientes nem ids internos, para repetir o mesmo ícone várias vezes sem colisões.
 */
@Component({
  selector: 'app-item-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'item-icon', 'aria-hidden': 'true', '[attr.data-icon]': 'name()', '[attr.data-set]': 'theme()?.id ?? null', '[style]': 'tint()' },
  template: `
    @if (cell() !== null) {
      <span class="i3d" [style.background-position]="pos()"></span>
    } @else {
    <svg viewBox="0 0 32 32" focusable="false" stroke="#20150f" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">
      @switch (name()) {
        @case ('gel') {
          <path d="M16 3.5C13 10 6.5 13.5 6.5 20C6.5 25.5 10.5 28.5 16 28.5C21.5 28.5 25.5 25.5 25.5 20C25.5 13.5 19 10 16 3.5Z" fill="#4fd68a"/>
          <path d="M9 23.5Q16 29.5 23 23.5Q23 27.5 16 28Q10 27.5 9 23.5Z" fill="#2a9b63" stroke="none"/>
          <ellipse cx="11.6" cy="19" rx="2" ry="3.4" fill="#c4f9da" stroke="none" transform="rotate(12 11.6 19)"/>
        }
        @case ('terrania-gold') {
          <circle cx="16" cy="16" r="12.5" fill="#e0a24a"/>
          <circle cx="16" cy="16" r="9.2" fill="#f6cd72" stroke="#a8691d" stroke-width="1"/>
          <path d="M11.2 11.8H20.8M16 11.8V21.4" fill="none" stroke="#8a5a1e" stroke-width="2.4"/>
          <path d="M6.6 13Q7.6 8.6 12 6.6" fill="none" stroke="#fff3c4" stroke-width="1.6"/>
        }
        @case ('cripta-coin') {
          <circle cx="16" cy="16" r="12.5" fill="#6f5bd0"/>
          <circle cx="16" cy="16" r="9.2" fill="#9b8aea" stroke="#3d2f8a" stroke-width="1"/>
          <path d="M11.4 21.6V15.2Q11.4 10.4 16 10.4Q20.6 10.4 20.6 15.2V21.6Z" fill="#2b2166" stroke="#1d1648" stroke-width="1"/>
          <path d="M16 15.4V19.2" fill="none" stroke="#c9bdf7" stroke-width="1.6"/>
          <path d="M6.6 13Q7.6 8.6 12 6.6" fill="none" stroke="#efeaff" stroke-width="1.6"/>
        }
        @case ('eclipse-crown') {
          <circle cx="16" cy="16" r="12.5" fill="#2a2038"/>
          <circle cx="16" cy="16" r="9.2" fill="#120c1c" stroke="#ffc861" stroke-width="1.8"/>
          <path d="M10.4 19.6L11.4 13.2L14 16.4L16 12L18 16.4L20.6 13.2L21.6 19.6Z" fill="#ffc861" stroke="#a8691d" stroke-width="1"/>
          <path d="M6.6 13Q7.6 8.6 12 6.6" fill="none" stroke="#ffe9b0" stroke-width="1.6"/>
        }
        @case ('material') {
          <path d="M16 3L25 8L28 19L20 28L10 27L4 18L7 8Z" fill="#807da0"/>
          <path d="M16 3L15 14L4 18L7 8ZM15 14L28 19L20 28L10 27Z" fill="#a5c6d1"/>
          <path d="M16 3L25 8L15 14L4 18M15 14L20 28" fill="none" stroke="#edf4f4" stroke-width="1.5"/>
          <path d="M8 11L12 9L11 13" fill="none" stroke="#f5fbff" stroke-width="1.4"/>
        }
        @case ('potion') {
          <path d="M13 11V14C8 16 6 19.5 6 23C6 27 10 29 16 29C22 29 26 27 26 23C26 19.5 24 16 19 14V11Z" fill="#e6e2ec"/>
          <path d="M7 22C8 19 11 18 16 18C21 18 24 19 25 22C25 26 22 28 16 28C10 28 7 26 7 22Z" fill="#e0405a" stroke="none"/>
          <path d="M13 11V14C8 16 6 19.5 6 23C6 27 10 29 16 29C22 29 26 27 26 23C26 19.5 24 16 19 14V11Z" fill="none"/>
          <rect x="12.5" y="3" width="7" height="4" rx="1.2" fill="#b98a55"/>
          <ellipse cx="11.2" cy="23.5" rx="1.6" ry="2.6" fill="#fff" stroke="none" opacity=".75"/>
        }
        @case ('greater-potion') {
          <path d="M12 9V13C6 15 4.5 19.5 4.5 23C4.5 27.5 9.5 29.5 16 29.5C22.5 29.5 27.5 27.5 27.5 23C27.5 19.5 26 15 20 13V9Z" fill="#e6e2ec"/>
          <path d="M5.8 22C7 18.5 10.5 17.2 16 17.2C21.5 17.2 25 18.5 26.2 22C26 26.5 22.5 28.4 16 28.4C9.5 28.4 6 26.5 5.8 22Z" fill="#c9283f" stroke="none"/>
          <path d="M8 22.5C10 20.5 13 20 16 20C19 20 22 20.5 24 22.5C23 26 20 27.4 16 27.4C12 27.4 9 26 8 22.5Z" fill="#f0576c" stroke="none"/>
          <rect x="11.5" y="3" width="9" height="4.5" rx="1.3" fill="#b98a55"/>
          <path d="M12.5 5.2H19.5" fill="none" stroke="#7a5630" stroke-width="1.2"/>
          <path d="M16 20.5V25M13.7 22.7H18.3" fill="none" stroke="#fff6dc" stroke-width="1.6"/>
          <ellipse cx="9.8" cy="23.4" rx="1.5" ry="2.8" fill="#fff" stroke="none" opacity=".75"/>
        }
        @case ('antidote') {
          <path d="M13 8V13C8.5 15 7 18.5 7 22C7 26.5 11 29 16 29C21 29 25 26.5 25 22C25 18.5 23.5 15 19 13V8Z" fill="#dfe8e0"/>
          <path d="M8.2 22C9 19 11.8 17.8 16 17.8C20.2 17.8 23 19 23.8 22C23.5 26 20.5 27.8 16 27.8C11.5 27.8 8.5 26 8.2 22Z" fill="#3f9d55" stroke="none"/>
          <path d="M10 22.5C11.5 20.8 13.5 20.4 16 20.4C18.5 20.4 20.5 20.8 22 22.5C21 25.3 19 26.6 16 26.6C13 26.6 11 25.3 10 22.5Z" fill="#8fe08a" stroke="none"/>
          <rect x="12" y="3.5" width="8" height="4" rx="1.2" fill="#7b5a8f"/>
          <path d="M16 20V26M13.5 23H18.5" fill="none" stroke="#fff6dc" stroke-width="1.5"/>
          <ellipse cx="11.2" cy="23" rx="1.3" ry="2.4" fill="#fff" stroke="none" opacity=".7"/>
        }
        @case ('apple') {
          <path d="M16 10C12 7 6 9 6 16C6 23 10 28 13 28C14.5 28 15 27.3 16 27.3C17 27.3 17.5 28 19 28C22 28 26 23 26 16C26 9 20 7 16 10Z" fill="#d8433a"/>
          <ellipse cx="11.2" cy="15.5" rx="1.8" ry="3.2" fill="#ff9f92" stroke="none" transform="rotate(10 11.2 15.5)"/>
          <path d="M16 10C16 7 17 5 19.5 3.5" fill="none" stroke="#5b3a1e" stroke-width="2"/>
          <path d="M18.5 7.5C20 4.5 24 4 25.5 5C24.5 8.5 21 9.5 18.5 7.5Z" fill="#5fb14a"/>
        }
        @case ('bread') {
          <path d="M4.5 19.5C4.5 12.5 10 8 16 8C22 8 27.5 12.5 27.5 19.5C27.5 22.5 25.5 24.5 22.5 24.5H9.5C6.5 24.5 4.5 22.5 4.5 19.5Z" fill="#dba85c"/>
          <path d="M5.5 20.5H26.5C26.5 23.5 24.5 24.5 22.5 24.5H9.5C7.5 24.5 5.5 23.5 5.5 20.5Z" fill="#b87a38" stroke="none"/>
          <path d="M11 13Q12.7 14 13.2 17.2M16 11.5V16.8M21 13Q19.3 14 18.8 17.2" fill="none" stroke="#f7d89a" stroke-width="1.7"/>
        }
        @case ('meat') {
          <path d="M9 23L15 17" fill="none" stroke="#20150f" stroke-width="5.6"/>
          <path d="M9 23L15 17" fill="none" stroke="#f3ecd9" stroke-width="2.6"/>
          <circle cx="6.5" cy="23.2" r="2.5" fill="#f3ecd9"/>
          <circle cx="9.2" cy="26" r="2.5" fill="#f3ecd9"/>
          <path d="M12 16C10 10 15 5 21 6C27 7 29.5 13 26.5 18C23.5 23 16 22 12 16Z" fill="#bd6730"/>
          <path d="M16 9.5C19 8.3 22 9.3 23.3 11.3" fill="none" stroke="#efa25f" stroke-width="1.7"/>
          <path d="M14.5 17.3C17.5 21 23 21 26 17.3" fill="none" stroke="#8a3f1c" stroke-width="1.6"/>
        }
        @case ('sword-starter') {
          <g transform="rotate(45 16 16)">
            <path d="M16 2L18 5V18H14V5Z" fill="#9f7852"/>
            <path d="M16 4.5V17" stroke="#60472f" stroke-width="1.2" fill="none"/>
            <path d="M15 5L16 2L17 5" fill="none" stroke="#d7b18b" stroke-width=".9"/>
            <rect x="10" y="18" width="12" height="2.8" rx="1.2" fill="#785d40"/>
            <rect x="14.6" y="20.8" width="2.8" height="6" fill="#8c6e50"/>
            <path d="M14.5 21.5L17.4 24M14.5 24L17.4 26" fill="none" stroke="#d3c3a5" stroke-width=".9"/>
            <circle cx="16" cy="28.2" r="2" fill="#6e513a"/>
          </g>
        }
        @case ('sword-forge') {
          <g transform="rotate(45 16 16)">
            <path d="M16 1L19.2 4.8V18H12.8V4.8Z" fill="#aebcc1"/>
            <path d="M16 4.5V17" stroke="#667880" stroke-width="1.5" fill="none"/>
            <path d="M18 6.5V17" stroke="#eef4f5" stroke-width=".9" fill="none"/>
            <rect x="8.5" y="18" width="15" height="2.9" rx="1" fill="#8f999d"/>
            <path d="M9.5 18.7H22.5" stroke="#edf2ec" stroke-width=".8"/>
            <rect x="14.6" y="20.9" width="2.8" height="6" fill="#5b3b28"/>
            <path d="M14.5 22L17.4 24M14.5 24.5L17.4 26.4" fill="none" stroke="#ae8054" stroke-width=".9"/>
            <circle cx="16" cy="28.5" r="2.2" fill="#899598"/>
          </g>
        }
        @case ('sword-common') {
          <g transform="rotate(45 16 16)">
            <path d="M16 1.5L18.6 5V18.5H13.4V5Z" fill="#aab9bc"/>
            <path d="M13.7 5.2L16 2.5L16 18.2H13.7Z" fill="#d8ddd7" stroke="none"/>
            <path d="M16 5V17.2" stroke="#56696d" stroke-width="1" fill="none"/>
            <path d="M17.6 6V17.5" stroke="#edf0e7" stroke-width=".7" fill="none"/>
            <rect x="9.5" y="18.2" width="13" height="2.4" rx=".7" fill="#818c87"/>
            <path d="M10.5 18.7H21.5" stroke="#d8ddd7" stroke-width=".6"/>
            <rect x="14.5" y="20.6" width="3" height="6.6" rx=".4" fill="#74543e"/>
            <path d="M14.7 22L17.2 23.7M14.7 24.7L17.2 26.2" stroke="#a18462" stroke-width=".7"/>
            <circle cx="16" cy="28.1" r="2" fill="#818c87"/>
            <circle cx="15.5" cy="27.8" r=".55" fill="#edf0e7" stroke="none"/>
          </g>
        }
        @case ('sword-bronze') {
          <g transform="rotate(45 16 16)">
            <path d="M16 2L19 5V17H13V5Z" fill="#c69a69"/>
            <path d="M15 5L16 2L17 15" fill="none" stroke="#f1d7a0" stroke-width="1.5"/>
            <path d="M9 17L13 18L19 18L23 17L21 22L11 22Z" fill="#d0a957"/>
            <rect x="14.5" y="22" width="3" height="5" fill="#7c6048"/>
            <circle cx="16" cy="28.5" r="2.3" fill="#d0a957"/>
            
            
            
            
            
          </g>
        }

        @case ('sword-copper') {
          <g transform="rotate(45 16 16)">
            <path d="M16 2L19 5V17H13V5Z" fill="#b86446"/>
            <path d="M15 5L16 2L17 15" fill="none" stroke="#e59b75" stroke-width="1.5"/>
            <path d="M9 17L13 18L19 18L23 17L21 22L11 22Z" fill="#a26746"/>
            <rect x="14.5" y="22" width="3" height="5" fill="#523b37"/>
            <circle cx="16" cy="28.5" r="2.3" fill="#a26746"/>
            
            
            
            
            
          </g>
        }

        @case ('sword-dunes') {
          <g transform="rotate(45 16 16)">
            <path d="M16 2L19 5V17H13V5Z" fill="#d5af65"/>
            <path d="M15 5L16 2L17 15" fill="none" stroke="#f7db8f" stroke-width="1.5"/>
            <path d="M9 17L13 18L19 18L23 17L21 22L11 22Z" fill="#a78b58"/>
            <rect x="14.5" y="22" width="3" height="5" fill="#866e4b"/>
            <circle cx="16" cy="28.5" r="2.3" fill="#a78b58"/>
            
            
            
            
            <path d="M19 8L22 10L19 12L22 14L19 16" fill="none" stroke="#f8e4a1" stroke-width="1.2"/>
          </g>
        }

        @case ('sword-boreal') {
          <g transform="rotate(45 16 16)">
            <path d="M16 2L19 5V17H13V5Z" fill="#83d9ff"/>
            <path d="M15 5L16 2L17 15" fill="none" stroke="#ecffff" stroke-width="1.5"/>
            <path d="M9 17L13 18L19 18L23 17L21 22L11 22Z" fill="#b4e0ef"/>
            <rect x="14.5" y="22" width="3" height="5" fill="#45798f"/>
            <circle cx="16" cy="28.5" r="2.3" fill="#b4e0ef"/>
            
            
            
            
            
          </g>
        }

        @case ('sword-obsidian') {
          <g transform="rotate(45 16 16)">
            <path d="M16 2L19 5V17H13V5Z" fill="#343342"/>
            <path d="M15 5L16 2L17 15" fill="none" stroke="#fa762f" stroke-width="1.5"/>
            <path d="M9 17L13 18L19 18L23 17L21 22L11 22Z" fill="#54363d"/>
            <rect x="14.5" y="22" width="3" height="5" fill="#2f2f38"/>
            <circle cx="16" cy="28.5" r="2.3" fill="#54363d"/>
            
            <path d="M16 6L18 10L15 12L18 16" fill="none" stroke="#ff671f" stroke-width="1.4"/>
            
            
            
          </g>
        }

        @case ('sword-marsh') {
          <g transform="rotate(45 16 16)">
            <path d="M16 2L19 5V17H13V5Z" fill="#69aa52"/>
            <path d="M15 5L16 2L17 15" fill="none" stroke="#b7f66d" stroke-width="1.5"/>
            <path d="M9 17L13 18L19 18L23 17L21 22L11 22Z" fill="#adabb1"/>
            <rect x="14.5" y="22" width="3" height="5" fill="#7e5394"/>
            <circle cx="16" cy="28.5" r="2.3" fill="#adabb1"/>
            <path d="M19 8L21 12L18 11L21 15" fill="none" stroke="#9aff43" stroke-width="1.2"/>
            
            
            
            
          </g>
        }

        @case ('sword-tempest') {
          <g transform="rotate(45 16 16)">
            <path d="M16 2L19 5V17H13V5Z" fill="#4d8cdb"/>
            <path d="M15 5L16 2L17 15" fill="none" stroke="#fff07b" stroke-width="1.5"/>
            <path d="M9 17L13 18L19 18L23 17L21 22L11 22Z" fill="#d5b45e"/>
            <rect x="14.5" y="22" width="3" height="5" fill="#33477a"/>
            <circle cx="16" cy="28.5" r="2.3" fill="#d5b45e"/>
            
            
            <path d="M16 7L18 10L14 13L18 15" fill="none" stroke="#ffee58" stroke-width="1.4"/>
            
            
          </g>
        }

        @case ('sword-astral') {
          <g transform="rotate(45 16 16)">
            <path d="M16 2L19 5V17H13V5Z" fill="#496bd1"/>
            <path d="M15 5L16 2L17 15" fill="none" stroke="#ffe17e" stroke-width="1.5"/>
            <path d="M9 17L13 18L19 18L23 17L21 22L11 22Z" fill="#e3c15f"/>
            <rect x="14.5" y="22" width="3" height="5" fill="#38488e"/>
            <circle cx="16" cy="28.5" r="2.3" fill="#e3c15f"/>
            
            
            
            <path d="M15 7L18 10L15 13L17 15" fill="none" stroke="#ffda52" stroke-width="1.4"/>
            
          </g>
        }
        @case ('staff-apprentice') {
          <g transform="rotate(38 16 16)">
            <path d="M14.6 9.5Q14 18 14.6 29L17.4 29Q18 18 17.4 9.5Z" fill="#8a6238"/>
            <path d="M15.2 10Q14.8 18 15.3 28" fill="none" stroke="#c79a5e" stroke-width="1" stroke-linecap="round"/>
            <rect x="14.2" y="17" width="3.6" height="4" fill="#5a3b24" stroke-width="1"/>
            <rect x="13.4" y="9.2" width="5.2" height="2.2" rx=".6" fill="#e3b647"/>
            <path d="M12.6 8.6Q10.4 5 13.2 2.6M19.4 8.6Q21.6 5 18.8 2.6" fill="none" stroke="#8a6238" stroke-width="1.8"/>
            <path d="M16 1.4L19 4.8L18 8.2L16 9.4L14 8.2L13 4.8Z" fill="#8a6bff"/>
            <path d="M16 1.4L16.4 9.2M13 4.8L19 4.8" fill="none" stroke="#cbbcff" stroke-width="1" stroke-linecap="round"/>
            <ellipse cx="14.7" cy="4.6" rx=".9" ry="1.4" fill="#f4f8ff" stroke="none"/>
            <path d="M14.6 11.4Q11.8 13 12.4 16" fill="none" stroke="#4a35b8" stroke-width="1.6" stroke-linecap="round"/>
          </g>
        }
        @case ('staff-breeze') {
          <g transform="rotate(38 16 16)">
            <path d="M14.7 9.5Q14.1 18 14.7 29L17.3 29Q17.9 18 17.3 9.5Z" fill="#d3c7aa"/>
            <path d="M15.3 10Q14.9 18 15.4 28" fill="none" stroke="#f1ead7" stroke-width="1" stroke-linecap="round"/>
            <rect x="14.2" y="17" width="3.6" height="4" fill="#4f8f8a" stroke-width="1"/>
            <rect x="13.4" y="9.2" width="5.2" height="2" rx=".6" fill="#d7e3ec"/>
            <path d="M13.4 10Q8.6 8.6 7.6 3.6Q11.4 4.6 14.4 8.4ZM18.6 10Q23.4 8.6 24.4 3.6Q20.6 4.6 17.6 8.4Z" fill="#f4f1e6"/>
            <path d="M9.4 5.6L13.4 9M22.6 5.6L18.6 9" fill="none" stroke="#9fd6cf" stroke-width="1" stroke-linecap="round"/>
            <path d="M16 2L18.6 5L17.8 8.4L16 9.4L14.2 8.4L13.4 5Z" fill="#5fd6bf"/>
            <path d="M16 2L16.3 9.2M13.4 5L18.6 5" fill="none" stroke="#d2fff2" stroke-width="1" stroke-linecap="round"/>
            <ellipse cx="14.8" cy="4.8" rx=".8" ry="1.3" fill="#ffffff" stroke="none"/>
          </g>
        }
        @case ('staff-stone') {
          <g transform="rotate(38 16 16)">
            <path d="M14.4 10Q13.6 18 14.5 29L17.5 29Q18.4 18 17.6 10Z" fill="#8b7d69"/>
            <path d="M15 11Q14.6 18 15.1 28" fill="none" stroke="#b9ab94" stroke-width="1" stroke-linecap="round"/>
            <path d="M16.6 14L17.4 17M15.2 22L14.6 25" fill="none" stroke="#51463a" stroke-width="1" stroke-linecap="round"/>
            <rect x="14.2" y="17.5" width="3.6" height="4" fill="#7c5a3c" stroke-width="1"/>
            <rect x="13.3" y="9.4" width="5.4" height="2.2" rx=".6" fill="#c98d4f"/>
            <path d="M12.4 9L10.6 5.4L13.4 4.6ZM19.6 9L21.4 5.4L18.6 4.6Z" fill="#8b7d69"/>
            <path d="M16 1.6L19.2 4.2L18.6 8.2L16 9.4L13.4 8.2L12.8 4.2Z" fill="#d99a2b"/>
            <path d="M16 1.6L16.4 9.2M12.8 4.2L19.2 4.2" fill="none" stroke="#ffe3a1" stroke-width="1" stroke-linecap="round"/>
            <ellipse cx="14.6" cy="4.4" rx=".9" ry="1.3" fill="#fff6dc" stroke="none"/>
          </g>
        }
        @case ('staff-tide') {
          <g transform="rotate(38 16 16)">
            <path d="M14.6 9.5Q14 18 14.6 29L17.4 29Q18 18 17.4 9.5Z" fill="#e0776a"/>
            <path d="M15.2 10Q14.8 18 15.3 28" fill="none" stroke="#ffb9a8" stroke-width="1" stroke-linecap="round"/>
            <rect x="14.2" y="17" width="3.6" height="4" fill="#3a6f9c" stroke-width="1"/>
            <rect x="13.4" y="9.2" width="5.2" height="2" rx=".6" fill="#e8e1c8"/>
            <path d="M13.2 9.6Q9.6 8.6 9.4 4.4M13 9.8Q10.8 6.6 12.4 3.6M18.8 9.6Q22.4 8.6 22.6 4.4M19 9.8Q21.2 6.6 19.6 3.6" fill="none" stroke="#e0776a" stroke-width="1.6" stroke-linecap="round"/>
            <circle cx="16" cy="5.4" r="3.8" fill="#3fa0ec"/>
            <path d="M16 1.8Q18.4 3 18.6 5.4" fill="none" stroke="#c9ecff" stroke-width="1" stroke-linecap="round"/>
            <ellipse cx="14.7" cy="4.2" rx="1" ry="1.4" fill="#f4fbff" stroke="none"/>
          </g>
        }
        @case ('staff-ember') {
          <g transform="rotate(38 16 16)">
            <path d="M14.5 10Q13.9 18 14.5 29L17.5 29Q18.1 18 17.5 10Z" fill="#43302a"/>
            <path d="M15.2 11Q14.8 18 15.3 28" fill="none" stroke="#7a5442" stroke-width="1" stroke-linecap="round"/>
            <path d="M16.4 13L15.4 17L16.6 20M15 23L16.2 26" fill="none" stroke="#ff7a1a" stroke-width="1.1" stroke-linecap="round"/>
            <rect x="14.2" y="17.5" width="3.6" height="4" fill="#9a3a1e" stroke-width="1"/>
            <rect x="13.3" y="9.4" width="5.4" height="2.2" rx=".6" fill="#d9742e"/>
            <path d="M12.6 9Q9.8 5.4 12 1.8Q12.4 5 14.4 6.6ZM19.4 9Q22.2 5.4 20 1.8Q19.6 5 17.6 6.6Z" fill="#dc4a1c"/>
            <path d="M16 1.2L19.2 4.6L18.4 8.2L16 9.4L13.6 8.2L12.8 4.6Z" fill="#ff7a1a"/>
            <path d="M16 1.2L16.3 9.2M12.8 4.6L19.2 4.6" fill="none" stroke="#ffe3a8" stroke-width="1" stroke-linecap="round"/>
            <ellipse cx="14.7" cy="4.4" rx=".9" ry="1.3" fill="#fff2d2" stroke="none"/>
          </g>
        }
        @case ('staff-thorn') {
          <g transform="rotate(38 16 16)">
            <path d="M14.5 9.5Q13.8 18 14.6 29L17.4 29Q18.2 18 17.5 9.5Z" fill="#587f3c"/>
            <path d="M15.2 10Q14.8 18 15.3 28" fill="none" stroke="#8fb164" stroke-width="1" stroke-linecap="round"/>
            <path d="M14.5 13L12 12.2M17.5 16L20 15.2M14.5 21L12 20.4M17.5 25L19.8 24.4" fill="none" stroke="#2c4a24" stroke-width="1.4" stroke-linecap="round"/>
            <rect x="14.2" y="17.5" width="3.6" height="3.6" fill="#7a5430" stroke-width="1"/>
            <rect x="13.4" y="9.2" width="5.2" height="2" rx=".6" fill="#c8a548"/>
            <path d="M13.2 9.6Q9 9 8.4 4.4Q12.4 5 14 8.6ZM18.8 9.6Q23 9 23.6 4.4Q19.6 5 18 8.6Z" fill="#4f7a3a"/>
            <circle cx="16" cy="5.2" r="3.7" fill="#72c23a"/>
            <path d="M16 1.8Q18.2 3 18.4 5.2" fill="none" stroke="#dcffb4" stroke-width="1" stroke-linecap="round"/>
            <circle cx="21.2" cy="9.8" r="1.5" fill="#c8508f" stroke-width="1"/>
            <ellipse cx="14.6" cy="4.2" rx=".9" ry="1.3" fill="#f5ffe6" stroke="none"/>
          </g>
        }
        @case ('staff-frost') {
          <g transform="rotate(38 16 16)">
            <path d="M14.6 10Q14 18 14.6 29L17.4 29Q18 18 17.4 10Z" fill="#abd9ee"/>
            <path d="M15.2 10.5Q14.8 18 15.3 28" fill="none" stroke="#eafaff" stroke-width="1" stroke-linecap="round"/>
            <path d="M16 14L17.6 16L16 18L14.4 16ZM16 22L17.4 23.8L16 25.6L14.6 23.8Z" fill="#e8fcff" stroke-width=".9"/>
            <rect x="14.2" y="17.5" width="3.6" height="3.4" fill="#3d5b7c" stroke-width="1"/>
            <rect x="13.4" y="9.2" width="5.2" height="2" rx=".6" fill="#e2f5ff"/>
            <path d="M13 9L9.6 3.6L14 6.4ZM19 9L22.4 3.6L18 6.4ZM16 1.4L17.6 6L16 4.6L14.4 6Z" fill="#7be4ff"/>
            <path d="M16 2L19 5L18 8.4L16 9.4L14 8.4L13 5Z" fill="#4fd0f0"/>
            <path d="M16 2L16.3 9.2M13 5L19 5" fill="none" stroke="#e8fcff" stroke-width="1" stroke-linecap="round"/>
            <ellipse cx="14.7" cy="4.6" rx=".9" ry="1.3" fill="#ffffff" stroke="none"/>
          </g>
        }
        @case ('staff-sun') {
          <g transform="rotate(38 16 16)">
            <path d="M14.5 10Q13.9 18 14.5 29L17.5 29Q18.1 18 17.5 10Z" fill="#dcab32"/>
            <path d="M15.2 11Q14.8 18 15.3 28" fill="none" stroke="#fff1b3" stroke-width="1" stroke-linecap="round"/>
            <path d="M16 13.4L17 14.8L16 16.2L15 14.8ZM16 21L17 22.4L16 23.8L15 22.4Z" fill="#fff6c2" stroke-width=".8"/>
            <rect x="14.2" y="17.5" width="3.6" height="3.6" fill="#8a4f1e" stroke-width="1"/>
            <rect x="13.3" y="9.6" width="5.4" height="2" rx=".6" fill="#ffe08a"/>
            <path d="M18.9 5.0L21.6 5.6L18.9 6.2ZM18.5 7.3L20.0 9.6L17.7 8.1ZM16.6 8.5L16.0 11.2L15.4 8.5ZM14.3 8.1L12.0 9.6L13.5 7.3ZM13.1 6.2L10.4 5.6L13.1 5.0ZM13.5 3.9L12.0 1.6L14.3 3.1ZM15.4 2.7L16.0 0.0L16.6 2.7ZM17.7 3.1L20.0 1.6L18.5 3.9Z" fill="#f2b94a" stroke-width=".7"/>
            <circle cx="16" cy="5.6" r="3.9" fill="#ffd23a"/>
            <circle cx="16" cy="5.6" r="2.6" fill="#fff6c2" stroke="none"/>
            <path d="M16 3.2L16.2 8M13.6 5.6L18.4 5.6" fill="none" stroke="#ffffff" stroke-width=".9" stroke-linecap="round"/>
          </g>
        }
        @case ('staff-moon') {
          <g transform="rotate(38 16 16)">
            <path d="M14.5 10Q13.9 18 14.5 29L17.5 29Q18.1 18 17.5 10Z" fill="#3f3052"/>
            <path d="M15.2 11Q14.8 18 15.3 28" fill="none" stroke="#7b6590" stroke-width="1" stroke-linecap="round"/>
            <path d="M15.4 13.4L16.6 14.6L15.4 16M16.6 22L15.4 23.2L16.6 24.6" fill="none" stroke="#b377ff" stroke-width="1" stroke-linecap="round"/>
            <rect x="14.2" y="17.5" width="3.6" height="3.6" fill="#2c1f3d" stroke-width="1"/>
            <rect x="13.3" y="9.6" width="5.4" height="2" rx=".6" fill="#b79de0"/>
            <path d="M10.4 2.6Q10 9.6 16 10Q22 9.6 21.6 2.6Q19.8 7.6 16 7.8Q12.2 7.6 10.4 2.6Z" fill="#3d1678"/>
            <path d="M10.4 2.6Q12.2 7.6 16 7.8Q19.8 7.6 21.6 2.6" fill="none" stroke="#b377ff" stroke-width=".8" stroke-linecap="round"/>
            <path d="M16 1.6L18.4 4.4L17.6 7.6L16 8.4L14.4 7.6L13.6 4.4Z" fill="#8a46d6"/>
            <path d="M16 1.8L16.2 8.2M13.6 4.4L18.4 4.4" fill="none" stroke="#e6d2ff" stroke-width=".9" stroke-linecap="round"/>
            <ellipse cx="14.9" cy="3.9" rx=".8" ry="1.2" fill="#ffffff" stroke="none"/>
          </g>
        }
        @case ('staff-storm') {
          <g transform="rotate(38 16 16)">
            <path d="M14.5 10Q13.9 18 14.5 29L17.5 29Q18.1 18 17.5 10Z" fill="#8b9db8"/>
            <path d="M15.2 11Q14.8 18 15.3 28" fill="none" stroke="#dfe8f5" stroke-width="1" stroke-linecap="round"/>
            <path d="M13.9 12.6Q16 13.6 18.1 12.6M13.9 14.4Q16 15.4 18.1 14.4M13.9 16.2Q16 17.2 18.1 16.2" fill="none" stroke="#d98a3d" stroke-width="1" stroke-linecap="round"/>
            <rect x="14.2" y="19" width="3.6" height="3.4" fill="#2f3b52" stroke-width="1"/>
            <rect x="13.3" y="9.4" width="5.4" height="2.2" rx=".6" fill="#e3ecf9"/>
            <path d="M12.8 9.2L11.6 4.4L13.8 7ZM19.2 9.2L20.4 4.4L18.2 7Z" fill="#6a7b96"/>
            <path d="M16 1.4L19 4.6L18.2 8L16 9.2L13.8 8L13 4.6Z" fill="#2f84ff"/>
            <path d="M11.8 4.2L13.6 5.4L12.4 6.4L14.4 7.2M20.2 4.2L18.4 5.4L19.6 6.4L17.6 7.2" fill="none" stroke="#fff3a8" stroke-width=".8" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M16.8 2.4L15.4 5.2L16.6 5.4L15.2 8.2" fill="none" stroke="#ffffff" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
        }
        @case ('staff-astral') {
          <g transform="rotate(38 16 16)">
            <path d="M14.5 10Q13.9 18 14.5 29L17.5 29Q18.1 18 17.5 10Z" fill="#e4d9c2"/>
            <path d="M15.2 11Q14.8 18 15.3 28" fill="none" stroke="#fffaf0" stroke-width="1" stroke-linecap="round"/>
            <circle cx="15.6" cy="13.6" r=".8" fill="#ffe9a0" stroke="none"/><circle cx="16.4" cy="17" r=".8" fill="#ffe9a0" stroke="none"/><circle cx="15.6" cy="21" r=".8" fill="#ffe9a0" stroke="none"/><circle cx="16.4" cy="25" r=".8" fill="#ffe9a0" stroke="none"/>
            <rect x="14.2" y="17.5" width="3.6" height="3.4" fill="#2a2f6e" stroke-width="1" transform="translate(0 6)"/>
            <rect x="13.3" y="9.6" width="5.4" height="2" rx=".6" fill="#ffe9a0"/>
            <path d="M16.0 0.0L16.9 3.5L18.6 3.0L18.1 4.7L21.6 5.6L18.1 6.5L18.6 8.2L16.9 7.7L16.0 11.2L15.1 7.7L13.4 8.2L13.9 6.5L10.4 5.6L13.9 4.7L13.4 3.0L15.1 3.5Z" fill="#e0b84a" stroke-width=".7"/>
            <circle cx="16" cy="5.6" r="2.7" fill="#f3e6b3"/>
            <circle cx="16" cy="5.6" r="1.7" fill="#ffffff" stroke="none"/>
            <path d="M16 3.4L16.2 7.8M13.8 5.6L18.2 5.6" fill="none" stroke="#fff4c8" stroke-width=".8" stroke-linecap="round"/>
          </g>
        }
        @case ('ring') {
          <path fill-rule="evenodd" d="M7 19A9 8 0 1 0 25 19A9 8 0 1 0 7 19ZM10.4 19.4A5.6 4.8 0 1 0 21.6 19.4A5.6 4.8 0 1 0 10.4 19.4Z" fill="#e3b647" data-fill="trim"/>
          <path d="M16 3.5L20.6 8L16 13.5L11.4 8Z" fill="#5cc8f2" data-fill="gem"/>
          <path d="M11.4 8H20.6M16 3.5V13.5" fill="none" stroke="#d9f4ff" stroke-width="1" data-stroke="gem-light"/>
        }
        @case ('mage-hat') {
          <path d="M3.6 24.6Q16 29.4 28.4 24.6Q22.4 22.2 16 22.2Q9.6 22.2 3.6 24.6Z" fill="#3d3685" data-fill="dark"/>
          <path d="M10 23C10.8 15 13.4 8.4 20.4 3.4C21.6 6.4 20.6 8.8 22.2 11.6C23 15.4 22.2 19 22 23Q16 24.8 10 23Z" fill="#4b4fa0" data-fill="main"/>
          <path d="M10.2 21.2Q16 23.4 21.9 21.2L22 23Q16 24.8 10 23Z" fill="#e0c277" stroke-width="1" data-fill="trim"/>
          @if (motif() === 'wind') {
            <path d="M22.2 21.4C22.6 15.4 21.2 9.6 25.4 3.4C28.4 8.6 27.2 15.6 23.8 21.6Z" fill="#e0c277" stroke-width=".9" data-fill="trim"/>
            <path d="M23.2 21.2C24 14.6 24.4 9.4 25.4 4.4" fill="none" stroke="#a8863e" stroke-width=".8" data-stroke="trim-dark"/>
            <path d="M19.6 22.4C19.2 17.4 17.6 12.8 20.4 8.4C23.2 12 22.6 17.4 21.2 22.6Z" fill="#e0c277" stroke-width=".9" data-fill="trim"/>
          } @else {
            <path d="M15.8 12.2L16.8 14.4L19.2 14.7L17.4 16.3L18 18.6L15.8 17.4L13.6 18.6L14.2 16.3L12.4 14.7L14.8 14.4Z" fill="#e0c277" stroke-width=".8" data-fill="trim"/>
          }
          <path d="M12 21C12.6 15 14.4 10.4 17.2 6.8" fill="none" stroke="#7a7fd6" stroke-width="1.4" data-stroke="light"/>
        }
        @case ('mage-robe') {
          <path d="M10 4.6Q16 8 22 4.6L26.6 12.6L23.8 15L23.2 28.4H8.8L8.2 15L5.4 12.6Z" fill="#4b4fa0" data-fill="main"/>
          <path d="M12.4 5.2Q16 11 19.6 5.2" fill="none" stroke="#e0c277" stroke-width="1.7" data-stroke="trim"/>
          <rect x="8.6" y="14.4" width="14.8" height="2.6" fill="#e0c277" stroke-width="1" data-fill="trim"/>
          <path d="M8.8 27.2Q16 29.8 23.2 27.2" fill="none" stroke="#e0c277" stroke-width="1.5" data-stroke="trim"/>
          @if (motif() === 'wind') {
            <path d="M13 24C13.4 19.6 18.6 18.6 19 22.2C19.2 24.2 16.2 24.6 15.8 22.6" fill="none" stroke="#9fe3ff" stroke-width="1.5" data-stroke="gem"/>
          } @else {
            <path d="M16 19.2L16.9 21L18.8 21.2L17.4 22.4L17.8 24.2L16 23.2L14.2 24.2L14.6 22.4L13.2 21.2L15.1 21Z" fill="#9fe3ff" stroke-width=".6" data-fill="gem"/>
          }
          <path d="M11.4 17.6L10.8 26" fill="none" stroke="#7a7fd6" stroke-width="1.2" data-stroke="light"/>
        }
        @case ('mage-trousers') {
          <path d="M8.4 4.6H23.6L25.2 27.6H18L16 13.6L14 27.6H6.8Z" fill="#3d3a7a" data-fill="main"/>
          <rect x="8.2" y="4.6" width="15.6" height="3.4" fill="#e0c277" stroke-width="1" data-fill="trim"/>
          <path d="M10.6 9.6L8.8 25.4" fill="none" stroke="#7a7fd6" stroke-width="1.3" data-stroke="light"/>
          <path d="M16 13.6L16 8.4" fill="none" stroke="#20150f" stroke-width="1"/>
        }
        @case ('mage-boots') {
          <path d="M9 4.8H18.4V18.4C18.4 20.4 21.2 21.2 25.2 22.8C27 23.6 27.4 25.2 27.4 27.4H7.8V4.8Z" fill="#3a2d78" data-fill="main"/>
          <rect x="8.4" y="4.8" width="10.4" height="4" fill="#7a7fd6" stroke-width="1" data-fill="light"/>
          <path d="M7.8 26.2H27.4" fill="none" stroke="#20150f" stroke-width="2.4"/>
          <path d="M20 22.8L24 24.2" fill="none" stroke="#9aa0e8" stroke-width="1.2" data-stroke="light"/>
        }
        @case ('mage-book') {
          <path d="M6.4 5.6H24.6Q26.4 5.6 26.4 7.4V25.6H8.2Q6.4 25.6 6.4 23.8Z" fill="#4b4fa0" data-fill="main"/>
          <path d="M6.4 23.8Q6.4 25.6 8.2 25.6H26.4V27.6H8.4Q5 27.6 5 24.2V8" fill="#f1efe0" stroke-width="1" data-fill="page"/>
          <path d="M9.6 5.6V25.6" fill="none" stroke="#2c2d6b" stroke-width="1.6" data-stroke="dark"/>
          <rect x="12" y="9.2" width="11" height="8.6" rx="1" fill="#e0c277" stroke="#a8863e" stroke-width="1" data-fill="trim" data-stroke="trim-dark"/>
          @if (motif() === 'wind') {
            <path d="M14 14.8C14.4 11.2 19.6 10.8 20.2 13.6M14.8 16.4C16.4 17 19.2 16.6 20 15M16.2 13.8C17 13 18.4 13.2 18.4 14.2" fill="none" stroke="#3d3685" stroke-width="1" data-stroke="dark"/>
          } @else {
            <path d="M17.5 10.8L18.3 12.8L20.4 13L18.8 14.3L19.3 16.3L17.5 15.2L15.7 16.3L16.2 14.3L14.6 13L16.7 12.8Z" fill="#3d3685" stroke-width=".6" data-fill="dark"/>
          }
        }
        @case ('helm') {
          <path d="M6 24.5V17C6 10 10 5 16 5C22 5 26 10 26 17V24.5Z" fill="#aeb8c2"/>
          <path d="M9 12.5C10 9.8 12 7.8 14.3 7" fill="none" stroke="#eef3f7" stroke-width="1.7"/>
          <rect x="9" y="15" width="14" height="3.6" rx="1.2" fill="#20150f"/>
          <rect x="14.5" y="14.5" width="3" height="10" fill="#8f9aa4"/>
          <rect x="6" y="22" width="20" height="3.2" fill="#7f8a95"/>
        }
        @case ('pendant') {
          <path d="M8.5 3.5C8.5 13.5 12 18.5 16 20.5C20 18.5 23.5 13.5 23.5 3.5" fill="none" stroke="#20150f" stroke-width="3.2"/>
          <path d="M8.5 3.5C8.5 13.5 12 18.5 16 20.5C20 18.5 23.5 13.5 23.5 3.5" fill="none" stroke="#e3b647" stroke-width="1.4"/>
          <path d="M16 20C13 23 12 25 12 26.6C12 29 14 30 16 30C18 30 20 29 20 26.6C20 25 19 23 16 20Z" fill="#3fb7c9" data-fill="gem"/>
          <path d="M14.2 25.2C14.4 26.6 15 27.4 15.8 27.8" fill="none" stroke="#d6faff" stroke-width="1.4" data-stroke="gem-light"/>
        }
        @case ('shield') {
          <path d="M5.5 5.5H26.5V16C26.5 23 21.5 27 16 29C10.5 27 5.5 23 5.5 16Z" fill="#a47946"/>
          <path d="M11 9V24M16 9V28M21 9V24" fill="none" stroke="#6e4a24" stroke-width="1"/>
          <rect x="5.5" y="5.5" width="21" height="3.6" fill="#b9c2ca"/>
          <circle cx="16" cy="16.5" r="3.3" fill="#cfd6dc"/>
        }
        @case ('chest') {
          <path d="M11 4L5.5 8L2.8 15.5L8 17.5L9 15.5V27H23V15.5L24 17.5L29.2 15.5L26.5 8L21 4C20 7 18 8.2 16 8.2C14 8.2 12 7 11 4Z" fill="#c9a56b"/>
          <path d="M9 14.5H23M9 19.5H23M16 8.5V27" fill="none" stroke="#8a6a3c" stroke-width="1" stroke-dasharray="2 1.8"/>
          <path d="M9 23.5H23V27H9Z" fill="#7a5a30" stroke="none"/>
        }
        @case ('pack') {
          <path d="M12 9.5C12 3.8 20 3.8 20 9.5" fill="none" stroke="#20150f" stroke-width="3.6"/>
          <path d="M12 9.5C12 3.8 20 3.8 20 9.5" fill="none" stroke="#7a5a30" stroke-width="1.6"/>
          <rect x="6.5" y="9" width="19" height="20" rx="5.5" fill="#bd9a5d"/>
          <path d="M6.5 15.5C6.5 12 9 10 12 10H20C23 10 25.5 12 25.5 15.5V17.5H6.5Z" fill="#a07f46"/>
          <rect x="14" y="15" width="4" height="5.4" rx="1.1" fill="#e3b647"/>
          <rect x="11" y="22" width="10" height="6" rx="2" fill="#a07f46"/>
        }
        @case ('legs') {
          <path d="M8 4H24L25.2 12L22 28H17.4L16 14.5L14.6 28H10L6.8 12Z" fill="#6f84a0"/>
          <rect x="8" y="4" width="16" height="3.4" fill="#4a3a28"/>
          <path d="M16 8V14.5M10.2 24.2H14M18 24.2H21.8" fill="none" stroke="#9db0c6" stroke-width="1.3"/>
        }
        @case ('archer-hood') {
          <path d="M16 3C10 3 6.6 8.4 6.6 14.6L7.4 25.4H24.6L25.4 14.6C25.4 8.4 22 3 16 3Z" fill="#8f6a3e"/>
          <path d="M16 8.4C12.4 8.4 10.4 11 10.4 14.4V18.6C10.4 21 12.6 22.6 16 22.6C19.4 22.6 21.6 21 21.6 18.6V14.4C21.6 11 19.6 8.4 16 8.4Z" fill="#2a1d12"/>
          <path d="M7.4 22.4H24.6" fill="none" stroke="#c99a60" stroke-width="1.2" stroke-dasharray="2 1.6"/>
          <path d="M9.2 9.6C10.4 6.8 12.8 5 15.4 4.6" fill="none" stroke="#c99a60" stroke-width="1.3"/>
        }
        @case ('archer-jerkin') {
          <path d="M11 4L6.4 7.6L4.4 14L9 15.6L10 14V27H22V14L23 15.6L27.6 14L25.6 7.6L21 4C20 6.6 18 7.8 16 7.8C14 7.8 12 6.6 11 4Z" fill="#8f6a3e"/>
          <path d="M16 8.6V27" fill="none" stroke="#3d2a1c" stroke-width="1.3"/>
          <path d="M13.2 12L18.8 13.6M13.2 16.4L18.8 18M13.2 20.8L18.8 22.4" fill="none" stroke="#e1c48f" stroke-width="1.1"/>
          <path d="M10 23H22V27H10Z" fill="#5a3f22" stroke="none"/>
        }
        @case ('archer-trousers') {
          <path d="M8 4H24L25.2 12L22 28H17.4L16 14.5L14.6 28H10L6.8 12Z" fill="#7a5a34"/>
          <rect x="8" y="4" width="16" height="3.4" fill="#3d2a1c"/>
          <path d="M16 8V14.5M10.4 23.6H14M18 23.6H21.6" fill="none" stroke="#c99a60" stroke-width="1.2"/>
        }
        @case ('archer-boots') {
          <path d="M10 4.6H19V16.4C19 18.4 21.6 19.4 24.8 21C27.4 22.4 27.8 26.2 25.4 27.4H8.4C6.4 27.4 5.8 25.8 5.8 24.4V21.6L10 18Z" fill="#a0784a"/>
          <path d="M10 4.6H19V8.4H10Z" fill="#d1ad78"/>
          <path d="M5.8 25.2H26.8L26.4 27.4H7Z" fill="#3d2a1c"/>
          <path d="M10.4 11.4H18.6M10.4 14.4H18.6" fill="none" stroke="#e1c48f" stroke-width="1" stroke-dasharray="2 1.6"/>
        }
        @case ('archer-gloves') {
          <path d="M9 26V15L7 12.6V8.4H9.6V11.6H10.8V5H13.4V11H14.4V4H17V11H18V5.6H20.6V12.4L24 14.6V19.6L21.4 26Z" fill="#8f6a3e"/>
          <path d="M9 22.4H21.8V26H9Z" fill="#3d2a1c" stroke="none"/>
          <path d="M10.6 17.6H20.6" fill="none" stroke="#e1c48f" stroke-width="1.1" stroke-dasharray="2 1.6"/>
        }
        @case ('druid-headdress') {
          <path d="M9.4 14C9 9 9.6 3.4 12 3.4C14 3.4 14.2 9 14 12.6Z" fill="#e6dccb"/>
          <path d="M22.6 14C23 9 22.4 3.4 20 3.4C18 3.4 17.8 9 18 12.6Z" fill="#e6dccb"/>
          <path d="M11 5.6C11.4 8 11.8 10.4 12.2 12M21 5.6C20.6 8 20.2 10.4 19.8 12" fill="none" stroke="#d99aa6" stroke-width="1.3"/>
          <path d="M6.6 17C6.6 12.6 10.6 10.6 16 10.6C21.4 10.6 25.4 12.6 25.4 17L24 26H8Z" fill="#c9bba4"/>
          <path d="M10 16.4C11.4 15 13.6 14.4 16 14.4C18.4 14.4 20.6 15 22 16.4V22.4H10Z" fill="#3b2a1a"/>
          <path d="M8 24.6H24" fill="none" stroke="#7f6a4c" stroke-width="1.3" stroke-dasharray="2 1.6"/>
        }
        @case ('druid-vest') {
          <path d="M11 4L6.4 7.6L4.4 14L9 15.6L10 14V27H22V14L23 15.6L27.6 14L25.6 7.6L21 4C20 6.6 18 7.8 16 7.8C14 7.8 12 6.6 11 4Z" fill="#c9bba4"/>
          <path d="M16 8.6V27" fill="none" stroke="#7f6a4c" stroke-width="1.3"/>
          <path d="M12.4 11.6L14 13.4L12.4 15.2M19.6 11.6L18 13.4L19.6 15.2M12.4 18.8L14 20.6L12.4 22.4M19.6 18.8L18 20.6L19.6 22.4" fill="none" stroke="#9a8a6e" stroke-width="1.1"/>
          <path d="M10 24H22L21 27.4H11Z" fill="#8a7658" stroke="none"/>
        }
        @case ('druid-trousers') {
          <path d="M8 4H24L25.2 12L22 28H17.4L16 14.5L14.6 28H10L6.8 12Z" fill="#c9bba4"/>
          <rect x="8" y="4" width="16" height="3.4" fill="#6a553a"/>
          <path d="M16 8V14.5M10.4 18.4L14 19.6M18 19.6L21.6 18.4M10.2 24.2H14M18 24.2H21.8" fill="none" stroke="#7f6a4c" stroke-width="1.2"/>
        }
        @case ('druid-boots') {
          <path d="M10 4.6H19V16.4C19 18.4 21.6 19.4 24.8 21C27.4 22.4 27.8 26.2 25.4 27.4H8.4C6.4 27.4 5.8 25.8 5.8 24.4V21.6L10 18Z" fill="#b8a98f"/>
          <path d="M9 4.6H20V9.4H9Z" fill="#e6dccb"/>
          <path d="M5.8 25.2H26.8L26.4 27.4H7Z" fill="#5a4630"/>
          <path d="M10.4 12.4H18.6M10.4 15.4H18.6" fill="none" stroke="#7f6a4c" stroke-width="1" stroke-dasharray="2 1.6"/>
        }
        @case ('druid-totem') {
          <path d="M16 29V13" fill="none" stroke="#43301a" stroke-width="4" stroke-linecap="round"/>
          <path d="M16 29V13" fill="none" stroke="#765328" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M16 12C11.4 12 9.6 8.4 10.6 5.4C11.2 3.6 13.2 3.6 14 5.6L16 9.6L18 5.6C18.8 3.6 20.8 3.6 21.4 5.4C22.4 8.4 20.6 12 16 12Z" fill="#e6dccb" stroke="#7f6a4c" stroke-width="0.8"/>
          <path d="M12.4 6.4C12.2 7.8 12.8 9 13.6 9.8M19.6 6.4C19.8 7.8 19.2 9 18.4 9.8" fill="none" stroke="#d99aa6" stroke-width="1"/>
          <path d="M13.2 17.4L18.8 19.2M13.2 21.6L18.8 23.4" fill="none" stroke="#a7c87a" stroke-width="1.2"/>
        }
        @case ('crook-branch') {
          <g transform="rotate(-38 16 16)">
            <path d="M16 29V13" fill="none" stroke="#43301a" stroke-width="5" stroke-linecap="round"/>
            <path d="M16 29V13" fill="none" stroke="#765328" stroke-width="3" stroke-linecap="round"/>
            <path d="M15 27V15" fill="none" stroke="#a47a46" stroke-width="1" stroke-linecap="round"/>
            <path d="M16 14Q9 12 9 6M16 14Q23 12 22.5 5.5" fill="none" stroke="#43301a" stroke-width="4" stroke-linecap="round"/>
            <path d="M16 14Q9 12 9 6M16 14Q23 12 22.5 5.5" fill="none" stroke="#765328" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M9 7.5Q5.6 6 5.4 2.6Q9.2 3 9.8 6.8Z" fill="#6fbf4a" stroke-width="1"/>
            <path d="M22.5 7Q26.4 5.4 26.8 1.8Q22.4 2.4 21.8 6.4Z" fill="#6fbf4a" stroke-width="1"/>
            <circle cx="16" cy="9" r="2.4" fill="#7ccf58"/>
            <circle cx="15.2" cy="8.2" r=".8" fill="#d9f7b4" stroke="none"/>
            <rect x="14" y="21" width="4" height="2.6" rx=".6" fill="#3b7a2c" stroke-width="1"/>
          </g>
        }
        @case ('crook-ivy') {
          <g transform="rotate(-38 16 16)">
            <path d="M16 29V13" fill="none" stroke="#4a4130" stroke-width="5" stroke-linecap="round"/>
            <path d="M16 29V13" fill="none" stroke="#7f7050" stroke-width="3" stroke-linecap="round"/>
            <path d="M15 27V15" fill="none" stroke="#b3a57a" stroke-width="1" stroke-linecap="round"/>
            <path d="M16 14Q9 12 9 6M16 14Q23 12 22.5 5.5" fill="none" stroke="#4a4130" stroke-width="4" stroke-linecap="round"/>
            <path d="M16 14Q9 12 9 6M16 14Q23 12 22.5 5.5" fill="none" stroke="#7f7050" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M17.8 26Q13 23 17.6 20Q13 17.4 17.8 15" fill="none" stroke="#1f6130" stroke-width="1.5" stroke-linecap="round"/>
            <path d="M12.6 22.4Q10.4 22 10.6 19.8Q13 20 12.6 22.4ZM19.2 18.6Q21.6 18.2 21.4 16Q19 16.2 19.2 18.6Z" fill="#3f9d4a" stroke-width="1"/>
            <path d="M9 7.5Q5.6 6 5.4 2.6Q9.2 3 9.8 6.8Z" fill="#3f9d4a" stroke-width="1"/>
            <path d="M22.5 7Q26.4 5.4 26.8 1.8Q22.4 2.4 21.8 6.4Z" fill="#3f9d4a" stroke-width="1"/>
            <circle cx="16" cy="9" r="2.4" fill="#4fd08a"/>
            <circle cx="15.2" cy="8.2" r=".8" fill="#c9f5d6" stroke="none"/>
          </g>
        }
        @case ('crook-willow') {
          <g transform="rotate(-38 16 16)">
            <path d="M16 29V13" fill="none" stroke="#5c5530" stroke-width="5" stroke-linecap="round"/>
            <path d="M16 29V13" fill="none" stroke="#968c55" stroke-width="3" stroke-linecap="round"/>
            <path d="M15 27V15" fill="none" stroke="#c9c08a" stroke-width="1" stroke-linecap="round"/>
            <path d="M16 14Q9 12 9 6M16 14Q23 12 22.5 5.5" fill="none" stroke="#5c5530" stroke-width="3.4" stroke-linecap="round"/>
            <path d="M16 14Q9 12 9 6M16 14Q23 12 22.5 5.5" fill="none" stroke="#968c55" stroke-width="1.8" stroke-linecap="round"/>
            <path d="M9 7Q6 11 7.6 16M5.8 6.4Q3.4 10 4.6 14.4M22.5 6.6Q25.4 10.6 24 15.6M26 6Q28.6 9.6 27.6 14" fill="none" stroke="#6b8f3a" stroke-width="1.2" stroke-linecap="round"/>
            <path d="M7.6 16.6Q6.4 18.2 7.8 18.8Q8.8 17.6 7.6 16.6ZM24 16.2Q22.8 17.8 24.2 18.4Q25.2 17.2 24 16.2Z" fill="#a5cf6a" stroke-width="1"/>
            <path d="M16 6.2Q19 10 16 12.4Q13 10 16 6.2Z" fill="#5fb8e8"/>
            <circle cx="15.2" cy="8.8" r=".7" fill="#d6f3ff" stroke="none"/>
          </g>
        }
        @case ('crook-moss') {
          <g transform="rotate(-38 16 16)">
            <path d="M16 29V13" fill="none" stroke="#352c22" stroke-width="5.4" stroke-linecap="round"/>
            <path d="M16 29V13" fill="none" stroke="#5e5040" stroke-width="3.4" stroke-linecap="round"/>
            <path d="M15 27V15" fill="none" stroke="#8a7a64" stroke-width="1" stroke-linecap="round"/>
            <path d="M16 14Q9 12 9 6M16 14Q23 12 22.5 5.5" fill="none" stroke="#352c22" stroke-width="4.4" stroke-linecap="round"/>
            <path d="M16 14Q9 12 9 6M16 14Q23 12 22.5 5.5" fill="none" stroke="#5e5040" stroke-width="2.4" stroke-linecap="round"/>
            <path d="M13.6 25.6Q16 24 18.4 25.6M13.4 21.4Q16 19.6 18.6 21.4M13.8 17.4Q16 16 18.2 17.4" fill="none" stroke="#5f8f3a" stroke-width="2.2" stroke-linecap="round"/>
            <circle cx="10.6" cy="9.4" r="1.7" fill="#5f8f3a" stroke="none"/><circle cx="21.4" cy="8.4" r="1.6" fill="#2f5a22" stroke="none"/><circle cx="12.2" cy="12.2" r="1.2" fill="#5f8f3a" stroke="none"/>
            <path d="M16 5.6L19.2 9L16 12.6L12.8 9Z" fill="#c99a4a"/>
            <path d="M16 5.6L19.2 9L16 9Z" fill="#f0d9a0" stroke="none"/>
          </g>
        }
        @case ('bow-hunting') {
          <g transform="rotate(-40 16 16)">
            <path d="M22.5 3Q9 16 22.5 29" fill="none" stroke="#5a3b24" stroke-width="4"/>
            <path d="M22.5 3Q9 16 22.5 29" fill="none" stroke="#a9824f" stroke-width="2.4"/>
            <path d="M21.4 5Q11.6 16 21.4 27" fill="none" stroke="#d8b878" stroke-width=".9" stroke-linecap="round"/>
            <rect x="12.6" y="13" width="3.6" height="6" rx=".8" fill="#6e4f2c" stroke-width="1"/>
            <path d="M22.5 3.2L22.5 28.8" fill="none" stroke="#efe4c4" stroke-width="1"/>
            <path d="M9 16H22" fill="none" stroke="#a9824f" stroke-width="1.5"/>
            <path d="M5 16L10 13.2V18.8Z" fill="#cfd6dc"/>
          </g>
        }
        @case ('bow-horn') {
          <g transform="rotate(-40 16 16)">
            <path d="M25 2Q22 3 21.5 4Q8 16 21.5 28Q22 29 25 30" fill="none" stroke="#431812" stroke-width="4" stroke-linecap="round"/>
            <path d="M25 2Q22 3 21.5 4Q8 16 21.5 28Q22 29 25 30" fill="none" stroke="#b98f55" stroke-width="2.4" stroke-linecap="round"/>
            <path d="M23.4 3.4Q20.6 5 20 6Q11.2 16 20 26Q20.6 27 23.4 28.6" fill="none" stroke="#f0e2bd" stroke-width=".9" stroke-linecap="round"/>
            <rect x="11.6" y="13" width="3.6" height="6" rx=".8" fill="#7a2f26" stroke="#431812" stroke-width="1"/>
            <path d="M25 2.4L25 29.6" fill="none" stroke="#e8dec4" stroke-width="1"/>
            <path d="M9 16H25" fill="none" stroke="#b98f55" stroke-width="1.5"/>
            <path d="M5 16L10 13.2V18.8Z" fill="#cfd6dc"/>
            <circle cx="25" cy="2.4" r="1.4" fill="#f4ecd2"/><circle cx="25" cy="29.6" r="1.4" fill="#f4ecd2"/>
          </g>
        }
        @case ('bow-yew') {
          <g transform="rotate(-40 16 16)">
            <path d="M21 .8Q6.4 16 21 31.2" fill="none" stroke="#3d2214" stroke-width="4" stroke-linecap="round"/>
            <path d="M21 .8Q6.4 16 21 31.2" fill="none" stroke="#8f4f2a" stroke-width="2.4" stroke-linecap="round"/>
            <path d="M19.9 3Q9.8 16 19.9 29" fill="none" stroke="#d9a86a" stroke-width=".9" stroke-linecap="round"/>
            <rect x="10.6" y="13" width="3.6" height="6" rx=".8" fill="#2f3f2a" stroke="#18221a" stroke-width="1"/>
            <path d="M21 1.2L21 30.8" fill="none" stroke="#f0ead6" stroke-width="1"/>
            <path d="M8 16H21" fill="none" stroke="#8f4f2a" stroke-width="1.5"/>
            <path d="M4 16L9 13.2V18.8Z" fill="#cfd6dc"/>
          </g>
        }
        @case ('bow-bone') {
          <g transform="rotate(-40 16 16)">
            <path d="M23.4 2.4Q9.4 16 23.4 29.6" fill="none" stroke="#6e5a32" stroke-width="4" stroke-linecap="round"/>
            <path d="M23.4 2.4Q9.4 16 23.4 29.6" fill="none" stroke="#d9cfae" stroke-width="2.4" stroke-linecap="round"/>
            <path d="M22.2 4.2Q11.6 16 22.2 27.8" fill="none" stroke="#fbf6e6" stroke-width=".9" stroke-linecap="round"/>
            <path d="M17 7.4L16 8.8M14.2 11L13 12M14.2 21L13 20M17 24.6L16 23.2" fill="none" stroke="#8a7e5c" stroke-width="1"/>
            <rect x="12.4" y="13" width="3.6" height="6" rx=".8" fill="#b89a62" stroke="#6e5a32" stroke-width="1"/>
            <path d="M23.4 2.8L23.4 29.2" fill="none" stroke="#d8c9a0" stroke-width="1"/>
            <path d="M9 16H23" fill="none" stroke="#d9cfae" stroke-width="1.5"/>
            <path d="M5 16L10 13.2V18.8Z" fill="#cfd6dc"/>
            <path d="M23.4 .8L24.6 3H22.2Z" fill="#fffdf2"/><path d="M23.4 31.2L24.6 29H22.2Z" fill="#fffdf2"/>
          </g>
        }
        @case ('bow-ember') {
          <g transform="rotate(-40 16 16)">
            <path d="M23.4 2.4Q9.4 16 23.4 29.6" fill="none" stroke="#1c0f0a" stroke-width="4" stroke-linecap="round"/>
            <path d="M23.4 2.4Q9.4 16 23.4 29.6" fill="none" stroke="#5a2a1a" stroke-width="2.4" stroke-linecap="round"/>
            <path d="M22.2 4.2Q11.6 16 22.2 27.8" fill="none" stroke="#ff9a3c" stroke-width=".9" stroke-linecap="round" stroke-dasharray="3 2"/>
            <rect x="12.4" y="13" width="3.6" height="6" rx=".8" fill="#4a2418" stroke="#220f09" stroke-width="1"/>
            <path d="M23.4 2.8L23.4 29.2" fill="none" stroke="#ffb35c" stroke-width="1"/>
            <path d="M9 16H23" fill="none" stroke="#5a2a1a" stroke-width="1.5"/>
            <path d="M5 16L10 13.2V18.8Z" fill="#cfd6dc"/>
            <circle cx="23.4" cy="2.4" r="1.4" fill="#ff7a2a"/><circle cx="23.4" cy="29.6" r="1.4" fill="#ff7a2a"/>
          </g>
        }
        @case ('bow-thorn') {
          <g transform="rotate(-40 16 16)">
            <path d="M22.4 1.6Q7.4 16 22.4 30.4" fill="none" stroke="#1f3a18" stroke-width="4" stroke-linecap="round"/>
            <path d="M22.4 1.6Q7.4 16 22.4 30.4" fill="none" stroke="#4a7a34" stroke-width="2.4" stroke-linecap="round"/>
            <path d="M21.2 3.6Q10.6 16 21.2 28.4" fill="none" stroke="#8fc46a" stroke-width=".9" stroke-linecap="round"/>
            <path d="M17 6L19.4 3.4M13.6 10L16 8M13.6 22L16 24M17 26L19.4 28.6" fill="none" stroke="#c8523a" stroke-width="1.2" stroke-linecap="round"/>
            <rect x="11.4" y="13" width="3.6" height="6" rx=".8" fill="#6b4a2a" stroke="#35230f" stroke-width="1"/>
            <path d="M22.4 2L22.4 30" fill="none" stroke="#d9e8b8" stroke-width="1"/>
            <path d="M8 16H22" fill="none" stroke="#4a7a34" stroke-width="1.5"/>
            <path d="M4 16L9 13.2V18.8Z" fill="#cfd6dc"/>
          </g>
        }
        @case ('bow-boreal') {
          <g transform="rotate(-40 16 16)">
            <path d="M24.2 1.8Q8.6 16 24.2 30.2" fill="none" stroke="#26475f" stroke-width="4" stroke-linecap="round"/>
            <path d="M24.2 1.8Q8.6 16 24.2 30.2" fill="none" stroke="#cfe3ee" stroke-width="2.4" stroke-linecap="round"/>
            <path d="M23 3.8Q11.4 16 23 28.2" fill="none" stroke="#f4fbff" stroke-width=".9" stroke-linecap="round"/>
            <rect x="11.8" y="13" width="3.6" height="6" rx=".8" fill="#4a7fa8" stroke="#26475f" stroke-width="1"/>
            <path d="M24.2 2.2L24.2 29.8" fill="none" stroke="#9fe0ff" stroke-width="1"/>
            <path d="M8.6 16H24" fill="none" stroke="#cfe3ee" stroke-width="1.5"/>
            <path d="M4.6 16L9.6 13.2V18.8Z" fill="#cfd6dc"/>
            <path d="M24.2 .4L25.4 2.6H23Z" fill="#bff1ff"/><path d="M24.2 31.6L25.4 29.4H23Z" fill="#bff1ff"/>
          </g>
        }
        @case ('bow-sun') {
          <g transform="rotate(-40 16 16)">
            <path d="M24.2 1.8Q8.6 16 24.2 30.2" fill="none" stroke="#5a3a0c" stroke-width="4" stroke-linecap="round"/>
            <path d="M24.2 1.8Q8.6 16 24.2 30.2" fill="none" stroke="#d9a63a" stroke-width="2.4" stroke-linecap="round"/>
            <path d="M23 3.8Q11.4 16 23 28.2" fill="none" stroke="#fff0a8" stroke-width=".9" stroke-linecap="round"/>
            <rect x="11.8" y="13" width="3.6" height="6" rx=".8" fill="#b8741e" stroke="#5a3a0c" stroke-width="1"/>
            <path d="M24.2 2.2L24.2 29.8" fill="none" stroke="#fff6c8" stroke-width="1"/>
            <path d="M8.6 16H24" fill="none" stroke="#d9a63a" stroke-width="1.5"/>
            <path d="M4.6 16L9.6 13.2V18.8Z" fill="#cfd6dc"/>
            <circle cx="24.2" cy="2" r="1.6" fill="#ffe27a"/><circle cx="24.2" cy="30" r="1.6" fill="#ffe27a"/>
          </g>
        }
        @case ('bow-moon') {
          <g transform="rotate(-40 16 16)">
            <path d="M23.8 2Q9 16 23.8 30" fill="none" stroke="#0a0714" stroke-width="4" stroke-linecap="round"/>
            <path d="M23.8 2Q9 16 23.8 30" fill="none" stroke="#2f2748" stroke-width="2.4" stroke-linecap="round"/>
            <path d="M22.6 4Q11.2 16 22.6 28" fill="none" stroke="#6b5a8c" stroke-width=".9" stroke-linecap="round"/>
            <rect x="12.2" y="13" width="3.6" height="6" rx=".8" fill="#1c1530" stroke="#0a0714" stroke-width="1"/>
            <path d="M23.8 2.4L23.8 29.6" fill="none" stroke="#b9a6ff" stroke-width="1"/>
            <path d="M9 16H23.8" fill="none" stroke="#2f2748" stroke-width="1.5"/>
            <path d="M5 16L10 13.2V18.8Z" fill="#cfd6dc"/>
            <path d="M25.4 .8Q22.4 2.4 23.8 4.6Q24.2 2.8 26.2 2.2Z" fill="#d9ccff"/><path d="M25.4 31.2Q22.4 29.6 23.8 27.4Q24.2 29.2 26.2 29.8Z" fill="#d9ccff"/>
          </g>
        }
        @case ('bow-storm') {
          <g transform="rotate(-40 16 16)">
            <path d="M24.6 1.6Q8.4 16 24.6 30.4" fill="none" stroke="#5a2c14" stroke-width="4" stroke-linecap="round"/>
            <path d="M24.6 1.6Q8.4 16 24.6 30.4" fill="none" stroke="#c8703a" stroke-width="2.4" stroke-linecap="round"/>
            <path d="M23.4 3.6Q11.2 16 23.4 28.4" fill="none" stroke="#ffcf9a" stroke-width=".9" stroke-linecap="round"/>
            <rect x="11.6" y="13" width="3.6" height="6" rx=".8" fill="#3a4a6a" stroke="#1c2638" stroke-width="1"/>
            <path d="M24.6 2L24.6 30" fill="none" stroke="#fff27a" stroke-width="1" stroke-dasharray="4 1.4"/>
            <path d="M8.4 16H24.6" fill="none" stroke="#c8703a" stroke-width="1.5"/>
            <path d="M4.4 16L9.4 13.2V18.8Z" fill="#cfd6dc"/>
            <path d="M20 8L17.4 12.2L19.6 12L17.2 16.6" fill="none" stroke="#7ad0ff" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="24.6" cy="1.8" r="1.4" fill="#fff27a"/><circle cx="24.6" cy="30.2" r="1.4" fill="#fff27a"/>
          </g>
        }
        @case ('bow-astral') {
          <g transform="rotate(-40 16 16)">
            <path d="M24.4 1.4Q8 16 24.4 30.6" fill="none" stroke="#1a1440" stroke-width="4" stroke-linecap="round"/>
            <path d="M24.4 1.4Q8 16 24.4 30.6" fill="none" stroke="#8a7be0" stroke-width="2.4" stroke-linecap="round"/>
            <path d="M23.2 3.4Q10.8 16 23.2 28.6" fill="none" stroke="#fff0ff" stroke-width=".9" stroke-linecap="round"/>
            <rect x="11.4" y="13" width="3.6" height="6" rx=".8" fill="#3b2f7a" stroke="#1a1440" stroke-width="1"/>
            <path d="M24.4 1.8L24.4 30.2" fill="none" stroke="#ffe9a8" stroke-width="1"/>
            <path d="M8.2 16H24.4" fill="none" stroke="#8a7be0" stroke-width="1.5"/>
            <path d="M4.2 16L9.2 13.2V18.8Z" fill="#cfd6dc"/>
            <path d="M17.4 8.4L18.2 10.4L20.2 10.8L18.4 12L19 14L17.4 12.8L15.8 14L16.4 12L14.6 10.8L16.6 10.4Z" fill="#fff0ff"/>
            <circle cx="24.4" cy="1.4" r="1.5" fill="#ffffff"/><circle cx="24.4" cy="30.6" r="1.5" fill="#ffffff"/>
          </g>
        }
        @case ('arrows') {
          <g transform="rotate(40 16 16)">
            @for (dx of [-4.6, 0, 4.6]; track dx) {
              <g [attr.transform]="'translate(' + dx + ' 0)'">
                <path d="M16 5V25" fill="none" stroke="#a9824f" stroke-width="1.8"/>
                <path d="M16 2L19 8H13Z" fill="#cfd6dc"/>
                <path d="M16 21L12.4 27L16 25.2L19.6 27Z" fill="#e8dfc8"/>
              </g>
            }
          </g>
        }

        <!-- Dez itens raros autorais do Sul, 32×32, desenhados com SVG procedurais:
             contorno, silhueta, cor-base, sombras e brilhos independentes. -->
        @case ('rare-gilded-fang') {
          <path d="M8 3Q13 7 19 4Q26 2 27 9Q26 18 18 23Q12 27 3 29Q14 18 14 11Q8 12 8 3Z" fill="#a86a22"/>
          <path d="M10 5Q15 8 21 5Q25 6 23 11Q20 20 8 26Q17 16 16 10Q12 11 10 5Z" fill="#f6be44"/>
          <path d="M12 6Q18 9 22 6Q22 11 18 15Q18 10 14 10Z" fill="#fff0ad" stroke="none"/>
          <path d="M8 25Q14 20 18 15" stroke="#ffe88e" stroke-width="1.7" fill="none"/>
          <path d="M24 2V8M21 5H27M6 17V21M4 19H8" stroke="#fff6dc" stroke-width="1.1"/>
        }
        @case ('rare-prismatic-elytron') {
          <path d="M14 4Q22 2 26 8Q30 18 24 27Q17 31 14 24Q10 30 6 26Q3 17 8 8Q10 5 14 4Z" fill="#134b65"/>
          <path d="M14 5Q7 8 7 23Q10 27 14 23Z" fill="#279fc0"/>
          <path d="M17 5Q25 5 26 12Q27 22 22 26Q17 27 16 23Z" fill="#3bd1c4"/>
          <path d="M9 11L12 9L13 20L10 25M20 7L24 11L20 23L18 25" fill="none" stroke="#e9a746" stroke-width="2"/>
          <path d="M14 7Q18 6 21 8M14 9L15 27" stroke="#f7ed9f" stroke-width=".9" fill="none"/>
          <path d="M7 15L9 11M23 17L25 12" stroke="#a2f9f2" stroke-width="1.2"/>
        }
        @case ('rare-torn-treasure-map') {
          <path d="M9 4L25 5L28 11L26 16L29 24L24 27L20 25L15 29L11 25L5 26L7 20L4 15L7 10Z" fill="#b48452"/>
          <path d="M9 6L23 7L26 12L23 18L26 23L21 24L16 26L11 23L7 24L9 18L7 13Z" fill="#e5c591"/>
          <path d="M5 7Q8 4 11 7L10 24Q6 26 4 23Z" fill="#99623f"/>
          <path d="M6 9L9 8V22L6 23Z" fill="#eacb9a" stroke="none"/>
          <path d="M13 12L17 10L20 13L23 12M14 19L17 16L20 19" stroke="#93724e" fill="none" stroke-width="1.1" stroke-dasharray="1.4 2"/>
          <path d="M20 14L24 18M24 14L20 18" stroke="#ae463e" stroke-width="2" fill="none"/>
          <path d="M11 23L16 26" stroke="#ffedc6" stroke-width="1" fill="none"/>
        }
        @case ('rare-polished-viper-horn') {
          <path d="M21 3Q26 4 26 11Q26 23 6 29Q15 18 16 8Q17 4 21 3Z" fill="#b5a083"/>
          <path d="M20 5Q24 5 24 12Q23 21 9 27Q17 17 18 9Z" fill="#eee1be"/>
          <path d="M19 6Q22 6 22 10Q21 15 18 19" fill="none" stroke="#fff6dc" stroke-width="2"/>
          <path d="M17 9L25 11M16 16L23 19" fill="none" stroke="#453b38" stroke-width="3"/>
          <path d="M18 8L25 10M16 15L23 18" fill="none" stroke="#9c8b78" stroke-width="1"/>
        }
        @case ('rare-ruby-stinger') {
          <path d="M9 28L4 25L7 20L13 21L17 17L15 12L20 8L23 12L25 8L21 4Q25 3 29 6Q28 15 24 18L20 15L17 23L11 27Z" fill="#91263e"/>
          <path d="M5 23L8 21L13 23L10 27Z" fill="#ef4160"/>
          <path d="M13 21L16 17L19 18L17 23Z" fill="#fa6381"/>
          <path d="M17 12L20 9L23 13L20 16Z" fill="#c51c47"/>
          <path d="M22 6Q28 3 28 9L25 13L23 10Z" fill="#ff6c80"/>
          <path d="M7 22L10 24M19 11L21 13M23 7L26 7" stroke="#ffd4d5" stroke-width="1.2"/>
          <path d="M28 16V20M26 18H30M5 7V11M3 9H7" stroke="#ff8995" stroke-width="1"/>
        }
        @case ('rare-cracked-clan-club') {
          <g transform="rotate(35 16 16)">
            <path d="M13 17L12 29L20 29L19 17Z" fill="#6e4935"/>
            <path d="M15 18L15 28M18 18L17 29" stroke="#be8b56" stroke-width="1"/>
            <path d="M9 4Q16 1 23 5L24 17Q17 23 9 17Z" fill="#4b392f"/>
            <path d="M11 5Q17 3 22 6L22 14L18 18L11 16Z" fill="#75614b"/>
            <path d="M16 5L14 11L19 15L16 19M22 9L18 11L20 16" stroke="#312b2c" stroke-width="1.4" fill="none"/>
            <path d="M9 8L5 10L9 12M24 8L28 11L23 12M10 15L6 17L11 18" fill="#e7d3ab"/>
            <path d="M10 6L22 17M11 16L23 8" stroke="#ad8154" fill="none" stroke-width="1.6"/>
            <path d="M12 23L20 22M12 26L20 25" stroke="#3f3029" stroke-width="2"/>
            <path d="M13 6L18 5" stroke="#c3a17a" stroke-width="1.4"/>
          </g>
        }
        @case ('rare-mirage-tear') {
          <path d="M16 2Q13 10 8 16Q4 22 8 27Q12 31 17 30Q25 29 25 22Q24 16 20 12Q17 8 16 2Z" fill="#9b4d16"/>
          <path d="M16 5Q14 12 10 17Q7 23 10 26Q14 30 19 26Q23 24 22 20Q20 15 16 5Z" fill="#ffb52f"/>
          <path d="M16 8Q15 16 12 20Q10 24 13 26Q17 27 19 24" fill="none" stroke="#ffe76a" stroke-width="2"/>
          <ellipse cx="14" cy="19" rx="2" ry="3.6" fill="#fff7c9" stroke="none" transform="rotate(22 14 19)"/>
          <path d="M5 14V18M3 16H7M26 9V13M24 11H28M27 24V27M25.5 25.5H28.5" stroke="#ffe9a3" stroke-width="1.1"/>
        }
        @case ('rare-silver-oasis-arrow') {
          <g transform="rotate(42 16 16)">
            <path d="M15 7V29" stroke="#4a332c" stroke-width="3.5" fill="none"/>
            <path d="M15 8V28" stroke="#d6ad73" stroke-width="1.7" fill="none"/>
            <path d="M15 1L21 10L15 8L9 10Z" fill="#a9c0cf"/>
            <path d="M15 2L15 8L11 9Z" fill="#f3f8fa"/>
            <path d="M15 2L20 9L15 8" stroke="#536b82" stroke-width="1" fill="none"/>
            <path d="M15 22Q9 23 8 29L14 26M16 22Q22 23 22 29L16 26" fill="#39b4ba"/>
            <path d="M9 27L14 24M21 27L16 24" stroke="#9eecdf" stroke-width="1"/>
            <path d="M13 16H17M13 18H17" stroke="#93b0ba" stroke-width="1.7"/>
          </g>
          <path d="M9 4V8M7 6H11" stroke="#fff6dc" stroke-width="1"/>
        }
        @case ('rare-cracked-clay-heart') {
          <path d="M16 28Q7 23 5 16Q2 8 9 6Q13 5 16 9Q21 4 26 8Q31 14 25 21Z" fill="#593326"/>
          <path d="M16 26Q8 21 7 15Q5 10 10 8Q14 8 16 12Q21 7 25 10Q29 15 23 20Z" fill="#ba6842"/>
          <path d="M16 11L17 16L13 18L18 22L16 26M17 16L22 13M13 18L9 14" stroke="#ffbd52" stroke-width="2" fill="none"/>
          <path d="M16 11L17 16L13 18L18 22L16 26M17 16L22 13" stroke="#813d25" stroke-width=".7" fill="none"/>
          <path d="M7 12L11 9L14 11M20 9L24 11L24 15M9 20L13 22M20 21L23 19" stroke="#73432c" stroke-width="1.3" fill="none"/>
          <path d="M9 10L12 9" stroke="#e3a16e" stroke-width="1.5"/>
        }
        @case ('rare-sandworm-pearl') {
          <circle cx="16" cy="16" r="13" fill="#9b75ad"/>
          <circle cx="16" cy="15.5" r="11.2" fill="#e6b9e4" stroke="none"/>
          <path d="M6 17Q8 5 17 6Q25 8 26 17Q24 26 13 25Q18 19 13 15Q9 14 6 17Z" fill="#aee7f1" stroke="none"/>
          <path d="M10 22Q14 18 18 21Q22 23 24 19Q21 27 14 26Z" fill="#e8b9e9" stroke="none"/>
          <ellipse cx="12" cy="11" rx="4" ry="5" fill="#fff6fc" stroke="none" opacity=".9" transform="rotate(-22 12 11)"/>
          <path d="M24 13Q26 17 24 21" stroke="#fff6dc" stroke-width="1.3" fill="none"/>
          <path d="M7 23Q15 30 24 23" stroke="#efceff" stroke-width="1.2" fill="none"/>
        }
        @case ('boots') {
          <path d="M10 4H19.5V16C19.5 18 21.5 19 24.5 20.5C28 22 28.4 27 25.5 27.6H8C6 27.6 5.5 26 5.5 24.5V22L10 18Z" fill="#8f5e32"/>
          <rect x="10" y="4" width="9.5" height="4.2" fill="#b07a42"/>
          <path d="M5.5 25H27L26.4 27.6H7Z" fill="#3d2a1c"/>
          <path d="M10 12H19M10 15.2H19" fill="none" stroke="#c99a60" stroke-width="1.1"/>
        }
      }
    </svg>
    }`,
  styles: [
    `.i3d { display: block; width: 100%; height: 100%; background-image: url(${ITEM_ATLAS.src}); background-repeat: no-repeat; background-size: ${ITEM_ATLAS.cols * 100}% ${ITEM_ATLAS.rows * 100}%; }`,
    ':host { display: inline-block; width: 1em; height: 1em; line-height: 0; } svg { width: 100%; height: 100%; overflow: visible; }',
    // As roupas do Mago de cada conjunto (ADR 0080): o mesmo desenho, pintado com as cores do conjunto, que chegam por variáveis CSS.
    ':host([data-set]) [data-fill="main"] { fill: var(--mi-main); }',
    ':host([data-set]) [data-fill="dark"] { fill: var(--mi-dark); }',
    ':host([data-set]) [data-fill="light"] { fill: var(--mi-light); }',
    ':host([data-set]) [data-fill="trim"] { fill: var(--mi-trim); }',
    ':host([data-set]) [data-fill="gem"] { fill: var(--mi-gem); }',
    ':host([data-set]) [data-fill="page"] { fill: var(--mi-page); }',
    ':host([data-set]) [data-stroke="dark"] { stroke: var(--mi-dark); }',
    ':host([data-set]) [data-stroke="light"] { stroke: var(--mi-light); }',
    ':host([data-set]) [data-stroke="trim"] { stroke: var(--mi-trim); }',
    ':host([data-set]) [data-stroke="trim-dark"] { stroke: var(--mi-trim-dark); }',
    ':host([data-set]) [data-stroke="gem"] { stroke: var(--mi-gem); }',
    ':host([data-set]) [data-stroke="gem-light"] { stroke: var(--mi-gem-light); }',
  ],
})
export class ItemIconComponent {
  readonly name = input.required<ItemIconId>();
  /** O conjunto de roupas do Mago a que a peça pertence (ADR 0080); sem ele (ou sem ficha de cor), o ícone tem as cores de origem. */
  readonly set = input<MageSetId | null | undefined>(undefined);
  protected readonly theme = computed(() => mageSetTheme(this.set()));
  protected readonly motif = computed(() => this.theme()?.motif ?? 'star');
  protected readonly tint = computed(() => mageIconTint(this.theme(), this.name()));
  /** A célula do ícone 3D pré-renderizado (ADR 0255); `null` quando o nome não tem render ou a peça é de um conjunto do Mago (a cor dele só chega ao SVG). */
  protected readonly cell = computed(() => (this.theme() ? null : itemAtlasCell(this.name())));
  protected readonly pos = computed(() => itemAtlasPosition(this.cell() ?? 0));
}
