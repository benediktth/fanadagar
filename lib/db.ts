import { neon } from '@neondatabase/serverless';

// Allow build-time without DATABASE_URL, but fail at runtime if missing
const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://user:pass@host.neon.tech/dbname';

export const sql = neon(DATABASE_URL);

// Types for database tables
export interface FlagDay {
  id: number;
  date: string;
  name_is: string;
  sunrise: string;
  sunset: string;
  day_before_utc: string;
  morning_utc: string;
  evening_utc: string;
}

export interface Subscription {
  id: number;
  type: 'pwa' | 'email';
  endpoint?: string;
  keys?: {
    p256dh: string;
    auth: string;
  };
  email?: string;
  verified: boolean;
  verification_token?: string;
  notifications: {
    dayBefore: boolean;
    morning: boolean;
    evening: boolean;
  };
  last_sent_notification?: Record<number, string>;
  last_push_success?: string;
  created_at: string;
}

export interface FailedNotification {
  id: number;
  subscription_id: number;
  flag_day_id: number;
  notification_type: 'dayBefore' | 'morning' | 'evening';
  error_message: string;
  retry_count: number;
  created_at: string;
}
