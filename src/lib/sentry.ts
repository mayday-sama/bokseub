import * as Sentry from '@sentry/react-native';

/**
 * Crash reporting. Only turned on when a DSN is set (see .env.example), so
 * local builds and forks send nothing. No personal data is attached.
 */
const dsn = process.env.EXPO_PUBLIC_SENTRY_DSN;

export const sentryEnabled = Boolean(dsn);

if (dsn) {
  Sentry.init({
    dsn,
    sendDefaultPii: false,
    tracesSampleRate: 0.2,
  });
}

export { Sentry };
