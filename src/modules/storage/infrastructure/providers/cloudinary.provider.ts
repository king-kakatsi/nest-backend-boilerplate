import { Injectable, Logger } from '@nestjs/common';
import { ConfigService }     from '@nestjs/config';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import { Readable }         from 'stream';
import {
  IStorageProvider,
  UploadOptions,
  UploadResult,
  DeleteResult,
} from '../../core/interfaces/storage-provider.interface';

// _____________________________________________________________________________
// _________________________ CLOUDINARY STORAGE PROVIDER _______________________


/**
 * CloudinaryProvider
 *
 * Infrastructure adapter: implements IStorageProvider using the Cloudinary SDK.
 */
@Injectable()
export class CloudinaryProvider implements IStorageProvider {
  readonly providerName = 'cloudinary';
  private readonly logger = new Logger(CloudinaryProvider.name);

  constructor(private configService: ConfigService) {
    cloudinary.config({
      cloud_name: this.configService.get<string>('storage.cloudinary.cloudName'),
      api_key:    this.configService.get<string>('storage.cloudinary.apiKey'),
      api_secret: this.configService.get<string>('storage.cloudinary.apiSecret'),
    });
  }

  async upload(file: any, options: UploadOptions = {}): Promise<UploadResult> {
    try {
      const result = await this.uploadStream(file.buffer, {
        folder:        options.folder || 'uploads',
        public_id:     options.publicId,
        resource_type: options.resourceType || 'auto',
        overwrite:     options.overwrite,
      });

      this.logger.log(`Uploaded to Cloudinary: ${result.public_id}`);

      return {
        url:          result.secure_url,
        publicId:     result.public_id,
        originalName: file.originalname,
        format:       result.format,
        bytes:        result.bytes,
      };
    } catch (err) {
      this.logger.error(`Cloudinary upload error: ${err.message}`);
      throw err;
    }
  }

  async delete(publicId: string): Promise<DeleteResult> {
    try {
      const result = await cloudinary.uploader.destroy(publicId);
      this.logger.log(`Deleted from Cloudinary: ${publicId}`);

      return { success: result.result === 'ok' };
    } catch (err) {
      this.logger.error(`Cloudinary delete error: ${err.message}`);
      return { success: false, message: err.message };
    }
  }

  getUrl(publicId: string): string {
    return cloudinary.url(publicId, { secure: true });
  }

  private uploadStream(
    buffer: Buffer,
    options: Record<string, any>,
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
