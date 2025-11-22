const { Client } = require('pg');
const path = require('path');

// Load environment variables
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

async function fixPermissionsNull() {
    console.log('🔧 Fixing permissions table null values...\n');
    
    const dbHost = process.env.DB_HOST || 'localhost';
    const dbPort = parseInt(process.env.DB_PORT || '5432', 10);
    const dbUser = process.env.DB_USERNAME || 'postgres';
    const dbPass = process.env.DB_PASSWORD || 'abcd1234';
    const dbName = process.env.DB_NAME || 'eventra_main';
    const userSchema = process.env.DB_SCHEMA_USER || 'user';

    console.log(`📋 Configuration:`);
    console.log(`   Host: ${dbHost}:${dbPort}`);
    console.log(`   User: ${dbUser}`);
    console.log(`   Database: ${dbName}`);
    console.log(`   Schema: ${userSchema}\n`);

    const client = new Client({
        host: dbHost,
        port: dbPort,
        user: dbUser,
        password: dbPass,
        database: dbName,
    });

    try {
        await client.connect();
        console.log('✅ Connected to database\n');

        // First, drop constraint if it exists to allow cleanup
        console.log('\n🔓 Temporarily dropping constraint to allow cleanup...');
        try {
            await client.query(`
                ALTER TABLE "${userSchema}"."permissions" 
                DROP CONSTRAINT IF EXISTS permissions_name_not_null;
            `);
            console.log('✅ Constraint dropped (temporarily)');
        } catch (e) {
            console.log('ℹ️  No constraint to drop');
        }

        // Check for permissions with null or empty names
        const nullCheck = await client.query(`
            SELECT COUNT(*) as count 
            FROM "${userSchema}"."permissions" 
            WHERE name IS NULL OR name = '' OR TRIM(name) = '';
        `);

        const nullCount = parseInt(nullCheck.rows[0].count);
        console.log(`📊 Found ${nullCount} permission(s) with null/empty names`);

        if (nullCount > 0) {
            // Show what we're deleting
            const nullPerms = await client.query(`
                SELECT id, name, description 
                FROM "${userSchema}"."permissions" 
                WHERE name IS NULL OR name = '' OR TRIM(name) = '';
            `);
            
            console.log('\n🗑️  Permissions with null/empty names:');
            nullPerms.rows.forEach(perm => {
                console.log(`   - ID: ${perm.id}, Name: ${perm.name || 'NULL'}, Description: ${perm.description || 'N/A'}`);
            });

            // First, remove references from junction tables
            console.log('\n🔗 Removing references from junction tables...');
            await client.query(`
                DELETE FROM "${userSchema}"."user_permissions" 
                WHERE permission_id IN (
                    SELECT id FROM "${userSchema}"."permissions" 
                    WHERE name IS NULL OR name = '' OR TRIM(name) = ''
                );
            `);
            
            await client.query(`
                DELETE FROM "${userSchema}"."role_permissions" 
                WHERE permission_id IN (
                    SELECT id FROM "${userSchema}"."permissions" 
                    WHERE name IS NULL OR name = '' OR TRIM(name) = ''
                );
            `);

            // Delete permissions with null/empty names
            await client.query(`
                DELETE FROM "${userSchema}"."permissions" 
                WHERE name IS NULL OR name = '' OR TRIM(name) = '';
            `);
            console.log(`\n✅ Deleted ${nullCount} permission(s) with null/empty names`);
        }

        // Re-add constraint after cleanup
        console.log('\n📝 Re-adding NOT NULL constraint...');
        try {
            await client.query(`
                ALTER TABLE "${userSchema}"."permissions" 
                ADD CONSTRAINT permissions_name_not_null CHECK (name IS NOT NULL AND name != '');
            `);
            console.log('✅ Constraint added successfully');
        } catch (e) {
            if (e.message.includes('already exists')) {
                console.log('ℹ️  Constraint already exists');
            } else if (e.message.includes('violates check constraint')) {
                console.log('⚠️  Warning: Some permissions still violate the constraint');
                console.log('   Please check the data and run this script again');
                throw e;
            } else {
                throw e;
            }
        }

        // Verify all permissions have names
        const verify = await client.query(`
            SELECT COUNT(*) as total, 
                   COUNT(name) as with_name,
                   COUNT(*) - COUNT(name) as null_count
            FROM "${userSchema}"."permissions";
        `);

        console.log('\n📊 Verification:');
        console.log(`   Total permissions: ${verify.rows[0].total}`);
        console.log(`   With names: ${verify.rows[0].with_name}`);
        console.log(`   Null names: ${verify.rows[0].null_count}`);

        if (parseInt(verify.rows[0].null_count) === 0) {
            console.log('\n✅ All permissions have valid names!');
        } else {
            console.log('\n⚠️  Warning: Some permissions still have null names');
        }

        console.log('\n✅ Permissions table fixed successfully!\n');
        
    } catch (error) {
        console.error(`\n❌ Error: ${error.message}`);
        console.error(error.stack);
        process.exit(1);
    } finally {
        await client.end();
    }
}

// Run the script
fixPermissionsNull()
    .then(() => {
        console.log('🎉 All done!');
        process.exit(0);
    })
    .catch((error) => {
        console.error('\n💥 Fatal error:', error);
        process.exit(1);
    });

