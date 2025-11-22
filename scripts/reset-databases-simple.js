const { Client } = require('pg');
const path = require('path');

// Load environment variables
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

async function resetDatabases() {
    console.log('🔄 Starting database reset script...\n');
    
    const dbHost = process.env.DB_HOST || 'localhost';
    const dbPort = parseInt(process.env.DB_PORT || '5432', 10);
    const dbUser = process.env.DB_USERNAME || 'postgres';
    const dbPass = process.env.DB_PASSWORD || 'abcd1234';
    const dbName = process.env.DB_NAME || 'eventra_main';

    console.log(`📋 Configuration:`);
    console.log(`   Host: ${dbHost}:${dbPort}`);
    console.log(`   User: ${dbUser}`);
    console.log(`   Main DB: ${dbName}\n`);

    // Connect to postgres database
    const client = new Client({
        host: dbHost,
        port: dbPort,
        user: dbUser,
        password: dbPass,
        database: 'postgres',
    });

    try {
        await client.connect();
        console.log('✅ Connected to PostgreSQL\n');

        // Get list of all databases (excluding system databases)
        const dbResult = await client.query(`
            SELECT datname 
            FROM pg_database 
            WHERE datistemplate = false 
            AND datname NOT IN ('postgres', 'template0', 'template1')
            ORDER BY datname;
        `);

        const databases = dbResult.rows.map(row => row.datname);
        console.log(`📋 Found ${databases.length} database(s):`);
        databases.forEach(db => console.log(`   - ${db}`));

        // Drop all databases that match our pattern
        const databasesToDrop = databases.filter(name => 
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
                    await client.query(`
                        SELECT pg_terminate_backend(pg_stat_activity.pid)
                        FROM pg_stat_activity
                        WHERE pg_stat_activity.datname = $1
                        AND pid <> pg_backend_pid();
                    `, [dbNameToDrop]);

                    // Drop the database
                    await client.query(`DROP DATABASE IF EXISTS "${dbNameToDrop}";`);
                    console.log(`   ✅ Dropped: ${dbNameToDrop}`);
                } catch (error) {
                    console.error(`   ❌ Failed to drop ${dbNameToDrop}: ${error.message}`);
                }
            }
        }

        // Recreate the main database
        console.log(`\n📦 Creating main database: ${dbName}`);
        try {
            await client.query(`CREATE DATABASE "${dbName}";`);
            console.log(`   ✅ Created: ${dbName}`);
        } catch (error) {
            if (error.message.includes('already exists')) {
                console.log(`   ℹ️  Database ${dbName} already exists`);
            } else {
                throw error;
            }
        }

        console.log('\n✅ Database reset completed successfully!');
        console.log('   The application will recreate schemas and tables on next startup.\n');
        
    } catch (error) {
        console.error(`\n❌ Error during database reset: ${error.message}`);
        console.error(error.stack);
        process.exit(1);
    } finally {
        await client.end();
    }
}

// Run the script
resetDatabases()
    .then(() => {
        console.log('🎉 All done!');
        process.exit(0);
    })
    .catch((error) => {
        console.error('\n💥 Fatal error:', error);
        process.exit(1);
    });

