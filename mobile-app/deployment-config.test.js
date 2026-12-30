const fs = require('node:fs');
const path = require('node:path');
const app = require('./app.json').expo;
const eas = require('./eas.json');

describe('mobile deployment configuration', () => {
  test('uses the production app version and identifiers', () => {
    expect(app.version).toBe('1.0.1');
    expect(app.ios.bundleIdentifier).toBe('com.moviefi.app');
    expect(app.android.package).toBe('com.moviefi.app');
  });

  test('all configured image assets exist', () => {
    const configuredPaths = [
      app.icon,
      app.splash.image,
      app.android.adaptiveIcon.foregroundImage,
      app.web.favicon,
    ];

    for (const assetPath of configuredPaths) {
      expect(fs.existsSync(path.join(__dirname, assetPath))).toBe(true);
    }
  });

  test('production builds use the EAS production environment', () => {
    expect(eas.build.production.environment).toBe('production');
  });
});