import { HttpService } from '@nestjs/axios';
import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ERROR_MESSAGE_TRANSLATION, ERROR_MESSAGES } from '@opensi/anagem-microservices-connector';
import { firstValueFrom } from 'rxjs';
import { SmsDataSpecs } from '../user/dtos/request.dto';

@Injectable()
export class SmsService {
    constructor(
        private readonly httpService: HttpService,
        private readonly configService: ConfigService
    ) {}

    async _sendSMSViaBomboo(smsDataSpecs: SmsDataSpecs): Promise<any> {
        const smsApiUrl = `${this.configService.get('BOMBOO_SMS_API_URL')}`;
        const apiKey = this.configService.get('BOMBOO_API_KEY')
        const smsPayload = JSON.stringify({
            contacts: [{
                msisdn: `${smsDataSpecs.to}`,
                country_code: "229"
            }],
            body: smsDataSpecs.content, // must be a very simple string
            sender: smsDataSpecs.sender // must be simple without hyphens
        })
        const requestObservable = this.httpService.post(smsApiUrl, smsPayload, {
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

    async sendSMS(smsDataSpecs: SmsDataSpecs): Promise<any> {
        try {
            const emailSendResponse = await this._sendSMSViaBomboo(smsDataSpecs);
            return emailSendResponse;
        } catch (error) {
            console.log(error)
        }
    }
}