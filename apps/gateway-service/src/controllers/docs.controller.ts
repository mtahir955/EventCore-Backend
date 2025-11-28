import { Controller, Get, Res, Req } from '@nestjs/common';
import type { Response, Request } from 'express';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { ConfigService } from '@nestjs/config';
import { Public } from '@app/commons/decorators/guard.decorator';

@Controller('docs')
@Public()
export class DocsController {
    private readonly serviceMap = {
        admin: {
            name: 'Admin Service',
            url: 'http://localhost:8082',
            path: '/admin/docs',
        },
        auth: {
            name: 'Auth Service',
            url: 'http://localhost:8081',
            path: '/auth/docs',
        },
        users: {
            name: 'User Service',
            url: 'http://localhost:8083',
            path: '/users/docs',
        },
    };

    constructor(
        private readonly httpService: HttpService,
        private readonly configService: ConfigService,
    ) {}

    /**
     * Main docs page - shows links to all service docs
     */
    @Get()
    async getDocsIndex(@Res() res: Response) {
        const html = `
<!DOCTYPE html>
<html>
<head>
    <title>Event Core - API Documentation</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 40px 20px;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
        }
        .header {
            text-align: center;
            color: white;
            margin-bottom: 50px;
        }
        .header h1 {
            font-size: 3em;
            margin-bottom: 10px;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.2);
        }
        .header p {
            font-size: 1.2em;
            opacity: 0.9;
        }
        .services-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 30px;
            margin-top: 40px;
        }
        .service-card {
            background: white;
            border-radius: 15px;
            padding: 30px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
            transition: transform 0.3s, box-shadow 0.3s;
            cursor: pointer;
        }
        .service-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 15px 40px rgba(0,0,0,0.3);
        }
        .service-card h2 {
            color: #667eea;
            margin-bottom: 15px;
            font-size: 1.8em;
        }
        .service-card p {
            color: #666;
            margin-bottom: 20px;
            line-height: 1.6;
        }
        .service-card a {
            display: inline-block;
            background: #667eea;
            color: white;
            padding: 12px 24px;
            border-radius: 8px;
            text-decoration: none;
            font-weight: bold;
            transition: background 0.3s;
        }
        .service-card a:hover {
            background: #764ba2;
        }
        .info-box {
            background: rgba(255,255,255,0.2);
            border-radius: 10px;
            padding: 20px;
            margin-top: 30px;
            color: white;
        }
        .info-box h3 {
            margin-bottom: 10px;
        }
        .info-box code {
            background: rgba(0,0,0,0.2);
            padding: 2px 8px;
            border-radius: 4px;
            font-family: 'Courier New', monospace;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🚀 Event Core API Documentation</h1>
            <p>Multi-Tenant Event Management System</p>
        </div>

        <div class="services-grid">
            <div class="service-card" onclick="window.location.href='/docs/admin'">
                <h2>🔧 Admin Service</h2>
                <p>Tenant management, RBAC setup, and super admin operations</p>
                <a href="/docs/admin">View Documentation →</a>
            </div>

            <div class="service-card" onclick="window.location.href='/docs/auth'">
                <h2>🔐 Auth Service</h2>
                <p>User authentication, login, signup (email & OAuth), and password management</p>
                <a href="/docs/auth">View Documentation →</a>
            </div>

            <div class="service-card" onclick="window.location.href='/docs/users'">
                <h2>👥 User Service</h2>
                <p>User management, roles, permissions, and BUYER signup</p>
                <a href="/docs/users">View Documentation →</a>
            </div>
        </div>

        <div class="info-box">
            <h3>📝 Quick Info</h3>
            <p><strong>Default Tenant ID:</strong> <code>9923a60e-1049-412c-a67c-386157b63ed8</code></p>
            <p><strong>Gateway Port:</strong> <code>8080</code></p>
            <p>All services support the <code>X-Tenant-ID</code> header. If not provided, the default Super Admin Tenant ID will be used.</p>
        </div>
    </div>
</body>
</html>
        `;
        res.setHeader('Content-Type', 'text/html');
        res.send(html);
    }

