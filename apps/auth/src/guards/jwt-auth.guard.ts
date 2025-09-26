import { ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { ACCESSIBLE } from '../commons/decorators/accessible.decorator';
import { DOES_NOT_REQUIRE_AUTHENTICATION } from '../commons/decorators/does-not-require-authentication.decorator';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {

    constructor(private reflector: Reflector) {
        super();
    }

    canActivate(context: ExecutionContext) {
        // This is to know if the controller method is excluded from the methods that this guard applied to
        const excludedRoutes = []
        
        const isAccessible = this.reflector.get<boolean>(
            ACCESSIBLE,
            context.getHandler()
        );

        const request = context.switchToHttp().getRequest();
        
        const isExcludedRoute = excludedRoutes.some(route => request.url.includes(route)) || request.url.includes('ussd');

        const doesNotRequireAuthentication = this.reflector.get<boolean>(
            DOES_NOT_REQUIRE_AUTHENTICATION,
            context.getHandler()
        );

        if (isAccessible || doesNotRequireAuthentication || isExcludedRoute) {
            return true;
        }

        return super.canActivate(context);
    }
}

