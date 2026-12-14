const { getSentryExpoConfig } = require('@sentry/react-native/metro');
const { withNativeWind } = require('nativewind/metro');

// Sentry's helper replaces Expo's getDefaultConfig and adds source map support.
const config = getSentryExpoConfig(__dirname);

// Drizzle migrations (.sql) and the SQLite WebAssembly build used on web (.wasm).
config.resolver.sourceExts.push('sql');
config.resolver.assetExts.push('wasm');

// expo-sqlite on web uses SharedArrayBuffer, which browsers only allow on
// "cross-origin isolated" pages. These two headers turn that on in development.
const previousMiddleware = config.server.enhanceMiddleware;
config.server.enhanceMiddleware = (middleware, metroServer) => {
  const enhanced = previousMiddleware ? previousMiddleware(middleware, metroServer) : middleware;
  return (req, res, next) => {
    res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    return enhanced(req, res, next);
  };
};

module.exports = withNativeWind(config, { input: './src/global.css' });
