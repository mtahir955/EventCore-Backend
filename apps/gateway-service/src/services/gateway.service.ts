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
        // Best practice: Use /api/v1 prefix for versioning
        let serviceName: string;
        let targetPath: string;

        // Handle /api/v1 prefix (recommended)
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
                targetPath = `/${pathParts.join('/')}`;
            }
            // Route user operations to user service
            else if (pathParts[0] === 'users' || pathParts[0] === 'roles' || pathParts[0] === 'permissions') {
                serviceName = 'users';
                // For /api/v1/users/... remove /api/v1 prefix, keep /users/... for user-service
                targetPath = `/${pathParts.join('/')}`;
            }
            else {
                throw new Error(`Unknown API endpoint: ${pathParts[0]}`);
            }
        }
        // Handle direct tenant routes: /tenants/... (route to admin service)
        else if (req.path.startsWith('/tenants/')) {
            serviceName = 'admin';
            targetPath = req.path; // Keep the full path
        }
        // Handle service-based routing: /admin/tenants, /auth/login, /users/...
        else if (req.path.startsWith('/admin/')) {
            serviceName = 'admin';
            targetPath = req.path.replace('/admin', '');
        }
        else if (req.path.startsWith('/auth/')) {
            serviceName = 'auth';
            // Keep the full path including /auth prefix since auth-service controller uses @Controller('auth')
            targetPath = req.path;
        }
        else if (req.path.startsWith('/users/')) {
            serviceName = 'users';
            // Handle /users/users/... pattern - remove one /users prefix when forwarding
            // Frontend calls: /users/users/me/theme → Gateway forwards to: /users/me/theme
            if (req.path.startsWith('/users/users/')) {
                targetPath = req.path.replace('/users/users', '/users');
            } else {
                // For /users/... (single prefix), keep as is since user-service uses @Controller('users')
                targetPath = req.path;
            }
        }
        // Legacy format: /service-name/... (for backward compatibility)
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
