import { Injectable, Logger } from '@nestjs/common';
import { UserService } from '../user/services/user.service';
import { defaultNackErrorHandler, RabbitSubscribe } from '@golevelup/nestjs-rabbitmq';

@Injectable()
export class UserMailsRmqProcessor {

    private readonly logger = new Logger(UserMailsRmqProcessor.name);

    constructor(
        private readonly userService: UserService
    ) { }

    @RabbitSubscribe({
        exchange: 'user-manager-exchange',
        routingKey: 'password-reset-link-mailing',
        queue: 'password-reset-link-mailing-queue',
        queueOptions: { durable: true },
        errorHandler: defaultNackErrorHandler
    })
    async handlePasswordResetLinkMailing(payload: any): Promise<any> {
        try {
            this.logger.debug(`Processing started`);
            let result = await this.userService.sendPasswordResetEmail(payload);
            this.logger.debug(`Processing completed`);
            return result;
        } catch (error) {
            this.logger.error(`Processing crashed`);
            throw error;
        }
    }

    @RabbitSubscribe({
        exchange: 'user-manager-exchange',
        routingKey: 'password-mailing',
        queue: 'password-mailing-queue',
        queueOptions: { durable: true },
        errorHandler: defaultNackErrorHandler
    })
    async handlePasswordMailing(payload: any): Promise<any> {
        try {
            this.logger.debug(`Processing started`);
            let result = await this.userService.sendPasswordEmail(payload);
            this.logger.debug(`Processing completed`);
            return result;
        } catch (error) {
            this.logger.error(`Processing crashed`);
            throw error;
        }
    }

    @RabbitSubscribe({
        exchange: 'user-manager-exchange',
        routingKey: 'otp-mailing',
        queue: 'otp-mailing-queue',
        queueOptions: { durable: true },
        errorHandler: defaultNackErrorHandler
    })
    async handleOtpMailing(payload: any): Promise<any> {
        try {
            this.logger.debug(`Processing started`);
            let otp = await this.userService.createAndSendUserEmailOtp(payload);
            this.userService.websocketServer?.emit("otpSentEvent", otp);
            this.logger.debug(`Processing completed`);
            return otp;
        } catch (error) {
            this.logger.error(`Processing crashed`);
            throw error;
        }
    }

}