import { Controller, Get, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

@Controller('test')
export class AppController {
  constructor(
    // We inject the IDENTITY_SERVICE client we registered in the module
    @Inject('IDENTITY_SERVICE') private readonly identityClient: ClientProxy,
  ) {}

  // When a user makes an HTTP GET request to /api/test/ping
  @Get('ping')
  pingIdentityService() {
    // The Gateway sends a message over RabbitMQ to the Identity Service
    // It sends the 'ping' command, along with a bit of data
    return this.identityClient.send({ cmd: 'ping' }, { name: 'Sinachi Developer' });
  }
}
