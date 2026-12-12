import { ExplicitMetadataDataSource } from './explicit-metadata-data-source.js';
import { MigrationExecutor } from 'typeorm';
import type { DataSource } from 'typeorm';
import type { QueryRunner } from 'typeorm';
import { createMigrationOptions } from './migration-options.js';
import { acquireMigrationLock, releaseMigrationLock } from './migration-lock.js';

let dataSource: DataSource | undefined;
let queryRunner: QueryRunner | undefined;
let locked = false;
let postgresSchema: string | undefined;
try {
  const options = createMigrationOptions(process.env);
  postgresSchema = options.type === 'postgres' ? options.schema : undefined;
  dataSource = new ExplicitMetadataDataSource(options);
  await dataSource.initialize();
  queryRunner = dataSource.createQueryRunner();
  await queryRunner.connect();
  await acquireMigrationLock(queryRunner, postgresSchema);
  locked = true;
  const executor = new MigrationExecutor(dataSource, queryRunner);
  executor.transaction = options.migrationsTransactionMode ?? 'none';
  const executed = await executor.executePendingMigrations();
  console.info(`Migrations aplicadas: ${executed.length}.`);
} catch {
  console.error(
    'Não foi possível aplicar as migrations. Verifique configuração, permissões e possível execução parcial antes de repetir.',
  );
  process.exitCode = 1;
} finally {
  try {
    try {
      if (locked && queryRunner) await releaseMigrationLock(queryRunner, postgresSchema);
    } finally {
      try {
        await queryRunner?.release();
      } finally {
        if (dataSource?.isInitialized) await dataSource.destroy();
      }
    }
  } catch {
    console.error('Não foi possível encerrar a conexão de migrations.');
    process.exitCode = 1;
  }
}
