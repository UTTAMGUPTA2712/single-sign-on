import { NextResponse } from 'next/server';
import redis from '@/lib/redis';
import { sendPasswordResetEmail } from '@/lib/email';

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { status: false, message: 'Email is required.' },
        { status: 400 }
      );
    }

    // Verify user exists
    const response = await fetch(
      `${process.env.USER_MANAGEMENT_URL}?email=${email}`
    );
    const { rows = [] } = await response.json();
    const user = rows[0];

    if (!user || user.email !== email) {
      return NextResponse.json(
        { status: false, message: 'Email not found.' },
        { status: 404 }
      );
    }

    // Store reset token in Redis
    const resetToken = crypto.randomUUID();
    await redis.set(
      `reset:${resetToken}`,
      JSON.stringify(user),
      'EX',
      60 * 30 // 30 minutes
    );

    // Send reset email
    const resetLink = `${process.env.NEXT_PUBLIC_APP_URL}/reset-password?token=${resetToken}`;
    await sendPasswordResetEmail({
      email: user.email,
      name: user.name,
      resetLink,
    });

    return NextResponse.json({
      status: true,
      message: 'Password reset instructions sent to your email.',
    });
  } catch (error) {
    console.error('Password reset request failed:', error);
    return NextResponse.json(
      { status: false, message: 'Password reset request failed.' },
      { status: 500 }
    );
  }
}