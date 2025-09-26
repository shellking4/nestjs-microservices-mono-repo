import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { Inject } from '@nestjs/common';
import { AuthOptions, TokenExtractConfig } from '../interfaces/auth-options.interface';
import { Reflector } from '@nestjs/core';
import { ACCESS_LEVELS, AccessLevelsCheckStrategy, CHECK_ALL_KEY } from '../decorators/access-level.decorator';
import { AuthService } from '../services/auth.service';

@Injectable()
export class AccessLevelGuard implements CanActivate {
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

        const requiredAccessLevels = this.reflector.get<string[]>(
            ACCESS_LEVELS,
            context.getHandler(),
        );

        const checkStrategy = this.reflector.get<AccessLevelsCheckStrategy>(
            CHECK_ALL_KEY,
            context.getHandler(),
        ) ?? AccessLevelsCheckStrategy.ALL;

        if (!requiredAccessLevels || requiredAccessLevels.length === 0) {
            return true;
        }

        const contextType = context.getType();

        if (contextType !== 'http') {
            return true;
        }

        const request = context.switchToHttp().getRequest();
        const token = this.extractToken(request);
        let user: any;
        
        try {
            user = await this.authService.validateToken(token, requiredAccessLevels, checkStrategy);
        } catch (error) {
            throw new ForbiddenException(`Access denied: You don't have access to this resource`);
        }
        
        return true
    }
}