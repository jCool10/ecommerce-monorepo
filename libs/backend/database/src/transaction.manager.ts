/**
 * Interface chuẩn hóa Unit of Work / Transaction Manager
 * Giúp Clean Architecture không bị dính chặt vào Prisma
 */
export interface ITransactionManager<TTransaction = any> {
  execute<R>(operation: (tx: TTransaction) => Promise<R>): Promise<R>;
}
