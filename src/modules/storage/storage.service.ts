import { Injectable, Logger, Inject } from '@nestjs/common';
import {
  STORAGE_PROVIDER,
  StorageProvider,
  UploadOptions,
  UploadResult,
  DeleteResult,
} from './interfaces/storage-provider.interface';





// _____________________________________________________________________________
// _______________________________ STORAGE SERVICE ______________________________


/**
 * StorageService
 * 
 * Service responsible for managing file storage operations across the application.
 * 
 * It provides a unified abstraction layer over various storage providers 
 * (e.g., Cloudinary, Local Storage), allowing for transparent file uploads, 
 * deletions, and URL generation. This ensures that feature modules can 
 * interact with storage capabilities without being tied to a specific 
 * cloud vendor or infrastructure detail.
 */
@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);


  constructor(@Inject(STORAGE_PROVIDER) private readonly provider: StorageProvider) {
    this.logger.log(`Storage provider: ${this.provider.providerName}`);
  }


  /**
   * upload
   * 
   * Uploads a file to the configured storage provider.
   * 
   * @param {Express.Multer.File} file The file object to upload
   * @param {UploadOptions} options Optional configuration for the upload
   * @returns {Promise<UploadResult>} Details of the uploaded file
   */
  upload(file: Express.Multer.File, options?: UploadOptions): Promise<UploadResult> {
    return this.provider.upload(file, options);
  }


  /**
   * delete
   * 
   * Removes a file from the storage provider using its public identifier.
   * 
   * @param {string} publicId The unique identifier of the file to delete
   * @returns {Promise<DeleteResult>} Result of the deletion operation
   */
  delete(publicId: string): Promise<DeleteResult> {
    return this.provider.delete(publicId);
  }


  /**
   * getUrl
   * 
   * Generates a publicly accessible URL for a stored file.
   * 
   * @param {string} publicId The unique identifier of the file
   * @returns {string} The full destination URL
   */
  getUrl(publicId: string): string {
    return this.provider.getUrl(publicId);
  }
}


// _____________________________ END - STORAGE SERVICE __________________________
// _____________________________________________________________________________
