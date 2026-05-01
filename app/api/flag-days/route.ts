import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET() {
  try {
    const flagDays = await sql`
      SELECT
        id, date, name_is, sunrise, sunset,
        day_before_utc, morning_utc, evening_utc
      FROM flag_days
      WHERE date >= CURRENT_DATE
      ORDER BY date ASC
    `;

    return NextResponse.json(flagDays);
  } catch (error) {
    console.error('Error fetching flag days:', error);
    return NextResponse.json(
      { error: 'Failed to fetch flag days' },
      { status: 500 }
    );
  }
}
