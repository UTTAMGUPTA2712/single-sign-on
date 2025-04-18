'use client';
import { useEffect, useState } from 'react';

interface SessionData {
  isValid: boolean;
  user?: {
    user_id: string;
    email: string;
    [key: string]: any;
  };
  accessToken?: string;
}

export default function Home() {
  const [session, setSession] = useState<SessionData | null>(null);

  useEffect(() => {
    fetch('/api/session')
      .then(res => res.json())
      .then(data => setSession(data))
      .catch(err => console.error('Failed to fetch session:', err));
  }, []);

  if (!session) return <div>Loading...</div>;

  return (
    <div>
      <h1>Session Status</h1>
      <div>Valid: {session.isValid ? 'Yes' : 'No'}</div>
      {session.user && (
        <div>
          <h2>User Info</h2>
          <div>ID: {session.user.user_id}</div>
          <div>Email: {session.user.email}</div>
        </div>
      )}
    </div>
  );
}
