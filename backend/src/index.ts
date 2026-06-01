import app from './app';
import { env } from './config/env';
import { prisma } from './utils/prisma';

const server = app.listen(env.PORT, async () => {
  console.log(`
  =========================================
  🚀 Server running on port ${env.PORT}
  🌍 Environment: ${env.NODE_ENV}
  =========================================
  `);

  try {
    // Test PostgreSQL database connection
    await prisma.$connect();
    console.log('✅ PostgreSQL connection established successfully via Prisma');
  } catch (error) {
    console.error('❌ Database connection failure during startup:', error);
    process.exit(1);
  }
});

// Graceful shutdown handler
const shutdown = async (signal: string) => {
  console.log(`🔌 Received ${signal}. Starting graceful shutdown...`);

  server.close(async () => {
    console.log('🛑 Express HTTP server closed.');

    try {
      // Disconnect Prisma Client
      await prisma.$disconnect();
      console.log('✅ Prisma client disconnected.');
      process.exit(0);
    } catch (err) {
      console.error('❌ Error during database disconnect:', err);
      process.exit(1);
    }
  });

  // Timeout forced shutdown
  setTimeout(() => {
    console.error('⏳ Shutdown timed out. Forcing termination.');
    process.exit(1);
  }, 10000);
};

// Handle process termination signals
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

// Catch unhandled exceptions and promise rejections
process.on('unhandledRejection', (err: any) => {
  console.error('💥 UNHANDLED PROMISE REJECTION! Shutting down...', err.message || err);
  server.close(() => {
    process.exit(1);
  });
});

process.on('uncaughtException', (err: any) => {
  console.error('💥 UNCAUGHT EXCEPTION! Shutting down...', err.message || err);
  process.exit(1);
});
