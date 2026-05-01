-- Fanadagar Database Schema

-- Flag days table
CREATE TABLE IF NOT EXISTS flag_days (
  id SERIAL PRIMARY KEY,
  date DATE NOT NULL,
  name_is TEXT NOT NULL,
  sunrise TIME NOT NULL,
  sunset TIME NOT NULL,
  day_before_utc TIMESTAMPTZ NOT NULL,
  morning_utc TIMESTAMPTZ NOT NULL,
  evening_utc TIMESTAMPTZ NOT NULL
);

-- User subscriptions table
CREATE TABLE IF NOT EXISTS subscriptions (
  id SERIAL PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('pwa', 'email')),
  endpoint TEXT,
  keys JSONB,
  email TEXT,
  verified BOOLEAN DEFAULT FALSE,
  verification_token TEXT,
  notifications JSONB NOT NULL DEFAULT '{"dayBefore": true, "morning": true, "evening": true}'::jsonb,
  last_sent_notification JSONB,
  last_push_success TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Failed notifications table (for retry and debugging)
CREATE TABLE IF NOT EXISTS failed_notifications (
  id SERIAL PRIMARY KEY,
  subscription_id INTEGER REFERENCES subscriptions(id) ON DELETE CASCADE,
  flag_day_id INTEGER REFERENCES flag_days(id) ON DELETE CASCADE,
  notification_type TEXT CHECK (notification_type IN ('dayBefore', 'morning', 'evening')),
  error_message TEXT,
  retry_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_flag_days_date ON flag_days(date);
CREATE INDEX IF NOT EXISTS idx_subscriptions_type ON subscriptions(type);
CREATE INDEX IF NOT EXISTS idx_subscriptions_verified ON subscriptions(verified);
CREATE INDEX IF NOT EXISTS idx_subscriptions_email ON subscriptions(email);
CREATE INDEX IF NOT EXISTS idx_failed_notifications_created_at ON failed_notifications(created_at);
