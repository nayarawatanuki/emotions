import { ActivityReportController } from './controllers/activity-report.controller.js';
import { ActivityReportService } from './services/activity-report.service.js';
import { ChildActivityService } from './services/child-activity.service.js';
import type { DynamicModule } from '@nestjs/common';
import { DATABASE_IMAGE_STORAGE } from '../../config/image-storage-environment.js';
import { ActivityUploadService } from './services/activity-upload.service.js';
import { Module } from '@nestjs/common';
import { ActivitiesController, ChildActivitiesController } from './controllers/activities.controller.js';
import { ActivitiesService } from './services/activities.service.js';

@Module({
  controllers: [ActivitiesController, ChildActivitiesController, ActivityReportController],
  providers: [ActivitiesService, ActivityUploadService, ChildActivityService, ActivityReportService],
})
export class ActivitiesModule {
  static register(databaseImages: boolean): DynamicModule {
    return {
      module: ActivitiesModule,
      providers: [{ provide: DATABASE_IMAGE_STORAGE, useValue: databaseImages }],
    };
  }
}
