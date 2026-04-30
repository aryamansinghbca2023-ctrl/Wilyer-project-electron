const fs = require('fs');
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));

pkg.main = 'dist/main/main.js';
pkg.scripts = {
  ...pkg.scripts,
  "start": "node build.js && electron .",
  "build": "node build.js && electron-builder --win --x64"
};
pkg.build = {
  "appId": "com.wilyer.digitalsignage",
  "productName": "WilyerSignagePlayer",
  "directories": {
    "output": "release"
  },
  "win": {
    "target": ["nsis", "portable"]
  },
  "nsis": {
    "oneClick": false,
    "perMachine": true,
    "allowToChangeInstallationDirectory": true
  },
  "files": [
    "dist/**/*",
    "assets/**/*",
    "package.json"
  ]
};

fs.writeFileSync('package.json', JSON.stringify(pkg, null, 2));
console.log('package.json updated');
