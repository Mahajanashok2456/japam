import * as Sentry from '@sentry/react-native';
import type { ErrorEvent } from '@sentry/react-native';

const SENTRY_DSN = (process.env.EXPO_PUBLIC_SENTRY_DSN || '').trim();

const IGNORED_NETWORK_NOISE =
  /Network request failed|Failed to fetch|AbortError|timed out|Internet connection appears to be offline/i;

let isInitialized = false;

function scrubEvent(event: ErrorEvent): ErrorEvent | null {
  const firstExceptionMsg = event.exception?.values?.[0]?.value || '';
  const combinedMsg = `${event.message || ''} ${firstExceptionMsg}`;

  // Preserve the 5,000 events/month free quota for real crashes, not offline sync retries
  if (IGNORED_NETWORK_NOISE.test(combinedMsg)) {
    return null;
  }

  // Never send email, username, IP address, or mantra text to crash logs
  if (event.user) {
    event.user = event.user.id ? { id: event.user.id } : undefined;
  }

  if (event.request?.headers) {
    const cleanHeaders = { ...event.request.headers };
    delete cleanHeaders.authorization;
    delete cleanHeaders.Authorization;
    delete cleanHeaders.cookie;
    delete cleanHeaders.Cookie;
    event.request.headers = cleanHeaders;
  }

  return event;
}

export function initCrashReporting(): void {
  if (isInitialized || !SENTRY_DSN) {
    return;
  }

  Sentry.init({
    dsn: SENTRY_DSN,
    enabled: true,
    sendDefaultPii: false,
    enableNativeNagger: false,
    attachStacktrace: true,
    tracesSampleRate: __DEV__ ? 0 : 0.1,
    environment: __DEV__ ? 'development' : 'production',
    beforeSend(event) {
      return scrubEvent(event);
    },
  });

  isInitialized = true;
}

export function isCrashReportingActive(): boolean {
  return isInitialized;
}

export function setCrashUser(userId?: string): void {
  if (!isInitialized) return;
  if (userId && userId.trim().length > 0) {
    Sentry.setUser({ id: userId.trim() });
  } else {
    Sentry.setUser(null);
  }
}

export function captureCrash(error: unknown, context?: Record<string, string>): void {
  if (!isInitialized) return;
  Sentry.withScope((scope) => {
    if (context) {
      for (const [key, value] of Object.entries(context)) {
        scope.setTag(key, value);
      }
    }
    Sentry.captureException(error);
  });
}

export const CrashErrorBoundary = Sentry.GlobalErrorBoundary;
export const wrapRootWithCrashReporting = Sentry.wrap;
