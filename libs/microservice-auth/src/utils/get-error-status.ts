import { BadRequestException, ConflictException, ForbiddenException, HttpException, HttpStatus, InternalServerErrorException, NotFoundException, UnauthorizedException } from '@nestjs/common';


export const getErrorStatus = (exception: any) => {
    let message = (exception as any).message?.message ?? "Internal Server Error";
    let code = 'HttpException';
    let status = HttpStatus.INTERNAL_SERVER_ERROR;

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
        status
    }
}

export const getErrorsMessages = (exception: any) => {
    let exceptionResponse = (exception as BadRequestException).getResponse();
    let errorsObjects = (exceptionResponse as any).message
    return (exceptionResponse as any).message ?? exceptionResponse;
}