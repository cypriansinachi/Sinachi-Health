import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/decorators';
import { AppointmentsService } from './appointments.service';
import {
  BoardModeQuery,
  CancelAppointmentDto,
  CreateAppointmentDto,
  RescheduleAppointmentDto,
} from './dto/appointment.dto';

@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointments: AppointmentsService) {}

  @Get()
  list(@CurrentUser() user: AuthUser, @Query() query: BoardModeQuery) {
    return this.appointments.list(user, query.mode);
  }

  @Get('bookable')
  bookable(@CurrentUser() user: AuthUser, @Query() query: BoardModeQuery) {
    return this.appointments.bookable(user, query.mode);
  }

  @Post()
  book(
    @CurrentUser() user: AuthUser,
    @Query() query: BoardModeQuery,
    @Body() dto: CreateAppointmentDto,
  ) {
    return this.appointments.book(user, query.mode, dto);
  }

  @Patch(':id/cancel')
  cancel(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: CancelAppointmentDto,
  ) {
    return this.appointments.cancel(user, id, dto.reason);
  }

  @Patch(':id/reschedule')
  reschedule(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: RescheduleAppointmentDto,
  ) {
    return this.appointments.reschedule(user, id, dto);
  }
}
