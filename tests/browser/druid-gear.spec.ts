import { expect, test, type Page } from "@playwright/test";
import { NEW_PLAYER_STATE } from "./support/returning-player.ts";

/**
 * As roupas do Druida no jogo de verdade (ADR 0130, lote D2b): o inventário do Druida mostra o conjunto Coelho já vestido nos sete espaços (defesa 3),
 * tirar e vestir uma peça muda a defesa e fica no save (quem tirou tudo não volta a nascer vestido), e o Druida não vê as peças do Cavaleiro, do Mago nem do Druida.
 */
test.use({ storageState: NEW_PLAYER_STATE });
const KEY = "terrania-origins-v1";
const world = JSON.stringify({ mapVersion: 2, seed: 842136, x: 432, y: 48, hp: 90, kills: 0, defeated: [], experience: 0, heroClass: "druid", inventory: { gel: 0, potion: 0, questRewardClaimed: false } });
const prefs = JSON.stringify({ zoom: 1, effects: false, cameraMotion: false });
const savedGear = (page: Page) => page.evaluate(key => (JSON.parse(localStorage.getItem(key) ?? "null") as { inventory?: { gear?: Record<string, string> } } | null)?.inventory?.gear, KEY);

test("Druida: o Coelho vem vestido (defesa 3); tirar e vestir peças muda a defesa, fica no save e a pele não aparece para outras vocações (desktop/Android)", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(([key, value, preferences]) => { if (localStorage.getItem(key!) === null) localStorage.setItem(key!, value!); localStorage.setItem("terrania-preferences-v1", preferences!); }, [KEY, world, prefs]);
  const android = info.project.name === "android";
  await page.setViewportSize(android ? { width: 390, height: 844 } : { width: 1200, height: 800 });
  const press = async (locator: ReturnType<typeof page.locator>): Promise<void> => { if (android) await locator.tap(); else await locator.click(); };
  const open = async (): Promise<void> => {
    await press(page.locator("#gameMenuButton")); await press(page.locator("#inventoryButton"));
    if (android) await press(page.locator("#inventoryTabEquipment"));
    await expect(page.locator("[data-equipment-slot]").first()).toBeVisible();
  };
  await page.goto("/jogar/?modo=solo");
  await open();
  for (const [slot, label, name, icon] of [["head", "Cocar", "Cocar de Coelho", "druid-headdress"], ["chest", "Peitoral", "Peitoral de Pele de Coelho", "druid-vest"], ["legs", "Calça", "Calça de Pele de Coelho", "druid-trousers"],
    ["feet", "Botas", "Botas de Pele de Coelho", "druid-boots"], ["shield", "Totem de mão", "Totem de Pata de Coelho", "druid-totem"], ["ring", "Anel", "Anel de Osso", "ring"], ["neck", "Colar", "Colar de Dente de Coelho", "pendant"]] as const) {
    await expect(page.locator(`[data-equipment-slot=${slot}]`)).toContainText(label); await expect(page.locator(`[data-equipment-slot=${slot}]`)).toContainText(name);
    await expect(page.locator(`[data-equipment-slot=${slot}] app-item-icon`)).toHaveAttribute("data-icon", icon);
  }
  await expect(page.locator("#equipmentDefense")).toHaveText("Defesa 3");
  await page.locator(".armory-panel").screenshot({ path: test.info().outputPath("druida-roupas-vestido.png") });
  // o painel de uma peça mostra só as do Druida: no espaço da cabeça, o cocar dele (já vestido) e nada das outras vocações
  await press(page.locator("[data-equipment-slot=head]"));
  await expect(page.getByRole("button", { name: "Retirar Cocar de Coelho" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Elmo de trilha|Chapéu de Aprendiz|Capuz de Couro Cru/ })).toHaveCount(0);
  // tirar o cocar: o espaço fica vazio, a defesa cai e o save guarda o resto
  await press(page.getByRole("button", { name: "Retirar Cocar de Coelho" }));
  await expect(page.locator("[data-equipment-slot=head]")).toContainText("Vazio");
  await expect(page.locator("#equipmentDefense")).toHaveText("Defesa 2");
  await expect.poll(() => savedGear(page)).toEqual({ chest: "rabbit-vest", legs: "rabbit-trousers", feet: "rabbit-boots", shield: "rabbit-paw-totem", ring: "bone-ring", neck: "rabbit-fang-necklace" });
  // recarregar: o que foi tirado continua tirado
  await page.locator("#inventoryDialog .dialog-x").click();
  await page.reload();
  await expect(page.locator("canvas#game")).toBeVisible();
  await open();
  await expect(page.locator("[data-equipment-slot=head]")).toContainText("Vazio"); await expect(page.locator("#equipmentDefense")).toHaveText("Defesa 2");
  // vestir de novo
  await press(page.locator("[data-equipment-slot=head]"));
  await press(page.getByRole("button", { name: "Equipar Cocar de Coelho" }));
  await expect(page.locator("[data-equipment-slot=head]")).toContainText("Cocar de Coelho"); await expect(page.locator("#equipmentDefense")).toHaveText("Defesa 3");
  await expect.poll(async () => (await savedGear(page))?.head).toBe("rabbit-headdress");
  expect(errors).toEqual([]);
});
