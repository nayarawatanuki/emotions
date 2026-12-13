import { StoredImageEntity } from '../entities/stored-image.entity.js';
import type { EntityManager } from 'typeorm';
import { StoredFileEntity } from '../entities/stored-file.entity.js';

export function privateWebpQuery(manager: EntityManager, fileId: string | readonly string[], professionalId: string) {
  return manager.getRepository(StoredFileEntity)
    .createQueryBuilder('file')
    .innerJoin(StoredImageEntity.options.name, 'image', 'image.fileId = file.id')
    .select('file.id', 'id')
    .where(
      typeof fileId === 'string' ? 'file.id = :fileId' : 'file.id IN (:...fileId)',
      { fileId },
    )
    .andWhere('file.professionalId = :professionalId', { professionalId })
    .andWhere('file.archivedAt IS NULL')
    .andWhere('file.mediaType = :webp', { webp: 'image/webp' });
}
