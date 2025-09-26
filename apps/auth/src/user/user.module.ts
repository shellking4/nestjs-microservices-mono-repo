import { forwardRef, Module } from '@nestjs/common';
import { RoleController } from './controllers/role.controller';
import { AccessLevelController } from './controllers/access-level.controller';
import { RoleService } from './services/role.service';
import { AccessLevelService } from './services/access-level.service';
import { UserController } from './controllers/user.controller';
import { UserService } from './services/user.service';
import { BullModule } from '@nestjs/bullmq';
import { PasswordResetService } from './services/password-reset.service';
import { ConnectorModule as MicroServicesConnectorModule } from '@lib/microservice-connector';
import { MessageHandlerErrorBehavior, RabbitMQModule } from '@golevelup/nestjs-rabbitmq';
import { ConfigService } from '@nestjs/config';
import { MicroservicesDescriptors } from '@lib/microservice-connector';
import { AuthModule as MicroserviceAuthModule } from '@lib/microservice-auth';
import { MailModule } from '../mail/mail.module';
import { SmsModule } from '../sms/sms.module';
import { UserMailsProcessor } from '../processors/user-mails.processor';
import { UserMailsRmqProcessor } from '../processors/user-mails-rmq.processor';
import { AuthModule } from '../auth/auth.module';


@Module({
    imports: [
        BullModule.registerQueue({
            name: 'userMails',
        }),
        RabbitMQModule.forRootAsync({
            useFactory: async (configService: ConfigService) => ({
                exchanges: [
                    {
                        name: 'user-manager-exchange',
                        type: 'x-delayed-message',
                        options: {
                            arguments: { 'x-delayed-type': 'direct' },
                        },
                    },
                ],
                uri: configService.get('RMQ_URI'),
                prefetchCount: 1,
                registerHandlers: true,
                defaultSubscribeErrorBehavior: MessageHandlerErrorBehavior.NACK,
                connectionManagerOptions: {
                    heartbeatIntervalInSeconds: 20,
                    reconnectTimeInSeconds: 5
                },
                queueOptions: {
                    durable: true,
                },
                channels: {
                    'channel-1': {
                        prefetchCount: 15,
                        default: true,
                    },
                    'channel-2': {
                        prefetchCount: 2,
                    },
                },
            }),
            inject: [ConfigService],
        }),
        MailModule,
        SmsModule,
        forwardRef(() => AuthModule),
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
    controllers: [
        RoleController,
        AccessLevelController,
        UserController
    ],
    providers: [
        RoleService,
        AccessLevelService,
        UserService,
        PasswordResetService,
        UserMailsProcessor,
        UserMailsRmqProcessor
    ],
    exports: [
        RoleService,
        AccessLevelService,
        UserService,
        AccessLevelService
    ],
})
export class UserModule { }
