const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🧪 Running All Integration Tests for Event Core...\n');
console.log('='.repeat(80));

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
const results = [];

testFiles.forEach((testFile, index) => {
    console.log(`\n[${index + 1}/${testFiles.length}] Running: ${path.basename(testFile)}`);
    console.log('-'.repeat(80));
    
    const outputFile = `test-output-${index}.txt`;
    
    try {
        execSync(
            `node_modules\\.bin\\jest.cmd "${testFile}" --no-coverage --testTimeout=60000 --maxWorkers=1 > "${outputFile}" 2>&1`,
            { 
                encoding: 'utf-8',
                cwd: __dirname,
                stdio: 'inherit'
            }
        );
        
        // Read output file
        if (fs.existsSync(outputFile)) {
            const output = fs.readFileSync(outputFile, 'utf-8');
            console.log(output);
            
            if (output.includes('PASS') || output.includes('✓')) {
                console.log(`\n✅ ${path.basename(testFile)} - PASSED`);
                passed++;
                results.push({ file: path.basename(testFile), status: 'PASSED' });
            } else if (output.includes('FAIL') || output.includes('✕')) {
                console.log(`\n❌ ${path.basename(testFile)} - FAILED`);
                failed++;
                results.push({ file: path.basename(testFile), status: 'FAILED' });
            }
            
            // Clean up
            try { fs.unlinkSync(outputFile); } catch (e) {}
        } else {
            console.log(`⚠️  ${path.basename(testFile)} - No output file generated`);
        }
    } catch (error) {
        console.log(`\n❌ ${path.basename(testFile)} - FAILED`);
        console.log(`Error: ${error.message}`);
        failed++;
        results.push({ file: path.basename(testFile), status: 'FAILED', error: error.message });
    }
});

console.log('\n' + '='.repeat(80));
console.log(`\n📊 Test Summary:`);
console.log(`   ✅ Passed: ${passed}`);
console.log(`   ❌ Failed: ${failed}`);
console.log(`   📝 Total:  ${testFiles.length}`);
console.log('\n' + '='.repeat(80));

console.log('\n📋 Detailed Results:');
results.forEach((result, idx) => {
    const icon = result.status === 'PASSED' ? '✅' : '❌';
    console.log(`   ${icon} ${idx + 1}. ${result.file} - ${result.status}`);
    if (result.error) {
        console.log(`      Error: ${result.error}`);
    }
});

process.exit(failed > 0 ? 1 : 0);

