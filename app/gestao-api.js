import { cookies } from 'next/headers';
import { apiEndpoint } from './api-publica';
import { sessionCookie, tokenClaims } from './sessao';
import { reservationStatuses } from './reserva-status';

export const uuidPattern = /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i;

export async function managementSession(role) {
  const token = (await cookies()).get(sessionCookie)?.value;
  const claims = tokenClaims(token);
  if (claims?.role !== role) throw new Error('Entre novamente para continuar.');
  return { ...claims, token };
}

export async function loadVendorReservations(params) {
  const status = Object.hasOwn(reservationStatuses, params.status ?? '') ? params.status : '';
  const product = typeof params.produto === 'string' ? params.produto.trim() : '';
  if (product && !uuidPattern.test(product)) return { status, product, page: 1, error: 'Informe um identificador de produto válido.' };
  const parsed = Number(params.pagina);
  const page = Number.isInteger(parsed) && parsed >= 1 && parsed <= 10000 ? parsed : 1;
  try {
    const { token } = await managementSession('FEIRANTE');
    const query = new URLSearchParams({ pagina: String(page) });
    if (status) query.set('status', status);
    if (product) query.set('produtoId', product);
    const rows = await managementRequest(`/reservas?${query}`, token);
    if (!Array.isArray(rows)) throw new Error('Resposta inválida.');
    return {
      status, product, page, hasNext: rows.length === 50 && page < 10000,
      rows: rows.map(({ reservaId, produtoId, quantidade, valor, status }) => ({ reservaId, produtoId, quantidade, valor, status }))
    };
  } catch {
    return { status, product, page, error: 'Não foi possível carregar suas reservas. Atualize a página para tentar novamente.' };
  }
}

export async function managementRequest(path, token, method = 'GET', data) {
  const base = apiEndpoint();
  if (!base) throw new Error('A API da Feira está indisponível.');
  const response = await fetch(base + path, {
    method, cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(6000),
    headers: { Cookie: `jwt=${token}`, ...(data !== undefined && { 'Content-Type': 'application/json' }) },
    body: data === undefined ? undefined : JSON.stringify(data)
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(response.status < 500 && typeof result?.erro === 'string'
    ? result.erro : 'Não foi possível concluir a operação. Tente novamente.');
  if (response.status === 204) return null;
  if (!result) throw new Error('A API retornou uma resposta inesperada.');
  return result;
}

export async function loadManagement(screen, query = {}) {
  try {
    const accountScreens = ['perfil-feirante', 'perfil-organizador', 'gestao-feirantes', 'gestao-organizadores', 'detalhes-feirante', 'detalhes-organizador', 'novo-organizador'];
    const organizer = ['organizador', 'gestao-datas', 'gestao-categorias', 'auditoria', ...accountScreens]
      .includes(screen) && screen !== 'perfil-feirante';
    const { token, sub } = await managementSession(organizer ? 'ORGANIZADOR' : 'FEIRANTE');
    const get = (path) => managementRequest(path, token);
    if (accountScreens.includes(screen)) {
      const vendor = ['perfil-feirante', 'gestao-feirantes', 'detalhes-feirante'].includes(screen);
      const path = vendor ? '/feirantes' : '/organizadores';
      if (screen === 'novo-organizador') return {};
      if (screen.startsWith('perfil-')) return { account: await get(`${path}/${sub}`) };
      if (screen.startsWith('gestao-')) {
        const requested = Number(query.pagina);
        const page = Number.isInteger(requested) && requested > 0 && requested <= 10000 ? requested : 1;
        return { page, rows: await get(`${path}?pagina=${page}`) };
      }
      if (typeof query.id !== 'string' || !uuidPattern.test(query.id)) return { error: 'Selecione uma conta no diretório.' };
      const [account, stalls] = await Promise.all([
        get(`${path}/${query.id}`), vendor ? get(`${path}/${query.id}/barracas`) : []
      ]);
      return { account, stalls };
    }
    if (screen === 'gestao-datas') return { rows: await get('/edicoes-feira') };
    if (screen === 'gestao-categorias') return { rows: await get('/categorias') };
    if (screen === 'auditoria') {
      const requested = Number(query.pagina);
      const page = Number.isInteger(requested) && requested > 0 && requested <= 10000 ? requested : 1;
      const rows = await get(`/logs-auditoria?pagina=${page}`);
      return { page, rows };
    }
    if (organizer) return { stalls: await get('/barracas?status=PENDENTE') };
    const stalls = await get(`/feirantes/${sub}/barracas`);
    if (screen === 'feirante') return { stalls };
    const categories = (await get('/categorias')).filter((item) => item.ativa);
    if (screen === 'produtos-feirante') {
      const stall = stalls.find((item) => item.barracaId === query.barraca) ?? stalls[0];
      const products = stall ? await get(`/barracas/${stall.barracaId}/produtos/gestao`) : [];
      return { stalls, categories, stall, products };
    }
    const dates = screen === 'nova-barraca' ? await get('/edicoes-feira') : [];
    return { stalls, categories, dates };
  } catch {
    return { error: 'Não foi possível carregar os dados da Feira.' };
  }
}
