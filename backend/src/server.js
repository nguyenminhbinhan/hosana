import env from './config/env.js';
import { app } from './app.js';
import { ensureDatabase } from './services/storage.service.js';

async function startServer() {
  await ensureDatabase();

  const server = app.listen(env.port, () => {
    console.log(
      `[Hosana Studio API] Server running at http://localhost:${env.port} (${env.nodeEnv})`
    );
  });

  const shutdown = (signal) => {
    console.log(`[Hosana Studio API] Received ${signal}, shutting down gracefully...`);
    server.close(() => {
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch((err) => {
  console.error('[Hosana Studio API] Failed to start server:', err.message);
  process.exit(1);
});
