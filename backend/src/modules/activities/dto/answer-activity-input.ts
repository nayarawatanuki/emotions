import { BadRequestException } from '@nestjs/common';

const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/iu;

function isUuid(value: unknown): value is string {
  return typeof value === 'string' && uuid.test(value);
}

export function parseAnswerActivityInput(body: unknown) {
  if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).length !== 4 ||
    !('resultId' in body) || !isUuid(body.resultId) ||
    !('optionId' in body) || !isUuid(body.optionId) ||
    !('operationId' in body) || !isUuid(body.operationId) ||
    !('attempt' in body) || (body.attempt !== 1 && body.attempt !== 2 && body.attempt !== 3))
    throw new BadRequestException();
  return {
    resultId: body.resultId.toLowerCase(),
    optionId: body.optionId.toLowerCase(),
    operationId: body.operationId.toLowerCase(),
    attempt: body.attempt,
  };
}

export type AnswerActivityInput = ReturnType<typeof parseAnswerActivityInput>;
