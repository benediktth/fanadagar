import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { notifications } = body;

    if (!notifications) {
      return NextResponse.json(
        { error: 'Missing notifications field' },
        { status: 400 }
      );
    }

    await sql`
      UPDATE subscriptions
      SET notifications = ${JSON.stringify(notifications)}
      WHERE id = ${id}
    `;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating subscription:', error);
    return NextResponse.json(
      { error: 'Failed to update subscription' },
      { status: 500 }
    );
  }
}
