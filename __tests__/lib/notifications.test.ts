import { describe, it, expect, vi, beforeEach } from 'vitest';
import { sendNotification } from '@/lib/notifications';
import type { Subscription } from '@/lib/db';

// Mock web-push
vi.mock('web-push', () => ({
  default: {
    setVapidDetails: vi.fn(),
    sendNotification: vi.fn(),
  },
}));

// Mock email functions
vi.mock('@/lib/email', () => ({
  sendDayBeforeNotification: vi.fn(),
  sendMorningNotification: vi.fn(),
  sendEveningNotification: vi.fn(),
}));

describe('sendNotification', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should send PWA notification successfully', async () => {
    const subscription: Subscription = {
      id: 1,
      type: 'pwa',
      endpoint: 'https://fcm.googleapis.com/test',
      keys: {
        p256dh: 'test_p256dh',
        auth: 'test_auth',
      },
      verified: true,
      notifications: {
        dayBefore: true,
        morning: true,
        evening: true,
      },
      created_at: new Date().toISOString(),
    };

    const result = await sendNotification(
      subscription,
      {
        title: 'Test',
        body: 'Test body',
      }
    );

    expect(result.success).toBe(true);
  });

  it('should send email notification successfully', async () => {
    const subscription: Subscription = {
      id: 1,
      type: 'email',
      email: 'test@example.is',
      verified: true,
      notifications: {
        dayBefore: true,
        morning: true,
        evening: true,
      },
      created_at: new Date().toISOString(),
    };

    const result = await sendNotification(
      subscription,
      {
        title: 'Fanadagur á morgun 🇮🇸',
        body: 'Test',
      },
      '17. júní',
      '04:22',
      '22:14'
    );

    expect(result.success).toBe(true);
  });

  it('should handle missing PWA subscription data', async () => {
    const subscription: Subscription = {
      id: 1,
      type: 'pwa',
      verified: true,
      notifications: {
        dayBefore: true,
        morning: true,
        evening: true,
      },
      created_at: new Date().toISOString(),
    };

    const result = await sendNotification(
      subscription,
      {
        title: 'Test',
        body: 'Test',
      }
    );

    expect(result.success).toBe(false);
    expect(result.error).toBeTruthy();
  });
});
