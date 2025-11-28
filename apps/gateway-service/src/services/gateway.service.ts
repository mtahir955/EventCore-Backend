import {Injectable, Logger} from '@nestjs/common';
import {HttpService} from '@nestjs/axios';
import {firstValueFrom} from 'rxjs';
import {Request} from 'express';
import FormData from 'form-data';

@Injectable()
export class GatewayService {
    private readonly logger = new Logger(GatewayService.name);
    // Map service names to their URLs
    private serviceMap = {
        auth: 'http://localhost:8081', 
        admin: 'http://localhost:8082', 
        users: 'http://localhost:8083',
    };

    constructor(private readonly httpService: HttpService) {
    }

    async forwardRequest(req: Request) {
        // Skip docs routes - they're handled by DocsController
        if (req.path.startsWith('/docs')) {
            throw new Error('Docs routes should be handled by DocsController');
        }

        // Route mapping: Gateway path → Service path
        // Best Practice: Frontend calls clean URLs, Gateway routes to correct service
        // Frontend: /auth/login → Gateway forwards to: http://localhost:8081/auth/login
        // Frontend: /users/me/theme → Gateway forwards to: http://localhost:8083/users/me/theme
        // Frontend: /tenants → Gateway forwards to: http://localhost:8082/tenants
        let serviceName: string;
        let targetPath: string;

        // Handle /api/v1 prefix (recommended for versioning)
        if (req.path.startsWith('/api/v1/')) {
            const pathWithoutPrefix = req.path.replace('/api/v1', '');
            const pathParts = pathWithoutPrefix.split('/').filter(Boolean);
            
            // Route tenant operations to admin service
            if (pathParts[0] === 'tenants') {
                serviceName = 'admin';
                targetPath = `/tenants${pathParts.length > 1 ? '/' + pathParts.slice(1).join('/') : ''}`;
            }
            // Route auth operations to auth service
            else if (pathParts[0] === 'auth' || pathParts[0] === 'login' || pathParts[0] === 'signup') {
                serviceName = 'auth';
                // Reconstruct path with /auth prefix for auth-service controller
                targetPath = pathParts[0] === 'auth' 
                    ? `/${pathParts.join('/')}` 
                    : `/auth/${pathParts.join('/')}`;
            }
            // Route user operations to user service
            else if (pathParts[0] === 'users' || pathParts[0] === 'roles' || pathParts[0] === 'permissions') {
                serviceName = 'users';
                // Reconstruct path with /users prefix for user-service controller
                targetPath = `/${pathParts.join('/')}`;
            }
            else {
                throw new Error(`Unknown API endpoint: ${pathParts[0]}`);
            }
        }
        // Best Practice: Clean URLs - Frontend doesn't need to know about microservices
        // Route /auth/* to auth-service (controller: @Controller('auth'))
        else if (req.path.startsWith('/auth/')) {
            serviceName = 'auth';
            // Forward as-is: /auth/login → http://localhost:8081/auth/login
            targetPath = req.path;
        }
        // Route /users/* to user-service (controller: @Controller('users'))
        else if (req.path.startsWith('/users/')) {
            serviceName = 'users';
            // Forward as-is: /users/me/theme → http://localhost:8083/users/me/theme
            targetPath = req.path;
        }
        // Route /tenants/* to admin-service (controller: @Controller('tenants'))
        else if (req.path.startsWith('/tenants/')) {
            serviceName = 'admin';
            // Forward as-is: /tenants → http://localhost:8082/tenants
            targetPath = req.path;
        }
        // Legacy support: /admin/* routes (for backward compatibility)
        else if (req.path.startsWith('/admin/')) {
            serviceName = 'admin';
            targetPath = req.path.replace('/admin', '');
        }
        // Fallback: Try to infer service from first path segment
        else {
            const [_, firstSegment, ...pathParts] = req.path.split('/');
            serviceName = firstSegment;
            targetPath = `/${pathParts.join('/')}`;
        }

        const baseUrl = this.serviceMap[serviceName];

        if (!baseUrl) {
            throw new Error(`Unknown service: ${serviceName}`);
        }

        const targetUrl = `${baseUrl}${targetPath}`;
        const method = req.method.toLowerCase();

        // Clone headers, remove problematic ones
        const headers: Record<string, any> = {...req.headers};
        delete headers['host'];
        delete headers['content-length'];

        // Prepare payload
        let payload: any;

        if (req.is('multipart/form-data')) {
            // Handle file uploads
            const files = (req as any).files;
            const formData = new FormData();

            // Append regular fields
            for (const [key, value] of Object.entries(req.body)) {
                formData.append(key, value as any);
            }

            // Append files
            if (files) {
                for (const [key, fileList] of Object.entries(files)) {
                    const fileArray = Array.isArray(fileList) ? fileList : [fileList];
                    for (const file of fileArray) {
                        formData.append(key, file.buffer, file.originalname);
                    }
                }
            }

            payload = formData;
            // FormData sets correct Content-Type headers
            Object.assign(headers, formData.getHeaders());
        } else {
            // JSON payload
            payload = {...req.body};
            headers['content-type'] = 'application/json';
        }

        // Log incoming payload for debugging
        // this.logger.log(`Gateway received: ${req.method} ${req.path}`);
        // this.logger.log(`Incoming payload: ${JSON.stringify(payload, null, 2)}`);
        // this.logger.log(`Forwarding to: ${method.toUpperCase()} ${targetUrl}`);

        try {
            const response = await firstValueFrom(this.httpService.request({
                url: targetUrl,
                method,
                data: payload,
                headers,
                params: req.query,
                timeout: 30_000,
                maxBodyLength: Infinity,
                maxContentLength: Infinity,
                validateStatus: () => true, // allow non-2xx responses
            }),);

            // this.logger.log(`Response ${response.status} from ${serviceName}`);
            return response.data;
        } catch (error: any) {
            this.logger.error(`Error forwarding request to ${serviceName}: ${error.message}`);

            if (error.code === 'ECONNABORTED') {
                throw new Error(`Request to ${serviceName} timed out (30s)`);
            }

            if (error.response) {
                return {
                    statusCode: error.response.status, message: error.response.data,
                };
            }
            throw error;
        }
    }
}
