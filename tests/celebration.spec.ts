import { expect, test } from "@playwright/test";

test.use({ isMobile: true, hasTouch: true });
for (const [width, height] of [
  [320, 568],
  [390, 844],
  [568, 320],
  [844, 390],
]) {
  test(
    "Le vœu reste dans la fenêtre à " + width + " × " + height,
    async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto("/?scene=gateau");
      await expect(page.locator("[data-ready=true]")).toBeVisible();
      await page.locator(".cake").tap();
      const documentWidth = () =>
        page.evaluate(() => document.documentElement.scrollWidth);
      await page.waitForTimeout(680);
      expect(await documentWidth()).toBe(width);
      const note = page.locator(".note");
      await expect(note).toBeVisible();
      await expect(note.getByLabel("Fermer")).toBeFocused();
      const rect = (await note.boundingBox())!;
      expect(rect.x).toBeGreaterThanOrEqual(0);
      expect(rect.x + rect.width).toBeLessThanOrEqual(width);
      expect(rect.y + rect.height).toBeLessThanOrEqual(height);
      await page.keyboard.press("Escape");
      const read = page.getByText("Relire le vœu");
      await expect(read).toBeFocused();
      await read.tap();
      await note.locator(".action").tap();
      await page.locator(".celestial").last().tap();
      await page.waitForTimeout(750);
      expect(await documentWidth()).toBe(width);
    },
  );
}
