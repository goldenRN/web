import 'server-only';
import { createHmac, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const ADMIN_COOKIE = 'sosmedica_admin_session';

function getCredentials() {
  return {
    username: process.env.ADMIN_USERNAME || 'admin',
    password: process.env.ADMIN_PASSWORD || 'sosmedica123',
    secret:
      process.env.ADMIN_SESSION_SECRET ||
      process.env.ADMIN_PASSWORD ||
      'sosmedica-admin-secret'
  };
}

function signValue(value, secret) {
  return createHmac('sha256', secret).update(value).digest('hex');
}

function createSessionToken(username, secret) {
  const payload = `admin:${username}`;
  const signature = signValue(payload, secret);
  return `${payload}.${signature}`;
}

function verifySessionToken(token, secret) {
  if (!token || !token.includes('.')) return false;

  const lastDot = token.lastIndexOf('.');
  const payload = token.slice(0, lastDot);
  const signature = token.slice(lastDot + 1);
  const expectedSignature = signValue(payload, secret);

  const actual = Buffer.from(signature);
  const expected = Buffer.from(expectedSignature);

  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}

export async function isAdminAuthenticated() {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  const { secret } = getCredentials();
  return verifySessionToken(token, secret);
}

export async function loginAdmin(username, password) {
  const creds = getCredentials();
  if (username !== creds.username || password !== creds.password) {
    return false;
  }

  const store = await cookies();
  store.set(ADMIN_COOKIE, createSessionToken(username, creds.secret), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 12
  });

  return true;
}

export async function logoutAdmin() {
  const store = await cookies();
  store.set(ADMIN_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0
  });
}

export async function requireAdminSession() {
  const ok = await isAdminAuthenticated();
  if (!ok) {
    redirect('/admin?login=expired');
  }
}
