import { StoredImageEntity } from '../../files/entities/stored-image.entity.js';
import { ActivityAttemptEntity } from '../../results/entities/activity-attempt.entity.js';
import { createHash, randomUUID } from 'node:crypto';
import type { EntityManager } from 'typeorm';
import { requireChildOwner } from '../../children/services/professional-access.js';
import { StoredFileEntity } from '../../files/entities/stored-file.entity.js';
import { databaseImageKeyPrefix } from '../../files/services/image-policy.js';
import type { NormalizedImage } from '../../files/services/image-processor.service.js';
import { activityEmotionKey, type CreateActivityInput } from '../dto/create-activity-input.js';
import { ActivityOptionEntity } from '../entities/activity-option.entity.js';
import { ActivityResultEntity } from '../../results/entities/activity-result.entity.js';
import { RewardEntity } from '../entities/reward.entity.js';
import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { SessionContext } from '../../auth/auth.types.js';
import { ChildEntity } from '../../children/entities/child.entity.js';
import { ProfessionalEntity } from '../../professionals/entities/professional.entity.js';
import { ActivityEntity } from '../entities/activity.entity.js';
import type { Activity } from '../entities/activity.entity.js';

const pageSize = 25;
type ActivitySummary = Pick<Activity, 'id' | 'name' | 'emotion' | 'status'>;

