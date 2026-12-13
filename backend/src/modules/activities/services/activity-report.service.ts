import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { EntityManager } from 'typeorm';
import { AccountEntity } from '../../accounts/entities/account.entity.js';
import type { SessionContext } from '../../auth/auth.types.js';
import { ChildEntity } from '../../children/entities/child.entity.js';
import { requireChildOwner } from '../../children/services/professional-access.js';
import { privateWebpQuery } from '../../files/services/private-webp-query.js';
import { ActivityAttemptEntity } from '../../results/entities/activity-attempt.entity.js';
import { ActivityResultEntity } from '../../results/entities/activity-result.entity.js';
import { ActivityEntity } from '../entities/activity.entity.js';
import { ActivityOptionEntity } from '../entities/activity-option.entity.js';
import { RewardEntity } from '../entities/reward.entity.js';

interface ReportKey {
  childId: string;
  activityId: string;
  resultId: string;
}

@Injectable()
export class ActivityReportService {
  constructor(@Inject(DataSource) private readonly source: DataSource) {}

  async read(context: SessionContext, key: ReportKey) {
    return this.source.transaction(async (manager) => {
      const { professional, activity, child, result, reward } =
        await this.ownedReport(manager, context, key);
      const account = await manager.getRepository(AccountEntity).findOne({
        where: { id: child.accountId, role: 'child' },
        select: { name: true },
      });
      if (!account) throw new NotFoundException();
      const options = await manager.getRepository(ActivityOptionEntity).find({
        where: { activityId: activity.id },
        select: { id: true, label: true, isCorrect: true },
        order: { position: 'ASC' },
      });
      const attempts = await manager.getRepository(ActivityAttemptEntity).find({
        where: { resultId: result.id },
        select: { id: true, selectedOptionId: true, attemptNumber: true, durationSeconds: true, isCorrect: true },
        order: { attemptNumber: 'ASC' },
      });
      const images = await privateWebpQuery(
        manager, [activity.imageFileId, reward.imageFileId], professional.id,
      ).addSelect('file.alternativeText', 'alternativeText')
        .getRawMany<{ id: string; alternativeText: string | null }>();
      const activityImage = images.find(({ id }) => id === activity.imageFileId);
      const rewardImage = images.find(({ id }) => id === reward.imageFileId);
      return {
        childName: account.name,
        name: activity.name,
        emotion: activity.emotion,
        observations: child.notes,
        sequence: result.sequence,
        completedAt: result.completedAt,
        outcome: result.outcome,
        options,
        attempts,
        rewardMessage: reward.message,
        activityImageAlt: activityImage ? (activityImage.alternativeText ?? 'Imagem da atividade') : null,
        rewardImageAlt: rewardImage ? (rewardImage.alternativeText ?? 'Imagem da recompensa') : null,
      };
    });
  }

  async readImage(context: SessionContext, key: ReportKey, kind: 'activity' | 'reward') {
    return this.source.transaction(async (manager) => {
      const { professional, activity, reward } = await this.ownedReport(manager, context, key);
      const image = await privateWebpQuery(
        manager, kind === 'activity' ? activity.imageFileId : reward.imageFileId, professional.id,
      ).addSelect('image.bytes', 'bytes').getRawOne<{ bytes: Buffer }>();
      if (!Buffer.isBuffer(image?.bytes)) throw new NotFoundException();
      return image.bytes;
    });
  }

  private async ownedReport(manager: EntityManager, context: SessionContext, key: ReportKey) {
    const { professional } = await requireChildOwner(manager, context);
    const child = await manager.getRepository(ChildEntity).findOneBy({
      id: key.childId, professionalId: professional.id,
    });
    const activity = child && await manager.getRepository(ActivityEntity).findOneBy({
      id: key.activityId, childId: child.id, professionalId: professional.id,
    });
    const result = activity && await manager.getRepository(ActivityResultEntity).findOneBy({
      id: key.resultId, activityId: activity.id, professionalId: professional.id, status: 'completed',
    });
    const reward = result && await manager.getRepository(RewardEntity).findOneBy({
      activityId: activity.id, professionalId: professional.id,
    });
    if (!child || !activity || !result || !reward) throw new NotFoundException();
    return { professional, child, activity, result, reward };
  }
}
