import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { jwtDecode } from 'jwt-decode';
import { SessionManager } from '@/lib/session';

export async function POST() {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get('jwt')?.value;

    if (token) {
      // Get user_id from token
      const decoded = jwtDecode(token);
      const userId = decoded?.user?.user_id;

      if (userId) {
        // Invalidate session in Redis
        await SessionManager.invalidateSession(userId);
      }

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

    return NextResponse.json({ 
      status: false, 
      message: 'No active session found.' 
    });
  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json(
      { status: false, message: 'Logout failed.' },
      { status: 500 }
    );
  }
}
