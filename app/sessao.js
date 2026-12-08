import { cookies } from 'next/headers';
import { apiEndpoint } from './api-publica';

export const sessionCookie = 'feira_session';
const panels = { FEIRANTE: '/feirante', ORGANIZADOR: '/organizador' };

export function panelFor(role) {
  return Object.hasOwn(panels, role) ? panels[role] : null;
}

// Claims only select the endpoint. The backend verifies the token and access.
export function tokenClaims(token) {
  if (typeof token !== 'string' || !/^[\w-]+\.[\w-]+\.[\w-]+$/.test(token)) return null;
  try {
    const { sub, role, exp } = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8'));
    if (!panelFor(role) || typeof sub !== 'string' || !/^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(sub)
      || !Number.isSafeInteger(exp) || exp <= Date.now() / 1000) return null;
    return { sub, role, exp };
  } catch {
    return null;
  }
}

export async function hasSession(role) {
  const token = (await cookies()).get(sessionCookie)?.value;
  const claims = tokenClaims(token);
  if (claims?.role !== role) return false;
  try {
    const collection = role === 'FEIRANTE' ? 'feirantes' : 'organizadores';
    const response = await fetch(`${apiEndpoint()}/${collection}/${claims.sub}`, {
      headers: { Cookie: `jwt=${token}` },
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(6000)
    });
    if (!response.ok) return false;
    const profile = await response.json();
    return (role === 'FEIRANTE' ? profile?.userId : profile?.organizadorId) === claims.sub;
  } catch {
    return false;
  }
}
