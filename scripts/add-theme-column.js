/**
 * Script to add theme column to users table
 * Run with: node scripts/add-theme-column.js
 */

const { Client } = require('pg');
require('dotenv').config();

async function addThemeColumn() {
    const client = new Client({
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432', 10),
        user: process.env.DB_USERNAME || 'postgres',
        password: process.env.DB_PASSWORD || 'abcd1234',
        database: process.env.DB_NAME || 'eventra_main',
    });

    try {
        await client.connect();
        console.log('✅ Connected to database');

        const userSchema = process.env.DB_SCHEMA_USER || 'user';
        
        // Check if column already exists
        const checkQuery = `
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_schema = $1 
            AND table_name = 'users' 
            AND column_name = 'theme';
        `;
        
        const checkResult = await client.query(checkQuery, [userSchema]);
        
        if (checkResult.rows.length > 0) {
            console.log('ℹ️  Theme column already exists in users table');
            return;
        }

        // Add the column
        const alterQuery = `
            ALTER TABLE "${userSchema}"."users" 
            ADD COLUMN "theme" VARCHAR(255) DEFAULT 'light' NOT NULL;
        `;
        
        await client.query(alterQuery);
        console.log(`✅ Successfully added theme column to "${userSchema}"."users" table`);
        
        // Update existing users to have 'light' theme if they don't have it
        const updateQuery = `
            UPDATE "${userSchema}"."users" 
            SET theme = 'light' 
            WHERE theme IS NULL OR theme = '';
        `;
        
        const updateResult = await client.query(updateQuery);
        console.log(`✅ Updated ${updateResult.rowCount} existing users with default theme`);
        
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    } finally {
        await client.end();
    }
}

addThemeColumn();

