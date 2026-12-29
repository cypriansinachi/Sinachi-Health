import { Module } from '@nestjs/common';
import { ProductsController } from '../products/products.controller';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';

@Module({
  controllers: [OrdersController, ProductsController],
  providers: [OrdersService],
})
export class OrdersModule {}
