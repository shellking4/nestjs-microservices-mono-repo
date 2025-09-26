import { Inject, Injectable } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { defaultIfEmpty, firstValueFrom, timeout, catchError } from "rxjs";
import { InternalServerErrorException, Logger } from '@nestjs/common';
import { inspect } from 'util';

@Injectable()
export class AuditLogService {
    private readonly logger = new Logger(AuditLogService.name);

    constructor(
        @Inject('USER_MANAGER_SERVICE') 
        private readonly userManagerServiceClient?: ClientProxy,
    ) {}

    async writeLogs(data: any) {
        await firstValueFrom(
            this.userManagerServiceClient
                .send({ cmd: 'write-logs' }, data)
                .pipe(
                    timeout(5000),
                    catchError(error => {
                        this.logger.error('RPC call failed:', inspect({
                            command: 'write-logs',
                            error,
                            stack: error.stack,
                            context: data
                        }, { depth: null, colors: true }));
                        throw new InternalServerErrorException('Failed to write logs');
                    }),
                    defaultIfEmpty(undefined)
                )
        );
    }

    async writeLogsAsync(data: any) {
        this.userManagerServiceClient.emit('write-logs-async', data);
    }
}
