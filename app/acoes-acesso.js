'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { apiEndpoint } from './api-publica';
import { panelFor, sessionCookie, tokenClaims } from './sessao';
import { signupFieldError } from './validacao-cadastro';

const unavailable = { error: 'O serviço de contas está indisponível no momento. Tente novamente mais tarde.' };

function field(formData, key) {
  const value = formData.get(key);
  return typeof value === 'string' ? value : '';
}

async function post(path, data) {
  try {
    const base = apiEndpoint();
    if (!base) return null;
    return await fetch(base + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(6000)
    });
  } catch {
    return null;
  }
}

export async function registerVendor(_previous, formData) {
  const data = Object.fromEntries(['nome', 'email', 'telefone', 'senha'].map((key) => [key, field(formData, key)]));
  const errors = Object.fromEntries(Object.entries(data).map(([key, value]) => [key, signupFieldError(key, value)]).filter(([, error]) => error));
  if (Object.keys(errors).length) return { errors };

  const response = await post('/feirantes', {
    nome: data.nome.trim(), email: data.email.trim().toLowerCase(), telefone: data.telefone.trim(), senha: data.senha
  });
  if (response?.status === 409) return { errors: { email: 'Já existe uma conta com esse e-mail.' } };
  if (response?.status === 400) return { error: 'Confira os dados informados e tente novamente.' };
  if (response?.status !== 201) return unavailable;
  const account = await response.json().catch(() => null);
  if (!account?.userId) return unavailable;
  redirect('/entrar?cadastro=concluido');
}

export async function login(_previous, formData) {
  const email = field(formData, 'email').trim().toLowerCase();
  const senha = field(formData, 'senha');
  const invalid = { error: 'E-mail ou senha inválidos.' };
  if (!email || email.length > 254 || !senha || senha.length > 128) return invalid;

  const response = await post('/auth/login', { email, senha });
  if ([400, 401, 403].includes(response?.status)) return invalid;
  if (!response?.ok) return unavailable;
  const token = response.headers.getSetCookie().map((cookie) => /^jwt=([^;]+)/.exec(cookie)?.[1]).find(Boolean);
  const claims = tokenClaims(token);
  if (!claims) return unavailable;
  (await cookies()).set(sessionCookie, token, {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production',
    path: '/', expires: new Date(claims.exp * 1000)
  });
  redirect(panelFor(claims.role));
}
