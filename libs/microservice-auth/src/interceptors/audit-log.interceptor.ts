import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
    Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { v4 as uuidv4 } from 'uuid';
import { Reflector } from '@nestjs/core';
import { getErrorStatus } from '../utils/get-error-status';
import { AuditLogService } from '../services/audit-log.service';
import { AUDIT_LOG_DATA } from '../decorators/audit-log-decorator';
import { isRabbitContext } from '@golevelup/nestjs-rabbitmq';


@Injectable()
export class AuditLogInterceptor implements NestInterceptor {
    private readonly logger = new Logger(AuditLogInterceptor.name);

    constructor(
        private reflector: Reflector,
        private readonly auditLogService: AuditLogService
    ) { }

    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        if (isRabbitContext(context)) {
            return next.handle();
        }
        if (context.getType() === 'http') {
            return this.logHttpCall(context, next);
        }
    }

    private logHttpCall(context: ExecutionContext, next: CallHandler) {
        const request = context.switchToHttp().getRequest();
        const payload = request.body;
        const userAgent = request.get('user-agent') || '';
        const { ip: clientIp, method, path: url } = request;
        const correlationKey = uuidv4();
        const user = request.user;
        const userId = user?.id;
        const username = user?.email;

        const now = Date.now();

        return next.handle().pipe(
            tap({
                next: async (_) => {
                    const response = context.switchToHttp().getResponse();
                    const { statusCode } = response;
                    const contentLength = response.get('content-length');
                    const latency = Date.now() - now;
                    const auditLog = this.reflector.get<{
                        entityName: string,
                        action: string,
                        actionType: string,
                        comment: string
                        service: string
                    }>(AUDIT_LOG_DATA, context.getHandler())
                    let infoLog = `[${correlationKey}] ${method} ${url} ${statusCode} ${contentLength}: ${latency}ms`;
                    const logData = {
                        controllerPath: `${method}:${url}`,
                        domain: `${infoLog}`,
                        userId: userId,
                        userAgent: userAgent,
                        userIp: clientIp,
                        remoteIp: clientIp,
                        logLevel: 'info',
                        status: 'success',
                        httpMethod: method,
                        httpStatus: `${statusCode}`,
                        username: username,
                        action: auditLog ? `${auditLog.action}` : 'n/a',
                        actionType: auditLog ? `${auditLog.actionType}` : 'n/a',
                        entityName: auditLog ? `${auditLog.entityName}` : 'n/a',
                        controller: `${context.getClass().name}`,
                        handler: `${context.getHandler().name}`,
                        detail: `n/a`,
                        additionalInfo: auditLog ? `${auditLog.comment}` : 'n/a',
                        additionalContextData: {
                            requestPayload: payload,
                            activityLogComment: auditLog ? `${auditLog.comment}` : 'n/a',
                        },
                        service: auditLog ? `${auditLog.service}` : 'n/a'
                    }
                    await this.auditLogService.writeLogsAsync(logData);
                    this.logger.log(infoLog);
                },
                error: async (error) => {
                    const errorStatus = getErrorStatus(error);
                    const { status } = errorStatus;
                    const latency = Date.now() - now;
                    const auditLog = this.reflector.get<{
                        entityName: string,
                        action: string,
                        actionType: string,
                        comment: string,
                        service: string
                    }>(AUDIT_LOG_DATA, context.getHandler())
                    const errorLog = `${correlationKey} : ${method} : ${url} : ${status} : ${userAgent} : ${clientIp} : ${userId} : ${error} : ${latency}ms`;
                    const logData = {
                        controllerPath: `${method}:${url}`,
                        domain: `${errorLog}`,
                        userId: userId,
                        userAgent: userAgent,
                        logLevel: 'error',
                        status: 'error',
                        httpMethod: method,
                        httpStatus: `${status.toString()}`,
                        userIp: clientIp,
                        remoteIp: clientIp,
                        username: username,
                        action: auditLog ? `${auditLog.action}` : 'n/a',
                        actionType: auditLog ? `${auditLog.actionType}` : 'n/a',
                        entityName: auditLog ? `${auditLog.entityName}` : 'n/a',
                        controller: `${context.getClass().name}`,
                        handler: `${context.getHandler().name}`,
                        detail: `${JSON.stringify(error)}`,
                        additionalInfo: auditLog ? `${auditLog.comment}` : 'n/a',
                        additionalContextData: {
                            requestPayload: payload,
                            activityLogComment: auditLog ? `${auditLog.comment}` : 'n/a',
                        },
                        service: auditLog ? `${auditLog.service}` : 'n/a'
                    };
                    await this.auditLogService.writeLogsAsync(logData);
                    this.logger.error(errorLog);
                }
            }),
        );
    }
}