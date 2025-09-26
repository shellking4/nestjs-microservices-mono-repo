import { Injectable, Inject } from '@nestjs/common';
import { ClientProxy, ClientProxyFactory, Transport } from '@nestjs/microservices';
import { ServiceDescriptor, MicroservicesDescriptorsType } from '../interfaces/connector-options.interface';
import { RABBITMQ_URI, SERVICES_DESCRIPTOR } from '../constants/tokens';

@Injectable()
export class ConnectorService {
    private readonly clients: Map<string, ClientProxy> = new Map();

    constructor(
        @Inject(SERVICES_DESCRIPTOR) private readonly services: MicroservicesDescriptorsType,
        @Inject(RABBITMQ_URI) private readonly rabbitMqUri: string,
    ) {
        this.initializeClients();
    }

    private initializeClients() {
        Object.entries(this.services).forEach(([name, descriptor]) => {
            const client = ClientProxyFactory.create({
                transport: Transport.RMQ,
                options: {
                    urls: [this.rabbitMqUri],
                    queue: descriptor.queueName,
                    queueOptions: {
                        durable: true,
                    },
                },
            });
            this.clients.set(name, client);
        });
    }

    getClient(serviceName: string): ClientProxy {
        const client = this.clients.get(serviceName);
        if (!client) {
            throw new Error(`Client for service ${serviceName} not found`);
        }
        return client;
    }

    addService(descriptor: ServiceDescriptor): void {
        if (this.clients.has(descriptor.name)) {
            throw new Error(`Service ${descriptor.name} already exists`);
        }

        const client = ClientProxyFactory.create({
            transport: Transport.RMQ,
            options: {
                urls: [this.rabbitMqUri],
                queue: descriptor.queueName,
                queueOptions: {
                    durable: true,
                },
            },
        });

        this.clients.set(descriptor.name, client);
    }
}