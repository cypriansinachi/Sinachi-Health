import { Type } from 'class-transformer';
import {
  IsArray,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
  ValidateBy,
  ValidateNested,
  type ValidationOptions,
} from 'class-validator';

/** `{ [key]: boolean }` with at most 50 keys. */
function IsBooleanRecord(options?: ValidationOptions) {
  return ValidateBy(
    {
      name: 'isBooleanRecord',
      validator: {
        validate: (value: unknown) =>
          typeof value === 'object' &&
          value !== null &&
          !Array.isArray(value) &&
          Object.keys(value).length <= 50 &&
          Object.values(value).every((v) => typeof v === 'boolean'),
        defaultMessage: () => '$property must be an object of booleans',
      },
    },
    options,
  );
}

export class AdminProfileSettingsDto {
  @IsOptional() @IsString() @MaxLength(120) name?: string;
  @IsOptional() @IsString() @MaxLength(40) phone?: string;
}

/**
 * Partial update; each top-level object is merged key-by-key into the stored settings.
 * Client keys mirror apps/client/store/settingsStore.ts; admin keys mirror apps/admin Settings.
 */
export class UpdateSettingsDto {
  /** Client: Record<NotificationTopic, boolean> */
  @IsOptional() @IsBooleanRecord() notifications?: Record<string, boolean>;
  /** Client: Record<NotificationChannel, boolean> */
  @IsOptional() @IsBooleanRecord() channels?: Record<string, boolean>;
  /** Client: Record<PrivacyKey, boolean> */
  @IsOptional() @IsBooleanRecord() privacy?: Record<string, boolean>;
  /** Client: session ids the user signed out of (replaces the stored list). */
  @IsOptional() @IsArray() @IsString({ each: true }) revokedSessions?: string[];
  /** Both apps */
  @IsOptional() @IsIn(['light', 'dark', 'system']) theme?:
    | 'light'
    | 'dark'
    | 'system';
  /** Admin: Record<'applications' | 'flags' | 'incidents' | 'digest', boolean> */
  @IsOptional() @IsBooleanRecord() notificationPrefs?: Record<string, boolean>;
  /** Admin profile block */
  @IsOptional()
  @ValidateNested()
  @Type(() => AdminProfileSettingsDto)
  profile?: AdminProfileSettingsDto;
}
