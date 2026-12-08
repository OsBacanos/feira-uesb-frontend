import { notFound, redirect } from 'next/navigation';
import Feira from '../feira';
import { getPublicData, getReservation } from '../api-publica';
import { hasSession } from '../sessao';
import { loadManagement, loadVendorReservations } from '../gestao-api';

export default async function Page({ params, searchParams }) {
  const { tela = [] } = await params;
  const path = tela.join('/');
  const workspaceScreens = {
    'feirante/nova-barraca': 'nova-barraca',
    'feirante/produtos': 'produtos-feirante',
    'feirante/produtos/novo': 'novo-produto',
    'feirante/perfil': 'perfil-feirante',
    'feirante/reservas': 'reservas-feirante',
    'organizador/perfil': 'perfil-organizador',
    'organizador/feirantes': 'gestao-feirantes',
    'organizador/feirantes/detalhes': 'detalhes-feirante',
    'organizador/organizadores': 'gestao-organizadores',
    'organizador/organizadores/detalhes': 'detalhes-organizador',
    'organizador/organizadores/novo': 'novo-organizador',
    'organizador/auditoria': 'auditoria',
    'organizador/datas': 'gestao-datas',
    'organizador/categorias': 'gestao-categorias'
  };
  const workspaceScreen = Object.hasOwn(workspaceScreens, path) ? workspaceScreens[path] : undefined;
  const screen = workspaceScreen ?? tela[0] ?? 'catalogo';
  const expectsId = screen === 'barraca' || screen === 'produto';
  if (
    !workspaceScreen && (
      !['catalogo', 'barracas', 'barraca', 'produto', 'reserva', 'entrar', 'cadastro', 'feirante', 'organizador'].includes(screen) ||
      (expectsId ? tela.length !== 2 : tela.length > 1)
    )
  ) notFound();
  const stallId = screen === 'barraca' ? tela[1] : undefined;
  const productId = screen === 'produto' ? tela[1] : undefined;
  const query = await searchParams;
  const { edicao, id, cadastro } = query;
  const accountEnabled = Boolean(process.env.FEIRA_API_URL?.trim());
  const role = tela[0] === 'feirante' ? 'FEIRANTE' : tela[0] === 'organizador' ? 'ORGANIZADOR' : null;
  if (accountEnabled && role && !(await hasSession(role))) redirect('/entrar');
  const reference = screen === 'reserva' && typeof id === 'string' ? id.trim() : '';
  const publicData = ['catalogo', 'barracas', 'barraca', 'produto'].includes(screen)
    ? await getPublicData({ requestedEdition: typeof edicao === 'string' ? edicao : undefined, stallId, productId, stallsOnly: screen === 'barracas' })
    : undefined;
  const reservation = screen === 'reserva' ? await getReservation(reference) : undefined;
  let management = null;
  if (accountEnabled && screen === 'reservas-feirante') management = await loadVendorReservations(query);
  else if (accountEnabled && ['feirante', 'nova-barraca', 'novo-produto', 'produtos-feirante', 'organizador', 'gestao-datas', 'gestao-categorias', 'auditoria', 'perfil-feirante', 'perfil-organizador', 'gestao-feirantes', 'gestao-organizadores', 'detalhes-feirante', 'detalhes-organizador', 'novo-organizador'].includes(screen)) management = await loadManagement(screen, query);
  return <Feira screen={screen} stallId={stallId} productId={productId} publicData={publicData} reference={reference} reservation={reservation} accountEnabled={accountEnabled} management={management} registered={screen === 'entrar' && cadastro === 'concluido'} />;
}
