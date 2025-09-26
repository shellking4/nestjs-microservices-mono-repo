import { Injectable, ExecutionContext } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

@Injectable()
export class CustomThrottlerGuard extends ThrottlerGuard {

    protected errorMessage: string = 'Too many requests';

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        // Check if the previous request resulted in an exception
        if (request.session && request.session.lastException) {
            // throw new TooManyRequestsException(`Too many incoming requests`);
            return super.canActivate(context);
        }
        return true;
    }
}