import { describe, it, expect, vi, beforeEach } from 'vitest';
import posthog from 'posthog-js';
import { captureEvent } from '../utils/analytics';

vi.mock('posthog-js', () => ({
  default: {
    __loaded: false,
    capture: vi.fn()
  }
}));

describe('Analytics Utility', () => {
  beforeEach(() => {
    posthog.__loaded = false;
    posthog.capture.mockClear();
  });

  it('does not capture when posthog is not loaded', () => {
    captureEvent('portfolio_file_viewed', { file: '~/about.md' });
    expect(posthog.capture).not.toHaveBeenCalled();
  });

  it('captures event when posthog is loaded', () => {
    posthog.__loaded = true;
    captureEvent('doom_launched', { lang: 'pt' });
    expect(posthog.capture).toHaveBeenCalledWith('doom_launched', { lang: 'pt' });
  });
});
