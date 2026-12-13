import { ActivitiesModule } from './modules/activities/activities.module.js';
import { ChildrenModule } from './modules/children/children.module.js';
import { ProfessionalsModule } from './modules/professionals/professionals.module.js';
import { readAuthEnvironment } from './config/auth-environment.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { Module } from '@nestjs/common';
import type { DynamicModule } from '@nestjs/common';
import { readDatabaseEnvironment } from './config/database-environment.js';
import { DatabaseModule } from './database/database.module.js';
import {
  readImageStorageEnvironment,
  readDatabaseImageStorageEnabled,
} from './config/image-storage-environment.js';
import { FilesModule } from './modules/files/files.module.js';
import { HealthModule } from './modules/health/health.module.js';

@Module({
  imports: [HealthModule],
})
export class AppModule {
  static register(source: NodeJS.ProcessEnv): DynamicModule {
    const database = readDatabaseEnvironment(source);
    const imageStorage = readImageStorageEnvironment(source);
    const auth = readAuthEnvironment(source);
    const databaseImages = readDatabaseImageStorageEnabled(source);
    if (databaseImages && !auth)
      throw new Error('IMAGE_STORAGE_DATABASE exige autenticação habilitada.');
    const authentication = auth ? AuthModule.register(auth) : null;
    const files = imageStorage ? FilesModule.registerLocal(imageStorage) : null;
    return {
      module: AppModule,
      imports: [
        ...(!authentication && files ? [files] : []),
        ...(database ? [DatabaseModule.register(database)] : []),
        ...(authentication
          ? [
              authentication,
              ProfessionalsModule.register(authentication),
              ChildrenModule.register(files, databaseImages),
              ActivitiesModule.register(databaseImages),
            ]
          : []),
      ],
    };
  }
}
