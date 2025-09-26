import { Processor } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { UserService } from '../user/services/user.service';
import { WorkerHost } from '@nestjs/bullmq';

@Processor('userMails')
export class UserMailsProcessor extends WorkerHost {

    private readonly logger = new Logger(UserMailsProcessor.name);

    constructor(
        private readonly userService: UserService
    ) { 
        super();
    }

    async handlePasswordResetLinkMailing(job: Job): Promise<any> {
        try {
            this.logger.debug(`Processing started`);
            let result = await this.userService.sendPasswordResetEmail(job.data);
            this.logger.debug(`Processing completed`);
            return result;
        } catch (error) {
            this.logger.error(`Processing crashed`);
            throw error;
        }
    }

    async handlePasswordMailing(job: Job): Promise<any> {
        try {
            this.logger.debug(`Processing started`);
            let result = await this.userService.sendPasswordEmail(job.data);
            this.logger.debug(`Processing completed`);
            return result;
        } catch (error) {
            this.logger.error(`Processing crashed`);
            throw error;
        }
    }

    async handleOtpMailing(job: Job): Promise<any> {
        try {
            this.logger.debug(`Processing started`);
            let otp = await this.userService.createAndSendUserEmailOtp(job.data);
            this.userService.websocketServer?.emit("otpSentEvent", otp);
            this.logger.debug(`Processing completed`);
            return otp;
        } catch (error) {
            this.logger.error(`Processing crashed`);
            throw error;
        }
    }

    async process(job: Job<any, any, string>): Promise<any> {
        switch (job.name) {
            case 'passwordResetLinkMailing':
                return await this.handlePasswordResetLinkMailing(job);
            case 'passwordMailing':
                return await this.handlePasswordMailing(job);
            case 'otpMailing':
                return await this.handleOtpMailing(job);
            default:
                console.log('Unknown job name');
                return;
        }
    }

}