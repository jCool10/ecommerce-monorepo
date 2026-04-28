/**
 * Factory for shared Prisma Client initialization across microservices.
 * Accepts the service-specific PrismaClient class to support per-service schemas.
 * Logs query-level events only in development to avoid performance/security leaks in prod.
 */
export const createPrismaClient = <T>(
  PrismaClientClass: new (options?: object) => T,
  options?: object,
): T => {
  const isDev = process.env['NODE_ENV'] !== 'production';
  return new PrismaClientClass({
    log: isDev ? ['query', 'info', 'warn', 'error'] : ['warn', 'error'],
    ...options,
  });
};
