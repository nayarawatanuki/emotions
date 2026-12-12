import type { QueryRunner } from 'typeorm';

export const migrationLockName = 'emotions_development:schema_migrations';

export async function acquireMigrationLock(
  queryRunner: Pick<QueryRunner, 'query'>,
  postgresSchema?: string,
): Promise<void> {
  const result: unknown = await queryRunner.query(
    postgresSchema
      ? 'SELECT pg_try_advisory_lock(hashtextextended($1, 0)) AS acquired'
      : 'SELECT GET_LOCK(?, 0) AS acquired',
    [postgresSchema ? `${postgresSchema}:schema_migrations` : migrationLockName],
  );
  const lock: unknown = Array.isArray(result) ? result[0] : undefined;
  if (
    !lock ||
    typeof lock !== 'object' ||
    !('acquired' in lock) ||
    (postgresSchema ? lock.acquired !== true : lock.acquired !== 1 && lock.acquired !== '1')
  ) {
    throw new Error('Não foi possível obter o bloqueio de migrations.');
  }
}

export async function releaseMigrationLock(
  queryRunner: Pick<QueryRunner, 'query'>,
  postgresSchema?: string,
): Promise<void> {
  await queryRunner.query(
    postgresSchema
      ? 'SELECT pg_advisory_unlock(hashtextextended($1, 0))'
      : 'SELECT RELEASE_LOCK(?)',
    [postgresSchema ? `${postgresSchema}:schema_migrations` : migrationLockName],
  );
}
