import { DynamicModule, Module } from '@nestjs/common';
import { ConnectorService } from '../services/connector.service';
import { SERVICES_DESCRIPTOR, RABBITMQ_URI } from '../constants/tokens';
import { MicroservicesDescriptors } from '../constants/services-descriptors';
import { ConnectorModuleOptions } from '../interfaces/connector-options.interface';


@Module({})
export class ConnectorModule {
  static register(options: ConnectorModuleOptions): DynamicModule {
    return {
      module: ConnectorModule,
      providers: [
        {
          provide: RABBITMQ_URI,
          useValue: options.rabbitMqUri,
        },
        {
          provide: SERVICES_DESCRIPTOR,
          useValue: options.initialServices || MicroservicesDescriptors,
        },
        ConnectorService,
      ],
      exports: [ConnectorService],
      global: true,
    };
  }
}