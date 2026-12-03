import { notFound } from 'next/navigation';
import Feira from '../feira';
import { getPublicData } from '../api-publica';

export default async function Page({ params, searchParams }) {
  const { tela = [] } = await params;
  const screen = tela[0] ?? 'catalogo';
  const expectsId = screen === 'barraca';
  if (
    !['catalogo', 'barracas', 'barraca', 'entrar', 'cadastro', 'feirante', 'organizador'].includes(screen) ||
    (expectsId ? tela.length !== 2 : tela.length > 1)
  ) notFound();
  const stallId = tela[1] ?? null;
  const { edicao } = await searchParams;
  const publicData = ['catalogo', 'barracas', 'barraca'].includes(screen)
    ? await getPublicData({ requestedEdition: typeof edicao === 'string' ? edicao : undefined, stallId, stallsOnly: screen === 'barracas' })
    : undefined;
  return <Feira screen={screen} stallId={stallId} publicData={publicData} />;
}
