import { test, expect } from "@playwright/test";
for (const state of ["refus", "souffle", "sortie", "tardif"]) {
  test("Micro simulé, " + state, async ({ page }) => {
    await page.addInitScript((mode) => {
      navigator.mediaDevices.getUserMedia = async () => {
        document.documentElement.dataset.micro = "demandé";
        if (mode === "refus")
          throw new DOMException("Denied", "NotAllowedError");
        const ctx = new AudioContext();
        const dest = ctx.createMediaStreamDestination();
        const tone = ctx.createOscillator();
        if (mode === "souffle") {
          tone.connect(dest);
          tone.start();
        }
        const track = dest.stream.getAudioTracks()[0];
        const stop = track.stop.bind(track);
        track.stop = () => {
          stop();
          document.documentElement.dataset.micro = track.readyState;
          void ctx.close();
        };
        if (mode === "tardif") await new Promise((r) => setTimeout(r, 750));
        return dest.stream;
      };
    }, state);
    await page.goto("/?scene=gateau");
    await expect(page.locator("[data-ready=true]")).toBeVisible();
    await expect(page.locator("html")).not.toHaveAttribute("data-micro");
    await page.getByText("Souffler avec le micro").tap();
    if (state === "refus") {
      await expect(page.locator(".privacy")).toContainText("indisponible");
      await page.locator(".cake").tap();
    } else {
      if (state === "sortie" || state === "tardif") {
        await page.locator(".back").click();
      }
      await expect(page.locator("html")).toHaveAttribute("data-micro", "ended");
    }
    if (["refus", "souffle"].includes(state)) {
      await expect(page.locator(".note")).toBeVisible();
      await expect(page.locator(".flame")).toHaveCount(0);
    }
  });
}

test("Balayage tactile, grille et restitution du focus", async ({
  page,
  context,
}) => {
  await page.goto("/?scene=album&demo=80");
  await expect(page.locator("[data-ready=true]")).toBeVisible();
  const cdp = await context.newCDPSession(page);
  const box = (await page.locator(".heroPhoto").boundingBox())!;
  const y = box.y + box.height / 2;
  for (const [i, x] of [280, 246, 190, 122, 86].entries()) {
    await cdp.send("Input.dispatchTouchEvent", {
      type: i === 0 ? "touchStart" : "touchMove",
      touchPoints: [{ x, y }],
    });
  }
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await expect(page.locator(".counter")).toHaveText("2 / 80");
  const grid = page.getByLabel("Toutes les photos");
  await grid.click();
  await page.keyboard.press("Tab");
  expect(
    await page.evaluate(() => !!document.activeElement?.closest("dialog")),
  ).toBe(true);
  await page.keyboard.press("Escape");
  await expect(grid).toBeFocused();
});
test("Souvenir illisible et repli sans image", async ({ page }) => {
  await page.route("**/dessin/*", (route) =>
    route.fulfill({ status: 200, body: "invalid", contentType: "image/png" }),
  );
  await page.goto("/?scene=album&demo=2");
  await expect(page.locator(".verse")).toBeVisible();
  await page.locator(".memories .action").click();
  await expect(page.locator(".cake")).toBeVisible();
});
