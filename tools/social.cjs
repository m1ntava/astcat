const { chromium } = require("playwright-core");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const p = await b.newPage({
      viewport: { width: 1200, height: 630 },
      reducedMotion: "reduce",
    });
    await p.goto("http://127.0.0.1:4173/");
    await p.evaluate(() => document.fonts.ready);
    await p.addStyleTag({
      content:
        ".top nav,.actions,.explorer figcaption{display:none} .bay{height:550px} .top{height:84px} .hero{height:100%}.hero p{font-size:20px}.logo{font-size:36px}.top .phone{font-size:25px} .hero .location{font-size:19px}",
    });
    await p.screenshot({
      path: "media/catalyst-preview.jpg",
      quality: 92,
      type: "jpeg",
    });
  } finally {
    await b.close();
  }
})();
