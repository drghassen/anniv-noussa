import { test, expect, type Page, type Locator } from "@playwright/test";
import { readFileSync } from "node:fs";
import defaults from "../gift.example.json";

async function open(page: Page, scene: string) {
  await page.goto("/?scene=" + scene);
  await expect(page.locator("[data-ready=true]")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

async function centre(el: Locator) {
  const rect = (await el.boundingBox())!;
  return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
}

test("Les quatre contacts allument le circuit et le diplôme est un PNG haute définition", async ({
  page,
}) => {
  await open(page, "etoiles");
  await page.locator(".engineerBtn").tap();
  const pins = page.locator(".board button");
  await pins.last().press("Enter");
  await expect(pins.last()).toHaveAttribute("aria-pressed", "false");
  const start = await centre(pins.first());
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  for (const pin of (await pins.all()).slice(1)) {
    const { x, y } = await centre(pin);
    await page.mouse.move(x, y, { steps: 16 });
  }
  await page.mouse.up();
  await expect(page.locator(".liveWire")).toHaveCount(3);
  await page.locator(".wiring .action").click();
  const download = page.waitForEvent("download");
  await page.locator(".award button").click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("diplome-amitie.png");
  const png = readFileSync(await file.path());
  expect(png.toString("ascii", 1, 4)).toBe("PNG");
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([2200, 1550]);
  await page.keyboard.press("Escape");
  await expect(page.locator(".engineerBtn")).toBeFocused();
});

test("Le raccourci des lettres ne remplace pas la saisie du code", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "final");
  await page.locator(".keepLetters").click();
  const envelopes = page.locator(".mailPiece");
  const gift = {
    ...defaults,
    ...JSON.parse(
      readFileSync("private/gift.json", "utf8").replace(/^\uFEFF/, ""),
    ),
  };
  await expect(envelopes).toHaveCount(gift.capsule.length);
  for (const [index, envelope] of (await envelopes.all()).entries()) {
    await envelope.click();
    await expect(page.locator(".personalNote h2")).toBeFocused();
    await expect(page.locator(".personalNote .prose")).not.toBeEmpty();
    const reply = gift.capsule[index].reply;
    if (reply) {
      const note = page.locator(".personalNote");
      const button = note.getByRole("button", { name: reply.button });
      await expect(button).toHaveAttribute("aria-expanded", "false");
      await button.tap();
      await expect(note.locator(".replyText strong")).toHaveText(reply.answer);
      await expect(note.locator(".replyText p")).toHaveText(reply.aside);
    }
    await page.locator(".personalNote .back").click();
    await expect(envelope).toBeFocused();
  }
  await page.keyboard.press("Escape");
  await expect(page.locator(".keepLetters")).toBeFocused();
  await page.goto("/");
  await page.locator(".shortcut").tap();
  await expect(page.locator(".keepsakes")).toHaveCount(0);
  await page.locator(".waxTouch").click();
  await expect(page.locator(".waxTouch")).toHaveAttribute(
    "aria-disabled",
    "true",
  );
  await page.keyboard.type(readFileSync("private/code.txt", "utf8").trim());
  await expect(page.locator(".keepsakes")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".lastWords")).toBeVisible();
});

test("La carte se parcourt au clavier et le parchemin peut se refermer", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "voyage");
  await page.locator(".launch .action").click();
  const range = page.locator(".routeScrub input");
  await range.press("Home");
  await expect(page.locator(".line")).toHaveAttribute("data-progress", "0");
  await range.press("End");
  await expect(page.locator(".line")).toHaveAttribute("data-progress", "1");
  await open(page, "revelation");
  const roll = page.locator(".rollHandle");
  await roll.press("Space");
  await expect(page.locator(".dedicationInk")).toHaveAttribute("inert", "");
  await roll.press("Enter");
  await expect(page.locator(".dedicationInk")).not.toHaveAttribute("inert");
});

test("Le ciel se rejoue et respecte la réduction de mouvement", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 90));
  });
  await open(page, "final");
  const sky = page.locator(".starName");
  const svg = await sky.locator("svg").elementHandle();
  await sky.click();
  await expect.poll(() => svg!.evaluate((e) => e.isConnected)).toBe(false);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("button.starName")).toHaveCount(0);
  await expect(sky).toBeVisible();
  const points = sky.locator(".inkStars > g");
  if (await points.count())
    await expect(points.last()).toHaveAttribute("transform", /^translate/);
  await expect(page.locator(".tidal")).toHaveCount(0);
  expect(errors).toEqual([]);
});

for (const count of [0, 80]) {
  test(
    "Galaxie, déplacement et lecture avec " + count + " photos",
    async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await open(page, "album&demo=" + count);
      const enter = page.locator(".explore");
      await enter.click();
      const first = page.locator(".floatingPhoto").first();
      const start = await centre(first);
      await page.mouse.move(start.x, start.y);
      await page.mouse.down();
      await page.mouse.move(start.x + 32, start.y + 18, { steps: 5 });
      await page.mouse.up();
      await page.getByLabel("Replacer les cartes").click();
      await first.tap();
      await expect(page.locator(".cardBack p")).not.toBeEmpty();
      await page.locator(".turnCard").click();
      await expect(page.locator(".skyCard")).toHaveAttribute(
        "data-side",
        "front",
      );
      if (count) {
        await page.locator(".skyTimeline").press("End");
        await page.locator(".turnCard").click();
        await expect(page.locator(".skyTimeline")).toHaveValue(String(count));
      }
      await page.keyboard.press("Escape");
      await expect(enter).toBeFocused();
      if (count) await expect(page.locator(".counter")).toHaveText("80 / 80");
    },
  );
}

test("Musique facultative, changement de chapitre et extinction avec le micro", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const create = AudioContext.prototype.createOscillator;
    AudioContext.prototype.createOscillator = function () {
      const osc = create.call(this);
      const root = document.documentElement;
      root.dataset.tones = String(Number(root.dataset.tones || 0) + 1);
      return osc;
    };
    navigator.mediaDevices.getUserMedia = () =>
      Promise.reject(new DOMException("Denied", "NotAllowedError"));
  });
  await open(page, "album&demo=0");
  const music = page.locator(".tools button").first();
  await expect(page.locator("html")).not.toHaveAttribute("data-tones");
  await music.tap();
  await expect(music).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("html")).toHaveAttribute("data-tones", /\d+/);
  const before = Number(await page.locator("html").getAttribute("data-tones"));
  await page.locator(".memories .action").tap();
  await expect
    .poll(async () =>
      Number(await page.locator("html").getAttribute("data-tones")),
    )
    .toBeGreaterThan(before);
  await page.getByText("Souffler avec le micro").tap();
  await expect(music).toHaveAttribute("aria-pressed", "false");
});
