import webpush from 'web-push';
import {
  sendDayBeforeNotification,
  sendMorningNotification,
  sendEveningNotification,
} from './email';
import type { Subscription } from './db';

// Configure web-push
const vapidPublicKey = process.env.VAPID_PUBLIC_KEY!;
const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY!;
const vapidSubject = process.env.VAPID_SUBJECT || 'mailto:noreply@fanadagar.is';

webpush.setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);

interface NotificationData {
  title: string;
  body: string;
  url?: string;
}

export async function sendNotification(
  subscription: Subscription,
  data: NotificationData,
  flagDayName?: string,
  sunrise?: string,
  sunset?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    if (subscription.type === 'pwa') {
      // Send PWA push notification
      if (!subscription.endpoint || !subscription.keys) {
        throw new Error('Missing PWA subscription data');
      }

      const pushSubscription = {
        endpoint: subscription.endpoint,
        keys: {
          p256dh: subscription.keys.p256dh,
          auth: subscription.keys.auth,
        },
      };

      await webpush.sendNotification(
        pushSubscription,
        JSON.stringify({
          title: data.title,
          body: data.body,
          url: data.url || '/',
        })
      );

      return { success: true };
    } else if (subscription.type === 'email') {
      // Send email notification
      if (!subscription.email) {
        throw new Error('Missing email address');
      }

      // Determine which email to send based on title
      if (data.title.includes('á morgun')) {
        // Day before
        await sendDayBeforeNotification(
          subscription.email,
          flagDayName!,
          sunrise!,
          sunset!,
          subscription.id
        );
      } else if (data.title.includes('setja upp')) {
        // Morning
        await sendMorningNotification(
          subscription.email,
          flagDayName!,
          sunrise!,
          sunset!,
          subscription.id
        );
      } else if (data.title.includes('taka niður')) {
        // Evening
        await sendEveningNotification(
          subscription.email,
          sunset!,
          subscription.id
        );
      }

      return { success: true };
    }

    return { success: false, error: 'Unknown subscription type' };
  } catch (error: any) {
    console.error('Error sending notification:', error);
    return {
      success: false,
      error: error?.message || 'Unknown error',
    };
  }
}
