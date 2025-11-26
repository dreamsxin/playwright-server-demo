const { createServer } = require('http');
const { createProxyServer } = require('http-proxy');

class ProxyServer {
  constructor(config) {
    const { port, wsEndpoint } = config;

    this.port = port;
    this.wsEndpoint = wsEndpoint;

    this.proxy = createProxyServer();

    this.server = createServer((req, res) => {
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.write('playwright browser is available at ws://0.0.0.0:3000');
      res.end();
    });

    this.handlers();
  }

  handlers() {
    this.server.on('upgrade', (req, socket, head) => {
      this.proxy.ws(req, socket, head, { 
        target: this.wsEndpoint, 
        ws: true, 
        ignorePath: true 
      });
    });

    //this.proxy.on('proxyReqWs', console.log);
  }

  listen() {
    console.info(`websocket proxy listening on ws://0.0.0.0:${this.port}`);
    this.server.listen(this.port);
  }

  close(callback) {
    return this.server.close(callback);
  }
}

module.exports = ProxyServer;