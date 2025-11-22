const path = require('path');

// Try to load dotenv if available
try {
    require('dotenv').config();
} catch (e) {
    console.log('⚠️  dotenv not found, using environment variables or defaults');
}

// Try to load typeorm
let DataSource;
try {
    DataSource = require('typeorm').DataSource;
} catch (e) {
    console.error('❌ TypeORM not found. Please install dependencies: npm install');
    process.exit(1);
}

/**
 * Script to drop and recreate all databases for development
 * This will:
 * 1. Drop all tenant databases
 * 2. Drop the main database
 * 3. Recreate the main database
 * 4. The application will recreate tenant databases on startup
 */

async function resetDatabases() {
    console.log('🔄 Starting database reset script...');
    
    const dbType = process.env.DB_TYPE || 'postgres';
    const dbHost = process.env.DB_HOST || 'localhost';
    const dbPort = parseInt(process.env.DB_PORT || '5432', 10);
    const dbUser = process.env.DB_USERNAME || 'postgres';
    const dbPass = process.env.DB_PASSWORD || 'abcd1234';
    const dbName = process.env.DB_NAME || 'eventra_main';

    console.log('🔄 Starting database reset...');
    console.log(`   Type: ${dbType}`);
    console.log(`   Host: ${dbHost}:${dbPort}`);
    console.log(`   User: ${dbUser}`);
    console.log(`   Main DB: ${dbName}`);

    // Connect to postgres database
    const rootConnection = new DataSource({
        type: dbType,
        host: dbHost,
        port: dbPort,
        username: dbUser,
        password: dbPass,
        database: 'postgres',
    });

    try {
        await rootConnection.initialize();
        console.log('✅ Connected to PostgreSQL');

        // Get list of all databases (excluding system databases)
        const databases = await rootConnection.query(`
            SELECT datname 
            FROM pg_database 
            WHERE datistemplate = false 
            AND datname NOT IN ('postgres', 'template0', 'template1')
            ORDER BY datname;
        `);

        console.log(`\n📋 Found ${databases.length} databases to check:`);
        databases.forEach(db => console.log(`   - ${db.datname}`));

        // Drop all databases that match our pattern or are tenant databases
        const databasesToDrop = databases
            .map(db => db.datname)
            .filter(name => 
                name === dbName || 
                name.startsWith('tenant_') || 
                name.includes('_tenant') ||
                name === 'eventra_main'
            );

        if (databasesToDrop.length === 0) {
            console.log('\n✅ No databases to drop');
        } else {
            console.log(`\n🗑️  Dropping ${databasesToDrop.length} database(s):`);
            
            for (const dbNameToDrop of databasesToDrop) {
                try {
                    // Terminate all connections to the database
                    await rootConnection.query(`
                        SELECT pg_terminate_backend(pg_stat_activity.pid)
                        FROM pg_stat_activity
                        WHERE pg_stat_activity.datname = $1
                        AND pid <> pg_backend_pid();
                    `, [dbNameToDrop]);

                    // Drop the database
                    await rootConnection.query(`DROP DATABASE IF EXISTS "${dbNameToDrop}";`);
                    console.log(`   ✅ Dropped: ${dbNameToDrop}`);
                } catch (error) {
                    console.error(`   ❌ Failed to drop ${dbNameToDrop}: ${error.message}`);
                }
            }
        }

        // Recreate the main database
        console.log(`\n📦 Creating main database: ${dbName}`);
        await rootConnection.query(`CREATE DATABASE "${dbName}";`);
        console.log(`   ✅ Created: ${dbName}`);

        console.log('\n✅ Database reset completed successfully!');
        console.log('   The application will recreate schemas and tables on next startup.');
        
    } catch (error) {
        console.error(`\n❌ Error during database reset: ${error.message}`);
        console.error(error.stack);
        process.exit(1);
    } finally {
        if (rootConnection.isInitialized) {
            await rootConnection.destroy();
        }
    }
}

// Run the script
resetDatabases()
    .then(() => {
        console.log('\n🎉 All done!');
        process.exit(0);
    })
    .catch((error) => {
        console.error('\n💥 Fatal error:', error);
        process.exit(1);
    });

