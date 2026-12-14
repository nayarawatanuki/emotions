import { parseRepeatActivityInput } from '../dto/repeat-activity-input.js';
import { parseAnswerActivityInput } from '../dto/answer-activity-input.js';
import { ChildActivityService } from '../services/child-activity.service.js';
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  Inject,
  Param,
  Patch,
  ParseUUIDPipe,
  Post,
  Query,
  Req,
  StreamableFile,
  UnauthorizedException,
} from '@nestjs/common';
import { parseUuidCursor } from '../../../common/validation/uuid-cursor.js';
import type { AuthenticatedRequest } from '../../auth/auth.types.js';
import { AllowedRoles, WriteMediaTypes } from '../../auth/decorators/access.decorator.js';
import { ActivityUploadService } from '../services/activity-upload.service.js';
import { ActivitiesService } from '../services/activities.service.js';

function requireEmptyBody(body: unknown) {
  if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).length)
    throw new BadRequestException();
}

@Controller('children/:childId/activities')
@AllowedRoles('professional')
export class ActivitiesController {
  constructor(
    @Inject(ActivitiesService) private readonly activities: ActivitiesService,
    @Inject(ActivityUploadService) private readonly uploads: ActivityUploadService,
  ) {}

  @Get()
  list(
    @Req() request: AuthenticatedRequest,
    @Param('childId', new ParseUUIDPipe({ version: '4' })) childId: string,
    @Query() query: unknown,
  ) {
    if (!request.auth) throw new UnauthorizedException();
    return this.activities.list(request.auth, childId, parseUuidCursor(query));
  }

  @Post()
  @WriteMediaTypes('multipart/form-data')
  create(
    @Req() request: AuthenticatedRequest,
    @Param('childId', new ParseUUIDPipe({ version: '4' })) childId: string,
  ) {
    if (!request.auth) throw new UnauthorizedException();
    return this.uploads.create(request.auth, childId, request);
  }
  @Patch(':activityId/publish')
  publish(
    @Req() request: AuthenticatedRequest,
    @Param('childId', new ParseUUIDPipe({ version: '4' })) childId: string,
    @Param('activityId', new ParseUUIDPipe({ version: '4' })) activityId: string,
    @Body() body: unknown,
  ) {
    if (!request.auth) throw new UnauthorizedException();
    requireEmptyBody(body);
    return this.activities.publish(request.auth, childId, activityId);
  }

  @Get(':activityId/results')
  history(
    @Req() request: AuthenticatedRequest,
    @Param('childId', new ParseUUIDPipe({ version: '4' })) childId: string,
    @Param('activityId', new ParseUUIDPipe({ version: '4' })) activityId: string,
    @Query() query: unknown,
  ) {
    if (!request.auth) throw new UnauthorizedException();
    return this.activities.history(request.auth, childId, activityId, parseUuidCursor(query));
  }

  @Post(':activityId/repetitions')
  @HttpCode(200)
  repeat(
    @Req() request: AuthenticatedRequest,
    @Param('childId', new ParseUUIDPipe({ version: '4' })) childId: string,
    @Param('activityId', new ParseUUIDPipe({ version: '4' })) activityId: string,
    @Body() body: unknown,
  ) {
    if (!request.auth) throw new UnauthorizedException();
    return this.activities.repeat(request.auth, childId, activityId, parseRepeatActivityInput(body));
  }
}

@Controller('child/activities')
@AllowedRoles('child')
export class ChildActivitiesController {
  constructor(
    @Inject(ActivitiesService) private readonly activities: ActivitiesService,
    @Inject(ChildActivityService) private readonly childActivity: ChildActivityService,
  ) {}

  @Get()
  list(@Req() request: AuthenticatedRequest, @Query() query: unknown) {
    if (!request.auth) throw new UnauthorizedException();
    return this.activities.listAvailable(request.auth, parseUuidCursor(query));
  }
  @Get('history')
  history(@Req() request: AuthenticatedRequest, @Query() query: unknown) {
    if (!request.auth) throw new UnauthorizedException();
    return this.childActivity.history(request.auth, parseUuidCursor(query));
  }

  @Get('medals')
  medals(@Req() request: AuthenticatedRequest, @Query() query: unknown) {
    if (!request.auth) throw new UnauthorizedException();
    return this.childActivity.medals(request.auth, parseUuidCursor(query));
  }

  @Get(':activityId/results/:resultId/reward')
  reward(
    @Req() request: AuthenticatedRequest,
    @Param('activityId', new ParseUUIDPipe({ version: '4' })) activityId: string,
    @Param('resultId', new ParseUUIDPipe({ version: '4' })) resultId: string,
  ) {
    if (!request.auth) throw new UnauthorizedException();
    return this.childActivity.readFeedback(request.auth, activityId, resultId);
  }

  @Post(':activityId/open')
  @HttpCode(200)
  open(
    @Req() request: AuthenticatedRequest,
    @Param('activityId', new ParseUUIDPipe({ version: '4' })) activityId: string,
    @Body() body: unknown,
  ) {
    if (!request.auth) throw new UnauthorizedException();
    requireEmptyBody(body);
    return this.childActivity.open(request.auth, activityId);
  }

  @Get(':activityId/image')
  @Header('Cross-Origin-Resource-Policy', 'same-origin')
  async image(
    @Req() request: AuthenticatedRequest,
    @Param('activityId', new ParseUUIDPipe({ version: '4' })) activityId: string,
  ) {
    if (!request.auth) throw new UnauthorizedException();
    const bytes = await this.childActivity.readImage(request.auth, activityId);
    return new StreamableFile(bytes, { type: 'image/webp' });
  }

  @Post(':activityId/answers')
  @HttpCode(200)
  answer(
    @Req() request: AuthenticatedRequest,
    @Param('activityId', new ParseUUIDPipe({ version: '4' })) activityId: string,
    @Body() body: unknown,
  ) {
    if (!request.auth) throw new UnauthorizedException();
    return this.childActivity.answer(request.auth, activityId, parseAnswerActivityInput(body));
  }

  @Get(':activityId/results/:resultId/feedback-image')
  @Header('Cross-Origin-Resource-Policy', 'same-origin')
  async feedbackImage(
    @Req() request: AuthenticatedRequest,
    @Param('activityId', new ParseUUIDPipe({ version: '4' })) activityId: string,
    @Param('resultId', new ParseUUIDPipe({ version: '4' })) resultId: string,
  ) {
    if (!request.auth) throw new UnauthorizedException();
    const bytes = await this.childActivity.readFeedbackImage(request.auth, activityId, resultId);
    return new StreamableFile(bytes, { type: 'image/webp' });
  }
}
