const FormData = require('form-data');
const fs = require('fs');
const path = require('path');
const axios = require('axios');

// Configuration
const AUTH_SERVICE_URL = 'http://localhost:8081';
const ADMIN_SERVICE_URL = 'http://localhost:8082';
const SUPER_ADMIN_EMAIL = 'owner@event-core.com';
const SUPER_ADMIN_PASSWORD = 'event@core#master';

async function testCreateTenant() {
    try {
        console.log('🔐 Step 1: Logging in as super admin...');
        
        // Step 1: Login to get token
        const loginResponse = await axios.post(`${AUTH_SERVICE_URL}/auth/login`, {
            email: SUPER_ADMIN_EMAIL,
            password: SUPER_ADMIN_PASSWORD,
        }, {
            headers: {
                'Content-Type': 'application/json',
            }
        });

        const accessToken = loginResponse.data.access_token;
        console.log('✅ Login successful!');
        console.log(`   Token: ${accessToken.substring(0, 50)}...`);

        // Step 2: Create test files
        console.log('\n📁 Step 2: Creating test files...');
        const testDir = path.join(__dirname, 'test-files');
        if (!fs.existsSync(testDir)) {
            fs.mkdirSync(testDir, { recursive: true });
        }

        // Create simple test image files (using text files as placeholders)
        const logoPath = path.join(testDir, 'logo.png');
        const bannerPath = path.join(testDir, 'banner.png');
        const faviconPath = path.join(testDir, 'favicon.ico');

        // Create simple text files as test files (in dev, any file works)
        fs.writeFileSync(logoPath, 'FAKE PNG LOGO DATA');
        fs.writeFileSync(bannerPath, 'FAKE PNG BANNER DATA');
        fs.writeFileSync(faviconPath, 'FAKE ICO FAVICON DATA');

        console.log('✅ Test files created');

        // Step 3: Create tenant with files
        console.log('\n🏢 Step 3: Creating tenant with files...');
        
        const formData = new FormData();
        
        // Add files
        formData.append('logo', fs.createReadStream(logoPath), {
            filename: 'logo.png',
            contentType: 'image/png'
        });
        formData.append('banner', fs.createReadStream(bannerPath), {
            filename: 'banner.png',
            contentType: 'image/png'
        });
        formData.append('favicon', fs.createReadStream(faviconPath), {
            filename: 'favicon.ico',
            contentType: 'image/x-icon'
        });

        // Add tenant data
        formData.append('name', 'Test Event Company');
        formData.append('email', 'test@eventcompany.com');
        formData.append('subDomain', `test-${Date.now()}`);
        formData.append('customDomain', 'test-eventcompany.com');
        formData.append('status', 'ACTIVE');
        formData.append('theme', 'light');
        formData.append('contactEmail', 'contact@testcompany.com');
        formData.append('contactPhone', '123-456-7890');
        formData.append('phoneCountryCode', '+1');
        formData.append('address', '123 Test Street');
        formData.append('city', 'Test City');
        formData.append('state', 'TS');
        formData.append('country', 'USA');
        formData.append('postalCode', '12345');
        formData.append('companyName', 'Test Event Company Inc.');
        formData.append('industry', 'Event Management');
        formData.append('timezone', 'America/New_York');
        formData.append('locale', 'en');
        formData.append('currency', 'USD');
        formData.append('primaryColor', '#FF5733');
        formData.append('secondaryColor', '#33FF57');
        
        // Admin user info
        formData.append('adminEmail', 'admin@testcompany.com');
        formData.append('adminPassword', 'AdminPassword123!');
        formData.append('adminFirstName', 'Admin');
        formData.append('adminLastName', 'User');
        formData.append('adminMobileNumber', '1234567890');
        formData.append('adminUserName', 'adminuser');

        const createResponse = await axios.post(
            `${ADMIN_SERVICE_URL}/tenants`,
            formData,
            {
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    ...formData.getHeaders(),
                },
                maxContentLength: Infinity,
                maxBodyLength: Infinity,
            }
        );

        console.log('✅ Tenant created successfully!');
        console.log('\n📋 Response:');
        console.log(JSON.stringify(createResponse.data, null, 2));

        // Cleanup test files
        console.log('\n🧹 Cleaning up test files...');
        fs.unlinkSync(logoPath);
        fs.unlinkSync(bannerPath);
        fs.unlinkSync(faviconPath);
        fs.rmdirSync(testDir);
        console.log('✅ Cleanup complete');

    } catch (error) {
        console.error('\n❌ Error:', error.message);
        if (error.response) {
            console.error('   Status:', error.response.status);
            console.error('   Data:', JSON.stringify(error.response.data, null, 2));
        }
        process.exit(1);
    }
}

// Run the test
testCreateTenant();

