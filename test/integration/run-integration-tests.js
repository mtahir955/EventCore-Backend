const { execSync } = require('child_process');
const path = require('path');

console.log('🧪 Running Integration Tests for Event Core...\n');
console.log('='.repeat(60));

const testFiles = [
    'test/integration/auth-flow.integration.spec.ts',
    'test/integration/tenant-flow.integration.spec.ts',
    'test/integration/user-signup-flow.integration.spec.ts',
    'test/integration/rbac-flow.integration.spec.ts',
    'test/integration/complete-flow.integration.spec.ts',
    'test/integration/super-admin-tenant-production.spec.ts',
];

let passed = 0;
let failed = 0;

testFiles.forEach((testFile, index) => {
    console.log(`\n[${index + 1}/${testFiles.length}] Running: ${path.basename(testFile)}`);
    console.log('-'.repeat(60));
    
    try {
        const result = execSync(
            `node_modules\\.bin\\jest.cmd "${testFile}" --no-coverage --silent=false`,
            { 
                encoding: 'utf-8',
                stdio: 'inherit',
                cwd: __dirname + '/../..'
            }
        );
        console.log(`✅ ${path.basename(testFile)} - PASSED`);
        passed++;
    } catch (error) {
        console.log(`❌ ${path.basename(testFile)} - FAILED`);
        failed++;
    }
});

console.log('\n' + '='.repeat(60));
console.log(`\n📊 Test Summary:`);
console.log(`   ✅ Passed: ${passed}`);
console.log(`   ❌ Failed: ${failed}`);
console.log(`   📝 Total:  ${testFiles.length}`);
console.log('\n' + '='.repeat(60));

process.exit(failed > 0 ? 1 : 0);

