import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ERROR_MESSAGE_TRANSLATION, ERROR_MESSAGES } from '@opensi/anagem-microservices-connector';

@Injectable()
export class RBACGuard implements CanActivate {
  constructor(private reflector: Reflector) {}
  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.get<string[]>('roles', context.getHandler());
    if (!roles) {
      return true;
    }
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    if (!(user && user.role && roles.includes(user.role?.name))) {
      throw new ForbiddenException({
        message: 'Resource forbidden',
        code: ERROR_MESSAGES.RESOURCE_FORBIDDEN,
        clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.RESOURCE_FORBIDDEN]
      })
    }
    return true;
  }
}