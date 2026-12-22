import { expect, test, devices } from "@playwright/test";

const agent = devices["iPhone 13"].userAgent;
test.describe("Installation sur iPhone", () => {
  test.use({ userAgent: agent });
  test("Le guide se ferme, reste accessible et laisse le voyage démarrer", async ({ page }) => {
    await page.goto("/");
    const sheet = page.getByRole("dialog", { name: "Installer mon cadeau sur iPhone" });
    await expect(sheet).toBeVisible();
    await expect(sheet.locator("li")).toHaveCount(3);
    await expect(sheet).toContainText("Sur l’écran d’accueil");
    await expect(sheet).toContainText("connexion Internet");
    await expect(sheet).not.toContainText("Télécharger");
    for (const [width, height] of [[320, 568], [390, 844], [844, 390]]) {
      await page.setViewportSize({ width, height });
      expect(await sheet.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    }
    await sheet.locator(".continueGift").tap();
    await expect(sheet).toHaveCount(0);
    await page.reload();
    await page.locator(".installGuide").tap();
    await expect(sheet).toBeVisible();
    await page.keyboard.press("Escape");
    await page.locator(".launch .action").tap();
    await expect(page.locator(".journey.idle")).toHaveCount(0);
  });

  test("Depuis l’icône, le guide disparaît", async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, "standalone", { value: true }));
    await page.goto("/");
    await expect(page.locator("[data-ready=true]")).toBeVisible();
    await expect(page.locator(".phoneGuide, .installGuide")).toHaveCount(0);
    const manifest = await page.request.get("/manifest.webmanifest");
    expect(await manifest.json()).toMatchObject({ display: "standalone", start_url: "/" });
    const icon = await page.locator('link[rel="apple-touch-icon"]').getAttribute("href");
    expect(icon).toBeTruthy();
    expect((await page.request.get(icon!)).headers()["content-type"]).toContain("image/png");
  });
});

test.describe("Lien intégré dans une messagerie", () => {
  test.use({ userAgent: agent + " [FBAN/MessengerForiOS]" });
  test("Le lien peut être copié ou ouvert directement", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".copyAction")).toBeVisible();
    await page.getByRole("button", { name: "Continuer ici" }).tap();
    await expect(page.locator(".phoneGuide")).toHaveCount(0);
  });
});
