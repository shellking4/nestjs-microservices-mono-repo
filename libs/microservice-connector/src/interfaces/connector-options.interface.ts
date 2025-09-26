export type ServiceDescriptor = {
    name: string;
    injectionToken: string;
    queueName: string;
    servicePort: number;
};

export type MicroservicesDescriptorsType = {
    [key: string]: {
        injectionToken: string;
        queueName: string;
        servicePort: number;
    }
};

export interface ConnectorModuleOptions {
    rabbitMqUri: string;
    initialServices?: MicroservicesDescriptorsType;
  }