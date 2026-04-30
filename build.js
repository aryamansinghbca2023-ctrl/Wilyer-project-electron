const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

function run(cmd) {
  console.log(`Running: ${cmd}`);
  execSync(cmd, { stdio: 'inherit' });
}

// Ensure dist exists
if (!fs.existsSync('dist')) {
  fs.mkdirSync('dist');
}

// Compile main and preload using tsc
run('npx tsc');

// Bundle renderer using esbuild
run('npx -y esbuild src/renderer/index.ts --bundle --outfile=dist/renderer/index.js --platform=browser');

// Copy HTML and CSS to dist
run('npx copyfiles -u 1 "src/renderer/**/*.html" "src/renderer/**/*.css" dist/');
console.log('Build completed successfully.');
