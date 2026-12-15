const assert = require("node:assert/strict"),
  { chromium, webkit } = require("playwright-core");
async function check(engine) {
  const b = await engine.launch(
    engine === chromium ? { channel: "chrome" } : {},
  );
  try {
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "no-preference",
    });
    const errs = [];
    p.on("pageerror", (e) => errs.push(e));
    p.setDefaultTimeout(7000);
    await p.goto("http://127.0.0.1:4173/");
    await p.evaluate(() => document.fonts.ready);
    const state = () =>
      p.evaluate(() => [
        getComputedStyle(document.querySelector(".cover")).clipPath,
        getComputedStyle(document.querySelector(".cell-tag")).opacity,
        document.querySelector("[aria-pressed=true]").dataset.view,
      ]);
    // A font load completing does not imply that the first animation frame ran.
    await p.waitForFunction(() =>
      document.getAnimations().some((a) => a.animationName === "cut"),
    );
    const names = await p.evaluate(() =>
      document.getAnimations().map((a) => a.animationName),
    );
    console.log(b.version(), names);
    assert.ok(names.includes("cut"));
    assert.ok(names.includes("through"));
    assert.ok(names.includes("pipe-in"));
    assert.ok(names.includes("pipe-out"));
    await p.waitForFunction(() => !document.querySelector(".running"));
    console.log("settled", await state());
    await p.locator('[data-view="whole"]').focus();
    await p.keyboard.press("Enter");
    await p.waitForTimeout(1450);
    let [clip, opacity, preset] = await state();
    console.log("whole", clip, opacity, preset);
    assert.equal(opacity, "0");
    assert.equal(preset, "whole");

    await p.tap('[data-view="cut"]');
    await p.waitForTimeout(1500);
    let [cut, op, mode] = await state();
    console.log("cut", cut, op, mode);
    assert.equal(op, "1");
    assert.equal(mode, "cut");
    assert.notEqual(cut, clip);

    await p.tap(".replay");
    assert.ok(await p.locator(".running").count());
    await p.locator("#proof").scrollIntoViewIfNeeded();
    for (const [film, animation] of [
      ["visit", "drive"],
      ["estimate", "scan"],
    ]) {
      await p.locator("[data-film=" + film + "]").scrollIntoViewIfNeeded();
      await p.waitForFunction(
        (name) =>
          document.getAnimations().some((a) => a.animationName === name),
        animation,
      );
    }
    assert.equal(await p.locator("video[src]").count(), 0);
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.waitForTimeout(160);
    assert.equal(await p.locator(".replay").isVisible(), false);
    await p.tap('[data-view="whole"]');
    assert.equal((await state())[1], "0");
    await p.tap('[data-view="cut"]');
    assert.equal((await state())[1], "1");
    for (const w of [
      320, 345, 360, 375, 390, 400, 412, 430, 540, 650, 760, 768, 820, 940, 941,
      1000, 1050, 1051, 1200, 1366, 1440, 1920,
    ]) {
      await p.setViewportSize({ width: w, height: w === 320 ? 640 : 844 });
      const dim = await p.evaluate(() => [
        document.documentElement.scrollWidth,
        document.querySelector("h1").getBoundingClientRect().height /
          parseFloat(getComputedStyle(document.querySelector("h1")).lineHeight),
      ]);
      assert.equal(w, dim[0]);
      assert.ok(dim[1] <= 2.1, "heading wraps at " + w);
    }
    await p.setViewportSize({ width: 667, height: 320 });
    await p.tap(".menu summary");
    const menu = p.locator(".menu nav");
    const bounds = await menu.boundingBox();
    assert.ok(bounds.y + bounds.height <= 320 - 64, "menu above mobile dock");
    await menu.locator("a.phone").scrollIntoViewIfNeeded();
    await p.keyboard.press("Escape");
    assert.equal(await menu.isVisible(), false);
    assert.deepEqual(errs, []);
    console.log(b.version(), "OK");
  } finally {
    await b.close();
  }
}
(async () => {
  await check(chromium);
  if (process.argv.includes("--webkit")) await check(webkit);
})();
