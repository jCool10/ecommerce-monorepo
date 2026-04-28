import express, { NextFunction, Request, Response } from 'express';

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Health check — required by load balancers and k8s probes
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'user-service', timestamp: new Date().toISOString() });
});

// TODO: Register routes from Presentation layer here

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ success: false, error: 'Not Found' });
});

// Global error handler — must have 4 params so Express treats it as error middleware
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(`[UserService] Unhandled error:`, err.message, err.stack);
  res.status(500).json({ success: false, error: 'Internal Server Error' });
});

const port = Number(process.env.PORT) || 3000;
const server = app.listen(port, () => {
  console.log(`[UserService] Running on port ${port} (${process.env.NODE_ENV ?? 'development'})`);
});

const shutdown = (signal: string): void => {
  console.log(`[UserService] ${signal} received — shutting down gracefully`);
  server.close(() => {
    console.log('[UserService] HTTP server closed');
    process.exit(0);
  });
  // Force kill if graceful shutdown takes too long
  setTimeout(() => {
    console.error('[UserService] Shutdown timeout — forcing exit');
    process.exit(1);
  }, 10_000).unref();
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
