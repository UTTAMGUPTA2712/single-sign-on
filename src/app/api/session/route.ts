import { NextResponse } from 'next/server';
import { SessionManager } from '@/lib/session';

export async function GET() {
  const session = await SessionManager.getSession();
  
  return NextResponse.json({
    isValid: session.isValid,
    user: session.user,
    accessToken: session.accessToken
  });
}