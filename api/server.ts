/**
 * local server entry file, for local development
 */
import app from './app.js';
import { initDatabase } from './db/init.js';

/**
 * start server with port
 */
const PORT = process.env.PORT || 3001;

let server: ReturnType<typeof app.listen> | null = null;

async function start() {
  await initDatabase();
  server = app.listen(PORT, () => {
    console.log(`Server ready on port ${PORT}`);
  });
}

function closeServer() {
  if (!server) {
    process.exit(0);
    return;
  }
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
}

/**
 * close server
 */
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received');
  closeServer();
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received');
  closeServer();
});

start().catch((err) => {
  console.error('Failed to start server', err);
  process.exit(1);
});

export default app;
