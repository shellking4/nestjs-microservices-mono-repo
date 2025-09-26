import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { PrismaModule } from './prisma/prisma.module';
import { UserModule } from './user/user.module';
import { AuthModule as AuthenticationModule } from './auth/auth.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { StoreModule } from './store/store.module';
import { BullModule } from '@nestjs/bullmq';
import { ThrottlerModule } from '@nestjs/throttler';
import { ThrottlerStorageRedisService } from '@nest-lab/throttler-storage-redis';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { AuditLogInterceptor, AuthModule as MicroserviceAuthModule } from '@lib/microservice-auth';
import { ConnectorModule as MicroServicesConnectorModule, MicroservicesDescriptors } from '@lib/microservice-connector';
import { ActivityLogModule } from './activity-log/activity-log.module';
import { AppExceptionFilter } from './commons/helpers/exception-filter';

@Module({
  imports: [
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'public'),
      serveRoot: '/',
    }),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        connection: {
          host: configService.get<string>('REDIS_HOST'),
          port: configService.get<number>('REDIS_PORT'),
        },
      }),
      inject: [ConfigService],
    }),
    PrismaModule,
    UserModule,
    ActivityLogModule,
    AuthenticationModule,
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    StoreModule,
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        throttlers: [{ ttl: config.get('THROTTLE_TTL'), limit: config.get('THROTTLE_LIMIT') }],
        storage: new ThrottlerStorageRedisService({
          host: config.get('REDIS_HOST'),
          port: config.get('REDIS_PORT'),
        })
      }),
    }),
    MicroServicesConnectorModule.register({
      rabbitMqUri: process.env.RMQ_URI,
    }),
    MicroserviceAuthModule.register({
      type: 'microservice',
      tokenExtract: {
        header: 'Authorization',
        type: 'Bearer',
      },
      microserviceOptions: {
        type: 'rabbitmq',
        transport: {
          rabbitmq: {
            urls: [
              process.env.RMQ_URI,
            ],
            queue: MicroservicesDescriptors.AUTH_SERVICE.queueName,
            queueOptions: {
              durable: true,
            },
          },
        },
        validateTokenCommand: 'validate-iam-policies'
      },
      timeout: 5000,
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    {
      provide: APP_FILTER,
      useClass: AppExceptionFilter,
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: AuditLogInterceptor,
    },
  ],
})
export class AuthModule { }