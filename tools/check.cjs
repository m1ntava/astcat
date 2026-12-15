const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict"),
  fs = require("node:fs");
const base = "http://127.0.0.1:4173";
const routes = fs
  .readdirSync(require("path").resolve(__dirname, ".."))
  .filter((f) => f.endsWith(".html") && !f.startsWith("google"))
  .map((f) => (f === "index.html" ? "/" : "/" + f));
const fail = [];
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  console.log(b.version());
  try {
    const page = async (width, js = true) => {
      const p = await b.newPage({
        viewport: { width, height: width === 320 ? 640 : 844 },
        isMobile: width < 768,
        hasTouch: width < 768,
        javaScriptEnabled: js,
        reducedMotion: "reduce",
      });
      p.setDefaultTimeout(5000);
      p.on("pageerror", (e) => fail.push(e.message));
      p.on("console", (m) => {
        if (m.type() === "error") fail.push(m.text());
      });
      p.on("response", (r) => {
        if (r.status() >= 400) fail.push(r.url());
      });
      return p;
    };
    const mapped = {},
      titles = new Set(),
      descs = new Set(),
      h1 = new Set();
    const p = await page(390);
    for (const path of routes) {
      await p.goto(base + path);
      const data = await p.evaluate(() => ({
        title: document.title,
        desc: document.querySelector("meta[name=description]").content,
        h1: Array.from(document.querySelectorAll("h1"), (e) => e.innerText),
        og: document.querySelector('meta[property="og:url"]').content,
        schema: JSON.parse(
          document.querySelector('script[type="application/ld+json"]')
            .textContent,
        ),
        canonical: document.querySelector("link[rel=canonical]").href,
        ids: Array.from(document.querySelectorAll("[id]"), (e) => e.id),
        links: Array.from(document.links, (e) => e.href),
      }));
      assert.equal(data.h1.length, 1);
      assert.equal(data.canonical, "https://astcat.vercel.app" + path);
      assert.equal(data.og, data.canonical);
      assert.deepEqual(data.schema.telephone, ["+77021561126", "+77086207544"]);
      titles.add(data.title);
      descs.add(data.desc);
      h1.add(data.h1[0]);
      mapped[path] = data;
      assert.equal(new Set(data.ids).size, data.ids.length);
    }
    for (const results of [titles, descs, h1]) assert.equal(results.size, 8);
    for (const data of Object.values(mapped))
      for (const l of data.links) {
        const u = new URL(l);
        if (u.origin === base) {
          assert.ok(mapped[u.pathname], l);
          if (u.hash)
            assert.ok(mapped[u.pathname].ids.includes(u.hash.slice(1)), l);
        } else if (u.protocol === "tel:")
          assert.ok(["tel:+77021561126", "tel:+77086207544"].includes(l));
        else if (u.hostname === "wa.me") {
          assert.equal(u.pathname, "/77021561126");
          assert.ok(u.searchParams.get("text").includes("с сайта AST.CAT"));
        } else assert.equal(u.protocol, "https:");
      }
    for (const path of [
      "/sitemap.xml",
      "/robots.txt",
      "/googlea432b72a055d971e.html",
    ])
      assert.equal((await p.request.get(base + path)).status(), 200);
    console.log(
      "8 pages: metadata, ids, internal links, JSON-LD, robots, verification OK",
    );
    await Promise.all(
      [320, 390, 768, 1440].map(async (w) => {
        const v = await page(w);
        const videos = [];
        v.on("request", (r) => {
          if (r.url().includes(".mp4")) videos.push(r.url());
        });
        for (const route of routes) {
          await v.goto(base + route);
          await v.evaluate(async () => {
            await document.fonts.ready;
            for (const img of document.images) img.loading = "eager";
            await Promise.all([...document.images].map((i) => i.decode()));
          });
          assert.equal(
            await v.evaluate(() => document.documentElement.scrollWidth),
            w,
            route + " " + w,
          );
          assert.equal(
            await v.evaluate(() => document.getAnimations().length),
            0,
          );
          assert.equal(await v.locator("video[src]").count(), 0);
        }
        await v.goto(base + "/");
        if (w < 941) {
          const toggle = v.locator(".menu summary");
          await toggle.focus();
          await v.keyboard.press("Enter");
          assert.ok(await v.locator(".menu[open]").count());
          assert.equal(
            await v.evaluate(() => document.documentElement.scrollWidth),
            w,
          );
          await v.keyboard.press("Escape");
          assert.equal(await v.locator(".menu[open]").count(), 0);
          assert.equal(await v.locator(".menu summary:focus").count(), 1);
        }
        for (const el of await v.locator(".catalog summary").all()) {
          await el.focus();
          await v.keyboard.press("Enter");
          assert.equal(await v.locator(".catalog details[open]").count(), 1);
          assert.equal(
            await v.evaluate(() => document.documentElement.scrollWidth),
            w,
          );
        }
        await v.locator("#proof").scrollIntoViewIfNeeded();
        assert.equal(videos.length, 0);
        for (const id of ["visit", "estimate"]) {
          const cover = v.locator("[data-film=" + id + "]");
          await cover.click();
          const movie = v.locator("[data-film=" + id + "]+video");
          await v.waitForFunction(
            (id) =>
              document.querySelector("[data-film=" + id + "]+video")
                .currentTime > 0.1,
            id,
          );
          assert.equal(await movie.evaluate((m) => m.duration), 16);
          assert.ok(
            await movie.evaluate(
              (m) => m.controls && m.playsInline && m.preload === "none",
            ),
          );
        }
        assert.ok(
          await v
            .locator("video")
            .first()
            .evaluate((m) => m.paused),
        );
        console.log(
          "width",
          w,
          "8 pages, keyboard, reduced motion, accordion, both videos OK",
        );
        await v.close();
      }),
    );
    await p.goto(base + "/");
    await p.locator(".hero .btn").click();
    await p.locator(".dock").waitFor({ state: "hidden" });
    for (const name of ["noise", "estimate", "other", "check"]) {
      await p.check("[value=" + name + "]");
      assert.ok(
        (await p.locator(".draft p").textContent()).includes(
          await p.locator("[value=" + name + "]").getAttribute("data-msg"),
        ),
      );
    }
    await p.fill("[name=car]", "Kia Rio 2016");
    await p.fill("textarea", "При запуске & на ходу? + фото");
    await p.locator(".draft summary").click();
    let expected = await p.locator(".draft p").innerText();
    assert.ok(
      expected.includes("Rio 2016") &&
        expected.includes("& на ходу? + фото") &&
        expected.includes("с сайта AST.CAT"),
    );
    await p.route("https://wa.me/**", (r) =>
      r.fulfill({ status: 200, body: "mock" }),
    );
    const requested = p.waitForRequest("https://wa.me/**");
    await p.locator("form .btn").click();
    const target = new URL((await requested).url());
    assert.equal(target.searchParams.get("text"), expected);
    assert.equal(target.pathname, "/77021561126");
    await p.goto(
      base + "/zapis.html#text=" + encodeURIComponent("Тест старого формата"),
    );
    assert.equal(await p.inputValue("textarea"), "Тест старого формата");
    await p.goto(base + "/#services?filter=power");
    assert.equal(await p.inputValue("textarea"), "Пропала тяга.");
    for (const path of routes.filter((s) =>
      /kataliz|proshiv|prostav|ustanov/.test(s),
    )) {
      await p.goto(base + path);
      await p.locator(".detail .btn").click();
      await p.waitForURL("**/zapis.html?service=*");
      assert.ok(
        (await p.inputValue("textarea")).length > 10 ||
          (await p.isChecked("[value=estimate]")),
      );
    }
    console.log(
      "4 intents, 5 landing form presets, legacy hashes, intercepted WhatsApp draft OK",
    );
    const no = await page(320, false);
    await no.goto(base + "/");
    await no.locator(".catalog summary").first().click();
    assert.ok(await no.locator(".catalog details[open] p").isVisible());
    assert.ok(await no.locator(".booking a.btn").isVisible());
    assert.equal(await no.locator(".film a").count(), 2);
    console.log("no JS OK");
    assert.deepEqual(fail, []);
    console.log("0 console errors");
    const mock = await b.newPage({ viewport: { width: 390, height: 844 } });
    await mock.route("**/visit.mp4", (route) => route.abort());
    await mock.goto(base + "/");
    await mock.locator("[data-film=visit]").click();
    await mock.locator(".screen [role=status]").waitFor({ timeout: 3500 });
    assert.ok(await mock.locator("#text-visit").isVisible());
    console.log("Video network failure fallback OK");
  } finally {
    await b.close();
  }
})();
