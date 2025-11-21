const { spawn } = require('child_process');
const path = require('path');

console.log('🧪 Running Event Core Test Suite...\n');

const jestPath = path.join(__dirname, 'node_modules', '.bin', 'jest.cmd');
const testFiles = [
    'apps/admin-service/src/services/super-admin.service.spec.ts',
    'apps/admin-service/src/services/tenant.service.spec.ts',
    'apps/auth-service/src/services/auth.service.spec.ts',
    'apps/user-service/src/services/user.service.spec.ts',
    'libs/commons/src/services/email.service.spec.ts',
];

const jest = spawn(`"${jestPath}"`, [
    ...testFiles,
    '--verbose',
    '--no-coverage',
    '--colors',
].join(' '), {
    stdio: 'inherit',
    shell: true,
});

jest.on('close', (code) => {
    console.log(`\n✅ Tests completed with exit code: ${code}`);
    process.exit(code);
});

jest.on('error', (error) => {
    console.error('❌ Error running tests:', error);
    process.exit(1);
});

