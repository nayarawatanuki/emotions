import { BadRequestException } from '@nestjs/common';

const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/iu;

export function parseRepeatActivityInput(body: unknown) {
  if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).length !== 2 ||
    !('resultId' in body) || typeof body.resultId !== 'string' || !uuid.test(body.resultId) ||
    !('operationId' in body) || typeof body.operationId !== 'string' || !uuid.test(body.operationId))
    throw new BadRequestException();
  return { resultId: body.resultId.toLowerCase(), operationId: body.operationId.toLowerCase() };
}
