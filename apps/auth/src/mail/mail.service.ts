import { MailerService } from '@nestjs-modules/mailer';
import { HttpService } from '@nestjs/axios';
import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { MailDataSpecs } from '../user/dtos/request.dto';
import { ERROR_MESSAGE_TRANSLATION, ERROR_MESSAGES } from '@opensi/anagem-microservices-connector';

@Injectable()
export class MailService {
    constructor(
        private readonly mailerservice: MailerService,
        private readonly httpService: HttpService,
        private readonly configService: ConfigService
    ) {}

    // remember to configure the smtp params before using this method
    async _sendMailViaSMTP(mailDataSpecs: MailDataSpecs): Promise<any> {
        try {
            await this.mailerservice.sendMail({
                to: mailDataSpecs.mailToEmailAddress,
                subject: mailDataSpecs.mailSubject,
                template: mailDataSpecs.mailTemplate,
                attachments: mailDataSpecs.attachments,
                context: mailDataSpecs.mailContextData
            });
        } catch (error) {
            console.log(error)
            throw error;
        }
    }
    
    async _sendMailViaBomboo(mailDataSpecs: MailDataSpecs): Promise<any> {
        const mailApiUrl = `${this.configService.get('BOMBOO_EMAIL_API_URL')}`;
        const apiKey = this.configService.get('BOMBOO_API_KEY')
        const mailPayload = {
            contacts: [mailDataSpecs.mailToEmailAddress],
            attachements: mailDataSpecs.attachments ?? [],
            sender: mailDataSpecs.mailSender,
            object: mailDataSpecs.mailSubject,
            body: mailDataSpecs.mailTemplate
        }
        const requestObservable = this.httpService.post(mailApiUrl, mailPayload, {
            headers: {
                'api_key': `${apiKey}`,
                'accept': 'application/json',
                'content-type': 'application/json'
            }
        });
        let response: any;
        try {
            response = (await firstValueFrom(requestObservable)).data;
            return response;
        } catch (error) {
            console.log(error);
            throw new BadRequestException({
                message: `An error occured ${error}`,
                code: ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED]
            })
        }
    }

    async sendMail(mailDataSpecs: MailDataSpecs): Promise<any> {
        try {
            const emailSendResponse = await this._sendMailViaBomboo(mailDataSpecs);
            return emailSendResponse;
        } catch (error) {
            console.log(error)
        }
    }
}