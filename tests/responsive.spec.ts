import { test, expect } from "@playwright/test";
import { scenes } from "../src/lib/model";

const dimensions = [
  [320, 568],
  [360, 800],
  [375, 667],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1024, 768],
  [1366, 768],
  [1440, 900],
  [1536, 864],
  [1800, 880],
  [1920, 1080],
  [2560, 1440],
  [568, 320],
  [844, 390],
];
test("Neuf scènes et quinze formats, défilement et contrôles accessibles", async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const scene of scenes) {
    await page.goto("/?scene=" + scene + "&demo=10");
    await expect(page.locator("[data-ready=true]")).toHaveAttribute(
      "data-scene",
      scene,
    );
    await page.evaluate(() => document.fonts.ready);
    if (scene === "album")
      await page.waitForFunction(
        () =>
          document.querySelector<HTMLImageElement>(".print img")?.naturalWidth,
      );
    for (const [width, height] of dimensions) {
      await page.setViewportSize({ width, height });
      const state = await page.evaluate(() => {
        const root = document.documentElement;
        const outside = [
          ...document.querySelectorAll(
            "button:not(.mini,.peek), h1, article, section",
          ),
        ].filter((el) => {
          const r = el.getBoundingClientRect();
          return (
            r.left < -1 ||
            r.right > innerWidth + 1 ||
            r.top + scrollY < -1 ||
            r.bottom + scrollY > root.scrollHeight + 1
          );
        });
        const pad = document.querySelector(".pad");
        return {
          overflow: root.scrollWidth > innerWidth,
          clipped: outside.map((el) => el.className),
          pad: (pad?.getBoundingClientRect().bottom ?? 0) <= innerHeight,
        };
      });
      expect(state, scene + " " + width + " × " + height).toEqual({
        overflow: false,
        clipped: [],
        pad: true,
      });
    }
  }
});
