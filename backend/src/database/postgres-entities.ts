import { EntitySchema } from 'typeorm';
import type { EntitySchemaColumnOptions, EntitySchemaOptions } from 'typeorm';
import { databaseEntities } from './database-entities.js';

function postgresColumn(column: EntitySchemaColumnOptions): EntitySchemaColumnOptions {
  const { charset: _charset, collation: _collation, unsigned, onUpdate: _onUpdate, enum: _enum, ...options } = column;
  if (options.generated === 'uuid') {
    const { generated: _generated, ...uuid } = options;
    return { ...uuid, default: () => 'gen_random_uuid()::text' };
  }
  if (options.type === 'datetime') return { ...options, type: 'timestamptz' };
  if (options.type === 'enum') return { ...options, type: 'text' };
  if (options.type === 'tinyint') return { ...options, type: 'smallint' };
  if (options.type === 'bigint' && unsigned)
    return { ...options, type: 'numeric', precision: 20, scale: 0 };
  if (options.type === 'int' && unsigned) {
    return {
      ...options,
      type: 'bigint',
      transformer: { to: (value: number) => value, from: (value: string) => Number(value) },
    };
  }
  if (options.type === 'boolean') {
    return {
      ...options,
      type: 'smallint',
      default: options.default === undefined ? undefined : Number(options.default),
      transformer: {
        to: (value: boolean | null | undefined) => value == null ? value : Number(value),
        from: (value: number) => value === 1,
      },
    };
  }
  return options;
}

function postgresEntity<T>(options: EntitySchemaOptions<T>): EntitySchema<T> {
  const columns = { ...options.columns };
  for (const property of Object.keys(columns) as (keyof typeof columns)[]) {
    const column = columns[property];
    if (column) columns[property] = postgresColumn(column);
  }
  const checks = options.checks?.map((check) =>
    check.name === 'ck_accounts_normalized_username'
      ? { ...check, expression: 'username COLLATE "C" = LOWER(TRIM(username)) COLLATE "C" AND CHAR_LENGTH(username) > 0' }
      : check,
  );
  return new EntitySchema(Object.assign({}, options, { columns }, checks ? { checks } : {}));
}

export const postgresEntities = databaseEntities.map((entity) =>
  postgresEntity(entity.options as EntitySchemaOptions<unknown>),
);
