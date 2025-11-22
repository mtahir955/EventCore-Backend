import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
    HttpStatus,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface StandardResponse<T> {
    statusCode: number;
    message: string;
    data?: T;
    page?: number;
    size?: number;
    total?: number;
    totalPages?: number;
    timestamp: string;
    path: string;
}

@Injectable()
export class TransformResponseInterceptor<T> implements NestInterceptor<T, StandardResponse<T>> {
    intercept(context: ExecutionContext, next: CallHandler): Observable<StandardResponse<T>> {
        const request = context.switchToHttp().getRequest();
        const response = context.switchToHttp().getResponse();
        const statusCode = response.statusCode || HttpStatus.OK;
        const path = request.url;

        return next.handle().pipe(
            map((data) => {
                // If data is already in standard format, return as is
                if (data && typeof data === 'object' && 'statusCode' in data && 'data' in data) {
                    return {
                        ...data,
                        timestamp: new Date().toISOString(),
                        path,
                    };
                }

                // Handle paginated responses
                if (data && typeof data === 'object' && 'data' in data && 'meta' in data) {
                    const { data: responseData, meta } = data;
                    return {
                        statusCode,
                        message: 'Success',
                        data: responseData,
                        page: meta.page,
                        size: meta.limit,
                        total: meta.total,
                        totalPages: meta.totalPages,
                        timestamp: new Date().toISOString(),
                        path,
                    };
                }

                // Handle simple success messages
                if (data && typeof data === 'object' && 'message' in data) {
                    return {
                        statusCode,
                        message: data.message,
                        data: data.id ? { id: data.id, ...data } : data,
                        timestamp: new Date().toISOString(),
                        path,
                    };
                }

                // Default response format
                return {
                    statusCode,
                    message: 'Success',
                    data: data,
                    timestamp: new Date().toISOString(),
                    path,
                };
            }),
        );
    }
}

