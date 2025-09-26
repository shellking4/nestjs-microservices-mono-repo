import { Module } from '@nestjs/common';
import { ActivityLogService } from './activity-log.service';
import { ActivityLogController } from './activity-log.controller';
import { ConnectorModule as MicroServicesConnectorModule, MicroservicesDescriptors } from '@lib/microservice-connector';
import { AuthModule as MicroserviceAuthModule } from '@lib/microservice-auth';
import { UserModule } from '../user/user.module';

@Module({
    imports: [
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
        UserModule
    ],
    controllers: [
        ActivityLogController
    ],
    providers: [
        ActivityLogService
    ],
})
export class ActivityLogModule { }
