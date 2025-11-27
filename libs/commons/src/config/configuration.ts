export default () => ({
    db: {
        type: (process.env.DB_TYPE as 'postgres') || 'postgres',
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT ?? '5432', 10),
        username: process.env.DB_USERNAME || 'postgres',
        password: process.env.DB_PASSWORD || 'abcd1234',
        name: process.env.DB_NAME || 'eventra_main',
    }, jwt: {
        secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key',
        expiration: process.env.JWT_EXPIRES_IN || '1h',
    }, ports: {
        admin: process.env.ADMIN_PORT || 8082,
        auth: process.env.AUTH_PORT || 8081,
        gateway: process.env.GATEWAY_PORT || 8080,
        user: process.env.USER_PORT || 8083,
    },
    superAdminTenantId: process.env.SUPER_ADMIN_TENANT_ID || '9923a60e-1049-412c-a67c-386157b63ed8',
});
