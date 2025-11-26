const { chromium, firefox, webkit } = require('playwright');

(async () => {
  const browser = await chromium.connect(
    "ws://localhost:3000/lang=en-US"
  );
  console.log("browser connected");
  const context = await browser.newContext({
    locale: "en-US",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36",
  });
  // 开始记录
  await context.tracing.start({
    screenshots: true,
    snapshots: true
  });
  const page = await context.newPage();

  await page.goto("https://baidu.com");
  const state = await context.storageState({ path: "./state.json", indexedDB: true });
  console.log(state);
  await context.tracing.stop({ path: 'trace.zip' });
})();
