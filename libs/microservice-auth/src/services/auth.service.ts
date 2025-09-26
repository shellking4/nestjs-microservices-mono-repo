import { Injectable, Inject, UnauthorizedException, Optional, InternalServerErrorException, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ClientProxy } from '@nestjs/microservices';
import { catchError, firstValueFrom, timeout } from 'rxjs';
import { AuthOptions, PatternType } from '../interfaces/auth-options.interface';
import { inspect } from 'util';
import { AccessLevelsCheckStrategy } from '../decorators/access-level.decorator';

@Injectable()
export class AuthService {
    constructor(
        private readonly httpService: HttpService,
        @Inject('AUTH_OPTIONS') private readonly options: AuthOptions,
        @Optional() @Inject('AUTH_CLIENT') private readonly authClient?: ClientProxy,
    ) {
        if (!this.validateOptions()) {
            throw new Error('Invalid authentication options provided');
        }
    }

    private readonly logger = new Logger(AuthService.name);

    private validateOptions(): boolean {
        switch (this.options.type) {
            case 'http': {
                return !!this.options.httpOptions?.url;
            }
            case 'microservice': {
                return (!!this.options.microserviceOptions?.transport?.tcp?.host && !!this.options.microserviceOptions?.transport?.tcp?.port) || (!!this.options.microserviceOptions?.transport?.rabbitmq?.urls && !!this.options.microserviceOptions?.transport?.rabbitmq?.queue);
            }
            default:
                return false;
        }
    }

    async validateToken(token: string, requiredAccessLevels?: string[], checkStrategy?: AccessLevelsCheckStrategy): Promise<any> {
        try {
            switch (this.options.type) {
                case 'http': {
                    return this.validateTokenHttp(token, requiredAccessLevels, checkStrategy);
                }
                case 'microservice': {
                    if (this.options.microserviceOptions?.type === 'tcp') {
                        return this.validateTokenTcp(token, requiredAccessLevels, checkStrategy);
                    } else if (this.options.microserviceOptions?.type === 'rabbitmq') {
                        return this.validateTokenRabbitMQ(token, requiredAccessLevels, checkStrategy);
                    } else {
                        throw new UnauthorizedException('Invalid transport type');
                    }
                }
                default:
                    throw new UnauthorizedException('Invalid transport type');
            }
        } catch (error) {
            const transportType = this.getPatterTypeString(this.options.type);
            throw new UnauthorizedException(`Failed to validate token via ${transportType}: ${error.message}`);
        }
    }

    private getPatterTypeString(type: PatternType): string {
        switch (type) {
            case 'http': {
                return 'HTTP';
            }
            case 'microservice': {
                return 'TCP Microservice';
            }
            default:
                return 'Unknown Pattern';
        }
    }

    private async validateTokenHttp(token: string, requiredAccessLevels?: string[], checkStrategy?: AccessLevelsCheckStrategy): Promise<any> {
        try {
            const { url, headers = {} } = this.options.httpOptions;
            const response = await firstValueFrom(
                this.httpService
                    .post(url, { token, requiredAccessLevels, checkStrategy }, { headers })
                    .pipe(
                        timeout(this.options.timeout || 5000),
                        catchError(error => {
                            this.logger.error('RPC call failed:', inspect({
                                command: 'validate-token',
                                error,
                                stack: error.stack,
                                context: { token, requiredAccessLevels }
                            }, { depth: null, colors: true }));
                            throw new InternalServerErrorException('failed to validate token')
                        })
                    )
            );

            if (!response.data || !response.data.valid) {
                throw new UnauthorizedException('Invalid token');
            }
            return response.data.user;
        } catch (error) {
            if (error instanceof UnauthorizedException) {
                throw error;
            }
            throw new UnauthorizedException('Failed to validate token via HTTP');
        }
    }

    private async validateTokenTcp(token: string, requiredAccessLevels?: string[], checkStrategy?: AccessLevelsCheckStrategy): Promise<any> {
        if (!this.authClient) {
            throw new Error('TCP client not initialized');
        }

        try {
            const response = this.authClient
                .send(
                    { cmd: this.options.microserviceOptions?.validateTokenCommand || 'validate-token' },
                    { token, requiredAccessLevels, checkStrategy }
                )
                .pipe(
                    timeout(this.options.timeout || 5000),
                    catchError(error => {
                        this.logger.error('RPC call failed:', inspect({
                            command: 'validate-token',
                            error,
                            stack: error.stack,
                            context: { token, requiredAccessLevels, checkStrategy }
                        }, { depth: null, colors: true }));
                        throw new InternalServerErrorException('failed to validate token')
                    })
                );

            const result = await firstValueFrom(response);

            if (!result) {
                throw new UnauthorizedException('No response from TCP microservice');
            }

            if (!result.valid) {
                throw new UnauthorizedException(result.message || 'Invalid token');
            }

            if (!result.user) {
                throw new UnauthorizedException('User data not provided by authentication service');
            }

            return result.user;
        } catch (error) {
            if (error instanceof UnauthorizedException) {
                throw error;
            }
            throw new UnauthorizedException(`TCP Microservice error: ${error.message}`);
        }
    }

    private async validateTokenRabbitMQ(token: string, requiredAccessLevels?: string[], checkStrategy?: AccessLevelsCheckStrategy): Promise<any> {
        if (!this.authClient) {
            throw new Error('RabbitMQ client not initialized');
        }

        try {
            const response = this.authClient
                .send(
                    { cmd: this.options.microserviceOptions?.validateTokenCommand || 'validate-token' },
                    { token, requiredAccessLevels, checkStrategy }
                )
                .pipe(
                    timeout(this.options.timeout || 5000),
                    catchError(error => {
                        this.logger.error('RPC call failed:', inspect({
                            command: this.options.microserviceOptions?.validateTokenCommand || 'validate-token',
                            error,
                            stack: error.stack,
                            context: { token, requiredAccessLevels, checkStrategy }
                        }, { depth: null, colors: true }));
                        throw new InternalServerErrorException('failed to validate token')
                    })
                );

            const result = await firstValueFrom(response);

            if (!result) {
                throw new UnauthorizedException('No response from RabbitMQ service');
            }

            if (!result.valid) {
                throw new UnauthorizedException(result.message || 'Invalid token');
            }

            if (!result.user) {
                throw new UnauthorizedException('User data not provided by authentication service');
            }

            return result.user;
        } catch (error) {
            if (error instanceof UnauthorizedException) {
                throw error;
            }
            throw new UnauthorizedException(`RabbitMQ error: ${error.message}`);
        }
    }
}