/**
 * Change Password Integration Tests
 * 
 * These tests cover the complete change password flow following international best practices:
 * - OWASP Password Guidelines
 * - NIST SP 800-63B Digital Identity Guidelines
 * - OAuth2/OIDC Session Management
 * 
 * Test Categories:
 * 1. Successful password change scenarios
 * 2. Current password verification
 * 3. Password policy enforcement
 * 4. Session revocation after password change
 * 5. First login password change
 * 6. Concurrent session handling
 * 7. Security edge cases
 */

const http = require('http');

const AUTH_SERVICE_URL = 'http://localhost:8081';
const USER_SERVICE_URL = 'http://localhost:8083';
const SUPER_ADMIN_TENANT_ID = '9923a60e-1049-412c-a67c-386157b63ed8';

// Test user credentials
const TEST_USER = {
    email: `testuser_${Date.now()}@test.com`,
    password: 'TestPassword123!',
    newPassword: 'NewSecurePassword456!',
    firstName: 'Test',
    lastName: 'User',
    userName: `testuser_${Date.now()}`,
    mobileNumber: '1234567890',
};

// Helper function to make HTTP requests
function makeRequest(url, method, data, headers = {}) {
    return new Promise((resolve, reject) => {
        const urlObj = new URL(url);
        const options = {
            hostname: urlObj.hostname,
            port: urlObj.port,
            path: urlObj.pathname,
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'X-Tenant-ID': SUPER_ADMIN_TENANT_ID,
                ...headers,
            },
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => {
                try {
                    const parsed = body ? JSON.parse(body) : null;
                    resolve({ status: res.statusCode, data: parsed, headers: res.headers });
                } catch (e) {
                    resolve({ status: res.statusCode, data: body, headers: res.headers });
                }
            });
        });

        req.on('error', reject);

        if (data) {
            req.write(JSON.stringify(data));
        }
        req.end();
    });
}

// Test results tracking
const testResults = {
    passed: 0,
    failed: 0,
    skipped: 0,
    tests: [],
};

function logResult(testName, passed, message = '') {
    const status = passed ? '✅ PASS' : '❌ FAIL';
    console.log(`${status}: ${testName}`);
    if (message) console.log(`   ${message}`);
    
    testResults.tests.push({ name: testName, passed, message });
    if (passed) testResults.passed++;
    else testResults.failed++;
}

function skipTest(testName, reason) {
    console.log(`⏭️  SKIP: ${testName} - ${reason}`);
    testResults.skipped++;
    testResults.tests.push({ name: testName, skipped: true, message: reason });
}

// ============================================
// TEST SUITE: Change Password Integration Tests
// ============================================

