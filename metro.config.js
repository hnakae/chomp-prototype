// Learn more https://docs.expo.dev/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// expo-sqlite on web runs a WebAssembly build of SQLite (only needed for the web preview;
// iOS/Android in Expo Go use the native module).
config.resolver.assetExts.push('wasm');

// SQLite on web needs a cross-origin-isolated page. "credentialless" (instead of
// "require-corp") keeps remote food photos loading in the dev server.
config.server.enhanceMiddleware = (middleware) => (req, res, next) => {
  res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  return middleware(req, res, next);
};

module.exports = config;
