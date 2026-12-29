const { spawnSync } = require('child_process');

const cucumber = spawnSync(process.execPath, [
  'node_modules/@cucumber/cucumber/bin/cucumber.js',
  'features/web',
  '--format',
  'progress',
  '--format',
  'json:reports/cucumber-report.json'
], {
  stdio: 'inherit'
});

const generator = spawnSync(process.execPath, ['scripts/generate-cucumber-report.js'], {
  stdio: 'inherit'
});

if (generator.status !== 0) {
  process.exit(generator.status || 1);
}

process.exit(cucumber.status ?? 1);
