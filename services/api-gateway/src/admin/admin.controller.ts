import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types';
import { CurrentUser, Roles } from '../auth/decorators';
import { AdminService } from './admin.service';
import { UpdateApplicationDto, UpdateProviderStatusDto } from './dto/admin.dto';

@Roles('admin')
@Controller('admin')
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get('overview')
  overview() {
    return this.admin.overview();
  }

  @Get('applications')
  applications() {
    return this.admin.applications();
  }

  @Patch('applications/:id')
  decide(
    @CurrentUser() actor: AuthUser,
    @Param('id') id: string,
    @Body() dto: UpdateApplicationDto,
  ) {
    return this.admin.decideApplication(actor, id, dto.status, dto.note);
  }

  @Get('providers')
  providers() {
    return this.admin.providers();
  }

  @Patch('providers/:id')
  setProviderStatus(
    @CurrentUser() actor: AuthUser,
    @Param('id') id: string,
    @Body() dto: UpdateProviderStatusDto,
  ) {
    return this.admin.setProviderStatus(actor, id, dto.status);
  }

  @Get('patients')
  patients() {
    return this.admin.patients();
  }

  @Get('transactions')
  transactions() {
    return this.admin.transactions();
  }

  @Patch('transactions/:id/review')
  review(@CurrentUser() actor: AuthUser, @Param('id') id: string) {
    return this.admin.reviewTransaction(actor, id);
  }

  @Get('audit')
  audit() {
    return this.admin.auditLog();
  }

  @Get('notifications')
  notifications() {
    return this.admin.notifications();
  }

  @Patch('notifications/:id/read')
  markRead(@Param('id') id: string) {
    return this.admin.markNotificationRead(id);
  }

  @Post('notifications/read-all')
  @HttpCode(200)
  markAllRead() {
    return this.admin.markAllNotificationsRead();
  }

  @Get('team')
  team() {
    return this.admin.team();
  }
}
