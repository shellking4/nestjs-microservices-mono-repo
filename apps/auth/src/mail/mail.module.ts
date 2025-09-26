import { Global, Module } from '@nestjs/common';
import { MailerModule } from '@nestjs-modules/mailer';
import { MailService } from './mail.service';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';
import { join } from 'path';
import { ConfigService } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';

@Global()
@Module({
    imports: [
        MailerModule.forRootAsync({
            useFactory: async (configService: ConfigService) => ({
                transport: {
                    service: '', // this property is important,
                    host: configService.get('MAIL_HOST'),
                    port: configService.get('MAIL_PORT'),
                    secure: Number(configService.get('MAIL_PORT')) === 465 ? true : false, // true for 465 and false for other ports
                    auth: {
                        user: configService.get('MAIL_USER'),
                        pass: configService.get('MAIL_PASSWORD'),
                    },
                },
                defaults: {
                    from: `"No Reply" <${configService.get('MAIL_FROM_ADDRESS')}>`,
                },
                template: {
                    dir: join(__dirname, '..', 'views'),
                    adapter: new HandlebarsAdapter(),
                    options: {
                        strict: true,
                    },
                },
            }),
            inject: [ConfigService],
        }),
        HttpModule,
    ],
    controllers: [
        
    ],
    providers: [
        MailService
    ],
    exports: [
        MailService
    ]
})
export class MailModule {}
