import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';
import { v4 as uuidv4 } from 'uuid';
import {
  StorageProvider,
  UploadOptions,
  UploadResult,
  DeleteResult,
} from '../interfaces/storage-provider.interface';

/**
 * AWS S3 Storage Provider
 */
@Injectable()
export class S3Provider implements StorageProvider {
  readonly providerName = 's3';
  private readonly logger = new Logger(S3Provider.name);
  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly region: string;

  constructor(private configService: ConfigService) {
    this.region = this.configService.get<string>('storage.s3.region');
    this.bucket = this.configService.get<string>('storage.s3.bucket');

    this.client = new S3Client({
      region: this.region,
      credentials: {
        accessKeyId: this.configService.get<string>('storage.s3.accessKeyId'),
        secretAccessKey: this.configService.get<string>('storage.s3.secretAccessKey'),
      },
    });
  }

  async upload(file: Express.Multer.File, options: UploadOptions = {}): Promise<UploadResult> {
    try {
      const folder = options.folder || 'uploads';
      const filename = options.filename || `${uuidv4()}-${file.originalname.replace(/\s+/g, '-')}`;
      const key = `${folder}/${filename}`;

      const upload = new Upload({
        client: this.client,
        params: {
          Bucket: this.bucket,
          Key: key,
          Body: file.buffer,
          ContentType: file.mimetype,
        },
      });

      await upload.done();

      const url = this.getUrl(key);
      this.logger.log(`Uploaded to S3: ${key}`);

      return {
        success: true,
        url,
        publicId: key,
        provider: this.providerName,
        mimeType: file.mimetype,
        sizeBytes: file.size,
      };
    } catch (err) {
      this.logger.error(`S3 upload error: ${err.message}`);

      return { success: false, provider: this.providerName, error: err.message };
    }
  }

  async delete(publicId: string): Promise<DeleteResult> {
    try {
      await this.client.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: publicId }));
      this.logger.log(`Deleted from S3: ${publicId}`);

      return { success: true, provider: this.providerName };
    } catch (err) {
      this.logger.error(`S3 delete error: ${err.message}`);

      return { success: false, provider: this.providerName, error: err.message };
    }
  }

  getUrl(publicId: string): string {
    return `https://${this.bucket}.s3.${this.region}.amazonaws.com/${publicId}`;
  }
}
