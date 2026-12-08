import { emptyCatalog, selectEdition } from './dados.js';
import { showcase } from './vitrine.js';

class RequestError extends Error {
  constructor(response) {
    super(`A API da feira respondeu com ${response.status}.`);
    this.status = response.status;
  }
}

export function apiEndpoint() {
  const url = process.env.FEIRA_API_URL?.trim().replace(/\/+$/, '');
  if (!url) return null;
  const parsed = new URL(url);
  if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('FEIRA_API_URL inválida.');
  return url.endsWith('/api/v1') ? url : `${url}/api/v1`;
}

async function read(base, path) {
  const response = await fetch(base + path, { cache: 'no-store', signal: AbortSignal.timeout(6000) });
  if (!response.ok) throw new RequestError(response);
  return response.json();
}

export function normalizeReservationDeadline(value) {
  const milliseconds = typeof value === 'number' ? value * 1000
    : typeof value === 'string' ? Date.parse(value) : NaN;
  const date = new Date(milliseconds);
  return Number.isFinite(date.getTime()) ? date.toISOString() : null;
}

export async function getReservation(reference) {
  if (!reference) return undefined;
  if (!/^[a-zA-Z0-9_-]{1,120}$/.test(reference)) return { message: 'Confira o identificador e tente novamente.' };
  const unavailable = { message: 'A consulta de reservas está indisponível no momento.' };
  try {
    const base = apiEndpoint();
    if (!base) return unavailable;
    const item = await read(base, `/reservas/${encodeURIComponent(reference)}`);
    if (typeof item?.status !== 'string' || !item.status.trim()) return unavailable;
    const pickupCode = item.codigo_retirada ?? item.codigoRetirada;
    const expiresAt = item.expira_em ?? item.expiraEm;
    return { reservation: {
      status: item.status,
      pickupCode: typeof pickupCode === 'string' ? pickupCode : null,
      expiresAt: normalizeReservationDeadline(expiresAt)
    } };
  } catch (error) {
    if (error instanceof RequestError && error.status === 404) return { message: 'Não encontrei uma reserva com esse identificador.' };
    return unavailable;
  }
}

function unpackList(response) {
  const items = Array.isArray(response) ? response : (response?.itens ?? response?.content ?? response?.data);
  if (!Array.isArray(items)) throw new Error('Formato de lista desconhecido.');
  return items;
}

function safePhoto(base, value) {
  if (typeof value !== 'string' || !value.trim()) return undefined;
  try {
    const url = new URL(value, base);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : undefined;
  } catch {
    return undefined;
  }
}

function mapEdition(item) {
  const id = String(item.edicaoFeiraId ?? item.id ?? '');
  const rawDate = item.dataRealizacao ?? item.data ?? item.data_feira ?? item.dataFeira;
  const date = Array.isArray(rawDate) && rawDate.length === 3 && rawDate.every(Number.isInteger)
    ? rawDate.map((part, index) => String(part).padStart(index === 0 ? 4 : 2, '0')).join('-')
    : typeof rawDate === 'string' ? rawDate.slice(0, 10) : '';
  const timestamp = Date.parse(date);
  if (!id || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(timestamp)
    || new Date(timestamp).toISOString().slice(0, 10) !== date) return null;
  return { id, date };
}

function mapCategory(item) {
  return { id: String(item.categoriaId ?? item.id ?? ''), name: item.nome, active: item.ativa === true };
}

function mapStall(base, item, edition) {
  return {
    id: String(item.barracaId ?? item.id ?? ''),
    edition: String(item.edicao_id ?? item.edicaoId ?? item.edicao_feira_id ?? item.edicaoFeiraId ?? item.edicao?.id ?? edition ?? ''),
    category: String(item.categoria_id ?? item.categoriaId ?? item.categoria?.id ?? ''),
    name: item.nome,
    description: item.descricao,
    photo: safePhoto(base, item.foto_url ?? item.fotoUrl ?? item.foto),
    status: String(item.status ?? '').toLowerCase()
  };
}

function mapProduct(base, item, stall) {
  return {
    id: String(item.produtoId ?? item.id ?? ''),
    stall: String(item.barracaId ?? item.barraca_id ?? item.barraca?.id ?? stall ?? ''),
    category: String(item.categoria_id ?? item.categoriaId ?? item.categoria?.id ?? ''),
    name: item.nome,
    description: item.descricao,
    photo: safePhoto(base, item.foto_url ?? item.fotoUrl ?? item.foto),
    price: item.preco == null ? NaN : Number(item.preco),
    stock: item.estoque == null ? null : Number(item.estoque),
    reservableQuantity: Number.isSafeInteger(item.quantidadeDisponivelParaReserva) && item.quantidadeDisponivelParaReserva >= 0
      ? item.quantidadeDisponivelParaReserva : undefined,
    active: item.ativo === true
  };
}

function validProduct(item) {
  return item.id && item.active && typeof item.name === 'string' && item.name.trim()
    && Number.isFinite(item.price);
}

async function productsByStall(base, id) {
  const response = await read(base, `/barracas/${encodeURIComponent(id)}/produtos`);
  return unpackList(response).map((item) => mapProduct(base, item, id))
    .filter((item) => validProduct(item) && item.stall === id);
}

export async function getPublicData({ requestedEdition, stallId, stallsOnly, productId }) {
  try {
    const base = apiEndpoint();
    if (!base) return { data: showcase, isShowcase: true };

    if (productId) {
      const item = await read(base, `/produtos/${encodeURIComponent(productId)}`);
      const product = mapProduct(base, item);
      if (!validProduct(product) || product.id !== productId || !product.stall) return { data: emptyCatalog };
      const stall = mapStall(base, await read(base, `/barracas/${encodeURIComponent(product.stall)}`));
      if (stall.id !== product.stall || stall.status !== 'aprovada') return { data: emptyCatalog };
      return { data: { ...emptyCatalog, stalls: [stall], products: [product] } };
    }

    const [editionsResult, categoriesResult] = await Promise.all([
      read(base, '/edicoes-feira'),
      read(base, '/categorias')
    ]);
    const editions = unpackList(editionsResult).map(mapEdition).filter(Boolean)
      .sort((first, second) => first.date.localeCompare(second.date));
    const categories = unpackList(categoriesResult).map(mapCategory)
      .filter((item) => item.id && typeof item.name === 'string' && item.name.trim());
    const selected = selectEdition(editions, requestedEdition);
    const data = { editions, categories, stalls: [], products: [] };

    if (stallId) {
      const stall = mapStall(base, await read(base, `/barracas/${encodeURIComponent(stallId)}`));
      if (stall.id === stallId && stall.status === 'aprovada') {
        data.stalls = [stall];
        data.products = await productsByStall(base, stall.id);
      }
    } else if (selected) {
      const response = await read(base, `/edicoes-feira/${encodeURIComponent(selected.id)}/barracas`);
      data.stalls = unpackList(response).map((item) => mapStall(base, item, selected.id))
        .filter((item) => item.id && item.status === 'aprovada' && item.edition === selected.id);
      if (!stallsOnly) data.products = (await Promise.all(data.stalls.map(({ id }) => productsByStall(base, id)))).flat();
    }
    return { data, selectedId: selected?.id ?? '' };
  } catch (error) {
    if ((stallId || productId) && error instanceof RequestError && error.status === 404) return { data: emptyCatalog };
    return { data: emptyCatalog, unavailable: true };
  }
}
