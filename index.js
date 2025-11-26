const playwright = require('playwright');

const ProxyServer = require('./server');

const browserType = process.env.BROWSER_TYPE || 'chromium';
const port = Number(process.env.PORT) || 3000;

const healthcheck = async (wsEndpoint) => {
  try {
    console.debug(`checking server health at ${wsEndpoint}`);
    const browser = await playwright[browserType].connect({ wsEndpoint });
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.close();
    await context.close();
    await browser.close();
  } catch (e) {
    console.error(`server healthcheck failed`, { e });
    process.exit(1);
  }
};

const handleSignals = (server) => {
  const sigs = ['SIGINT', 'SIGTERM', 'SIGQUIT'];
  sigs.forEach((sig) => {
    process.on(sig, () => {
      console.debug(`${sig} signal received.`);
      try {
        server.close(() => {
          console.info('server stopped');
          process.exit(0);
        });
      } catch (e) {
        console.error('an error occured while shutting down server', { err: e });
        process.exit(1);
      }
    });
  });
};

(async () => {
  const browserServer = await playwright[browserType].launchServer(
    {
      headless: false,
    }
  );
  const wsEndpoint = browserServer.wsEndpoint();
  console.info(`${browserType} server listening on ${wsEndpoint}`);
  await healthcheck(wsEndpoint);

  const server = new ProxyServer({ wsEndpoint, port });
  server.listen();
  await healthcheck(`ws://localhost:${port}`);
  handleSignals(server);
})();