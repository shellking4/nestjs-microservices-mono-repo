import { forwardRef, Module } from '@nestjs/common';
import { AuthenticationService } from '../auth/services/auth.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { AuthController } from './controllers/auth.controller';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';
import { UserModule } from '../user/user.module';
import { MailModule } from '../mail/mail.module';
import { SmsModule } from '../sms/sms.module';

@Module({
    imports: [
        forwardRef(() => UserModule),
        HttpModule,
        MailModule,
        SmsModule,
        JwtModule.registerAsync({
            useFactory: async (configService: ConfigService) => ({
                secret: configService.get<string>("JWT_SECRET"),
                signOptions: { expiresIn: configService.get<string>("JWT_TOKEN_EXPIRES_IN") }                   
            }),
            inject: [ConfigService],
        }),
    ],
    controllers: [
        AuthController
    ],
    providers: [
        AuthenticationService,
        JwtStrategy,
    ],
    exports: [
        AuthenticationService
    ],
})
export class AuthModule {}