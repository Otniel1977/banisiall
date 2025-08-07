const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  app.use(
    '/api',
    createProxyMiddleware({
      target: 'https://localhost:7142',
      changeOrigin: true,
      secure: false, // Para certificados de desarrollo
      logLevel: 'debug'
    })
  );
};