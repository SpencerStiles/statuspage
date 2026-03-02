import { NextRequest, NextResponse } from 'next/server';
import { logger } from '@/lib/logger';

export async function POST(req: NextRequest) {
  try {
    const { password } = await req.json();
    const adminSecret = process.env.ADMIN_SECRET;

    if (!adminSecret) {
      // Dev mode: allow any password with a warning
      const response = NextResponse.json({ ok: true, warning: 'ADMIN_SECRET not set' });
      response.cookies.set('admin_token', 'dev-mode', {
        httpOnly: true,
        path: '/',
        maxAge: 86400,
      });
      return response;
    }

    if (password !== adminSecret) {
      return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
    }

    const response = NextResponse.json({ ok: true });
    response.cookies.set('admin_token', adminSecret, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 86400 * 7, // 7 days
    });
    return response;
  } catch (err) {
    logger.error('Failed to handle POST /api/admin/auth', { error: err instanceof Error ? err.message : 'Unknown error' });
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Operation failed' },
      { status: 500 },
    );
  }
}