    /**
     * Proxy to Admin Service Swagger
     */
    @Get('admin')
    async getAdminDocs(@Req() req: Request, @Res() res: Response) {
        return this.proxySwaggerUI('admin', req, res);
    }

    /**
     * Proxy to Auth Service Swagger
     */
    @Get('auth')
    async getAuthDocs(@Req() req: Request, @Res() res: Response) {
        return this.proxySwaggerUI('auth', req, res);
    }

    /**
     * Proxy to User Service Swagger
     */
    @Get('users')
    async getUserDocs(@Req() req: Request, @Res() res: Response) {
        return this.proxySwaggerUI('users', req, res);
    }

    /**
     * Get aggregated Swagger JSON from all services
     */
    @Get('all-json')
    async getAllDocsJson(@Res() res: Response) {
        try {
            const services = ['admin', 'auth', 'users'];
            const docs: any = {
                openapi: '3.0.0',
                info: {
                    title: 'Event Core - All Services API',
                    description: 'Aggregated API documentation for all Event Core services',
                    version: '1.0.0',
                },
                servers: [
                    { url: 'http://localhost:8080', description: 'Gateway Server' },
                ],
                paths: {},
                components: {
                    schemas: {},
                    securitySchemes: {
                        bearerAuth: {
                            type: 'http',
                            scheme: 'bearer',
                            bearerFormat: 'JWT',
                        },
                        apiKeyAuth: {
                            type: 'apiKey',
                            in: 'header',
                            name: 'X-Tenant-ID',
                        },
                    },
                },
            };

            // Fetch docs from each service
            for (const service of services) {
                try {
                    const serviceInfo = this.serviceMap[service];
                    const response = await firstValueFrom(
                        this.httpService.get(`${serviceInfo.url}/docs-json`),
                    );
                    
                    if (response.data && response.data.paths) {
                        // Use paths as-is (no microservice name prefix)
                        // Gateway routes already handle clean URLs: /auth/*, /users/*, /tenants/*
                        Object.keys(response.data.paths).forEach(path => {
                            docs.paths[path] = response.data.paths[path];
                        });

                        // Merge schemas
                        if (response.data.components?.schemas) {
                            Object.assign(docs.components.schemas, response.data.components.schemas);
                        }
                    }
                } catch (error: any) {
                    // Log error but continue with other services
                    // Error is already handled in the catch block
                }
            }

            res.json(docs);
        } catch (error) {
            res.status(500).json({ error: 'Failed to aggregate documentation' });
        }
    }

    /**
     * Unified Swagger UI showing all services
     */
    @Get('all')
    async getAllDocs(@Res() res: Response) {
        const html = `
<!DOCTYPE html>
<html>
<head>
    <title>Event Core - Unified API Documentation</title>
    <link rel="stylesheet" type="text/css" href="https://unpkg.com/swagger-ui-dist@5.10.3/swagger-ui.css" />
    <style>
        html { box-sizing: border-box; overflow: -moz-scrollbars-vertical; overflow-y: scroll; }
        *, *:before, *:after { box-sizing: inherit; }
        body { margin:0; background: #fafafa; }
    </style>
</head>
<body>
    <div id="swagger-ui"></div>
    <script src="https://unpkg.com/swagger-ui-dist@5.10.3/swagger-ui-bundle.js"></script>
    <script src="https://unpkg.com/swagger-ui-dist@5.10.3/swagger-ui-standalone-preset.js"></script>
    <script>
        window.onload = function() {
            const ui = SwaggerUIBundle({
                url: '/docs/all-json',
                dom_id: '#swagger-ui',
                deepLinking: true,
                presets: [
                    SwaggerUIBundle.presets.apis,
                    SwaggerUIStandalonePreset
                ],
                plugins: [
                    SwaggerUIBundle.plugins.DownloadUrl
                ],
                layout: "StandaloneLayout",
                requestInterceptor: (req) => {
                    // Add default tenant ID if not present
                    if (!req.headers['X-Tenant-ID']) {
                        req.headers['X-Tenant-ID'] = '9923a60e-1049-412c-a67c-386157b63ed8';
                    }
                    return req;
                }
            });
        };
    </script>
</body>
</html>
        `;
        res.setHeader('Content-Type', 'text/html');
        res.send(html);
    }

