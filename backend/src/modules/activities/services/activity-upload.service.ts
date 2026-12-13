import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  PayloadTooLargeException,
  UnsupportedMediaTypeException,
} from '@nestjs/common';
import express from 'express';
import type { Request } from 'express';
import { RateLimitException } from '../../../common/exceptions/rate-limit.exception.js';
import { DATABASE_IMAGE_STORAGE } from '../../../config/image-storage-environment.js';
import type { SessionContext } from '../../auth/auth.types.js';
import { imagePolicy, uploadImageMediaTypes } from '../../files/services/image-policy.js';
import { ImageProcessingError } from '../../files/services/image-processing-error.js';
import { imageProcessor } from '../../files/services/image-processor.service.js';
import { parseCreateActivityInput } from '../dto/create-activity-input.js';
import { ActivitiesService } from './activities.service.js';

const mediaType = 'multipart/form-data';
const readBody = express.raw({
  type: mediaType,
  limit: 2 * imagePolicy.maxInputBytes + 16 * 1024,
  inflate: false,
});

async function readForm(request: Request): Promise<FormData> {
  const contentType = request.get('content-type');
  if (!contentType) throw new UnsupportedMediaTypeException();
  const deadline = setTimeout(() => request.destroy(), 15_000);
  try {
    await new Promise<void>((resolve, reject) => {
      readBody(request, request.res!, (error?: unknown) => {
        if (error) reject(error);
        else resolve();
      });
    });
  } finally {
    clearTimeout(deadline);
  }
  const body: unknown = request.body;
  if (!Buffer.isBuffer(body)) throw new BadRequestException();
  try {
    return await new Response(new Uint8Array(body), {
      headers: { 'Content-Type': contentType },
    }).formData();
  } catch {
    throw new BadRequestException();
  }
}

async function normalize(file: File) {
  if (file.size > imagePolicy.maxInputBytes) throw new PayloadTooLargeException();
  if (!uploadImageMediaTypes.includes(file.type))
    throw new UnsupportedMediaTypeException();
  try {
    return await imageProcessor.normalize(Buffer.from(await file.arrayBuffer()));
  } catch (error) {
    if (!(error instanceof ImageProcessingError)) throw error;
    switch (error.code) {
      case 'invalid_image': throw new BadRequestException();
      case 'unsupported_image': throw new UnsupportedMediaTypeException();
      case 'image_too_large': throw new PayloadTooLargeException();
      case 'image_capacity': throw new RateLimitException(5);
      default: throw error;
    }
  }
}

@Injectable()
export class ActivityUploadService {
  private active = 0;

  constructor(
    @Inject(ActivitiesService) private readonly activities: ActivitiesService,
    @Inject(DATABASE_IMAGE_STORAGE) private readonly databaseImages: boolean,
  ) {}

  async create(context: SessionContext, childId: string, request: Request) {
    if (!this.databaseImages) throw new NotFoundException();
    if (this.active >= imagePolicy.maxConcurrent) throw new RateLimitException(5);
    this.active++;
    try {
      await this.activities.requireActiveChild(context, childId);
      const input = parseCreateActivityInput(await readForm(request));
      const image = await normalize(input.image);
      const rewardImage = await normalize(input.rewardImage);
      return await this.activities.create(context, childId, input, image, rewardImage);
    } finally {
      this.active--;
    }
  }
}
