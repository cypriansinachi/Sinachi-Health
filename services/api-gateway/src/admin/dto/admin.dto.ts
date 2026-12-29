import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import {
  APPLICATION_DECISIONS,
  type ApplicationDecision,
} from '../admin.types';

export class UpdateApplicationDto {
  @IsIn(APPLICATION_DECISIONS)
  status!: ApplicationDecision;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  note?: string;
}

export class UpdateProviderStatusDto {
  @IsIn(['active', 'suspended'])
  status!: 'active' | 'suspended';
}
