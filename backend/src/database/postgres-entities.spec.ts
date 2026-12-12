import { DataSource } from 'typeorm';
import { createDatabaseOptions } from './database-options.js';
import { AccountEntity } from '../modules/accounts/entities/account.entity.js';
import { ActivityOptionEntity } from '../modules/activities/entities/activity-option.entity.js';
import { StoredImageEntity } from '../modules/files/entities/stored-image.entity.js';

class MetadataDataSource extends DataSource {
  async build() {
    await this.buildMetadatas();
    return this;
  }
}

describe('PostgreSQL application metadata', () => {
  it('uses the private schema with explicit mappings for UUIDs, dates, flags and binary images', async () => {
    const source = await new MetadataDataSource(createDatabaseOptions({
      host: 'localhost',
      port: 5432,
      username: 'test_app',
      password: 'test-only-secret',
      database: 'postgres',
      schema: 'emotions_modern_test',
      tls: false,
    })).build();
    const account = source.getMetadata(AccountEntity);
    expect(account.tablePath).toBe('emotions_modern_test.accounts');
    expect(account.findColumnWithPropertyName('createdAt')?.type).toBe('timestamptz');
    expect(account.findColumnWithPropertyName('id')?.default).toBeTypeOf('function');
    const option = source.getMetadata(ActivityOptionEntity);
    expect(option.findColumnWithPropertyName('isCorrect')?.type).toBe('smallint');
    const image = source.getMetadata(StoredImageEntity);
    expect(image.tablePath).toBe('emotions_modern_test.stored_image_bytes');
    expect(image.findColumnWithPropertyName('bytes')?.type).toBe('bytea');
  });
});
