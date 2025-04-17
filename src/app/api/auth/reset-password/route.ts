import { NextResponse } from 'next/server';
import redis from '@/lib/redis';

export async function POST(request: Request) {
  try {
    const { token, password } = await request.json();

    if (!token || !password) {
      return NextResponse.json(
        { status: false, message: 'Token and password are required.' },
        { status: 400 }
      );
    }

    // Verify token and get user data
    const userData = await redis.get(`reset:${token}`);
    if (!userData) {
      return NextResponse.json(
        { status: false, message: 'Invalid or expired reset token.' },
        { status: 400 }
      );
    }

    const user = JSON.parse(userData);

    // Update password
    const response = await fetch(
      `${process.env.USER_MANAGEMENT_URL}/${user.user_id}/password`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      }
    );

    if (!response.ok) {
      throw new Error('Password update failed');
    }

    // Delete reset token
    await redis.del(`reset:${token}`);

    return NextResponse.json({
      status: true,
      message: 'Password successfully reset.',
    });
  } catch (error) {
    console.error('Password reset failed:', error);
    return NextResponse.json(
      { status: false, message: 'Password reset failed.' },
      { status: 500 }
    );
  }
}