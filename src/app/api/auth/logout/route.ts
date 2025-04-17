import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import redis from '@/lib/redis';

export async function POST() {
  try {
    const cookieStore = cookies();
    const token = (await cookieStore).get('jwt');

    if (token) {
      // Clear session from Redis if needed
      const decoded = JSON.parse(atob(token.value.split('.')[1]));
      await redis.del(`session:${decoded.user.user_id}`);

      // Create response with cookie deletion
      const response = new NextResponse(
        JSON.stringify({ 
          status: true, 
          message: 'Logged out successfully.' 
        }),
        {
          status: 200,
          headers: new Headers({
            'Content-Type': 'application/json',
            'Set-Cookie': [
              'jwt=; Path=/; Max-Age=0; HttpOnly',
              'remember_me=; Path=/; Max-Age=0; HttpOnly',
            ].join(', '),
          }),
        }
      );

      return response;
    }

    return NextResponse.json({ status: true, message: 'Logged out successfully.' });
  } catch (error) {
    console.error('Logout failed:', error);
    return NextResponse.json(
      { status: false, message: 'Logout failed.' },
      { status: 500 }
    );
  }
}
