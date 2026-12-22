import { expect, test, type Page } from "@playwright/test";

async function open(page: Page, scene: string, params = "") {
  await page.goto("/?scene=" + scene + params);
  await expect(page.locator("[data-ready=true]")).toHaveAttribute("data-scene", scene);
}

test("La main suit le voyage sans intercepter les gestes", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "voyage");
  const hand = page.locator(".gestureCue");
  const launch = page.locator(".launch .action");
  const pointsAtLaunch = () => hand.evaluate(el => {
    const { x, y } = el.getBoundingClientRect();
    return document.elementFromPoint(x, y)?.closest(".launch .action") != null;
  });
  await expect(hand).toHaveAttribute("data-gesture", "tap");
  await expect(hand).toHaveCSS("pointer-events", "none");
  await expect(page.locator(".fineFinger")).toHaveCSS("animation-name", "none");
  expect(await pointsAtLaunch()).toBe(true);
  await launch.tap();
  await expect(page.locator(".journey.land")).toBeVisible();
  await expect(hand).toHaveAttribute("data-gesture", "tap");
  expect(await pointsAtLaunch()).toBe(true);
  await page.locator(".gestureToggle").tap();
  await expect(hand).toHaveCount(0);
  await launch.tap();
  await expect(page.locator(".gestureToggle")).toHaveAttribute("aria-pressed", "false");
  await page.locator(".gestureToggle").tap();
  await expect(hand).toHaveAttribute("data-gesture", "tap");
  expect(await hand.evaluate(el => {
    const { x, y } = el.getBoundingClientRect();
    return !!document.elementFromPoint(x, y)?.closest(".waxTouch");
  })).toBe(true);
});

test("Glisser dans l’album, relier les étoiles et les contacts", async ({ page }) => {
  await open(page, "album", "&demo=5");
  await expect(page.locator(".gestureCue")).toHaveAttribute("data-gesture", "swipe");
  await page.locator(".carousel .next").tap();
  await expect(page.locator(".counter")).toContainText("2 / 5");
  await open(page, "etoiles");
  await expect(page.locator(".gestureCue")).toHaveAttribute("data-gesture", "trace");
  await page.locator(".engineerBtn").tap();
  await expect(page.locator("dialog .gestureCue")).toHaveAttribute("data-gesture", "trace");
  await page.locator(".targetPin").tap();
  await expect(page.locator(".board button").first()).toHaveAttribute("aria-pressed", "true");
});

test("La vidéo démarre muette et un seul lecteur joue dans l’album", async ({ page }) => {
  await open(page, "album");
  const grid = page.locator(".albumTools > button:first-child");
  test.skip(!await grid.count(), "Album vide");
  await grid.tap();
  const clips = page.locator(".photoGrid button:has(.clipBadge)");
  test.skip(!await clips.count(), "Album sans vidéo locale");
  await clips.first().tap();
  const card = page.locator(".heroClip video");
  await expect.poll(() => card.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(0);
  await expect(card).toHaveJSProperty("muted", true);
  await expect(card).toHaveJSProperty("playsInline", true);
  const sound = page.locator(".clipSound");
  if (await sound.count()) {
    await page.locator(".tools button").first().tap();
    await expect(page.locator(".tools button").first()).toHaveAttribute("aria-pressed", "true");
    await sound.tap();
    await expect(card).toHaveJSProperty("muted", false);
    await expect(page.locator(".tools button").first()).toHaveAttribute("aria-pressed", "false");
    await page.locator(".tools button").first().tap();
    await expect(card).toHaveJSProperty("muted", true);
  }
  await page.locator(".clipPlay").tap();
  await expect(card).toHaveJSProperty("paused", true);
  const position = await card.evaluate((v: HTMLVideoElement) => v.currentTime);
  await page.locator(".clipOpen").tap();
  const viewer = page.locator(".viewer video");
  await expect.poll(() => viewer.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(position);
  await expect(card).toHaveJSProperty("paused", true);
  await page.keyboard.press("Escape");
  await expect(card).toHaveJSProperty("paused", false);
  if (await page.locator(".carousel .next").count()) {
    const counter = page.locator(".counter");
    const current = await counter.textContent();
    await page.locator(".albumTools > button:last-child").tap();
    await card.evaluate((v: HTMLVideoElement) => { v.currentTime = v.duration - 0.25; });
    await expect(counter).not.toHaveText(current!);
  }
});
