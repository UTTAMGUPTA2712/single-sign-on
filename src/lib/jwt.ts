import jwt from 'jsonwebtoken';

interface UserPayload {
  username: string;
  user: {
    user_id: string;
    [key: string]: unknown;
  };
}

export function getAccessToken(payload: UserPayload) {
  const access_token = jwt.sign(
    { sub: payload.username, user: payload.user },
    process.env.JWT_ACCESS_SECRET || '',
    {}
  );
  
  return { access_token };
}

export function verifyToken(token: string) {
  try {
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET || '');
    return { valid: true, data: decoded };
  } catch (err) {
    console.error(err);
    return { valid: false, data: {} };
  }
}
