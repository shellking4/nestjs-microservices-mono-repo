import { NestFactory } from '@nestjs/core';
import { AuthModule } from './auth.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import 'dotenv/config';
import { ERROR_MESSAGE_TRANSLATION, ERROR_MESSAGES, MicroservicesDescriptors } from '@lib/microservice-connector';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { BadRequestException, ValidationError, ValidationPipe } from '@nestjs/common';


async function bootstrap() {
  const app = await NestFactory.create(AuthModule);
  app.getHttpAdapter().getInstance().disable('x-powered-by');
  const config = new DocumentBuilder()
    .setTitle('AUTH SERVICE')
    .setDescription('AUTH SERVICE')
    .setVersion('1.0')
    .build();
  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, documentFactory);
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.RMQ,
    options: {
      urls: [
        process.env.RMQ_URI,
      ],
      queue: MicroservicesDescriptors.AUTH_SERVICE.queueName,
      queueOptions: {
        durable: true,
      },
    },
  });
  await app.startAllMicroservices();
  app.useGlobalPipes(
    new ValidationPipe({
      exceptionFactory: (errors: ValidationError[]) => {
        console.log(errors)
        throw new BadRequestException({
            message: 'Error while validating the request',
            code: ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED,
            clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED]
        });
      },
      transform: true,
    })
  );
  app.use(helmet());
  await app.listen(process.env.PORT || MicroservicesDescriptors.AUTH_SERVICE.servicePort, '0.0.0.0');
}
bootstrap();