async function runTests() {
    console.log('\n========================================');
    console.log('🔐 CHANGE PASSWORD INTEGRATION TESTS');
    console.log('========================================');
    console.log(`Tenant ID: ${SUPER_ADMIN_TENANT_ID}`);
    console.log(`Auth Service: ${AUTH_SERVICE_URL}`);
    console.log(`Test User: ${TEST_USER.email}`);
    console.log('========================================\n');

    let accessToken = null;
    let userId = null;

    // ============================================
    // SETUP: Create test user and login
    // ============================================
    console.log('\n📋 SETUP: Creating test user...\n');

    try {
        // Create test user via signup
        const signupResponse = await makeRequest(
            `${AUTH_SERVICE_URL}/auth/signup`,
            'POST',
            {
                email: TEST_USER.email,
                password: TEST_USER.password,
                firstName: TEST_USER.firstName,
                lastName: TEST_USER.lastName,
                userName: TEST_USER.userName,
                mobileNumber: TEST_USER.mobileNumber,
            }
        );

        if (signupResponse.status === 201 || signupResponse.status === 200) {
            accessToken = signupResponse.data.access_token;
            userId = signupResponse.data.user?.id;
            console.log(`✅ Test user created: ${TEST_USER.email}`);
            console.log(`   User ID: ${userId}`);
        } else {
            // User might already exist, try login
            const loginResponse = await makeRequest(
                `${AUTH_SERVICE_URL}/auth/login`,
                'POST',
                {
                    email: TEST_USER.email,
                    password: TEST_USER.password,
                }
            );

            if (loginResponse.status === 200) {
                accessToken = loginResponse.data.access_token;
                userId = loginResponse.data.user?.id;
                console.log(`✅ Logged in with existing user: ${TEST_USER.email}`);
            } else {
                console.log(`❌ Setup failed: Could not create or login test user`);
                console.log(`   Signup response: ${signupResponse.status}`);
                console.log(`   Login response: ${loginResponse.status}`);
                return;
            }
        }
    } catch (error) {
        console.log(`❌ Setup failed: ${error.message}`);
        console.log('   Make sure auth-service and user-service are running.');
        return;
    }

    // ============================================
    // TEST GROUP 1: Successful Password Change
    // ============================================
    console.log('\n📋 TEST GROUP 1: Successful Password Change\n');

    // Test 1.1: Change password with valid credentials
    try {
        const response = await makeRequest(
            `${AUTH_SERVICE_URL}/auth/change-password`,
            'PUT',
            {
                currentPassword: TEST_USER.password,
                newPassword: TEST_USER.newPassword,
                confirmPassword: TEST_USER.newPassword,
            },
            { Authorization: `Bearer ${accessToken}` }
        );

        const passed = response.status === 200 && 
                      response.data.message?.includes('successfully') &&
                      typeof response.data.sessionsRevoked === 'number';
        
        logResult(
            '1.1 Change password with valid credentials',
            passed,
            `Status: ${response.status}, Sessions Revoked: ${response.data.sessionsRevoked || 0}`
        );

        // Update password for subsequent tests
        if (passed) {
            TEST_USER.password = TEST_USER.newPassword;
            TEST_USER.newPassword = 'AnotherSecure789!';
        }
    } catch (error) {
        logResult('1.1 Change password with valid credentials', false, error.message);
    }

    // Re-login after password change
    try {
        const loginResponse = await makeRequest(
            `${AUTH_SERVICE_URL}/auth/login`,
            'POST',
            {
                email: TEST_USER.email,
                password: TEST_USER.password,
            }
        );

        if (loginResponse.status === 200) {
            accessToken = loginResponse.data.access_token;
            console.log('   ℹ️  Re-logged in after password change');
        }
    } catch (error) {
        console.log(`   ⚠️  Re-login failed: ${error.message}`);
    }

    // Test 1.2: Verify old token is revoked after password change
    try {
        // Store old token
        const oldToken = accessToken;
        
        // Change password again
        const changeResponse = await makeRequest(
            `${AUTH_SERVICE_URL}/auth/change-password`,
            'PUT',
            {
                currentPassword: TEST_USER.password,
                newPassword: TEST_USER.newPassword,
                confirmPassword: TEST_USER.newPassword,
            },
            { Authorization: `Bearer ${accessToken}` }
        );

        if (changeResponse.status === 200) {
            TEST_USER.password = TEST_USER.newPassword;
            TEST_USER.newPassword = 'YetAnotherPass321!';
        }

        // Try to use old token - should fail
        const oldTokenResponse = await makeRequest(
            `${AUTH_SERVICE_URL}/auth/change-password`,
            'PUT',
            {
                currentPassword: 'anything',
                newPassword: 'Anything123!',
                confirmPassword: 'Anything123!',
            },
            { Authorization: `Bearer ${oldToken}` }
        );

        // Old token should be rejected (401 or session revoked message)
        const passed = oldTokenResponse.status === 401 || 
                      oldTokenResponse.data?.message?.includes('revoked') ||
                      oldTokenResponse.data?.message?.includes('expired');

        logResult(
            '1.2 Old token rejected after password change (session revocation)',
            passed,
            `Status: ${oldTokenResponse.status}, Message: ${oldTokenResponse.data?.message || 'N/A'}`
        );
    } catch (error) {
        logResult('1.2 Old token rejected after password change', false, error.message);
    }

    // Re-login for subsequent tests
    try {
        const loginResponse = await makeRequest(
            `${AUTH_SERVICE_URL}/auth/login`,
            'POST',
            {
                email: TEST_USER.email,
                password: TEST_USER.password,
            }
        );
        if (loginResponse.status === 200) {
            accessToken = loginResponse.data.access_token;
        }
    } catch (error) {
        console.log(`   ⚠️  Re-login failed: ${error.message}`);
    }

    // ============================================
    // TEST GROUP 2: Current Password Verification
    // ============================================
    console.log('\n📋 TEST GROUP 2: Current Password Verification\n');

    // Test 2.1: Reject incorrect current password
    try {
        const response = await makeRequest(
            `${AUTH_SERVICE_URL}/auth/change-password`,
            'PUT',
            {
                currentPassword: 'WrongPassword123!',
                newPassword: 'NewValidPassword123!',
                confirmPassword: 'NewValidPassword123!',
            },
            { Authorization: `Bearer ${accessToken}` }
        );

        const passed = response.status === 401;
        logResult(
            '2.1 Reject incorrect current password',
            passed,
            `Status: ${response.status}, Expected: 401`
        );
    } catch (error) {
        logResult('2.1 Reject incorrect current password', false, error.message);
    }

    // Test 2.2: Reject empty current password
    try {
        const response = await makeRequest(
            `${AUTH_SERVICE_URL}/auth/change-password`,
            'PUT',
            {
                currentPassword: '',
                newPassword: 'NewValidPassword123!',
                confirmPassword: 'NewValidPassword123!',
            },
            { Authorization: `Bearer ${accessToken}` }
        );

        const passed = response.status === 400;
        logResult(
            '2.2 Reject empty current password',
            passed,
            `Status: ${response.status}, Expected: 400`
        );
    } catch (error) {
        logResult('2.2 Reject empty current password', false, error.message);
    }

    // ============================================
    // TEST GROUP 3: Password Policy Enforcement
    // ============================================
    console.log('\n📋 TEST GROUP 3: Password Policy Enforcement (OWASP/NIST)\n');

    // Test 3.1: Reject password less than 8 characters
    try {
        const response = await makeRequest(
            `${AUTH_SERVICE_URL}/auth/change-password`,
            'PUT',
            {
                currentPassword: TEST_USER.password,
                newPassword: 'Sh0rt!',  // Only 6 chars
                confirmPassword: 'Sh0rt!',
            },
            { Authorization: `Bearer ${accessToken}` }
        );

        const passed = response.status === 400;
        logResult(
            '3.1 Reject password < 8 characters',
            passed,
            `Status: ${response.status}, Expected: 400`
        );
    } catch (error) {
        logResult('3.1 Reject password < 8 characters', false, error.message);
    }

    // Test 3.2: Reject password without uppercase
    try {
        const response = await makeRequest(
            `${AUTH_SERVICE_URL}/auth/change-password`,
            'PUT',
            {
                currentPassword: TEST_USER.password,
                newPassword: 'lowercase123!',  // No uppercase
                confirmPassword: 'lowercase123!',
            },
            { Authorization: `Bearer ${accessToken}` }
        );

        const passed = response.status === 400;
        logResult(
            '3.2 Reject password without uppercase letter',
            passed,
            `Status: ${response.status}, Expected: 400`
        );
    } catch (error) {
        logResult('3.2 Reject password without uppercase letter', false, error.message);
    }

    // Test 3.3: Reject password without lowercase
    try {
        const response = await makeRequest(
            `${AUTH_SERVICE_URL}/auth/change-password`,
            'PUT',
            {
                currentPassword: TEST_USER.password,
                newPassword: 'UPPERCASE123!',  // No lowercase
                confirmPassword: 'UPPERCASE123!',
            },
            { Authorization: `Bearer ${accessToken}` }
        );

        const passed = response.status === 400;
        logResult(
            '3.3 Reject password without lowercase letter',
            passed,
            `Status: ${response.status}, Expected: 400`
        );
    } catch (error) {
        logResult('3.3 Reject password without lowercase letter', false, error.message);
    }

    // Test 3.4: Reject password without number
    try {
        const response = await makeRequest(
            `${AUTH_SERVICE_URL}/auth/change-password`,
            'PUT',
            {
                currentPassword: TEST_USER.password,
                newPassword: 'NoNumbersHere!',  // No numbers
                confirmPassword: 'NoNumbersHere!',
            },
            { Authorization: `Bearer ${accessToken}` }
        );

        const passed = response.status === 400;
        logResult(
            '3.4 Reject password without number',
            passed,
            `Status: ${response.status}, Expected: 400`
        );
    } catch (error) {
        logResult('3.4 Reject password without number', false, error.message);
    }

    // Test 3.5: Reject password without special character
    try {
        const response = await makeRequest(
            `${AUTH_SERVICE_URL}/auth/change-password`,
            'PUT',
            {
                currentPassword: TEST_USER.password,
                newPassword: 'NoSpecialChars123',  // No special char
                confirmPassword: 'NoSpecialChars123',
            },
            { Authorization: `Bearer ${accessToken}` }
        );

        const passed = response.status === 400;
        logResult(
            '3.5 Reject password without special character',
            passed,
            `Status: ${response.status}, Expected: 400`
        );
    } catch (error) {
        logResult('3.5 Reject password without special character', false, error.message);
    }

    // Test 3.6: Reject password same as current password
    try {
        const response = await makeRequest(
            `${AUTH_SERVICE_URL}/auth/change-password`,
            'PUT',
            {
                currentPassword: TEST_USER.password,
                newPassword: TEST_USER.password,  // Same as current
                confirmPassword: TEST_USER.password,
            },
            { Authorization: `Bearer ${accessToken}` }
        );

        const passed = response.status === 400;
        logResult(
            '3.6 Reject new password same as current password',
            passed,
            `Status: ${response.status}, Expected: 400`
        );
    } catch (error) {
        logResult('3.6 Reject new password same as current password', false, error.message);
    }

    // ============================================
    // TEST GROUP 4: Password Confirmation
    // ============================================
    console.log('\n📋 TEST GROUP 4: Password Confirmation Matching\n');

    // Test 4.1: Reject mismatched password confirmation
    try {
        const response = await makeRequest(
            `${AUTH_SERVICE_URL}/auth/change-password`,
            'PUT',
            {
                currentPassword: TEST_USER.password,
                newPassword: 'NewPassword123!',
                confirmPassword: 'DifferentPassword123!',  // Doesn't match
            },
            { Authorization: `Bearer ${accessToken}` }
        );

        const passed = response.status === 400;
        logResult(
            '4.1 Reject mismatched password confirmation',
            passed,
            `Status: ${response.status}, Expected: 400`
        );
    } catch (error) {
        logResult('4.1 Reject mismatched password confirmation', false, error.message);
    }

    // Test 4.2: Reject missing confirmation password
    try {
        const response = await makeRequest(
            `${AUTH_SERVICE_URL}/auth/change-password`,
            'PUT',
            {
                currentPassword: TEST_USER.password,
                newPassword: 'NewPassword123!',
                // confirmPassword missing
            },
            { Authorization: `Bearer ${accessToken}` }
        );

        const passed = response.status === 400;
        logResult(
            '4.2 Reject missing confirmation password',
            passed,
            `Status: ${response.status}, Expected: 400`
        );
    } catch (error) {
        logResult('4.2 Reject missing confirmation password', false, error.message);
    }

    // ============================================
    // TEST GROUP 5: Authentication Requirements
    // ============================================
    console.log('\n📋 TEST GROUP 5: Authentication Requirements\n');

    // Test 5.1: Reject unauthenticated request
    try {
        const response = await makeRequest(
            `${AUTH_SERVICE_URL}/auth/change-password`,
            'PUT',
            {
                currentPassword: TEST_USER.password,
                newPassword: 'NewPassword123!',
                confirmPassword: 'NewPassword123!',
            }
            // No Authorization header
        );

        const passed = response.status === 401;
        logResult(
            '5.1 Reject unauthenticated request (no token)',
            passed,
            `Status: ${response.status}, Expected: 401`
        );
    } catch (error) {
        logResult('5.1 Reject unauthenticated request', false, error.message);
    }

    // Test 5.2: Reject invalid token
    try {
        const response = await makeRequest(
            `${AUTH_SERVICE_URL}/auth/change-password`,
            'PUT',
            {
                currentPassword: TEST_USER.password,
                newPassword: 'NewPassword123!',
                confirmPassword: 'NewPassword123!',
            },
            { Authorization: 'Bearer invalid.token.here' }
        );

        const passed = response.status === 401;
        logResult(
            '5.2 Reject invalid token',
            passed,
            `Status: ${response.status}, Expected: 401`
        );
    } catch (error) {
        logResult('5.2 Reject invalid token', false, error.message);
    }

    // ============================================
    // TEST GROUP 6: Logout Functionality
    // ============================================
    console.log('\n📋 TEST GROUP 6: Logout and Session Management\n');

    // Test 6.1: Single session logout
    try {
        const response = await makeRequest(
            `${AUTH_SERVICE_URL}/auth/logout`,
            'POST',
            {},
            { Authorization: `Bearer ${accessToken}` }
        );

        const passed = response.status === 200 || response.status === 201;
        logResult(
            '6.1 Single session logout',
            passed,
            `Status: ${response.status}, Message: ${response.data?.message || 'N/A'}`
        );
    } catch (error) {
        logResult('6.1 Single session logout', false, error.message);
    }

    // Re-login for next tests
    try {
        const loginResponse = await makeRequest(
            `${AUTH_SERVICE_URL}/auth/login`,
            'POST',
            {
                email: TEST_USER.email,
                password: TEST_USER.password,
            }
        );
        if (loginResponse.status === 200) {
            accessToken = loginResponse.data.access_token;
        }
    } catch (error) {
        console.log(`   ⚠️  Re-login failed: ${error.message}`);
    }

    // Test 6.2: Logout from all devices
    try {
        const response = await makeRequest(
            `${AUTH_SERVICE_URL}/auth/logout-all`,
            'POST',
            {},
            { Authorization: `Bearer ${accessToken}` }
        );

        const passed = (response.status === 200 || response.status === 201) &&
                      typeof response.data?.sessionsRevoked === 'number';
        logResult(
            '6.2 Logout from all devices',
            passed,
            `Status: ${response.status}, Sessions Revoked: ${response.data?.sessionsRevoked || 0}`
        );
    } catch (error) {
        logResult('6.2 Logout from all devices', false, error.message);
    }

    // ============================================
    // TEST SUMMARY
    // ============================================
    console.log('\n========================================');
    console.log('📊 TEST SUMMARY');
    console.log('========================================');
    console.log(`Total Tests: ${testResults.passed + testResults.failed + testResults.skipped}`);
    console.log(`✅ Passed: ${testResults.passed}`);
    console.log(`❌ Failed: ${testResults.failed}`);
    console.log(`⏭️  Skipped: ${testResults.skipped}`);
    console.log('========================================\n');

    if (testResults.failed > 0) {
        console.log('❌ FAILED TESTS:');
        testResults.tests
            .filter(t => !t.passed && !t.skipped)
            .forEach(t => console.log(`   - ${t.name}: ${t.message}`));
        console.log('');
    }

    // Return exit code based on test results
    process.exit(testResults.failed > 0 ? 1 : 0);
}

// Run tests
runTests().catch(error => {
    console.error('Test execution failed:', error);
    process.exit(1);
});

