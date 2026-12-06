import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { lootAtlasCell, lootLook, lootTint } from './loot-icons.ts';
import { LOOT_ATLAS } from './loot-icon-atlas.ts';

/**
 * Ícone procedural de item de monstro (ADR 0239): uma forma em SVG pintada com três tons que chegam por variáveis CSS (`--la` principal, `--lb`
 * sombra, `--lc` brilho). Quadro 32 × 32, contorno escuro comum, sem gradientes nem ids internos. A forma e as cores saem do nome (`loot-icons.ts`).
 *
 * Quando a combinação forma + paleta tem ícone 3D pré-renderizado (ADR 0242, folha `public/loot/loot-icons.png`), o ícone 3D é mostrado no lugar do SVG;
 * o SVG fica de reserva para nomes novos ainda sem render.
 */
@Component({
  selector: 'app-loot-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'item-icon loot-icon', 'aria-hidden': 'true', '[attr.data-loot]': 'look().shape', '[style]': 'tint()' },
  template: `
    @if (cell() !== null) {
      <span class="l3d" [style.background-position]="pos()"></span>
    } @else {
    <svg viewBox="0 0 32 32" focusable="false" stroke="#20150f" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">
      @switch (look().shape) {
        @case ('fang') {
          <path d="M8 5Q22 3 24 9Q24 19 15 29Q16 18 9 12Z" data-f="a"/>
          <path d="M24 9Q24 19 15 29Q19 19 18 8Z" data-f="b" stroke="none"/>
          <path d="M11 7.5Q17 6.4 20 7.6" data-s="c" fill="none" stroke-width="1.5"/>
        }
        @case ('claw') {
          <path d="M7 6Q23 3 25 14Q26 22 19 28Q22 17 15 12Q11 9 7 6Z" data-f="a"/>
          <path d="M25 14Q26 22 19 28Q21 20 20 13Z" data-f="b" stroke="none"/>
          <path d="M10 7Q17 6.5 21 9" data-s="c" fill="none" stroke-width="1.4"/>
        }
        @case ('horn') {
          <path d="M7 27Q3 12 15 6Q21 3 27 5Q19 8 18 16Q17 24 7 27Z" data-f="a"/>
          <path d="M18 16Q17 24 7 27Q14 21 15 12Z" data-f="b" stroke="none"/>
          <path d="M6 22Q10 21 12 24M7.4 17Q11 16 13.4 19M10 12.4Q13 11.6 15.4 14" data-s="b" fill="none" stroke-width="1.1"/>
          <path d="M16 7Q21 5 25 5.6" data-s="c" fill="none" stroke-width="1.3"/>
        }
        @case ('hide') {
          <path d="M12 9Q11 3 16 3Q21 3 20 9Q24 6 28 9Q31 13 27 16Q30 21 27 25Q24 29 20 25Q16 28 12 25Q8 29 5 25Q2 21 5 16Q1 13 4 9Q8 6 12 9Z" data-f="a"/>
          <path d="M8 14Q16 9 24 14Q26 20 22 23Q16 25 10 23Q6 20 8 14Z" data-f="c" stroke="none" opacity=".4"/>
          <path d="M12 25Q16 28 20 25Q16 26.6 12 25Z" data-f="b" stroke="none"/>
          <path d="M16 6V13M11 17Q16 19 21 17" data-s="b" fill="none" stroke-width="1.1" stroke-dasharray="2 2"/>
        }
        @case ('fur') {
          <path d="M5 25Q3 14 10 8Q10 15 13 17Q12 9 16 3Q21 11 19 17Q23 15 22 9Q29 16 27 25Q16 30 5 25Z" data-f="a"/>
          <path d="M5 25Q16 30 27 25Q27 22 26 20Q16 25 6 20Z" data-f="b" stroke="none"/>
          <path d="M9 17Q10 13 12 11M16 12Q17 9 17 7M22 18Q23 15 23 13" data-s="c" fill="none" stroke-width="1.3"/>
        }
        @case ('meat') {
          <path d="M22 9L27 4" stroke="#20150f" stroke-width="5" fill="none"/><path d="M22 9L27 4" stroke="#f3ecd9" stroke-width="2.2" fill="none"/>
          <path d="M4 17Q4 8 15 7Q28 6 28 16Q28 26 17 27Q4 28 4 17Z" data-f="a"/>
          <path d="M6 21Q16 26 27 20Q26 27 17 27Q7 27 6 21Z" data-f="b" stroke="none"/>
          <path d="M9 14Q14 10 20 12M11 19Q17 16 23 19" data-s="c" fill="none" stroke-width="1.8"/>
        }
        @case ('feather') {
          <path d="M6 28Q3 12 17 4Q28 2 27 8Q26 20 11 26Z" data-f="a"/>
          <path d="M27 8Q26 20 11 26Q20 18 22 6Z" data-f="b" stroke="none"/>
          <path d="M6 28L23 7" data-s="c" fill="none" stroke-width="1.5"/>
          <path d="M12 19L8 15M15 15L11 11M18 12L15 8M17 20L22 21" data-s="c" fill="none" stroke-width="1.1"/>
        }
        @case ('bone') {
          <g transform="rotate(-40 16 16)">
            <path d="M9 14Q9 10 6 11Q3 12 5 16Q3 20 6 21Q9 22 9 18H23Q23 22 26 21Q29 20 27 16Q29 12 26 11Q23 10 23 14Z" data-f="a"/>
            <path d="M9 18H23Q23 22 26 21Q29 20 27 16Q27 19 23 18.4Q16 20 9 18.4Q5 19 5 16Q3 20 6 21Q9 22 9 18Z" data-f="b" stroke="none"/>
            <path d="M10 14.6H22" data-s="c" fill="none" stroke-width="1.3"/>
          </g>
        }
        @case ('scale') {
          <path d="M16 3Q28 5 28 15Q28 24 16 29Q4 24 4 15Q4 5 16 3Z" data-f="a"/>
          <path d="M16 29Q4 24 4 15Q8 20 16 19Q24 20 28 15Q28 24 16 29Z" data-f="b" stroke="none"/>
          <path d="M8 11Q16 16 24 11M10 17Q16 21 22 17" data-s="b" fill="none" stroke-width="1.2"/>
          <ellipse cx="11" cy="9" rx="2.4" ry="3.6" data-f="c" stroke="none" transform="rotate(30 11 9)"/>
        }
        @case ('shell') {
          <path d="M3 23Q3 6 16 6Q29 6 29 23Q29 27 25 27H7Q3 27 3 23Z" data-f="a"/>
          <path d="M3 23Q3 27 7 27H25Q29 27 29 23Q16 20 3 23Z" data-f="b" stroke="none"/>
          <path d="M16 6V24M9 9Q11 17 7 25M23 9Q21 17 25 25" data-s="b" fill="none" stroke-width="1.3"/>
          <path d="M7 14Q8 10 12 8" data-s="c" fill="none" stroke-width="1.5"/>
        }
        @case ('cap') {
          <path d="M12 18H20L19 28H13Z" fill="#efe3c8"/>
          <path d="M12 18H20L19.6 22H12.4Z" fill="#cdbb94" stroke="none"/>
          <path d="M3 18Q3 5 16 5Q29 5 29 18Q29 20 26 20H6Q3 20 3 18Z" data-f="a"/>
          <path d="M3 18Q3 20 6 20H26Q29 20 29 18Q16 16 3 18Z" data-f="b" stroke="none"/>
          <circle cx="10" cy="12" r="2.4" data-f="c" stroke="none"/><circle cx="19" cy="9.5" r="2" data-f="c" stroke="none"/><circle cx="23" cy="14.5" r="1.7" data-f="c" stroke="none"/>
        }
        @case ('spores') {
          <path d="M9 24Q3 24 4 18Q5 13 10 14Q10 8 16 8Q22 8 22 13Q28 12 28 18Q28 24 22 24Z" data-f="a" opacity=".85"/>
          <path d="M9 24Q3 24 4 18Q8 22 16 21Q24 22 28 18Q28 24 22 24Z" data-f="b" stroke="none" opacity=".8"/>
          <circle cx="11" cy="17" r="1.4" data-f="c" stroke="none"/><circle cx="17" cy="14" r="1.8" data-f="c" stroke="none"/><circle cx="22" cy="18" r="1.4" data-f="c" stroke="none"/><circle cx="15" cy="20" r="1.2" data-f="c" stroke="none"/>
          <circle cx="6" cy="8" r="1.2" data-f="a"/><circle cx="26" cy="7" r="1.5" data-f="a"/><circle cx="25" cy="27" r="1.1" data-f="a"/><circle cx="7" cy="27" r="1.2" data-f="a"/>
        }
        @case ('gel') {
          <path d="M16 3.5C13 10 6.5 13.5 6.5 20C6.5 25.5 10.5 28.5 16 28.5C21.5 28.5 25.5 25.5 25.5 20C25.5 13.5 19 10 16 3.5Z" data-f="a"/>
          <path d="M9 23.5Q16 29.5 23 23.5Q23 27.5 16 28Q10 27.5 9 23.5Z" data-f="b" stroke="none"/>
          <ellipse cx="11.6" cy="19" rx="2" ry="3.4" data-f="c" stroke="none" transform="rotate(12 11.6 19)"/>
        }
        @case ('vial') {
          <path d="M13 10V13C8 15 6.5 18.5 6.5 22C6.5 26.5 10.5 29 16 29C21.5 29 25.5 26.5 25.5 22C25.5 18.5 24 15 19 13V10Z" fill="#e6e2ec" fill-opacity=".9"/>
          <path d="M7.4 21.5C8.4 18.6 11.4 17.6 16 17.6C20.6 17.6 23.6 18.6 24.6 21.5C24.4 26 21 28 16 28C11 28 7.6 26 7.4 21.5Z" data-f="a" stroke="none"/>
          <path d="M8.4 24.4Q16 28.6 23.6 24.4Q22 28 16 28Q10 28 8.4 24.4Z" data-f="b" stroke="none"/>
          <rect x="12" y="4" width="8" height="4.4" rx="1.2" fill="#b98a55"/>
          <ellipse cx="11.4" cy="22.4" rx="1.5" ry="2.5" data-f="c" stroke="none"/>
        }
        @case ('crystal') {
          <path d="M16 2L22 10L20 28H12L10 10Z" data-f="a"/>
          <path d="M16 2L10 10L12 28H16Z" data-f="b" stroke="none"/>
          <path d="M22 15L28 19L26 28H21Z" data-f="a"/><path d="M22 15L21 28H24Z" data-f="b" stroke="none"/>
          <path d="M5 18L10 21L9 28H4Z" data-f="a"/>
          <path d="M16 6L14 14M16 2L22 10" data-s="c" fill="none" stroke-width="1.3"/>
        }
        @case ('log') {
          <path d="M5 9H23V25H5Q2 25 2 17Q2 9 5 9Z" data-f="a"/>
          <path d="M5 21H23V25H5Q2 25 2 21Z" data-f="b" stroke="none"/>
          <ellipse cx="23" cy="17" rx="5" ry="8" data-f="c"/>
          <ellipse cx="23" cy="17" rx="2.6" ry="4.6" fill="none" data-s="b" stroke-width="1.2"/>
          <path d="M6 13H17M6 18H15" data-s="b" fill="none" stroke-width="1.2"/>
        }
        @case ('root') {
          <path d="M16 3Q9 11 17 16Q23 20 14 29M13 10Q7 10 4 5M18 21Q26 21 28 27" fill="none" stroke="#20150f" stroke-width="6" stroke-linecap="round"/>
          <path d="M16 3Q9 11 17 16Q23 20 14 29M13 10Q7 10 4 5M18 21Q26 21 28 27" fill="none" data-s="a" stroke-width="3.2"/>
          <path d="M15 5Q11 10 15 14" fill="none" data-s="c" stroke-width="1.1"/>
        }
        @case ('leaf') {
          <path d="M5 27Q3 9 18 4Q28 3 28 8Q28 23 11 27Z" data-f="a"/>
          <path d="M28 8Q28 23 11 27Q22 20 25 6Z" data-f="b" stroke="none"/>
          <path d="M5 27L21 10M12 20V13M16 16L21 17" data-s="c" fill="none" stroke-width="1.3"/>
        }
        @case ('flower') {
          <path d="M16 18V29" stroke="#3a7a30" stroke-width="2.4" fill="none"/>
          <circle cx="16" cy="8" r="5" data-f="a"/><circle cx="9" cy="13" r="5" data-f="a"/><circle cx="23" cy="13" r="5" data-f="a"/><circle cx="11.5" cy="20" r="5" data-f="a"/><circle cx="20.5" cy="20" r="5" data-f="a"/>
          <circle cx="16" cy="15" r="4" data-f="c"/><circle cx="16" cy="15" r="1.6" data-f="b" stroke="none"/>
        }
        @case ('wing') {
          <path d="M3 23Q3 8 15 4Q14 10 18 12Q18 7 25 6Q23 12 29 14Q22 14 24 25Q18 19 15 27Q13 21 3 23Z" data-f="a"/>
          <path d="M3 23Q13 21 15 27Q18 19 24 25Q22 20 24 17Q14 22 3 23Z" data-f="b" stroke="none"/>
          <path d="M3 23L15 4M3 23L18 12M3 23L25 6" data-s="c" fill="none" stroke-width="1.1"/>
        }
        @case ('fin') {
          <path d="M5 27Q2 10 13 3Q15 11 19 8Q21 16 28 14Q27 24 12 29Z" data-f="a"/>
          <path d="M5 27Q12 22 28 14Q27 24 12 29Z" data-f="b" stroke="none"/>
          <path d="M6 25L13 6M9 26L19 10M13 27L25 15" data-s="c" fill="none" stroke-width="1.1"/>
        }
        @case ('tail') {
          <path d="M6 27Q3 14 14 14Q22 14 20 8Q20 5 25 5" fill="none" stroke="#20150f" stroke-width="7"/>
          <path d="M6 27Q3 14 14 14Q22 14 20 8Q20 5 25 5" fill="none" data-s="a" stroke-width="4.4"/>
          <path d="M6 24Q5 16 12 16" fill="none" data-s="c" stroke-width="1.3"/>
          <path d="M18 9Q18 7 22 7" fill="none" data-s="b" stroke-width="1.3"/>
        }
        @case ('tentacle') {
          <path d="M7 28Q3 15 14 14Q22 13 20 7Q20 4 25 4" fill="none" stroke="#20150f" stroke-width="7.4"/>
          <path d="M7 28Q3 15 14 14Q22 13 20 7Q20 4 25 4" fill="none" data-s="a" stroke-width="4.8"/>
          <circle cx="6" cy="23" r="1.3" data-f="c" stroke="none"/><circle cx="7.6" cy="18" r="1.3" data-f="c" stroke="none"/><circle cx="12" cy="15.4" r="1.3" data-f="c" stroke="none"/><circle cx="19" cy="12" r="1.2" data-f="c" stroke="none"/>
        }
        @case ('eye') {
          <path d="M2 16Q16 3 30 16Q16 29 2 16Z" fill="#f4efe6"/>
          <circle cx="16" cy="16" r="6.4" data-f="a"/><circle cx="16" cy="16" r="3" fill="#20150f" stroke="none"/>
          <circle cx="14.4" cy="14.2" r="1.2" fill="#fff" stroke="none"/>
          <path d="M5 16Q16 7 27 16" data-s="b" fill="none" stroke-width="1" opacity=".5"/>
        }
        @case ('heart') {
          <path d="M16 28Q2 19 4 11Q5 5 11 5Q15 5 16 9Q17 5 21 5Q27 5 28 11Q30 19 16 28Z" data-f="a"/>
          <path d="M16 28Q30 19 28 11Q27 20 16 24Q8 22 5 15Q6 22 16 28Z" data-f="b" stroke="none"/>
          <path d="M16 9L14 14L17 17L15 22" data-s="b" fill="none" stroke-width="1.2"/>
          <ellipse cx="9.4" cy="11" rx="2" ry="3" data-f="c" stroke="none" transform="rotate(30 9.4 11)"/>
        }
        @case ('orb') {
          <circle cx="16" cy="16" r="12.5" data-f="a"/>
          <path d="M16 28.5A12.5 12.5 0 0 0 28.5 16Q22 24 9 21Q11 27 16 28.5Z" data-f="b" stroke="none"/>
          <ellipse cx="11" cy="10.5" rx="3.6" ry="5" data-f="c" stroke="none" transform="rotate(35 11 10.5)"/>
        }
        @case ('cloth') {
          <path d="M4 7Q16 12 28 7L26 25Q16 30 6 25Z" data-f="a"/>
          <path d="M6 25Q16 30 26 25L26.4 21Q16 26 5.6 21Z" data-f="b" stroke="none"/>
          <path d="M10 10L9 24M17 12L17 27M23 10L24 23" data-s="b" fill="none" stroke-width="1" opacity=".6"/>
          <path d="M6 9Q16 14 26 9" data-s="c" fill="none" stroke-width="1.2" stroke-dasharray="2 2"/>
        }
        @case ('stone') {
          <path d="M6 25L3 15L9 6L20 4L28 11L28 22L19 28Z" data-f="a"/>
          <path d="M20 4L28 11L28 22L19 28L17 15Z" data-f="b" stroke="none"/>
          <path d="M9 6L14 12L8 18" data-s="c" fill="none" stroke-width="1.4"/>
          <path d="M17 15L14 12M17 15L19 28" data-s="b" fill="none" stroke-width="1"/>
        }
        @case ('coins') {
          <path d="M4 22V25Q4 29 16 29Q28 29 28 25V22Z" data-f="b"/><ellipse cx="16" cy="22" rx="12" ry="5" data-f="a"/>
          <path d="M7 15V18Q7 22 16 22Q25 22 25 18V15Z" data-f="b"/><ellipse cx="16" cy="15" rx="9" ry="4" data-f="a"/>
          <path d="M10 8V10Q10 14 16 14Q22 14 22 10V8Z" data-f="b"/><ellipse cx="16" cy="8" rx="6" ry="3" data-f="c"/>
        }
        @case ('web') {
          <path d="M16 3V29M4 9L28 23M4 23L28 9" fill="none" stroke="#20150f" stroke-width="3"/>
          <path d="M16 9L22 12.5V19.5L16 23L10 19.5V12.5Z M16 4.5L26 10V22L16 27.5L6 22V10Z" fill="none" stroke="#20150f" stroke-width="3"/>
          <path d="M16 3V29M4 9L28 23M4 23L28 9" fill="none" data-s="c" stroke-width="1.2"/>
          <path d="M16 9L22 12.5V19.5L16 23L10 19.5V12.5Z M16 4.5L26 10V22L16 27.5L6 22V10Z" fill="none" data-s="c" stroke-width="1.2"/>
        }
        @case ('rope') {
          <path d="M5 23Q5 11 16 11Q27 11 27 19Q27 27 16 27Q8 27 8 21Q8 16 16 16Q22 16 22 20" fill="none" stroke="#20150f" stroke-width="6"/>
          <path d="M5 23Q5 11 16 11Q27 11 27 19Q27 27 16 27Q8 27 8 21Q8 16 16 16Q22 16 22 20" fill="none" data-s="a" stroke-width="3.4"/>
          <path d="M9 14L11 18M16 11.5L17 15M23 12.5L22 16M26 20L22 22M18 27L18 23M10 26L12 23" data-s="b" fill="none" stroke-width="1.1"/>
        }
        @case ('blade') {
          <g transform="rotate(45 16 16)">
            <path d="M16 1L19 5V18H13V5Z" data-f="a"/>
            <path d="M16 1L19 5V18H16Z" data-f="b" stroke="none"/>
            <path d="M14.4 6V16" data-s="c" fill="none" stroke-width="1.2"/>
            <rect x="9.5" y="18" width="13" height="3" rx="1.2" fill="#8a6a3c"/>
            <rect x="14.5" y="21" width="3" height="7" fill="#5c3b1d"/><circle cx="16" cy="29" r="2" fill="#8a6a3c"/>
          </g>
        }
        @case ('club') {
          <g transform="rotate(40 16 16)">
            <path d="M14 14L13 29H19L18 14Z" fill="#8a6a3c"/><path d="M16 15V28" stroke="#5c3b1d" stroke-width="1.2" fill="none"/>
            <path d="M9 3Q16 0 23 3L24 12Q16 17 8 12Z" data-f="a"/>
            <path d="M23 3L24 12Q16 17 8 12Q17 13 20 5Z" data-f="b" stroke="none"/>
            <path d="M11 5Q15 3.4 19 4" data-s="c" fill="none" stroke-width="1.3"/>
            <path d="M8 7L5 8L8 10M24 7L27 8L24 10" data-f="c"/>
          </g>
        }
        @case ('spear') {
          <g transform="rotate(45 16 16)">
            <path d="M16 12V30" stroke="#20150f" stroke-width="4"/><path d="M16 12V30" stroke="#8a6a3c" stroke-width="1.8" fill="none"/>
            <path d="M16 0L20.5 9L16 12L11.5 9Z" data-f="a"/><path d="M16 0L20.5 9L16 12Z" data-f="b" stroke="none"/>
            <path d="M16 24Q11 24 10 29L15 27M16 24Q21 24 22 29L17 27" data-f="c"/>
          </g>
        }
        @case ('axe') {
          <g transform="rotate(40 16 16)">
            <path d="M16 4V30" stroke="#20150f" stroke-width="4"/><path d="M16 4V30" stroke="#8a6a3c" stroke-width="1.8" fill="none"/>
            <path d="M16 5Q26 2 28 10Q26 18 16 16Z" data-f="a"/>
            <path d="M16 16Q26 18 28 10Q24 13 16 12Z" data-f="b" stroke="none"/>
            <path d="M19 6Q24 5 26 8" data-s="c" fill="none" stroke-width="1.3"/>
          </g>
        }
        @case ('trident') {
          <path d="M16 12V30" stroke="#20150f" stroke-width="4"/><path d="M16 12V30" stroke="#8a6a3c" stroke-width="1.8" fill="none"/>
          <path d="M6 3L8 11Q8 15 16 15Q24 15 24 11L26 3L22 8V3L18 9V2H14V9L10 3V8Z" data-f="a"/>
          <path d="M8 11Q8 15 16 15Q24 15 24 11Q16 13 8 11Z" data-f="b" stroke="none"/>
        }
        @case ('helm') {
          <path d="M4 19Q4 4 16 4Q28 4 28 19V26H4Z" data-f="a"/>
          <path d="M4 19V26H28V19Q16 22 4 19Z" data-f="b" stroke="none"/>
          <path d="M9 17H23V21H9Z" fill="#20150f" stroke="none"/><path d="M15 17H17V26H15Z" data-f="a"/>
          <path d="M8 10Q10 6 15 5" data-s="c" fill="none" stroke-width="1.6"/>
          <path d="M16 4V1" data-s="c" fill="none" stroke-width="2.4"/>
        }
        @case ('shield') {
          <path d="M16 3L27 7V16Q27 25 16 29Q5 25 5 16V7Z" data-f="a"/>
          <path d="M16 3L27 7V16Q27 25 16 29Z" data-f="b" stroke="none"/>
          <path d="M16 3V29M5 12H27" data-s="c" fill="none" stroke-width="1.6"/>
          <path d="M16 3L27 7V16Q27 25 16 29Q5 25 5 16V7Z" fill="none"/>
        }
        @case ('necklace') {
          <path d="M4 5Q16 31 28 5" fill="none" stroke="#20150f" stroke-width="3.6"/>
          <path d="M4 5Q16 31 28 5" fill="none" stroke="#a8703c" stroke-width="1.6"/>
          <path d="M8 14L5.6 21L11.4 18.4Z" data-f="a"/><path d="M16 20L12.6 28L19.4 28Z" data-f="a"/><path d="M24 14L26.4 21L20.6 18.4Z" data-f="a"/>
          <path d="M16 20L19.4 28L16 27Z" data-f="b" stroke="none"/>
        }
        @case ('bracelet') {
          <ellipse cx="16" cy="17" rx="11" ry="8" fill="none" stroke="#20150f" stroke-width="7.4"/>
          <ellipse cx="16" cy="17" rx="11" ry="8" fill="none" data-s="a" stroke-width="4.6"/>
          <path d="M7 14Q10 9 16 9" fill="none" data-s="c" stroke-width="1.3"/>
          <circle cx="9" cy="21" r="1.3" data-f="c" stroke="none"/><circle cx="16" cy="25" r="1.3" data-f="c" stroke="none"/><circle cx="23" cy="21" r="1.3" data-f="c" stroke="none"/>
        }
        @case ('bag') {
          <path d="M10 7Q16 11 22 7L27 16Q29 28 16 29Q3 28 5 16Z" data-f="a"/>
          <path d="M5 16Q3 28 16 29Q29 28 27 16Q16 22 5 16Z" data-f="b" stroke="none"/>
          <path d="M9 7Q16 10 23 7V4Q16 7 9 4Z" fill="#7a5630"/>
          <circle cx="12" cy="17" r="1.2" data-f="c" stroke="none"/><circle cx="17" cy="20" r="1.2" data-f="c" stroke="none"/><circle cx="20" cy="15" r="1.2" data-f="c" stroke="none"/>
        }
        @case ('bread') {
          <path d="M4.5 19.5C4.5 12.5 10 8 16 8C22 8 27.5 12.5 27.5 19.5C27.5 22.5 25.5 24.5 22.5 24.5H9.5C6.5 24.5 4.5 22.5 4.5 19.5Z" data-f="a"/>
          <path d="M5.5 20.5H26.5C26.5 23.5 24.5 24.5 22.5 24.5H9.5C7.5 24.5 5.5 23.5 5.5 20.5Z" data-f="b" stroke="none"/>
          <path d="M11 13Q12.7 14 13.2 17.2M16 11.5V16.8M21 13Q19.3 14 18.8 17.2" data-s="c" fill="none" stroke-width="1.7"/>
        }
        @case ('cheese') {
          <path d="M3 14L22 5L29 11V24H3Z" data-f="a"/>
          <path d="M3 14L29 14V24H3Z" data-f="b" stroke="none"/>
          <path d="M3 14L22 5L29 11L9 20Z" data-f="c" stroke="none" opacity=".6"/>
          <circle cx="10" cy="19" r="2" fill="#20150f" stroke="none" opacity=".45"/><circle cx="19" cy="20" r="1.5" fill="#20150f" stroke="none" opacity=".45"/><circle cx="24" cy="17" r="1.2" fill="#20150f" stroke="none" opacity=".45"/>
        }
        @case ('fruit') {
          <path d="M16 6C8 6 5 14 6 20C7 26 11 28 16 28C21 28 25 26 26 20C27 14 24 6 16 6Z" data-f="a"/>
          <path d="M6 20C7 26 11 28 16 28C21 28 25 26 26 20Q16 25 6 20Z" data-f="b" stroke="none"/>
          <ellipse cx="11" cy="15" rx="2" ry="3.6" data-f="c" stroke="none" transform="rotate(12 11 15)"/>
          <path d="M16 6C16 4 17 3 19 2.4" fill="none" stroke="#5b3a1e" stroke-width="1.8"/>
        }
        @case ('pile') {
          <path d="M3 27Q2 21 8 20Q8 14 14 14Q17 9 22 13Q27 13 26 20Q30 22 28 27Z" data-f="a"/>
          <path d="M3 27Q2 24 4 23Q16 26 28 23Q30 25 28 27Z" data-f="b" stroke="none"/>
          <circle cx="11" cy="19" r="1.5" data-f="c" stroke="none"/><circle cx="19" cy="16" r="1.4" data-f="c" stroke="none"/><circle cx="23" cy="22" r="1.3" data-f="c" stroke="none"/>
          <path d="M16 11Q15 6 19 5Q19 8 17 11" fill="none" data-s="b" stroke-width="1.2"/>
        }
      }
    </svg>
    }`,
  styles: [
    `.l3d { display: block; width: 100%; height: 100%; background-image: url(${LOOT_ATLAS.src}); background-repeat: no-repeat; background-size: ${LOOT_ATLAS.cols * 100}% ${LOOT_ATLAS.rows * 100}%; }`,
    ':host { display: inline-block; width: 1em; height: 1em; line-height: 0; } svg { width: 100%; height: 100%; overflow: visible; }',
    '[data-f="a"] { fill: var(--la); } [data-f="b"] { fill: var(--lb); } [data-f="c"] { fill: var(--lc); }',
    '[data-s="a"] { stroke: var(--la); } [data-s="b"] { stroke: var(--lb); } [data-s="c"] { stroke: var(--lc); }',
  ],
})
export class LootIconComponent {
  /** O nome do item como a bolsa mostra (por exemplo "Presa de Javali"). */
  readonly name = input.required<string>();
  protected readonly look = computed(() => lootLook(this.name()));
  protected readonly tint = computed(() => lootTint(this.look().palette));
  /** Posição do ícone 3D na folha, ou null quando essa combinação ainda não foi renderizada. */
  protected readonly cell = computed(() => lootAtlasCell(this.look()));
  protected readonly pos = computed(() => {
    const c = this.cell() ?? 0;
    const col = c % LOOT_ATLAS.cols, row = Math.floor(c / LOOT_ATLAS.cols);
    return `${(col / (LOOT_ATLAS.cols - 1)) * 100}% ${LOOT_ATLAS.rows > 1 ? (row / (LOOT_ATLAS.rows - 1)) * 100 : 0}%`;
  });
}
