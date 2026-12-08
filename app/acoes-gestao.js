'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { managementRequest, managementSession, uuidPattern as idPattern } from './gestao-api';
const value = (form, key) => String(form.get(key) ?? '').trim();
const failed = (error) => ({ error: error instanceof TypeError || error?.name === 'TimeoutError'
  ? 'A API da Feira está indisponível. Tente novamente.' : error.message });

export async function saveVendorRecord(product, _previous, form) {
  try {
    const { token } = await managementSession('FEIRANTE');
    const nome = value(form, 'nome');
    const descricao = value(form, 'descricao');
    const fotoUrl = value(form, 'foto');
    const categoriaId = value(form, 'categoria_id');
    if (!nome || nome.length > 100 || descricao.length > 500) throw new Error('Confira o nome e a descrição.');
    if (fotoUrl && !/^https?:\/\/[^\s]+$/i.test(fotoUrl)) throw new Error('Use um link de foto com http ou https.');
    if ((!product || categoriaId) && !idPattern.test(categoriaId)) throw new Error('Selecione uma categoria válida.');
    const data = { nome, descricao, fotoUrl, categoriaId: categoriaId || null };
    if (product) {
      const barracaId = value(form, 'barraca_id');
      const preco = Number(value(form, 'preco'));
      const estoque = Number(value(form, 'estoque'));
      if (!idPattern.test(barracaId)) throw new Error('Selecione uma barraca.');
      if (!Number.isFinite(preco) || preco <= 0 || !value(form, 'estoque') || !Number.isInteger(estoque) || estoque < 0)
        throw new Error('Informe um preço positivo e um estoque inteiro a partir de zero.');
      await managementRequest(`/barracas/${barracaId}/produtos`, token, 'POST', { ...data, preco, estoque });
    } else {
      const edicaoId = value(form, 'edicao_id');
      if (!idPattern.test(edicaoId)) throw new Error('Selecione uma data da Feira.');
      await managementRequest('/barracas', token, 'POST', { ...data, edicaoId });
    }
  } catch (error) {
    return failed(error);
  }
  revalidatePath('/feirante');
  redirect('/feirante');
}

export async function reviewStall(_previous, form) {
  try {
    const { token } = await managementSession('ORGANIZADOR');
    const id = value(form, 'barraca');
    const status = value(form, 'status');
    const motivoRejeicao = value(form, 'motivo');
    if (!idPattern.test(id) || !['APROVADA', 'REJEITADA'].includes(status)) throw new Error('Selecione uma decisão válida.');
    if (status === 'REJEITADA' && !motivoRejeicao) throw new Error('Informe o motivo da rejeição.');
    await managementRequest(`/barracas/${id}/status`, token, 'PATCH', { status, motivoRejeicao });
  } catch (error) {
    return failed(error);
  }
  revalidatePath('/organizador');
  return { success: 'Solicitação revisada.' };
}

export async function manageReservation(_previous, form) {
  const operation = value(form, 'operacao');
  try {
    const { token } = await managementSession('FEIRANTE');
    const id = value(form, 'reserva');
    const codigo = value(form, 'codigo');
    if (!idPattern.test(id) || !['retirar', 'cancelar'].includes(operation)) throw new Error('Selecione uma reserva e uma ação válidas.');
    if (operation === 'retirar' && !codigo) throw new Error('Informe o código de retirada.');
    if (operation === 'cancelar' && form.get('confirmar') !== 'on') throw new Error('Confirme que deseja cancelar a reserva.');
    await managementRequest(`/reservas/${id}/${operation}`, token, 'PATCH', operation === 'retirar' ? { codigo } : undefined);
  } catch (error) {
    return failed(error);
  }
  revalidatePath('/feirante/reservas');
  return { success: operation === 'retirar' ? 'Retirada confirmada.' : 'Reserva cancelada.' };
}
