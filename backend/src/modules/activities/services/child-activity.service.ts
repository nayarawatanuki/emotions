import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { EntityManager, Repository } from 'typeorm';
import { lockAccounts } from '../../accounts/services/locked-accounts.js';
import type { SessionContext } from '../../auth/auth.types.js';
import { AuthSessionEntity } from '../../auth/entities/auth-session.entity.js';
import { activeChildProfile, childOwnerAccountId } from '../../auth/services/account-access.js';
import { databaseNow } from '../../auth/services/auth-time.js';
import { privateWebpQuery } from '../../files/services/private-webp-query.js';
import { ActivityAttemptEntity } from '../../results/entities/activity-attempt.entity.js';
import type { ActivityAttempt } from '../../results/entities/activity-attempt.entity.js';
import { RewardEntity } from '../entities/reward.entity.js';
import type { AnswerActivityInput } from '../dto/answer-activity-input.js';
import { activityEmotionKey } from '../dto/create-activity-input.js';
import type { Activity } from '../entities/activity.entity.js';
import { ActivityResultEntity, type ActivityResult } from '../../results/entities/activity-result.entity.js';
import { ActivityOptionEntity } from '../entities/activity-option.entity.js';
import { ActivityEntity } from '../entities/activity.entity.js';
import { ChildEntity } from '../../children/entities/child.entity.js';
import { ProfessionalEntity } from '../../professionals/entities/professional.entity.js';

@Injectable()
export class ChildActivityService {
  constructor(@Inject(DataSource) private readonly source: DataSource) {}

  async open(context: SessionContext, activityId: string) {
    return this.source.transaction(async (manager) => {
      const { activity, result, now } = await this.lockOpenActivity(manager, context, activityId);
      const image = await privateWebpQuery(manager, activity.imageFileId, activity.professionalId)
        .addSelect('file.alternativeText', 'alternativeText')
        .getRawOne<{ alternativeText: string | null }>();
      if (!image) throw new NotFoundException();
      const options = await manager.getRepository(ActivityOptionEntity).find({
        where: { activityId },
        select: { id: true, label: true },
        order: { position: 'ASC' },
      });
      if (options.length !== 3) throw new NotFoundException();
      if (result.status === 'ready') {
        await manager.getRepository(ActivityResultEntity).update(result.id, {
          status: 'in_progress',
          startedAt: now,
        });
      }
      const attemptsUsed = await manager.getRepository(ActivityAttemptEntity)
        .countBy({ resultId: result.id });
      return {
        id: activity.id,
        attemptsUsed,
        name: activity.name,
        resultId: result.id,
        imageAlt: image.alternativeText ?? 'Imagem da atividade',
        options: options.map(({ id, label }) => ({ id, label })),
      };
    });
  }

  async readImage(context: SessionContext, activityId: string) {
    return this.source.transaction(async (manager) => {
      const { activity, result } = await this.lockOpenActivity(manager, context, activityId);
      if (result.status !== 'in_progress') throw new NotFoundException();
      const image = await privateWebpQuery(manager, activity.imageFileId, activity.professionalId)
        .addSelect('image.bytes', 'bytes')
        .getRawOne<{ bytes: Buffer }>();
      if (!Buffer.isBuffer(image?.bytes)) throw new NotFoundException();
      return image.bytes;
    });
  }

  async answer(context: SessionContext, activityId: string, input: AnswerActivityInput) {
    return this.source.transaction(async (manager) => {
      const { activity, result, now } = await this.lockOpenActivity(
        manager, context, activityId, input.resultId,
      );
      const attempts = manager.getRepository(ActivityAttemptEntity);
      const previous = await attempts.findOneBy({ resultId: result.id, operationId: input.operationId });
      if (previous) {
        if (previous.selectedOptionId !== input.optionId || previous.attemptNumber !== input.attempt)
          throw new ConflictException();
        return this.attemptView(manager, activity, previous);
      }
      if (result.status !== 'in_progress' || !result.startedAt) throw new ConflictException();

      const last = await attempts.findOne({
        where: { resultId: result.id },
        order: { attemptNumber: 'DESC' },
      });
      const attemptNumber = (last?.attemptNumber ?? 0) + 1;
      if (attemptNumber > 3 || attemptNumber !== input.attempt) throw new ConflictException();
      const option = await manager.getRepository(ActivityOptionEntity)
        .findOneBy({ id: input.optionId, activityId });
      if (!option) throw new NotFoundException();
      if (option.isCorrect && activityEmotionKey(option.label) !== activityEmotionKey(activity.emotion))
        throw new ConflictException();

      const startedAt = last?.answeredAt ?? result.startedAt;
      const answeredAt = new Date(Math.max(now.getTime(), startedAt.getTime()));
      const attempt = {
        activityId,
        resultId: result.id,
        selectedOptionId: option.id,
        operationId: input.operationId,
        attemptNumber,
        startedAt,
        answeredAt,
        durationSeconds: String(Math.floor((answeredAt.getTime() - startedAt.getTime()) / 1000)),
        timingSource: 'server_elapsed' as const,
        isCorrect: option.isCorrect,
      };
      await attempts.insert(attempt);
      if (attempt.isCorrect || attemptNumber === 3) {
        await manager.getRepository(ActivityResultEntity).update(result.id, {
          status: 'completed',
          completedAt: answeredAt,
          outcome: attempt.isCorrect ? 'correct' : 'attempts_exhausted',
        });
      }
      return this.attemptView(manager, activity, attempt);
    });
  }

