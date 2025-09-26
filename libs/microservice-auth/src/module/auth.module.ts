import { DynamicModule, Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { AuthService } from '../services/auth.service';
import { AuthGuard } from '../guards/auth.guard';
import { AuthOptions } from '../interfaces/auth-options.interface';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AuditLogService } from '../services/audit-log.service';
import { AccessLevelGuard } from '../guards/access-level.guard';


@Module({})
export class AuthModule {
  static register(options: AuthOptions): DynamicModule {
    const imports: any[] = [
      HttpModule
    ];
    const providers = [
      {
        provide: 'AUTH_OPTIONS',
        useValue: options,
      },
      AuthService,
      AuditLogService,
      AuthGuard,
      AccessLevelGuard
    ];

    if (options.microserviceOptions?.type === 'tcp' || options.microserviceOptions?.type === 'rabbitmq') {
      imports.push(
        ClientsModule.register([
          {
            name: 'AUTH_CLIENT',
            ...(options.microserviceOptions?.type === 'tcp'
              ? {
                transport: Transport.TCP,
                options: options.microserviceOptions?.transport.tcp,
              }
              : {
                transport: Transport.RMQ,
                options: {
                  urls: options.microserviceOptions?.transport.rabbitmq.urls,
                  queue: options.microserviceOptions?.transport.rabbitmq.queue,
                  queueOptions: {
                    durable: options.microserviceOptions?.transport.rabbitmq.queueOptions?.durable ?? true,
                  },
                },
              }
            ),
          },
          {
            name: 'USER_MANAGER_SERVICE',
            transport: Transport.RMQ,
            options: {
              urls: options.microserviceOptions?.transport.rabbitmq.urls,
              queue: 'user-manager-service-queue',
              queueOptions: {
                durable: true,
              },
            }
          }
        ])
      );
    }

    return {
      module: AuthModule,
      imports,
      providers,
      exports: [
        AuthService,
        AuditLogService,
        {
          provide: 'AUTH_OPTIONS',
          useValue: options,
        },
        AuthGuard,
        AccessLevelGuard
      ],
    };
  }
}