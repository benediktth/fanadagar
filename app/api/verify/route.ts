import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const token = searchParams.get('token');

    if (!token) {
      return NextResponse.redirect(new URL('/verify/error', request.url));
    }

    const result = await sql`
      UPDATE subscriptions
      SET verified = true, verification_token = NULL
      WHERE verification_token = ${token}
      RETURNING id
    `;

    if (result.length === 0) {
      return NextResponse.redirect(new URL('/verify/error', request.url));
    }

    return NextResponse.redirect(new URL('/verify/success', request.url));
  } catch (error) {
    console.error('Error verifying email:', error);
    return NextResponse.redirect(new URL('/verify/error', request.url));
  }
}
