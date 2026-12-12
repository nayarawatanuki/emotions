import { EntitySchema } from 'typeorm';

interface StoredImage {
  fileId: string;
  bytes: Buffer;
}

function storedImageEntity(type: 'mediumblob' | 'bytea') {
  return new EntitySchema<StoredImage>({
    name: 'StoredImage',
    tableName: 'stored_image_bytes',
    columns: {
      fileId: { name: 'file_id', type: 'varchar', length: 36, primary: true },
      bytes: { name: 'image_bytes', type },
    },
  });
}

export const StoredImageEntity = storedImageEntity('mediumblob');
export const PostgresStoredImageEntity = storedImageEntity('bytea');
