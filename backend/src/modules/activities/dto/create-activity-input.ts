import { BadRequestException } from '@nestjs/common';

function text(value: FormDataEntryValue | null, maxLength: number, multiline = false): string {
  if (typeof value !== 'string') throw new BadRequestException();
  const normalized = value.normalize('NFC').trim();
  const withoutLineBreaks = multiline ? normalized.replaceAll(/\r?\n/gu, '') : normalized;
  if (
    !normalized ||
    normalized.length > maxLength ||
    /[\p{Cc}\p{Cs}]/u.test(withoutLineBreaks)
  ) throw new BadRequestException();
  return normalized;
}

export function activityEmotionKey(value: string) {
  return value.normalize('NFC').trim().toLocaleLowerCase('pt-BR');
}

function file(value: FormDataEntryValue | null): File {
  if (!(value instanceof File) || value.size === 0)
    throw new BadRequestException();
  return value;
}

export function parseCreateActivityInput(form: FormData) {
  const fields = [
    'operationId', 'name', 'emotion', 'option1', 'option2', 'option3', 'correctPosition',
    'image', 'imageAlt', 'rewardImage', 'rewardImageAlt', 'rewardMessage',
  ];
  const keys = [...form.keys()];
  if (keys.length !== fields.length || fields.some((key) => form.getAll(key).length !== 1))
    throw new BadRequestException();

  const options = ['option1', 'option2', 'option3'].map((key) =>
    text(form.get(key), 255),
  );
  const emotion = text(form.get('emotion'), 255);
  const correctPosition = form.get('correctPosition');
  if (
    (correctPosition !== '1' && correctPosition !== '2' && correctPosition !== '3') ||
    new Set(options.map(activityEmotionKey)).size !== 3 ||
    activityEmotionKey(options[Number(correctPosition) - 1]!) !== activityEmotionKey(emotion)
  ) throw new BadRequestException();

  const operationId = form.get('operationId');
  if (typeof operationId !== 'string' ||
    !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/iu.test(operationId))
    throw new BadRequestException();

  return {
    operationId: operationId.toLowerCase(),
    name: text(form.get('name'), 255),
    emotion,
    options,
    correctPosition: Number(correctPosition),
    rewardMessage: text(form.get('rewardMessage'), 1000, true),
    image: file(form.get('image')),
    imageAlt: text(form.get('imageAlt'), 255),
    rewardImage: file(form.get('rewardImage')),
    rewardImageAlt: text(form.get('rewardImageAlt'), 255),
  };
}

export type CreateActivityInput = ReturnType<typeof parseCreateActivityInput>;
