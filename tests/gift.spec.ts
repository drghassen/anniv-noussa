import { test, expect, type Page } from "@playwright/test";
import giftContent from "../public/cadeau/gift.json";
import { code as digits } from "../public/cadeau/code.json";
import album from "../public/cadeau/album.json";
import type { Gift } from "../src/lib/model";
const gift: Gift = giftContent;

test("L’album et les vidéos sont publics dès la première visite", async ({ request }) => {
  for (const file of ["gift", "album", "code"]) {
    const response = await request.get("/cadeau/" + file + ".json");
    expect(response.status()).toBe(200);
    expect(response.headers()["set-cookie"]).toBeUndefined();
  }
  for (const { src, thumb } of album) {
    const response = await request.get("/souvenir/" + src, {
      headers: { Range: "bytes=0-31" },
    });
    expect(response.status()).toBe(206);
    expect((await response.body()).length).toBe(32);
    expect(response.headers()["set-cookie"]).toBeUndefined();
    if (thumb) {
      const preview = await request.get("/souvenir/" + thumb);
      expect(preview.status()).toBe(200);
    }
  }
});

async function start(page: Page, scene: string, params = "") {
  await page.goto("/?scene=" + scene + params);
  await expect(page.locator("[data-ready=true]")).toHaveAttribute(
    "data-scene",
    scene,
  );
}

test("Un seul tracé, tangent et sans saut au redimensionnement", async ({
  page,
}) => {
  await start(page, "voyage");
  await expect(page.locator(".line")).toHaveAttribute("data-progress", "0");
  const before = Date.now();
  await page.locator(".launch .action").click();
  const samples = [];
  for (let i = 0; i < 12; i++) {
    if (i === 5) await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForTimeout(440);
    samples.push(
      await page.evaluate(() => {
        const line = document.querySelector<SVGPathElement>(".line")!;
        const matrix = document
          .querySelector<SVGGElement>(".aircraft")!
          .transform.baseVal.getItem(0).matrix;
        const rotation = document
          .querySelector<SVGGElement>(".aircraft")!
          .transform.baseVal.getItem(1).angle;
        const progress = Number(line.dataset.progress);
        const d = line.getTotalLength() * progress;
        const xy = line.getPointAtLength(d),
          u = line.getPointAtLength(d - 0.45),
          v = line.getPointAtLength(d + 0.45);
        const tangent = (Math.atan2(v.y - u.y, v.x - u.x) * 180) / Math.PI;
        return {
          progress,
          error: Math.hypot(matrix.e - xy.x, matrix.f - xy.y),
          angle: Math.abs(rotation - tangent),
          gap: Math.abs(parseFloat(line.style.strokeDasharray) - d),
        };
      }),
    );
  }
  for (const [i, s] of samples.entries()) {
    expect(s.progress).toBeGreaterThanOrEqual(samples[i - 1]?.progress ?? 0);
    expect(s.error).toBeLessThan(0.05);
    expect(s.gap).toBeLessThan(0.05);
    expect(s.angle).toBeLessThan(0.1);
  }
  await expect(page.locator(".land")).toBeVisible();
  expect(Date.now() - before).toBeGreaterThan(6000);
  expect(Date.now() - before).toBeLessThan(9500);
  await expect(page.locator(".line")).toHaveAttribute("data-progress", "1");
  await page.getByLabel("Rejouer le voyage").click();
  await expect(page.locator(".fly")).toBeVisible();
  await page.getByText("Passer le voyage").click();
  await expect(page.locator(".land")).toBeVisible();
});

