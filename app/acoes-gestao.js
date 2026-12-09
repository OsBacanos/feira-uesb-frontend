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

export async function deleteVendorStall(_previous, form) {
  try {
    const { token } = await managementSession('FEIRANTE');
    const id = value(form, 'barraca');
    if (!idPattern.test(id)) throw new Error('Selecione uma barraca válida.');
    await managementRequest(`/barracas/${id}`, token, 'DELETE');
  } catch (error) {
    return failed(error);
  }
  revalidatePath('/feirante');
  revalidatePath('/feirante/produtos');
  revalidatePath('/');
  return { success: 'Barraca removida.' };
}

export async function updateVendorProduct(_previous, form) {
  try {
    const { token } = await managementSession('FEIRANTE');
    const id = value(form, 'produto');
    if (!idPattern.test(id)) throw new Error('Selecione um produto.');
    const operation = value(form, 'operation');
    if (operation === 'show' || operation === 'hide') {
      await managementRequest(`/produtos/${id}/ativo`, token, 'PATCH', operation === 'show');
    } else {
      const preco = Number(value(form, 'preco'));
      const estoque = Number(value(form, 'estoque'));
      const nome = value(form, 'nome');
      if (!nome || !value(form, 'preco') || preco < 0 || !Number.isFinite(preco)
        || !value(form, 'estoque') || !Number.isInteger(estoque) || estoque < 0) {
        throw new Error('Confira o nome, o preço e o estoque.');
      }
      await managementRequest(`/produtos/${id}`, token, 'PUT', {
        nome, preco, estoque, categoriaId: value(form, 'categoria_id') || null,
        descricao: value(form, 'descricao'), fotoUrl: value(form, 'foto')
      });
    }
    revalidatePath('/feirante/produtos');
    return { success: 'Produto atualizado.' };
  } catch (error) {
    return failed(error);
  }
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
    if (!idPattern.test(id) || !['retirar', 'cancelar', 'pagamento-presencial'].includes(operation)) throw new Error('Selecione uma reserva e uma ação válidas.');
    if (operation === 'retirar' && !codigo) throw new Error('Informe o código de retirada.');
    if (operation === 'cancelar' && form.get('confirmar') !== 'on') throw new Error('Confirme que deseja cancelar a reserva.');
    if (operation === 'pagamento-presencial' && form.get('confirmar') !== 'on') throw new Error('Confirme o recebimento do pagamento.');
    await managementRequest(`/reservas/${id}/${operation}`, token, 'PATCH', operation === 'retirar' ? { codigo } : undefined);
  } catch (error) {
    return failed(error);
  }
  revalidatePath('/feirante/reservas');
  const messages = { retirar: 'Retirada confirmada.', cancelar: 'Reserva cancelada.', 'pagamento-presencial': 'Pagamento presencial registrado.' };
  return { success: messages[operation] };
}

export async function saveFairConfiguration(kind, _previous, form) {
  try {
    const { token } = await managementSession('ORGANIZADOR');
    const id = value(form, 'id');
    if (id && !idPattern.test(id)) throw new Error('Selecione um registro válido.');
    if (kind === 'date') {
      const dataRealizacao = value(form, 'dataRealizacao');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dataRealizacao)) throw new Error('Informe uma data válida.');
      await managementRequest(id ? `/edicoes-feira/${id}` : '/edicoes-feira', token, id ? 'PUT' : 'POST', { dataRealizacao });
    } else if (id) {
      const status = value(form, 'ativa');
      if (!['true', 'false'].includes(status)) throw new Error('Selecione a situação da categoria.');
      await managementRequest(`/categorias/${id}`, token, 'PATCH', { ativa: status === 'true' });
    } else {
      const nome = value(form, 'nome');
      if (!nome || nome.length > 100) throw new Error('Informe o nome da categoria.');
      await managementRequest('/categorias', token, 'POST', { nome });
    }
    revalidatePath(kind === 'date' ? '/organizador/datas' : '/organizador/categorias');
    return { success: 'Alteração salva.' };
  } catch (error) {
    return failed(error);
  }
}

export async function deleteCategory(_previous, form) {
  try {
    const { token } = await managementSession('ORGANIZADOR');
    const id = value(form, 'id');
    if (!idPattern.test(id) || form.get('confirmar') !== 'on') throw new Error('Confirme a exclusão da categoria.');
    const deleted = await managementRequest(`/categorias/${id}`, token, 'DELETE');
    revalidatePath('/organizador/categorias');
    return { success: `Categoria “${deleted.nome}” excluída.` };
  } catch (error) {
    return failed(error);
  }
}

export async function saveAccount(mode, _previous, form) {
  const vendor = mode === 'vendor';
  const create = mode === 'create';
  try {
    const { token, sub } = await managementSession(vendor ? 'FEIRANTE' : 'ORGANIZADOR');
    const nome = value(form, 'nome');
    const email = value(form, 'email');
    const telefone = value(form, 'telefone');
    const senha = form.get('senha');
    if (!nome || !email || (vendor && !telefone) || (create && !senha)) {
      throw new Error('Preencha os campos obrigatórios.');
    }
    const path = vendor ? '/feirantes' : '/organizadores';
    await managementRequest(create ? path : `${path}/${sub}`, token, create ? 'POST' : 'PUT', {
      nome, email, ...(senha && { senha }), ...(vendor && { telefone })
    });
  } catch (error) {
    return failed(error);
  }
  if (create) {
    revalidatePath('/organizador/organizadores');
    redirect('/organizador/organizadores');
  }
  revalidatePath(vendor ? '/feirante/perfil' : '/organizador/perfil');
  return { success: 'Perfil atualizado.' };
}
