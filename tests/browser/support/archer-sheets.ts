import type { Page } from "@playwright/test";

declare global {
  var archerSheetFrames: Set<string>;
  var archerReleaseCapture: string | undefined;
}

/** Observa as folhas que o Canvas pintou, inclusive quando vêm do cache. */
export async function observeArcherSheets(page: Page, captureRelease = false): Promise<void> {
  await page.addInitScript(capture => {
    globalThis.archerSheetFrames = new Set();
    globalThis.archerReleaseCapture = undefined;
    const draw = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (source: CanvasImageSource, ...args: number[]) {
      if (source instanceof HTMLImageElement && args.length === 8) {
        const sheet = /\/archer_(locomotion|shooting)\.png$/.exec(source.src)?.[1];
        if (sheet) archerSheetFrames.add(`${sheet}:${args[0]! / 160}:${args[1]! / 160}`);
        if (capture && sheet === "shooting" && args[0] === 640 && !archerReleaseCapture) {
          const frame = this.canvas;
          // O Canvas recebe a flecha em voo e a iluminação antes do fim do quadro.
          queueMicrotask(() => { archerReleaseCapture ??= frame.toDataURL("image/png"); });
        }
      }
      Reflect.apply(draw, this, [source, ...args]);
    };
  }, captureRelease);
}
