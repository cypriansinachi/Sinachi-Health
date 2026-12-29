import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

export const PAYMENT_METHODS = [
  'Card',
  'Bank transfer',
  'USSD',
  'HMO',
] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export class OrderItemDto {
  @IsString()
  productId!: string;

  @IsInt()
  @Min(1)
  @Max(10)
  qty!: number;
}

export class CreateOrderDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items!: OrderItemDto[];

  @IsOptional()
  @IsIn(PAYMENT_METHODS)
  method?: PaymentMethod;
}