test("Parcours complet, corrections rapides, lecture, surprise et replay", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(String(r.status()));
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await start(page, "voyage", "&demo=10");
  await page.locator(".launch .action").tap();
  await expect(page.locator(".land")).toBeVisible({ timeout: 1500 });
  await page.locator(".launch .action").tap();
  await page.locator(".pad button").first().tap();
  await page.keyboard.press("Backspace");
  await expect(page.locator(".lit")).toHaveCount(0);
  const wrong = digits === "0000" ? "1111" : "0000";
  await page.keyboard.type(wrong);
  await expect(page.locator(".wrong")).toBeVisible();
  await page.keyboard.type(digits);
  await expect(page.locator(".revealPage")).toBeVisible();
  await page.locator(".revealPage .action").click();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".counter")).toHaveText("2 / 10");
  await page.locator(".memories .action").tap();
  await page.locator(".cake").tap();
  await expect(page.locator(".flame")).toHaveCount(0);
  await expect(page.locator("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByText("Rallumer les bougies").click();
  await expect(page.locator(".flame")).toHaveCount(5);
  await page.locator(".ritual .action").tap();
  await page.locator(".note .action").tap();
  await page.locator(".celestial").first().tap();
  await page.locator(".celestial").nth(1).tap();
  await page.locator(".hiddenStar").click();
  await expect(page.locator(".message h2")).toHaveText(gift.secretWishTitle || "L’étoile surprise");
  await page.locator(".wishing .action").tap();
  for (const chapter of ["amitie", "distance", "amitie", "distance"]) {
    await expect(page.locator("[data-scene=" + chapter + "]")).toBeVisible();
    expect(await page.evaluate(() => scrollY)).toBe(0);
    if (
      chapter === "distance" &&
      !(await page.evaluate(() => !!sessionStorage.testBack))
    ) {
      await page.evaluate(() => {
        sessionStorage.testBack = "yes";
      });
      await page.locator(".epistle .link").click();
    } else await page.locator(".epistle .action").tap();
  }
  await expect(page.locator(".final")).toBeVisible();
  await page.locator(".lastWords .link").tap();
  await expect(page.locator(".counter")).toHaveText("2 / 10");
  await page.getByRole("button", { name: "Retour au final" }).tap();
  await expect(page.locator(".lastWords")).toBeVisible();
  await start(page, "final");
  await page.getByLabel("Activer la musique").click();
  await page.locator(".lastWords .action").tap();
  await expect(page.getByLabel("Activer la musique")).toBeVisible();
  await expect(page.locator(".idle")).toBeVisible();
  expect(errors).toEqual([]);
});

test("Les répliques du cadeau et le mot de la photo sélectionnée", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await start(page, "revelation");
  const enter = page.locator(".dedicationInk .action");
  await expect(enter).toHaveText(gift.albumReply || "Découvrir nos souvenirs");
  await enter.click();
  await expect(page.locator(".memories")).toBeVisible();
  const card = page.locator(".readBack");
  if (await card.count()) {
    const index = await page.locator(".counter").innerText();
    await card.tap();
    await expect(page.locator(".cardBack p")).not.toBeEmpty();
    await page.keyboard.press("Escape");
    await expect(card).toBeFocused();
    await expect(page.locator(".counter")).toHaveText(index);
  }
  await start(page, "final");
  const button = page.locator(".lastReply button");
  if (gift.lastReply) {
    await expect(button).toHaveText(gift.lastReply.button);
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await button.press("Enter");
    await expect(page.locator(".replyText strong")).toHaveText(gift.lastReply.answer);
    await expect(page.locator(".replyText p")).toHaveText(gift.lastReply.aside);
    await button.tap();
    await expect(page.locator(".replyText")).toHaveCount(0);
  } else {
    await expect(button).toHaveCount(0);
  }
});

test("Les huit mots de l’album sont accessibles sans déplacer la galerie", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await start(page, "album", "&demo=8");
  await page.locator(".explore").tap();
  const cards = page.locator(".floatingPhoto");
  await expect(cards).toHaveCount(8);
  for (let n = 1; n <= 8; n++) {
    await expect(page.locator(`.floatingPhoto[aria-label^="Lire le mot ${n},"]`)).toBeInViewport();
  }
  await cards.last().tap();
  await expect(page.locator(".skyTimeline")).toHaveValue("5");
  await expect(page.locator(".cardBack p")).not.toBeEmpty();
});

for (const n of [1, 2, 5, 10, 30, 50, 80, 104]) {
  test("Album de " + n + " souvenirs", async ({ page }) => {
    await start(page, "album", "&demo=" + n);
    await expect(page.locator(".counter")).toHaveText("1 / " + n);
    await page.getByLabel("Toutes les photos").click();
    await expect(page.locator(".photoGrid button")).toHaveCount(n);
    await page.locator(".photoGrid button").last().click();
    await expect(page.locator(".counter")).toHaveText(n + " / " + n);
    await page.keyboard.press("ArrowRight");
    await expect(page.locator(".counter")).toHaveText("1 / " + n);
    await page.locator(".heroPhoto").click();
    await page.getByLabel("Zoomer").click();
    expect(
      await page
        .locator(".zoomBox")
        .evaluate((e) => e.scrollWidth > e.clientWidth),
    ).toBe(true);
    await page.keyboard.press("Escape");
    await expect(page.locator(".heroPhoto")).toBeFocused();
    expect(await page.locator(".mini").count()).toBeLessThanOrEqual(5);
  });
}
test("Diaporama et pause, vue éditoriale", async ({ page }) => {
  await start(page, "album", "&demo=5");
  await page.getByLabel("Lancer le diaporama").click();
  await expect(page.locator(".counter")).toHaveText("2 / 5", { timeout: 7000 });
  await page.getByLabel("Suspendre le diaporama").click();
  await expect(page.getByLabel("Lancer le diaporama")).toBeVisible();
  await start(page, "album", "&demo=0");
  await expect(page.locator(".verse")).toBeVisible();
  await page.locator(".memories .action").click();
  await expect(page.locator(".cake")).toBeVisible();
});
