import { Injectable, Logger, Inject } from '@nestjs/common';
import {
  STORAGE_PROVIDER,
  IStorageProvider,
  UploadOptions,
  UploadResult,
  DeleteResult,
} from '../core/interfaces/storage-provider.interface';


// _____________________________________________________________________________
// _______________________________ STORAGE SERVICE ______________________________


/**
 * StorageService
 *
 * Application layer service: orchestrates file storage operations.
 * Acts as a unified abstraction over external IStorageProvider implementations.
 */
@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);

  constructor(
    @Inject(STORAGE_PROVIDER)
    private readonly provider: IStorageProvider
  ) {
    this.logger.log(`Storage provider: ${this.provider.providerName}`);
  }


  /**
   * upload
   *
   * Uploads a file to the configured storage provider.
   */
  upload(file: any, options?: UploadOptions): Promise<UploadResult> {
    return this.provider.upload(file, options);
  }


  /**
   * delete
   *
   * Removes a file from the storage provider using its public identifier.
   */
  delete(publicId: string): Promise<DeleteResult> {
    return this.provider.delete(publicId);
  }


  /**
   * getUrl
   *
   * Generates a publicly accessible URL for a stored file.
   */
  getUrl(publicId: string): string {
    return this.provider.getUrl(publicId);
  }
}


// _____________________________ END - STORAGE SERVICE __________________________
// _____________________________________________________________________________
