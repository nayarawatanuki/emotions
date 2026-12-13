import {
  Controller, Get, Header, Inject, NotFoundException, Param,
  ParseUUIDPipe, Req, StreamableFile, UnauthorizedException,
} from '@nestjs/common';
import type { AuthenticatedRequest } from '../../auth/auth.types.js';
import { AllowedRoles } from '../../auth/decorators/access.decorator.js';
import { ActivityReportService } from '../services/activity-report.service.js';

@Controller('children/:childId/activities/:activityId/results/:resultId/report')
@AllowedRoles('professional')
export class ActivityReportController {
  constructor(@Inject(ActivityReportService) private readonly reports: ActivityReportService) {}

  @Get()
  read(
    @Req() request: AuthenticatedRequest,
    @Param('childId', new ParseUUIDPipe({ version: '4' })) childId: string,
    @Param('activityId', new ParseUUIDPipe({ version: '4' })) activityId: string,
    @Param('resultId', new ParseUUIDPipe({ version: '4' })) resultId: string,
  ) {
    if (!request.auth) throw new UnauthorizedException();
    return this.reports.read(request.auth, { childId, activityId, resultId });
  }

  @Get('images/:kind')
  @Header('Cross-Origin-Resource-Policy', 'same-origin')
  async image(
    @Req() request: AuthenticatedRequest,
    @Param('childId', new ParseUUIDPipe({ version: '4' })) childId: string,
    @Param('activityId', new ParseUUIDPipe({ version: '4' })) activityId: string,
    @Param('resultId', new ParseUUIDPipe({ version: '4' })) resultId: string,
    @Param('kind') kind: string,
  ) {
    if (!request.auth) throw new UnauthorizedException();
    if (kind !== 'activity' && kind !== 'reward') throw new NotFoundException();
    const image = await this.reports.readImage(request.auth, { childId, activityId, resultId }, kind);
    return new StreamableFile(image, { type: 'image/webp' });
  }
}
