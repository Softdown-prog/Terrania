/** O que o companheiro precisa saber de um monstro para escolher o alvo. */
export interface CompanionMob { readonly id: string; readonly x: number; readonly y: number; readonly hp: number }

/** Até onde, em pixels, em volta do herói o companheiro enxerga um monstro como alvo (7 tiles): longe disso o herói não está em luta. */
export const COMPANION_AGGRO_RADIUS = 224;
/** O alvo que o companheiro já tem continua valendo até esta distância do herói, para não largar a luta por um passo (1,5 vez o raio). */
export const COMPANION_LEASH_RADIUS = COMPANION_AGGRO_RADIUS * 1.5;

const near = (a: { readonly x: number; readonly y: number }, b: { readonly x: number; readonly y: number }): number => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * Escolhe o alvo do companheiro (ADR 0133): 1) o alvo que o herói marcou, se está na área; 2) o alvo que ele já tinha, se ainda vale; 3) o monstro vivo mais perto do **companheiro** dentro
 * do raio em volta do herói (empate pelo menor id, para ser sempre igual). Sem luta, devolve `null`. Não usa sorteio: o mesmo mundo dá sempre a mesma escolha.
 */
export function chooseTarget(hero: { readonly x: number; readonly y: number }, companion: { readonly x: number; readonly y: number }, mobs: Iterable<CompanionMob>,
  preferredId: string | null | undefined, currentId: string | null): string | null {
  let preferred: CompanionMob | undefined, current: CompanionMob | undefined, closest: CompanionMob | undefined, closestDistance = Infinity;
  for (const mob of mobs) {
    if (!(mob.hp > 0)) continue;
    const fromHero = near(mob, hero);
    if (mob.id === preferredId && fromHero <= COMPANION_LEASH_RADIUS) preferred = mob;
    if (mob.id === currentId && fromHero <= COMPANION_LEASH_RADIUS) current = mob;
    if (fromHero > COMPANION_AGGRO_RADIUS) continue;
    const d = near(mob, companion);
    if (d < closestDistance || (d === closestDistance && closest !== undefined && mob.id < closest.id)) { closest = mob; closestDistance = d; }
  }
  return (preferred ?? current ?? closest)?.id ?? null;
}
