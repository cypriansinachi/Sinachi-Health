import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  // This listens specifically for RabbitMQ messages with the 'ping' command
  @MessagePattern({ cmd: 'ping' })
  handlePing(data: { name: string }): string {
    // We would normally call this.appService.getHello() here
    return `Hello ${data.name || 'User'}! The RabbitMQ connection was highly successful!`;
  }
}
