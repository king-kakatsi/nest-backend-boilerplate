import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { StorageService } from './storage.service';
import { STORAGE_PROVIDER } from './interfaces/storage-provider.interface';
import { CloudinaryProvider } from './providers/cloudinary.provider';
import { S3Provider } from './providers/s3.provider';
// import { LocalProvider } from './providers/local.provider'; // future





// _____________________________________________________________________________
// _______________________________ STORAGE MODULE ______________________________


/**
 * StorageModule
 * 
 * Central module for managing file storage and media assets.
 * 
 * This module implements a strategy pattern that allows the application to 
 * swap between different storage backends (e.g., Cloudinary, AWS S3) 
 * via environment variables. It abstracts the complexities of different 
 * storage APIs behind a common interface, providing a streamlined 
 * StorageService for the rest of the system to consume.
 */
@Module({
  // ============== MODULE IMPORTS ==============
  imports: [
    ConfigModule,
  ],

  // ============== PROVIDERS ==============
  providers: [
    // ---------- Dynamic Storage Provider ----------
    {
      provide: STORAGE_PROVIDER,
      useFactory: (configService: ConfigService) => {
        const provider = configService.get<string>('storage.provider');

        switch (provider) {
          case 'cloudinary':
            return new CloudinaryProvider(configService);

          case 's3':
            return new S3Provider(configService);

          default:
            throw new Error(
              `Unknown storage provider: "${provider}". Check STORAGE_PROVIDER in .env`,
            );
        }
      },
      inject: [ConfigService],
    },

    // ---------- Core Storage Service ----------
    StorageService,
  ],

  // ============== EXPORTS ==============
  exports: [
    StorageService,
  ],
})
export class StorageModule {}


// _____________________________ END - STORAGE MODULE __________________________
// _____________________________________________________________________________
