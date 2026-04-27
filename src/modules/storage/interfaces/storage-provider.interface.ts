/**
 * StorageProvider Interface
 *
 * Every storage provider (Cloudinary, S3, Local, etc.) must implement this interface.
 * StorageService only knows this contract, not specific implementations.
 *
 * To add a new provider:
 *   1. Create `src/modules/storage/providers/<name>.provider.ts`
 *   2. Implement StorageProvider
 *   3. Register it in storage.module.ts
 *   4. Set STORAGE_PROVIDER=<name> in .env
 */
export interface UploadOptions {
  /** Destination folder / prefix in the bucket */
  folder?: string;

  /** Override the generated filename */
  filename?: string;

  /** Allowed MIME types (e.g. ['image/jpeg', 'image/png']) */
  allowedTypes?: string[];

  /** Max file size in bytes */
  maxSizeBytes?: number;

  /** Extra provider-specific options */
  extra?: Record<string, unknown>;
}

export interface UploadResult {
  success: boolean;
  url?: string;
  publicId?: string;
  provider: string;
  mimeType?: string;
  sizeBytes?: number;
  error?: string;
}

export interface DeleteResult {
  success: boolean;
  provider: string;
  error?: string;
}

export interface StorageProvider {
  readonly providerName: string;

  upload(file: Express.Multer.File, options?: UploadOptions): Promise<UploadResult>;

  delete(publicId: string): Promise<DeleteResult>;

  getUrl(publicId: string): string;
}

export const STORAGE_PROVIDER = 'STORAGE_PROVIDER';
