import { NextResponse } from 'next/server';
import { logger } from '@/lib/logger';

export async function POST() {
  try {
    const response = NextResponse.json({ ok: true });
    // Clear the admin token cookie by expiring it immediately
    response.cookies.set('admin_token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
    });
    return response;
  } catch (err) {
    logger.error('Failed to handle POST /api/admin/logout', { error: err instanceof Error ? err.message : 'Unknown error' });
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Operation failed' },
      { status: 500 },
    );
  }
}
