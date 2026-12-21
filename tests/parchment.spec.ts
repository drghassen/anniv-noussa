import { expect, test } from "@playwright/test";

test("Le parchemin se déroule autour du texte sans le déplacer", async ({
  page,
}) => {
  await page.goto("/?scene=revelation");
  const pageBody = page.locator(".revealPage");
  await expect(pageBody).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const frames = await pageBody.evaluate((root) => {
    const paper = root.querySelector<HTMLElement>(".paperStock")!;
    const title = root.querySelector("h1")!;
    // Sample the real CSS animation deterministically, even when the tab opened slowly.
    paper.style.animationName = "none";
    void paper.offsetHeight;
    paper.style.removeProperty("animation-name");
    const effect = paper
      .getAnimations()
      .find((a) => a instanceof CSSAnimation && a.animationName === "unroll")!;
    effect.pause();
    const duration = Number(effect.effect!.getTiming().duration);
    const steps = [0, 0.25, 0.99].map((fraction) => {
      effect.currentTime = duration * fraction;
      return { height: paper.offsetHeight, title: title.offsetTop };
    });
    effect.cancel();
    return steps;
  });
  expect(frames[0].height).toBeLessThan(frames[1].height);
  expect(frames[1].height).toBeLessThan(frames[2].height);
  expect(new Set(frames.map((f) => f.title)).size).toBe(1);
});

test("Les deux lettres conservent leur texte et leur bordure avec les animations réduites", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?scene=amitie");
  await expect(page.locator("[data-ready=true]")).toBeVisible();
  for (const engraving of ["ribat", "sail"]) {
    await expect(page.locator("." + engraving)).toBeVisible();
    await expect(page.locator(".epistle .borderFrame svg")).toHaveCount(4);
    await expect(page.locator(".epistle .paperStock")).toHaveCSS(
      "animation-name",
      "none",
    );
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      const fits = await page.locator(".epistle").evaluate((el) => {
        const frame = el.querySelector(".borderFrame")!.getBoundingClientRect();
        return [...el.querySelectorAll("h1,.prose p,.signature,.action")].every(
          (child) => {
            const r = child.getBoundingClientRect();
            return (
              r.width > 0 &&
              r.left >= frame.left &&
              r.right <= frame.right &&
              r.top >= frame.top &&
              r.bottom <= frame.bottom
            );
          },
        );
      });
      expect(fits).toBe(true);
    }
    await page.locator(".epistle .action").click();
  }
  await expect(page.locator(".lastWords")).toBeVisible();
  await expect(page.locator(".manuscript")).toHaveCount(0);
});

test("Les billets des six étoiles et la surprise restent lisibles en paysage", async ({
  page,
}) => {
  await page.setViewportSize({ width: 568, height: 320 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?scene=etoiles");
  await expect(page.locator("[data-ready=true]")).toBeVisible();
  for (let i = 0; i < 7; i++) {
    await page.locator(".celestial").nth(i).tap();
    await expect(page.locator(".ticket p")).toBeInViewport({ ratio: 1 });
    await expect(page.locator(".ticket .paperStock")).toHaveCSS(
      "border-image-source",
      /parchemin\.webp/,
    );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(568);
  }
  await expect(page.locator(".ticket.extra")).toBeVisible();
});
