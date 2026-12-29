import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AdminModule } from './admin/admin.module';
import { AppointmentsModule } from './appointments/appointments.module';
import { AuthModule } from './auth/auth.module';
import { HealthController } from './health/health.controller';
import { NotificationsModule } from './notifications/notifications.module';
import { OrdersModule } from './orders/orders.module';
import { PatientsModule } from './patients/patients.module';
import { PrescriptionsModule } from './prescriptions/prescriptions.module';
import { PrismaModule } from './prisma/prisma.module';
import { ProvidersModule } from './providers/providers.module';
import { SettingsModule } from './settings/settings.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    // Kept for the planned identity microservice. Registering an RMQ client is
    // lazy: nothing connects until it is used, so RabbitMQ is not needed to boot.
    ClientsModule.register([
      {
        name: 'IDENTITY_SERVICE',
        transport: Transport.RMQ,
        options: {
          urls: [process.env.RABBITMQ_URL || 'amqp://localhost:5672'],
          queue: 'identity_queue',
          queueOptions: { durable: false },
        },
      },
    ]),
    PrismaModule,
    AuthModule,
    NotificationsModule,
    PatientsModule,
    AppointmentsModule,
    PrescriptionsModule,
    ProvidersModule,
    OrdersModule,
    SettingsModule,
    AdminModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
