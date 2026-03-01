import { NextResponse } from 'next/server';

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
    console.error('[POST /api/admin/logout]', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Operation failed' },
      { status: 500 },
    );
  }
}
