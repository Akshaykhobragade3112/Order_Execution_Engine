import { buildServer } from './server';

async function start() {
  try {
    const app = await buildServer();

    await app.listen({
      port: 4000,
      host: '0.0.0.0'
    });

    console.log('API server running on http://localhost:4000');
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();