function activityIdForOperation(childId: string, operationId: string): string {
  const hash = createHash('sha256').update(`emotions:activity:${childId}:${operationId}`).digest('hex');
  const variant = (8 | (parseInt(hash[16]!, 16) & 3)).toString(16);
  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-4${hash.slice(13, 16)}-${variant}${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
}

@Injectable()
export class ActivitiesService {
  constructor(@Inject(DataSource) private readonly source: DataSource) {}

  async requireActiveChild(context: SessionContext, childId: string) {
    const child = await this.source.getRepository(ChildEntity)
      .createQueryBuilder('child')
      .innerJoin(ProfessionalEntity.options.name, 'professional', 'professional.id = child.professionalId')
      .where('child.id = :childId', { childId })
      .andWhere('professional.accountId = :accountId', { accountId: context.user.id })
      .andWhere('professional.archivedAt IS NULL')
      .getOne();
    if (!child) throw new NotFoundException();
    if (child.archivedAt !== null) throw new ConflictException();
  }

  async create(
    context: SessionContext,
    childId: string,
    input: CreateActivityInput,
    image: NormalizedImage,
    rewardImage: NormalizedImage,
  ): Promise<ActivitySummary> {
    return this.source.transaction(async (manager) => {
      const professionalId = await this.lockActiveChild(manager, context, childId);

      const id = activityIdForOperation(childId, input.operationId);
      const activities = manager.getRepository(ActivityEntity);
      const existing = await activities.findOneBy({ id, childId, professionalId });
      if (existing) {
        const { name, emotion, status } = existing;
        return { id, name, emotion, status };
      }

      const { name, emotion } = input;
      const summary = { id, name, emotion, status: 'draft' } as const;
      const imageFileId = await this.storeImage(manager, professionalId, image, input.imageAlt);
      const rewardFileId = await this.storeImage(manager, professionalId, rewardImage, input.rewardImageAlt);
      await activities.insert({
        ...summary,
        childId,
        professionalId,
        imageFileId,
      });
      await manager.getRepository(ActivityOptionEntity).insert(
        input.options.map((label, index) => ({
          activityId: summary.id,
          position: index + 1,
          label,
          isCorrect: index + 1 === input.correctPosition,
        })),
      );
      await manager.getRepository(RewardEntity).insert({
        activityId: summary.id,
        professionalId,
        imageFileId: rewardFileId,
        message: input.rewardMessage,
      });
      return summary;
    });
  }

  private async lockActiveChild(
    manager: EntityManager,
    context: SessionContext,
    childId: string,
  ): Promise<string> {
    const { professional } = await requireChildOwner(manager, context);
    const child = await manager.getRepository(ChildEntity).findOne({
      where: { id: childId, professionalId: professional.id },
      lock: { mode: 'pessimistic_write' },
    });
    if (!child) throw new NotFoundException();
    if (child.archivedAt !== null) throw new ConflictException();
    return professional.id;
  }

  async publish(
    context: SessionContext,
    childId: string,
    activityId: string,
  ): Promise<ActivitySummary> {
    return this.source.transaction(async (manager) => {
      const professionalId = await this.lockActiveChild(manager, context, childId);
      const activities = manager.getRepository(ActivityEntity);
      const activity = await activities.findOne({
        where: { id: activityId, childId, professionalId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!activity) throw new NotFoundException();
      if (activity.archivedAt !== null || activity.status === 'archived')
        throw new ConflictException();

      const { id, name, emotion } = activity;
      const summary = { id, name, emotion, status: 'published' } as const;
      const results = manager.getRepository(ActivityResultEntity);
      if (activity.status === 'published') {
        if (!(await results.existsBy({ activityId, sequence: 1 })))
          throw new ConflictException();
        return summary;
      }

      const options = await manager.getRepository(ActivityOptionEntity)
        .findBy({ activityId });
      const correctOptions = options.filter((option) => option.isCorrect);
      const correctOption = correctOptions.at(0);
      if (options.length !== 3 || correctOptions.length !== 1 || !correctOption ||
        activityEmotionKey(correctOption.label) !== activityEmotionKey(emotion))
        throw new ConflictException();
      const reward = await manager.getRepository(RewardEntity)
        .findOneBy({ activityId, professionalId });
      if (!reward || !reward.message.trim()) throw new ConflictException();

      const fileIds = [...new Set([activity.imageFileId, reward.imageFileId])];
      const imageCount = await manager.getRepository(StoredFileEntity)
        .createQueryBuilder('file')
        .innerJoin(StoredImageEntity.options.name, 'image', 'image.fileId = file.id')
        .where('file.id IN (:...fileIds)', { fileIds })
        .andWhere('file.professionalId = :professionalId', { professionalId })
        .andWhere('file.archivedAt IS NULL')
        .andWhere('file.mediaType = :type', { type: 'image/webp' })
        .getCount();
      if (imageCount !== fileIds.length) throw new ConflictException();

      await results.insert({ activityId, professionalId, sequence: 1, status: 'ready' });
      await activities.update(id, { status: 'published' });
      return summary;
    });
  }

  async repeat(
    context: SessionContext, childId: string, activityId: string,
    input: { resultId: string; operationId: string },
  ) {
    return this.source.transaction(async (manager) => {
      const professionalId = await this.lockActiveChild(manager, context, childId);
      const activity = await manager.getRepository(ActivityEntity).findOne({
        where: { id: activityId, childId, professionalId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!activity) throw new NotFoundException();
      if (activity.status !== 'published' || activity.archivedAt !== null)
        throw new ConflictException();

      const results = manager.getRepository(ActivityResultEntity);
      const replay = await results.findOneBy({ activityId, resetOperationId: input.operationId });
      if (replay) {
        if (replay.repeatOfResultId !== input.resultId) throw new ConflictException();
        return { id: replay.id, sequence: replay.sequence };
      }
      const latest = await results.findOne({
        where: { activityId, professionalId },
        order: { sequence: 'DESC' },
        lock: { mode: 'pessimistic_write' },
      });
      if (!latest || latest.id !== input.resultId || latest.status !== 'completed')
        throw new ConflictException();
      const id = randomUUID();
      const sequence = latest.sequence + 1;
      await results.insert({
        id,
        activityId,
        professionalId,
        sequence,
        status: 'ready',
        repeatOfResultId: latest.id,
        resetOperationId: input.operationId,
      });
      return { id, sequence };
    });
  }

  async history(context: SessionContext, childId: string, activityId: string, after: string | null) {
    const activity = await this.source.getRepository(ActivityEntity)
      .createQueryBuilder('activity')
      .innerJoin(ProfessionalEntity.options.name, 'professional', 'professional.id = activity.professionalId')
      .select('activity.id', 'id')
      .addSelect('activity.professionalId', 'professionalId')
      .where('activity.id = :activityId AND activity.childId = :childId', { activityId, childId })
      .andWhere('professional.accountId = :accountId AND professional.archivedAt IS NULL', {
        accountId: context.user.id,
      })
      .getRawOne<{ id: string; professionalId: string }>();
    if (!activity) throw new NotFoundException();

    const query = this.source.getRepository(ActivityResultEntity)
      .createQueryBuilder('result')
      .select([
        'result.id', 'result.sequence', 'result.status', 'result.outcome',
        'result.startedAt', 'result.completedAt',
      ])
      .where('result.activityId = :activityId AND result.professionalId = :owner', {
        activityId, owner: activity.professionalId,
      })
      .orderBy('result.sequence', 'DESC')
      .limit(pageSize + 1);
    if (after) {
      const anchor = query.subQuery().select('anchor.sequence')
        .from(ActivityResultEntity, 'anchor')
        .where('anchor.id = :after AND anchor.activityId = :activityId');
      query.andWhere(`result.sequence < ${anchor.getQuery()}`, { after });
    }
    const rows = await query.getMany();
    const results = rows.slice(0, pageSize);
    const totals = results.length ? await this.source.getRepository(ActivityAttemptEntity)
      .createQueryBuilder('attempt')
      .select('attempt.resultId', 'id')
      .addSelect('COUNT(*)', 'count')
      .addSelect('SUM(attempt.durationSeconds)', 'duration')
      .where('attempt.resultId IN (:...ids)', { ids: results.map((entry) => entry.id) })
      .groupBy('attempt.resultId')
      .getRawMany<{ id: string; count: string; duration: string }>() : [];
    const byResult = new Map(totals.map((total) => [total.id, total]));
    const items = results.map((result) => {
      const total = byResult.get(result.id);
      return {
        ...result,
        attemptsUsed: Number(total?.count ?? 0),
        durationSeconds: Number(total?.duration ?? 0),
      };
    });
    return { items, nextCursor: rows.length > pageSize ? (items.at(-1)?.id ?? null) : null };
  }

  async listAvailable(context: SessionContext, after: string | null) {
    const query = this.source.getRepository(ChildEntity)
      .createQueryBuilder('child')
      .innerJoin(
        ProfessionalEntity.options.name, 'professional',
        'professional.id = child.professionalId AND professional.archivedAt IS NULL',
      )
      .innerJoin(
        ActivityEntity.options.name, 'activity',
        'activity.childId = child.id AND activity.professionalId = child.professionalId',
      )
      .innerJoin(
        ActivityResultEntity.options.name, 'result',
        'result.openActivityId = activity.id',
      )
      .select('activity.id', 'id')
      .addSelect('activity.name', 'name')
      .addSelect('result.status', 'status')
      .where('child.accountId = :accountId', { accountId: context.user.id })
      .andWhere('child.archivedAt IS NULL')
      .andWhere('activity.archivedAt IS NULL')
      .andWhere('activity.status = :status', { status: 'published' })
      .orderBy('activity.id', 'ASC')
      .limit(pageSize + 1);
    if (after) query.andWhere('activity.id > :after', { after });
    const rows = await query.getRawMany<Pick<ActivitySummary, 'id' | 'name'> & { status: 'ready' | 'in_progress' }>();
    const items = rows.slice(0, pageSize);
    return { items, nextCursor: rows.length > pageSize ? (items.at(-1)?.id ?? null) : null };
  }

  private async storeImage(
    manager: EntityManager,
    professionalId: string,
    { bytes, mediaType }: NormalizedImage,
    alternativeText: string,
  ) {
    const id = randomUUID();
    await manager.getRepository(StoredFileEntity).insert({
      id,
      professionalId,
      storageKey: databaseImageKeyPrefix + id,
      mediaType,
      sizeBytes: String(bytes.length),
      alternativeText,
    });
    await manager.getRepository(StoredImageEntity).insert({ fileId: id, bytes });
    return id;
  }

  async list(context: SessionContext, childId: string, after: string | null) {
    const query = this.source
      .getRepository(ChildEntity)
      .createQueryBuilder('child')
      .innerJoin(
        ProfessionalEntity.options.name,
        'professional',
        'professional.id = child.professionalId',
      )
      .leftJoin(
        ActivityEntity.options.name,
        'activity',
        'activity.childId = child.id AND activity.professionalId = child.professionalId' +
          (after ? ' AND activity.id > :after' : ''),
        { after },
      )
      .select('activity.id', 'id')
      .addSelect('activity.name', 'name')
      .addSelect('activity.emotion', 'emotion')
      .addSelect('activity.status', 'status')
      .where('child.id = :childId', { childId })
      .andWhere('professional.accountId = :accountId', {
        accountId: context.user.id,
      })
      .andWhere('professional.archivedAt IS NULL')
      .orderBy('activity.id', 'ASC')
      .limit(pageSize + 1);
    const rows = await query.getRawMany<ActivitySummary | { id: null }>();
    if (rows.length === 0) throw new NotFoundException();

    const items = rows
      .slice(0, pageSize)
      .filter((row): row is ActivitySummary => row.id !== null);
    return {
      items,
      nextCursor: rows.length > pageSize ? (items.at(-1)?.id ?? null) : null,
    };
  }
}
