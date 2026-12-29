import { Controller, HttpCode, Param, Post } from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/decorators';
import { PrescriptionsService } from './prescriptions.service';

@Controller('prescriptions')
export class PrescriptionsController {
  constructor(private readonly prescriptions: PrescriptionsService) {}

  @Post(':id/refill')
  @HttpCode(200)
  refill(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.prescriptions.requestRefill(user, id);
  }
}