  private async attemptView(
    manager: EntityManager,
    activity: Activity,
    attempt: Pick<ActivityAttempt, 'resultId' | 'attemptNumber' | 'isCorrect' | 'selectedOptionId'>,
  ) {
    const { resultId, attemptNumber } = attempt;
    if (!attempt.isCorrect && attemptNumber < 3)
      return { kind: 'retry' as const, attemptsUsed: attemptNumber };

    const feedback = await this.feedback(manager, activity, attempt.isCorrect);
    const image = feedback.fileId
      ? await privateWebpQuery(manager, feedback.fileId, activity.professionalId)
        .addSelect('file.alternativeText', 'alternativeText')
        .getRawOne<{ alternativeText: string | null }>()
      : undefined;
    const correctOption = attempt.isCorrect
      ? await manager.getRepository(ActivityOptionEntity).findOneBy({ id: attempt.selectedOptionId, activityId: activity.id })
      : null;
    const earnsMedal = correctOption && activityEmotionKey(correctOption.label) === activityEmotionKey(activity.emotion);
    const medal = earnsMedal
      ? await this.medalResults(manager.getRepository(ActivityResultEntity), 'child.id', activity.childId)
        .andWhere('LOWER(TRIM(activity.emotion)) = LOWER(TRIM(:emotion))', { emotion: activity.emotion })
        .orderBy('result.completedAt', 'ASC').addOrderBy('result.id', 'ASC').limit(1)
        .getRawOne<{ id: string }>()
      : undefined;
    return {
      ...(earnsMedal && { emotion: activity.emotion, unlockedMedal: medal?.id === resultId }),
      kind: attempt.isCorrect ? 'reward' as const : 'support' as const,
      attemptsUsed: attemptNumber,
      message: feedback.message,
      imageAlt: image ? (image.alternativeText ?? '') : null,
      resultId,
    };
  }

  private completedResults(results: Repository<ActivityResult>, scope: 'child.id' | 'child.accountId', id: string) {
    return results.createQueryBuilder('result')
      .innerJoin(ActivityEntity.options.name, 'activity', 'activity.id = result.activityId')
      .innerJoin(ChildEntity.options.name, 'child', 'child.id = activity.childId')
      .innerJoin(ProfessionalEntity.options.name, 'professional', 'professional.id = child.professionalId')
      .select('result.id', 'id')
      .where(`${scope} = :scopeId`, { scopeId: id })
      .andWhere('child.archivedAt IS NULL AND professional.archivedAt IS NULL')
      .andWhere("activity.status = 'published' AND activity.archivedAt IS NULL")
      .andWhere("result.status = 'completed'");
  }

  private medalResults(results: Repository<ActivityResult>, scope: 'child.id' | 'child.accountId', id: string) {
    return this.completedResults(results, scope, id)
      .innerJoin(ActivityOptionEntity.options.name, 'correct', 'correct.activityId = activity.id AND correct.isCorrect = :correct', { correct: 1 })
      .andWhere('LOWER(TRIM(correct.label)) = LOWER(TRIM(activity.emotion))')
      .andWhere("result.outcome = 'correct'");
  }

  async medals(context: SessionContext, after: string | null) {
    const pageSize = 25;
    const results = this.source.getRepository(ActivityResultEntity);
    const ranked = this.medalResults(results, 'child.accountId', context.user.id)
      .addSelect('activity.id', 'activity_id')
      .addSelect('activity.emotion', 'emotion')
      .addSelect('LOWER(TRIM(activity.emotion))', 'emotion_key')
      .addSelect('ROW_NUMBER() OVER (PARTITION BY LOWER(TRIM(activity.emotion)) ORDER BY result.completedAt, result.id)', 'earned_rank');
    const query = results.manager.createQueryBuilder()
      .addCommonTableExpression(ranked, 'ranked_medals')
      .select('medal.id', 'id')
      .addSelect('medal.activity_id', 'activityId')
      .addSelect('medal.emotion', 'emotion')
      .from('ranked_medals', 'medal')
      .where('medal.earned_rank = 1')
      .orderBy('medal.emotion_key', 'ASC')
      .limit(pageSize + 1);
    if (after) {
      query.andWhere('medal.emotion_key > (SELECT cursor_medal.emotion_key FROM ranked_medals cursor_medal WHERE cursor_medal.id = :after AND cursor_medal.earned_rank = 1)', { after });
    }
    const rows = await query.getRawMany<{ id: string; activityId: string; emotion: string }>();
    const items = rows.slice(0, pageSize);
    return { items, nextCursor: rows.length > pageSize ? (items.at(-1)?.id ?? null) : null };
  }

