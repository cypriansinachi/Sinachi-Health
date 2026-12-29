import { Type } from 'class-transformer';
import {
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { BOARD_MODES, type BoardMode } from '../../common/workspace';
import { VISIT_MODES, type VisitMode } from '../appointment.types';

const DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export class BoardModeQuery {
  @IsIn(BOARD_MODES)
  mode!: BoardMode;
}

export class CounterpartDto {
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name!: string;

  @IsString()
  @MaxLength(120)
  subtitle!: string;
}

/**
 * Body of POST /appointments?mode=patient|doctor — the board's `Omit<Appointment, 'id'>`.
 * `status`, `statusNote` and `cancelReason` are server-owned: accepted (so the client's
 * existing object can be sent as-is) but ignored.
 */
export class CreateAppointmentDto {
  /** A BookableOption id from GET /appointments/bookable; fills counterpart, care setting and location. */
  @IsOptional()
  @IsString()
  optionId?: string;

  @IsString()
  @MinLength(1)
  @MaxLength(120)
  title!: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @IsIn(VISIT_MODES)
  mode!: VisitMode;

  @Matches(DATE, { message: 'date must be YYYY-MM-DD' })
  date!: string;

  @IsOptional()
  @Matches(TIME, { message: 'time must be HH:MM (24h)' })
  time?: string;

  @IsOptional()
  @IsInt()
  @Min(5)
  @Max(480)
  durationMinutes?: number;

  @IsOptional()
  @ValidateNested()
  @Type(() => CounterpartDto)
  counterpart?: CounterpartDto;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  careSetting?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  location?: string;

  @IsOptional()
  @IsUrl({ require_tld: false })
  meetingUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  prepNote?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @MaxLength(200, { each: true })
  attachments?: string[];

  // Server-owned; ignored.
  @IsOptional() @IsString() status?: string;
  @IsOptional() @IsString() statusNote?: string;
  @IsOptional() @IsString() cancelReason?: string;
}

export class CancelAppointmentDto {
  @IsString()
  @MinLength(1)
  @MaxLength(500)
  reason!: string;
}

export class RescheduleAppointmentDto {
  @Matches(DATE, { message: 'date must be YYYY-MM-DD' })
  date!: string;

  @Matches(TIME, { message: 'time must be HH:MM (24h)' })
  time!: string;

  /** Which side is rescheduling. Inferred from the caller's link to the appointment when omitted. */
  @IsOptional()
  @IsIn(BOARD_MODES)
  mode?: BoardMode;
}