    /**
     * Proxy Swagger UI from a specific service
     */
    private async proxySwaggerUI(serviceName: string, req: Request, res: Response) {
        const serviceInfo = this.serviceMap[serviceName];
        if (!serviceInfo) {
            return res.status(404).send('Service not found');
        }

        try {
            // Get the Swagger JSON and render Swagger UI
            const jsonResponse = await firstValueFrom(
                this.httpService.get(`${serviceInfo.url}/docs-json`),
            );

            const swaggerJson = jsonResponse.data;
            
            // Update server URLs to use gateway
            if (swaggerJson.servers) {
                swaggerJson.servers = swaggerJson.servers.map((server: any) => ({
                    ...server,
                    url: `http://localhost:8080/${serviceName}`,
                }));
            } else {
                swaggerJson.servers = [{ url: `http://localhost:8080/${serviceName}` }];
            }

            // Render Swagger UI with the JSON
            const html = `
<!DOCTYPE html>
<html>
<head>
    <title>${serviceInfo.name} - API Documentation</title>
    <link rel="stylesheet" type="text/css" href="https://unpkg.com/swagger-ui-dist@5.10.3/swagger-ui.css" />
    <style>
        html { box-sizing: border-box; overflow: -moz-scrollbars-vertical; overflow-y: scroll; }
        *, *:before, *:after { box-sizing: inherit; }
        body { margin:0; background: #fafafa; }
        .swagger-ui .topbar { display: none; }
    </style>
</head>
<body>
    <div id="swagger-ui"></div>
    <script src="https://unpkg.com/swagger-ui-dist@5.10.3/swagger-ui-bundle.js"></script>
    <script src="https://unpkg.com/swagger-ui-dist@5.10.3/swagger-ui-standalone-preset.js"></script>
    <script>
        window.onload = function() {
            const swaggerJson = ${JSON.stringify(swaggerJson)};
            const ui = SwaggerUIBundle({
                spec: swaggerJson,
                dom_id: '#swagger-ui',
                deepLinking: true,
                presets: [
                    SwaggerUIBundle.presets.apis,
                    SwaggerUIStandalonePreset
                ],
                plugins: [
                    SwaggerUIBundle.plugins.DownloadUrl
                ],
                layout: "StandaloneLayout",
                requestInterceptor: (req) => {
                    // Add default tenant ID if not present
                    if (!req.headers['X-Tenant-ID']) {
                        req.headers['X-Tenant-ID'] = '9923a60e-1049-412c-a67c-386157b63ed8';
                    }
                    // Ensure requests go through gateway
                    if (req.url && !req.url.startsWith('http')) {
                        req.url = 'http://localhost:8080/${serviceName}' + req.url;
                    }
                    return req;
                }
            });
        };
    </script>
    <div style="position: fixed; bottom: 20px; right: 20px; z-index: 9999;">
        <a href="/docs" style="background: #667eea; color: white; padding: 10px 20px; border-radius: 5px; text-decoration: none; font-weight: bold;">
            ← Back to Docs Index
        </a>
    </div>
</body>
</html>
            `;

            res.setHeader('Content-Type', 'text/html');
            res.send(html);
        } catch (error: any) {
            res.status(503).send(`
                <!DOCTYPE html>
                <html>
                <head>
                    <title>Service Unavailable</title>
                    <style>
                        body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
                        h1 { color: #d32f2f; }
                        a { color: #667eea; text-decoration: none; font-weight: bold; }
                    </style>
                </head>
                <body>
                    <h1>⚠️ Service Unavailable</h1>
                    <p>Unable to connect to <strong>${serviceInfo.name}</strong>.</p>
                    <p>Please ensure the service is running on <code>${serviceInfo.url}</code></p>
                    <p><a href="/docs">← Back to Documentation Index</a></p>
                </body>
                </html>
            `);
        }
    }
}