  async history(context: SessionContext, after: string | null) {
    const pageSize = 25;
    const query = this.completedResults(this.source.getRepository(ActivityResultEntity), 'child.accountId', context.user.id)
      .addSelect('activity.id', 'activityId')
      .addSelect('activity.name', 'name')
      .addSelect('result.outcome', 'outcome')
      .addSelect('result.completedAt', 'completedAt')
      .orderBy('result.completedAt', 'DESC')
      .addOrderBy('result.id', 'DESC')
      .limit(pageSize + 1);
    if (after) {
      const anchor = query.subQuery().select('cutoff.completedAt')
        .from(ActivityResultEntity, 'cutoff')
        .innerJoin(ActivityEntity.options.name, 'cutoffActivity', 'cutoffActivity.id = cutoff.activityId')
        .where('cutoff.id = :after AND cutoffActivity.childId = child.id');
      query.andWhere(`(result.completedAt, result.id) < (${anchor.getQuery()}, :after)`, { after });
    }
    const rows = await query.getRawMany<{
      id: string; activityId: string; name: string;
      outcome: 'correct' | 'attempts_exhausted'; completedAt: Date;
    }>();
    const items = rows.slice(0, pageSize);
    return { items, nextCursor: rows.length > pageSize ? (items.at(-1)?.id ?? null) : null };
  }

  async readFeedback(context: SessionContext, activityId: string, resultId: string) {
    return this.source.transaction(async (manager) => {
      const { activity, result } = await this.lockOpenActivity(manager, context, activityId, resultId);
      if (result.status !== 'completed' || result.outcome !== 'correct') throw new NotFoundException();
      const attempt = await manager.getRepository(ActivityAttemptEntity).findOneBy({ resultId, isCorrect: true });
      if (!attempt) throw new NotFoundException();
      return this.attemptView(manager, activity, attempt);
    });
  }

  async readFeedbackImage(context: SessionContext, activityId: string, resultId: string) {
    return this.source.transaction(async (manager) => {
      const { activity, result } = await this.lockOpenActivity(manager, context, activityId, resultId);
      if (result.status !== 'completed' || !result.outcome) throw new NotFoundException();
      const { fileId } = await this.feedback(manager, activity, result.outcome === 'correct');
      if (!fileId) throw new NotFoundException();
      const image = await privateWebpQuery(manager, fileId, activity.professionalId)
        .addSelect('image.bytes', 'bytes')
        .getRawOne<{ bytes: Buffer }>();
      if (!Buffer.isBuffer(image?.bytes)) throw new NotFoundException();
      return image.bytes;
    });
  }

  private async feedback(manager: EntityManager, activity: Activity, correct: boolean) {
    if (!correct) return {
      fileId: activity.supportImageFileId,
      message: activity.supportMessage?.trim() ||
        'Cada descoberta tem seu tempo. Vamos continuar aprendendo juntos?',
    };
    const reward = await manager.getRepository(RewardEntity)
      .findOneBy({ activityId: activity.id, professionalId: activity.professionalId });
    return {
      fileId: reward?.imageFileId ?? null,
      message: reward?.message ?? 'Parabéns pela sua descoberta!',
    };
  }

  private async lockOpenActivity(
    manager: EntityManager, context: SessionContext, activityId: string, resultId?: string,
  ) {
    const accountId = context.user.id;
    const ownerId = await childOwnerAccountId(manager, accountId);
    if (!ownerId) throw new UnauthorizedException();
    const accounts = await lockAccounts(manager, [accountId, ownerId]);
    const account = accounts.get(accountId);
    if (account?.role !== 'child' || account.status !== 'active' || !account.passwordHash)
      throw new UnauthorizedException();
    const child = await activeChildProfile(manager, accountId, accounts.get(ownerId));
    if (!child) throw new UnauthorizedException();
    const session = await manager.getRepository(AuthSessionEntity).findOne({
      where: { id: context.id, accountId },
      lock: { mode: 'pessimistic_write' },
    });
    const now = await databaseNow(manager);
    if (!session || session.revokedAt !== null || session.expiresAt <= now || session.idleExpiresAt <= now)
      throw new UnauthorizedException();

    const activity = await manager.getRepository(ActivityEntity).findOne({
      where: { id: activityId, childId: child.id, professionalId: child.professionalId, status: 'published' },
      lock: { mode: 'pessimistic_write' },
    });
    if (!activity || activity.archivedAt !== null) throw new NotFoundException();
    const result = await manager.getRepository(ActivityResultEntity).findOne({
      where: resultId
        ? { id: resultId, activityId: activity.id, professionalId: child.professionalId }
        : { openActivityId: activity.id, professionalId: child.professionalId },
      lock: { mode: 'pessimistic_write' },
    });
    if (!result) throw new NotFoundException();
    return { activity, result, now };
  }
}
