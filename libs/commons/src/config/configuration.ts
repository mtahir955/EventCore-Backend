export default () => ({
    db: {
        type: (process.env.DB_TYPE as 'postgres') || 'postgres',
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT ?? '5432', 10),
        username: process.env.DB_USERNAME || 'postgres',
        password: process.env.DB_PASSWORD || 'abcd1234',
        name: process.env.DB_NAME || 'eventra_main',
    },
    jwt: {
        secret: process.env.JWT_SECRET,
        expiration: process.env.JWT_EXPIRATION,
    },
    ports: {
        admin: process.env.ADMIN_PORT,
        auth: process.env.AUTH_PORT,
    },
});
