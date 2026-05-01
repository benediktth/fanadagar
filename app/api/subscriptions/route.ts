import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import crypto from 'crypto';
import { sendVerificationEmail } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, endpoint, keys, email, notifications } = body;

    // Validation
    if (!type || !['pwa', 'email'].includes(type)) {
      return NextResponse.json(
        { error: 'Invalid subscription type' },
        { status: 400 }
      );
    }

    if (type === 'pwa' && (!endpoint || !keys)) {
      return NextResponse.json(
        { error: 'PWA subscriptions require endpoint and keys' },
        { status: 400 }
      );
    }

    if (type === 'email' && !email) {
      return NextResponse.json(
        { error: 'Email subscriptions require email address' },
        { status: 400 }
      );
    }

    // Check if email already subscribed
    if (type === 'email') {
      const existing = await sql`
        SELECT id FROM subscriptions
        WHERE email = ${email} AND verified = true
      `;
      if (existing.length > 0) {
        return NextResponse.json(
          { error: 'already_subscribed', message: 'Þetta netfang er nú þegar skráð' },
          { status: 409 }
        );
      }
    }

    const notificationsData = notifications || {
      dayBefore: true,
      morning: true,
      evening: true,
    };

    if (type === 'pwa') {
      // PWA: Mark as verified immediately
      const result = await sql`
        INSERT INTO subscriptions (
          type, endpoint, keys, notifications, verified
        )
        VALUES (
          ${type}, ${endpoint}, ${JSON.stringify(keys)},
          ${JSON.stringify(notificationsData)}, true
        )
        RETURNING id
      `;

      return NextResponse.json({
        success: true,
        subscriptionId: result[0].id
      });
    } else {
      // Email: Send verification email
      const verificationToken = crypto.randomUUID();

      const result = await sql`
        INSERT INTO subscriptions (
          type, email, notifications, verified, verification_token
        )
        VALUES (
          ${type}, ${email}, ${JSON.stringify(notificationsData)},
          false, ${verificationToken}
        )
        RETURNING id
      `;

      // Send verification email
      await sendVerificationEmail(email, verificationToken);

      return NextResponse.json({
        success: true,
        subscriptionId: result[0].id,
        requiresVerification: true
      });
    }
  } catch (error) {
    console.error('Error creating subscription:', error);
    return NextResponse.json(
      { error: 'Failed to create subscription' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const identifier = searchParams.get('identifier');
    const type = searchParams.get('type');

    if (!identifier || !type) {
      return NextResponse.json(
        { error: 'Missing identifier or type' },
        { status: 400 }
      );
    }

    let subscription;
    if (type === 'pwa') {
      subscription = await sql`
        SELECT id, type, notifications, verified
        FROM subscriptions
        WHERE endpoint = ${identifier} AND type = 'pwa'
      `;
    } else {
      subscription = await sql`
        SELECT id, type, notifications, verified
        FROM subscriptions
        WHERE email = ${identifier} AND type = 'email'
      `;
    }

    if (subscription.length === 0) {
      return NextResponse.json({
        subscribed: false,
      });
    }

    const sub = subscription[0];
    return NextResponse.json({
      subscribed: sub.verified,
      notifications: sub.notifications,
      type: sub.type,
    });
  } catch (error) {
    console.error('Error fetching subscription:', error);
    return NextResponse.json(
      { error: 'Failed to fetch subscription' },
      { status: 500 }
    );
  }
}
