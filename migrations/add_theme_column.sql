-- Migration: Add theme column to users table
-- Run this script on your database to add the theme column

-- For Super Admin tenant (master database, user schema)
ALTER TABLE "user"."users" 
ADD COLUMN IF NOT EXISTS "theme" VARCHAR(255) DEFAULT 'light' NOT NULL;

-- If you have multiple tenants, run this for each tenant database
-- Replace 'tenant_db_name' and 'user' schema name as needed
-- ALTER TABLE "user"."users" 
-- ADD COLUMN IF NOT EXISTS "theme" VARCHAR(255) DEFAULT 'light' NOT NULL;

-- Verify the column was added
-- SELECT column_name, data_type, column_default 
-- FROM information_schema.columns 
-- WHERE table_schema = 'user' AND table_name = 'users' AND column_name = 'theme';

