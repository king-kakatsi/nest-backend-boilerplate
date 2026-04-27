import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import { Readable } from 'stream';
import {
  StorageProvider,
  UploadOptions,
  UploadResult,
  DeleteResult,
} from '../interfaces/storage-provider.interface';

/**
 * Cloudinary Storage Provider — https://cloudinary.com/documentation/node_integration
 * Config: STORAGE_PROVIDER=cloudinary, CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET
 */
@Injectable()
export class CloudinaryProvider implements StorageProvider {
  readonly providerName = 'cloudinary';
  private readonly logger = new Logger(CloudinaryProvider.name);

  constructor(private configService: ConfigService) {
    cloudinary.config({
      cloud_name: this.configService.get<string>('storage.cloudinary.cloudName'),
      api_key: this.configService.get<string>('storage.cloudinary.apiKey'),
      api_secret: this.configService.get<string>('storage.cloudinary.apiSecret'),
    });
  }

  async upload(file: Express.Multer.File, options: UploadOptions = {}): Promise<UploadResult> {
    try {
      const result = await this.uploadStream(file.buffer, {
        folder: options.folder || 'uploads',
        public_id: options.filename,
        resource_type: 'auto',
        ...options.extra,
      });

      this.logger.log(`Uploaded to Cloudinary: ${result.public_id}`);

      return {
        success: true,
        url: result.secure_url,
        publicId: result.public_id,
        provider: this.providerName,
        mimeType: file.mimetype,
        sizeBytes: result.bytes,
      };
    } catch (err) {
      this.logger.error(`Cloudinary upload error: ${err.message}`);

      return { success: false, provider: this.providerName, error: err.message };
    }
  }

  async delete(publicId: string): Promise<DeleteResult> {
    try {
      await cloudinary.uploader.destroy(publicId);
      this.logger.log(`Deleted from Cloudinary: ${publicId}`);

      return { success: true, provider: this.providerName };
    } catch (err) {
      this.logger.error(`Cloudinary delete error: ${err.message}`);

      return { success: false, provider: this.providerName, error: err.message };
    }
  }

  getUrl(publicId: string): string {
    return cloudinary.url(publicId, { secure: true });
  }

  // ── Private helpers ────────────────────────────────────────────────────────

  private uploadStream(
    buffer: Buffer,
    options: Record<string, unknown>,
  ): Promise<UploadApiResponse> {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(options, (error, result) => {
        if (error) return reject(error);

        resolve(result);
      });

      Readable.from(buffer).pipe(uploadStream);
    });
  }
}
