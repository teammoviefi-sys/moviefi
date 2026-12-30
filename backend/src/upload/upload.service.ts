import {
  BadRequestException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import {
  DeleteObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { randomUUID } from 'node:crypto';

const MAX_UPLOAD_BYTES = 100 * 1024 * 1024;

@Injectable()
export class UploadService {
  private readonly logger = new Logger(UploadService.name);
  private readonly storage: S3Client;
  private readonly presigner: S3Client;

  constructor() {
    const endpoint = process.env.MINIO_ENDPOINT;
    const publicEndpoint = process.env.MINIO_PUBLIC_ENDPOINT || endpoint;
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
    const options = {
      region: process.env.AWS_S3_REGION || 'us-east-1',
      forcePathStyle: Boolean(endpoint),
      credentials:
        accessKeyId && secretAccessKey
          ? { accessKeyId, secretAccessKey }
          : undefined,
    };

    this.storage = new S3Client({ ...options, endpoint });
    this.presigner =
      publicEndpoint === endpoint
        ? this.storage
        : new S3Client({ ...options, endpoint: publicEndpoint });
  }

  async generateSignedUploadUrl(
    fileName: string,
    fileType: string,
    fileSize: number,
    userId: string,
  ): Promise<{ uploadUrl: string; fileKey: string }> {
    if (
      !fileName ||
      !fileType ||
      !Number.isSafeInteger(fileSize) ||
      fileSize <= 0
    ) {
      throw new BadRequestException(
        'fileName, fileType, and a positive fileSize are required',
      );
    }
    if (fileSize > MAX_UPLOAD_BYTES) {
      throw new BadRequestException('File size exceeds 100MB limit');
    }
    if (!/^(audio|image)\//i.test(fileType)) {
      throw new BadRequestException(
        'Only audio and image uploads are supported',
      );
    }

    const safeUserId = this.safeUserId(userId);
    const safeFileName =
      fileName
        .replace(/\\/g, '/')
        .split('/')
        .pop()!
        .replace(/[^A-Za-z0-9._-]/g, '_')
        .slice(0, 120) || 'upload';
    const fileKey = `uploads/${safeUserId}/${randomUUID()}-${safeFileName}`;
    const uploadUrl = await getSignedUrl(
      this.presigner,
      new PutObjectCommand({
        Bucket: this.getBucket(),
        Key: fileKey,
        ContentType: fileType,
        ContentLength: fileSize,
      }),
      {
        expiresIn: 3600,
        signableHeaders: new Set(['content-type', 'content-length']),
      },
    );

    this.logger.log(
      `Created a signed upload URL for ${fileKey} (${fileSize} bytes)`,
    );
    return { uploadUrl, fileKey };
  }

  async verifyUpload(
    fileKey: string,
    userId: string,
    expectedSize: number,
  ): Promise<boolean> {
    const prefix = `uploads/${this.safeUserId(userId)}/`;
    if (!fileKey || !fileKey.startsWith(prefix) || fileKey.includes('..')) {
      throw new BadRequestException('fileKey is invalid for this user');
    }

    try {
      const head = await this.storage.send(
        new HeadObjectCommand({ Bucket: this.getBucket(), Key: fileKey }),
      );
      if (head.ContentLength !== expectedSize) {
        await this.storage.send(
          new DeleteObjectCommand({ Bucket: this.getBucket(), Key: fileKey }),
        );
        return false;
      }
      return true;
    } catch (error) {
      const status = (error as { $metadata?: { httpStatusCode?: number } })
        .$metadata?.httpStatusCode;
      const name = (error as { name?: string }).name;
      if (status === 404 || name === 'NotFound' || name === 'NoSuchKey') {
        return false;
      }
      this.logger.error(
        'Could not verify the uploaded object',
        (error as { name?: string }).name || 'unknown error',
      );
      throw new ServiceUnavailableException(
        'Could not verify the uploaded file',
      );
    }
  }

  getObjectUri(fileKey: string): string {
    return `s3://${this.getBucket()}/${fileKey}`;
  }

  private safeUserId(userId: string): string {
    const safeUserId = encodeURIComponent(userId || '');
    if (!safeUserId) {
      throw new BadRequestException('Authenticated user is required');
    }
    return safeUserId;
  }

  private getBucket(): string {
    const bucket = process.env.AWS_S3_BUCKET;
    if (!bucket) {
      throw new ServiceUnavailableException('File storage is not configured');
    }
    return bucket;
  }
}
