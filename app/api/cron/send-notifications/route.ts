import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { sendNotification } from '@/lib/notifications';
import type { Subscription, FlagDay } from '@/lib/db';

export async function GET() {
  try {
    const now = new Date();

    // Find flag days that need notifications sent within ±15 min window
    const flagDays = await sql`
      SELECT * FROM flag_days
      WHERE
        (day_before_utc >= ${new Date(now.getTime() - 15 * 60 * 1000).toISOString()}
         AND day_before_utc <= ${new Date(now.getTime() + 15 * 60 * 1000).toISOString()})
        OR
        (morning_utc >= ${new Date(now.getTime() - 15 * 60 * 1000).toISOString()}
         AND morning_utc <= ${new Date(now.getTime() + 15 * 60 * 1000).toISOString()})
        OR
        (evening_utc >= ${new Date(now.getTime() - 15 * 60 * 1000).toISOString()}
         AND evening_utc <= ${new Date(now.getTime() + 15 * 60 * 1000).toISOString()})
    ` as FlagDay[];

    if (flagDays.length === 0) {
      return NextResponse.json({
        message: 'No notifications due at this time',
        timestamp: now.toISOString(),
      });
    }

    let sentCount = 0;
    let failedCount = 0;

    for (const flagDay of flagDays) {
      // Determine which notification type to send
      let notificationType: 'dayBefore' | 'morning' | 'evening' | null = null;
      let title = '';
      let body = '';

      const dayBeforeTime = new Date(flagDay.day_before_utc);
      const morningTime = new Date(flagDay.morning_utc);
      const eveningTime = new Date(flagDay.evening_utc);

      if (Math.abs(now.getTime() - dayBeforeTime.getTime()) <= 15 * 60 * 1000) {
        notificationType = 'dayBefore';
        title = 'Fanadagur á morgun 🇮🇸';
        body = `${flagDay.name_is} — Mundu að setja upp fánann við sólarupprás (${flagDay.sunrise})`;
      } else if (Math.abs(now.getTime() - morningTime.getTime()) <= 15 * 60 * 1000) {
        notificationType = 'morning';
        title = 'Kominn tími til að setja upp fánann 🇮🇸';
        body = `${flagDay.name_is} — Sólarupprás var klukkan ${flagDay.sunrise}`;
      } else if (Math.abs(now.getTime() - eveningTime.getTime()) <= 15 * 60 * 1000) {
        notificationType = 'evening';
        title = 'Kominn tími til að taka niður fánann';
        body = `Sólsetur var klukkan ${flagDay.sunset}. Sjáumst á næsta fanadegi!`;
      }

      if (!notificationType) continue;

      // Get subscriptions that want this notification type
      const notificationField = notificationType === 'dayBefore' ? 'dayBefore' :
                                notificationType === 'morning' ? 'morning' : 'evening';

      const subscriptions = await sql`
        SELECT * FROM subscriptions
        WHERE verified = true
          AND notifications->>${notificationField} = 'true'
          AND (
            last_sent_notification->${flagDay.id}::text IS NULL
            OR last_sent_notification->${flagDay.id}::text != ${notificationType}
          )
      ` as Subscription[];

      // Send notifications
      for (const subscription of subscriptions) {
        const result = await sendNotification(
          subscription,
          { title, body, url: '/' },
          flagDay.name_is,
          flagDay.sunrise,
          flagDay.sunset
        );

        if (result.success) {
          // Update last_sent_notification
          const lastSent = subscription.last_sent_notification || {};
          lastSent[flagDay.id] = notificationType;

          await sql`
            UPDATE subscriptions
            SET last_sent_notification = ${JSON.stringify(lastSent)},
                last_push_success = ${now.toISOString()}
            WHERE id = ${subscription.id}
          `;

          sentCount++;
        } else {
          // Log failure
          await sql`
            INSERT INTO failed_notifications (
              subscription_id, flag_day_id, notification_type, error_message
            )
            VALUES (
              ${subscription.id}, ${flagDay.id}, ${notificationType}, ${result.error || 'Unknown error'}
            )
          `;

          failedCount++;
        }
      }
    }

    return NextResponse.json({
      message: 'Notifications sent',
      timestamp: now.toISOString(),
      sent: sentCount,
      failed: failedCount,
      flagDaysProcessed: flagDays.length,
    });
  } catch (error) {
    console.error('Cron job error:', error);
    return NextResponse.json(
      { error: 'Failed to send notifications' },
      { status: 500 }
    );
  }
}
