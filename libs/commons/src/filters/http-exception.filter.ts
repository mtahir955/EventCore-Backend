import {
    ExceptionFilter,
    Catch,
    ArgumentsHost,
    HttpException,
    HttpStatus,
    Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

export interface ErrorResponse {
    success: false;
    message: string;
    details?: string;
    statusCode: number;
    timestamp: string;
    path: string;
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
    private readonly logger = new Logger('ExceptionFilter');

    catch(exception: unknown, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        const request = ctx.getRequest<Request>();

        let status: number;
        let message: string;
        let details: string | undefined;

        if (exception instanceof HttpException) {
            status = exception.getStatus();
            const exceptionResponse = exception.getResponse();
            
            if (typeof exceptionResponse === 'string') {
                message = exceptionResponse;
            } else if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
                const responseObj = exceptionResponse as any;
                message = responseObj.message || exception.message || 'An error occurred';
                details = responseObj.error || responseObj.details;
            } else {
                message = exception.message || 'An error occurred';
            }
        } else if (exception instanceof Error) {
            status = HttpStatus.INTERNAL_SERVER_ERROR;
            message = 'Internal server error';
            details = process.env.NODE_ENV === 'development' ? exception.message : undefined;
            
            // Log system-level errors with stack trace
            this.logger.error(
                `Unhandled exception: ${exception.message}`,
                exception.stack,
                `${request.method} ${request.url}`,
            );
        } else {
            status = HttpStatus.INTERNAL_SERVER_ERROR;
            message = 'Internal server error';
        }

        const errorResponse: ErrorResponse = {
            success: false,
            message,
            ...(details && { details }),
            statusCode: status,
            timestamp: new Date().toISOString(),
            path: request.url,
        };

        // Log error for debugging (but don't expose sensitive info in response)
        if (status >= 500) {
            this.logger.error(
                `HTTP ${status} Error: ${message}`,
                exception instanceof Error ? exception.stack : undefined,
                `${request.method} ${request.url}`,
            );
        } else {
            this.logger.warn(
                `HTTP ${status} Error: ${message}`,
                `${request.method} ${request.url}`,
            );
        }

        response.status(status).json(errorResponse);
    }
}

