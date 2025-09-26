import { ArgumentsHost, Catch, ExceptionFilter, Logger } from '@nestjs/common';
import { Request, Response } from 'express';
import { BadRequestException, ConflictException, ForbiddenException, HttpException, HttpStatus, InternalServerErrorException, NotFoundException, PreconditionFailedException, UnauthorizedException } from '@nestjs/common';
import { ValidationError } from 'class-validator';
import { ERROR_MESSAGE_TRANSLATION, ERROR_MESSAGES } from '@opensi/anagem-microservices-connector';


@Catch()
export class AppExceptionFilter implements ExceptionFilter {

    private readonly logger = new Logger(AppExceptionFilter.name);

    async catch(exception: unknown, host: ArgumentsHost) {
        const context = host.switchToHttp();
        const response = context.getResponse<Response>();
        const request = context.getRequest<Request>();

        let message = (exception as any).message?.message ?? "Internal Server Error";
        let code = 'HttpException';
        let status = HttpStatus.INTERNAL_SERVER_ERROR;
        let exceptionResponse = {
            message: 'An error occurred',
            code: ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED,
            clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED]
        }

        // log the stack trace for more information about the error
        this.logger.error(message, (exception as any).stack, `${request.method} ${request.url}`);

        // this.logger.error(message, (exception as any).status, `${request.method} ${request.url}`);

        const errorStatus = getErrorStatus(exception);

        message = errorStatus.message;
        code = errorStatus.code;
        status = errorStatus.status;
        exceptionResponse = errorStatus.exceptionResponse;

        response.status(status).json(GlobalResponseError(status, message, code, request, exceptionResponse, { short: false }));
    }
}

export const GlobalResponseError: (
    statusCode: number,
    message: string,
    code: string,
    request: Request,
    exceptionResponse: any,
    options: { short: boolean }) => IResponseError = (
        statusCode: number,
        message: string,
        code: string,
        request: Request,
        exceptionResponse: any,
        options: { short: boolean }
    ): any => {
        return !options.short ? {
            statusCode: statusCode,
            message,
            code,
            timestamp: new Date().toISOString(),
            path: request.url,
            method: request.method,
            details: exceptionResponse
        } : message
    };

export interface IResponseError {
    statusCode: number;
    message: string | string[];
    code: string;
    timestamp: string;
    path: string;
    method: string;
    exceptionResponse: any;
}


export const getErrorStatus = (exception: any) => {
    let message = (exception as any).message?.message ?? "Internal Server Error";
    let code = 'HttpException';
    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let exceptionResponse = exception.response;

    switch (exception.constructor) {
        case HttpException:
            status = (exception as HttpException).getStatus();
            message = getErrorsMessages(exception);
            break;
        case UnauthorizedException:
            status = (exception as HttpException).getStatus();
            message = getErrorsMessages(exception);
            code = (exception as any).code;
            break;
        case BadRequestException:
            status = (exception as BadRequestException).getStatus();
            message = getErrorsMessages(exception);
            code = (exception as any).code;
            break;
        case ConflictException:
            status = (exception as ConflictException).getStatus();
            message = getErrorsMessages(exception);
            code = (exception as any).code;
            break;
        case PreconditionFailedException:
            status = (exception as PreconditionFailedException).getStatus();
            message = getErrorsMessages(exception);
            code = (exception as any).code;
            break;
        case NotFoundException:
            status = (exception as NotFoundException).getStatus();
            message = (exception as NotFoundException).message;
            code = (exception as any).code;
            break;
        case ForbiddenException:
            status = (exception as ForbiddenException).getStatus();
            message = (exception as ForbiddenException).message;
            code = (exception as any).code;
            break;
        case Error:
            if ((exception as any).code === "ENOENT") {
                status = HttpStatus.NOT_FOUND
                message = `Endpoint or file not found ${exception}`;
                code = (exception as any).code;
            }
            break;
        default:
            status = HttpStatus.INTERNAL_SERVER_ERROR;
            message = (exception as InternalServerErrorException).message;
            code = (exception as any).code;
            break;
    }

    return {
        message,
        code,
        status,
        exceptionResponse
    }
}

export const getErrorsMessages = (exception: any) => {
    let exceptionResponse = (exception as BadRequestException).getResponse();
    let errorsObjects = (exceptionResponse as any).message
    if (errorsObjects instanceof Array && errorsObjects.some((error) => error instanceof ValidationError)) {
        let errorMessages: string[] = [];
        errorsObjects.forEach(
            (errorObject) => {
                let constraints = errorObject.constraints;
                Object.keys(constraints).forEach(
                    (key) => {
                        errorMessages.push(constraints[key]);
                    }
                );
            }
        );
        return errorMessages;
    }
    return (exceptionResponse as any).message ?? exceptionResponse;
}