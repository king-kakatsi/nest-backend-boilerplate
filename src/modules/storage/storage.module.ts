import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';

// Application
import { StorageService }   from './application/storage.service';

// Domain (Core)
import { STORAGE_PROVIDER } from './core/interfaces/storage-provider.interface';

// Infrastructure (Adapters)
import { CloudinaryProvider } from './infrastructure/providers/cloudinary.provider';
import { S3Provider }         from './infrastructure/providers/s3.provider';


// _____________________________________________________________________________
// _______________________________ STORAGE MODULE ______________________________


/**
 * StorageModule
 *
 * Assembles the Clean Architecture layers for File Storage:
 *  - Core:           Defines injection port for Providers
 *  - Infrastructure: Implements external integrations (Cloudinary, S3)
 *  - Application:    Orchestrates storage operations via the unified StorageService
 */
@Module({
  // ============== MODULE IMPORTS ==============
  imports: [
    ConfigModule,
  ],

  // ============== PROVIDERS ==============
  providers: [
    // ---------- Dynamic Storage Provider (Infrastructure → Port) ----------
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
            throw new Error(`Unknown storage provider: "${provider}". Check STORAGE_PROVIDER in .env`);
        }
      },
      inject: [ConfigService],
    },

    // ---------- Core Storage Service (Application) ----------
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
