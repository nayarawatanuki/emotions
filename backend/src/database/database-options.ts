import type { DataSourceOptions } from 'typeorm';
import { readFileSync } from 'node:fs';
import type { DatabaseEnvironment } from '../config/database-environment.js';
import { databaseEntities } from './database-entities.js';
import { mysqlDriver } from './mysql-driver.js';
import { postgresEntities } from './postgres-entities.js';
import { PostgresStoredImageEntity, StoredImageEntity } from '../modules/files/entities/stored-image.entity.js';

export function createDatabaseOptions(
  environment: DatabaseEnvironment,
): Extract<DataSourceOptions, { type: 'mysql' | 'mariadb' | 'postgres' }> {
  if (environment.schema) {
    return {
      type: 'postgres',
      host: environment.host,
      port: environment.port,
      username: environment.username,
      password: environment.password,
      database: environment.database,
      schema: environment.schema,
      ssl: environment.tls
        ? {
            rejectUnauthorized: true,
            ...(environment.certificateFile
              ? { ca: readFileSync(environment.certificateFile) }
              : {}),
          }
        : false,
      connectTimeoutMS: 5_000,
      poolSize: 5,
      installExtensions: false,
      synchronize: false,
      dropSchema: false,
      migrationsRun: false,
      entities: [...postgresEntities, PostgresStoredImageEntity],
      migrations: [],
      logging: false,
    };
  }
  return {
    type: 'mysql',
    driver: mysqlDriver,
    host: environment.host,
    port: environment.port,
    username: environment.username,
    password: environment.password,
    database: environment.database,
    ssl: environment.tls ? { rejectUnauthorized: true } : false,
    charset: 'utf8mb4',
    timezone: 'Z',
    dateStrings: ['DATE'],
    poolSize: 5,
    extra: { queueLimit: 25 },
    connectTimeout: 5000,
    multipleStatements: false,
    supportBigNumbers: true,
    bigNumberStrings: true,
    synchronize: false,
    dropSchema: false,
    migrationsRun: false,
    entities: [...databaseEntities, StoredImageEntity],
    migrations: [],
    logging: false,
  };
}
