'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { apiEndpoint, normalizeReservationDeadline } from './api-publica';
import { uuidPattern } from './gestao-api';
import { signupFieldError } from './validacao-cadastro';

const value = (form, name) => {
  const input = form.get(name);
  return typeof input === 'string' ? input.trim() : '';
};

export async function createReservation(productId, _previous, form) {
  const nomeConsumidor = value(form, 'nome');
  const emailConsumidor = value(form, 'email').toLowerCase();
  const quantidade = Number(value(form, 'quantidade'));
  if (typeof productId !== 'string' || !uuidPattern.test(productId)) return { error: 'Produto indisponível para reserva.' };
  if (!nomeConsumidor || nomeConsumidor.length > 120) return { error: 'Informe seu nome completo.' };
  if (signupFieldError('email', emailConsumidor)) return { error: 'Informe um e-mail válido.' };
  if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > 2147483647) return { error: 'Informe uma quantidade inteira maior que zero.' };

  const uncertain = { error: 'Não foi possível confirmar se a reserva foi criada. Confira com o feirante antes de tentar novamente.' };
  try {
    const base = apiEndpoint();
    if (!base) return { error: 'As reservas estão indisponíveis no momento.' };
    const response = await fetch(`${base}/reservas`, {
      method: 'POST', cache: 'no-store', redirect: 'error',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(6000),
      body: JSON.stringify({ produtoId: productId, nomeConsumidor, emailConsumidor, quantidade })
    });
    const result = await response.json().catch(() => null);
    if ([400, 404, 409].includes(response.status)) {
      if (response.status === 409) revalidatePath(`/produto/${productId}`);
      return { error: typeof result?.erro === 'string' ? result.erro : 'Não foi possível reservar este produto.' };
    }
    if (response.status !== 201 || typeof result?.reservaId !== 'string' || !uuidPattern.test(result.reservaId)) return uncertain;
    return { receipt: {
      id: result.reservaId, expiresAt: normalizeReservationDeadline(result.expiraEm), total: result.valor,
      pickupCode: typeof result.codigoRetirada === 'string' ? result.codigoRetirada : null,
      pixTest: response.headers.get('X-Feira-Pix-Teste') === 'true'
    } };
  } catch {
    return uncertain;
  }
}

export async function openPixTest(id, codigo) {
  if (!uuidPattern.test(id) || !uuidPattern.test(codigo)) return { error: 'Comprovante de reserva inválido.' };
  let url;
  try {
    const base = apiEndpoint();
    if (!base) return { error: 'O Pix de teste está indisponível.' };
    const response = await fetch(`${base}/reservas/${id}/pix-teste`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, cache: 'no-store',
      redirect: 'error', signal: AbortSignal.timeout(12000), body: JSON.stringify({ codigo })
    });
    const result = await response.json();
    if (!response.ok) return { error: result.erro || 'Não foi possível abrir o Pix de teste.' };
    url = new URL(result.url);
    if (url.origin !== 'https://checkout.stripe.com') return { error: 'Endereço de checkout inválido.' };
  } catch {
    return { error: 'Não foi possível abrir o Pix de teste. Tente novamente.' };
  }
  redirect(url.href);
}
