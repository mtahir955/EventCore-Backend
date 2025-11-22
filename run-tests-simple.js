const { spawn } = require('child_process');
const path = require('path');

const testFiles = [
    'test/integration/auth-flow.integration.spec.ts',
    'test/integration/tenant-flow.integration.spec.ts',
    'test/integration/user-signup-flow.integration.spec.ts',
    'test/integration/rbac-flow.integration.spec.ts',
    'test/integration/complete-flow.integration.spec.ts',
    'test/integration/super-admin-tenant-production.spec.ts',
];

console.log('🧪 Running All Integration Tests for Event Core...\n');
console.log('='.repeat(80));

let currentTest = 0;
let passed = 0;
let failed = 0;

function runNextTest() {
    if (currentTest >= testFiles.length) {
        console.log('\n' + '='.repeat(80));
        console.log(`\n📊 Final Test Summary:`);
        console.log(`   ✅ Passed: ${passed}`);
        console.log(`   ❌ Failed: ${failed}`);
        console.log(`   📝 Total:  ${testFiles.length}`);
        console.log('\n' + '='.repeat(80));
        process.exit(failed > 0 ? 1 : 0);
    }

    const testFile = testFiles[currentTest];
    const testName = path.basename(testFile);
    
    console.log(`\n[${currentTest + 1}/${testFiles.length}] Running: ${testName}`);
    console.log('-'.repeat(80));

    const jest = spawn('node_modules\\.bin\\jest.cmd', [
        testFile,
        '--no-coverage',
        '--testTimeout=60000',
        '--maxWorkers=1'
    ], {
        cwd: __dirname,
        stdio: 'inherit',
        shell: true
    });

    jest.on('close', (code) => {
        if (code === 0) {
            console.log(`\n✅ ${testName} - PASSED\n`);
            passed++;
        } else {
            console.log(`\n❌ ${testName} - FAILED (exit code: ${code})\n`);
            failed++;
        }
        
        currentTest++;
        setTimeout(runNextTest, 1000); // Small delay between tests
    });
}

runNextTest();

