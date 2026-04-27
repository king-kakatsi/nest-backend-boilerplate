


// _____________________________________________________________________________
// ________________________ STORAGE PROVIDER INTERFACE _________________________


/**
 * STORAGE_PROVIDER
 *
 * Injection token used to bind a concrete storage provider (Cloudinary, S3).
 */
export const STORAGE_PROVIDER = Symbol('IStorageProvider');


/**
 * UploadOptions
 *
 * Configuration for a file upload attempt.
 */
export interface UploadOptions {
  folder?: string;
  publicId?: string;
  overwrite?: boolean;
  resourceType?: 'auto' | 'image' | 'video' | 'raw';
}


/**
 * UploadResult
 *
 * Detailed outcome of a successful file upload.
 */
export interface UploadResult {
  url: string;
  publicId: string;
  originalName: string;
  format?: string;
  bytes?: number;
}


/**
 * DeleteResult
 *
 * Outcome of a file deletion attempt.
 */
export interface DeleteResult {
  success: boolean;
  message?: string;
}


/**
 * IStorageProvider
 *
 * Port (interface) for external storage services.
 * Allows the application to swap between cloud and local storage easily.
 */
export interface IStorageProvider {
  readonly providerName: string;
  upload(file: any, options?: UploadOptions): Promise<UploadResult>;
  delete(publicId: string): Promise<DeleteResult>;
  getUrl(publicId: string): string;
}


// ______________________ END - STORAGE PROVIDER INTERFACE _____________________
// _____________________________________________________________________________
