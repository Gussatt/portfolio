import posthog from 'posthog-js';

export function captureEvent(eventName, properties = {}) {
  if (typeof window !== 'undefined' && posthog.__loaded) {
    posthog.capture(eventName, properties);
  }
}
