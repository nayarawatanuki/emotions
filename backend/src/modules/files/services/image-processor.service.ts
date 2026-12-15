import sharp from 'sharp';
import { imagePolicy } from './image-policy.js';
import { ImageProcessingError } from './image-processing-error.js';

export interface NormalizedImage {
  readonly bytes: Buffer;
  readonly mediaType: 'image/webp';
  readonly width: number;
  readonly height: number;
}

type ImageFormat = 'jpeg' | 'png' | 'webp';

const pngSignature = 0x89504e47;
const pngSignatureTail = 0x0d0a1a0a;
const pngAnimationControl = 0x6163544c;
const pngEnd = 0x49454e44;
const riffSignature = 0x52494646;
const webpSignature = 0x57454250;

function inputFormat(bytes: Buffer): ImageFormat {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const size = view.byteLength;

  if (size >= 3 && view.getUint16(0) === 0xffd8 && view.getUint8(2) === 0xff)
    return 'jpeg';

  if (
    size >= 8 &&
    view.getUint32(0) === pngSignature &&
    view.getUint32(4) === pngSignatureTail
  ) {
    let offset = 8;
    while (offset + 12 <= size) {
      const length = view.getUint32(offset);
      if (length > size - offset - 12)
        throw new ImageProcessingError('invalid_image');
      const chunk = view.getUint32(offset + 4);
      if (chunk === pngAnimationControl)
        throw new ImageProcessingError('unsupported_image');
      if (chunk === pngEnd) return 'png';
      offset += length + 12;
    }
    throw new ImageProcessingError('invalid_image');
  }

  if (
    size >= 12 &&
    view.getUint32(0) === riffSignature &&
    view.getUint32(8) === webpSignature
  )
    return 'webp';

  throw new ImageProcessingError('unsupported_image');
}

export class ImageProcessorService {
  private active = 0;

  async normalize(bytes: unknown): Promise<NormalizedImage> {
    if (!(bytes instanceof Buffer) || bytes.byteLength === 0)
      throw new ImageProcessingError('invalid_image');
    if (bytes.byteLength > imagePolicy.maxInputBytes)
      throw new ImageProcessingError('image_too_large');
    if (this.active >= imagePolicy.maxConcurrent)
      throw new ImageProcessingError('image_capacity');
    this.active++;
    let pipeline: ReturnType<typeof sharp> | undefined;
    try {
      const format = inputFormat(bytes);
      pipeline = sharp(bytes, {
        failOn: 'warning',
        limitInputPixels: imagePolicy.maxInputPixels,
        sequentialRead: true,
      }).timeout({ seconds: imagePolicy.timeoutSeconds });
      const metadata = await pipeline.metadata();
      if (
        metadata.format !== format ||
        (metadata.pages ?? 1) !== 1 ||
        metadata.loop !== undefined ||
        metadata.delay !== undefined
      )
        throw new ImageProcessingError('unsupported_image');
      if (!metadata.width || !metadata.height)
        throw new ImageProcessingError('invalid_image');
      if (
        metadata.width > imagePolicy.maxInputSide ||
        metadata.height > imagePolicy.maxInputSide ||
        metadata.width * metadata.height > imagePolicy.maxInputPixels
      )
        throw new ImageProcessingError('image_too_large');
      const { data, info } = await pipeline
        .rotate()
        .resize({
          width: imagePolicy.maxOutputSide,
          height: imagePolicy.maxOutputSide,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ lossless: true, effort: 4 })
        .toBuffer({ resolveWithObject: true });
      if (data.length > imagePolicy.maxOutputBytes)
        throw new ImageProcessingError('image_too_large');
      return {
        bytes: data,
        mediaType: 'image/webp',
        width: info.width,
        height: info.height,
      };
    } catch (error) {
      if (error instanceof ImageProcessingError) throw error;
      throw new ImageProcessingError('invalid_image');
    } finally {
      pipeline?.destroy();
      this.active--;
    }
  }
}

export const imageProcessor = new ImageProcessorService();
