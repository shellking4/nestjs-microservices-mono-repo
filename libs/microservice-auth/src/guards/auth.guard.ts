import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthService } from '../services/auth.service';
import { Inject } from '@nestjs/common';
import { AuthOptions, TokenExtractConfig } from '../interfaces/auth-options.interface';
import { Reflector } from '@nestjs/core';
import { ACCESSIBLE } from '../decorators/accessible.decorator';
import { DOES_NOT_REQUIRE_AUTHENTICATION } from '../decorators/does-not-require-authentication.decorator';

@Injectable()
export class AuthGuard implements CanActivate {
    private readonly tokenConfig: TokenExtractConfig;

    constructor(
        private reflector: Reflector,
        private readonly authService: AuthService,
        @Inject('AUTH_OPTIONS') private readonly options: AuthOptions,
    ) {
        this.tokenConfig = this.options.tokenExtract || {
            header: 'authorization'
        };
    }

    private extractToken(request: any): string {
        const headerValue = request.headers[this.tokenConfig.header.toLowerCase()];

        if (!headerValue) {
            throw new UnauthorizedException(
                `No ${this.tokenConfig.header} header found`
            );
        }

        if (!this.tokenConfig.type) {
            return headerValue;
        }

        const [type, token] = headerValue.split(' ');

        if (type !== this.tokenConfig.type) {
            throw new UnauthorizedException(
                `Invalid ${this.tokenConfig.header} header format. Expected: ${this.tokenConfig.type}`
            );
        }

        return token;
    }

    async canActivate(context: ExecutionContext): Promise<boolean> {

        const isAccessible = this.reflector.get<boolean>(
            ACCESSIBLE,
            context.getHandler()
        );

        const doesNotRequireAuthentication = this.reflector.get<boolean>(
            DOES_NOT_REQUIRE_AUTHENTICATION,
            context.getHandler()
        );

        if (isAccessible || doesNotRequireAuthentication) {
            return true;
        }

        const contextType = context.getType();
        
        if (contextType !== 'http') {
            return true;
        }

        const request = context.switchToHttp().getRequest();
        const token = this.extractToken(request);

        try {
            const user = await this.authService.validateToken(token);
            request.user = user;
            return true;
        } catch (error) {
            throw new UnauthorizedException('Invalid token');
        }
    }
}