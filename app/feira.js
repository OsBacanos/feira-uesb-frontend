import Link from 'next/link';
import { ArrowLeft, LogIn } from 'lucide-react';
import { Catalog, StallDetails } from './catalogo';
import AccessForm from './acesso';
import { VendorWorkspace } from './feirante';
import OrganizerWorkspace from './organizador';
import { ProductDetails } from './produto';
import { ReservationTracking } from './reservas';

function BrandLockup() {
  return <>
    <img className="brand-mark" src="/marca-feira-uesb.svg" alt="" width="48" height="48" />
    <span className="brand-wordmark">Feira <strong>UESB</strong></span>
  </>;
}

function AccountAccess({ screen, accountEnabled, registered }) {
  const signup = screen === 'cadastro';
  const title = signup ? 'Cadastro de feirante' : 'Entrar na Feira';

  return <section className="access-layout access-split" aria-labelledby="access-title">
    <div className="access-picture">
      <div className="brand access-brand"><BrandLockup /></div>
    </div>
    <div className="access-content">
      <Link className="access-back text-link" href="/"><ArrowLeft size={17} aria-hidden="true" /> Voltar ao catálogo</Link>
      <h1 id="access-title">{title}</h1>
      {!signup && <p>Acesso para feirantes e organizadores.</p>}
      <AccessForm key={screen} signup={signup} enabled={accountEnabled} registered={registered} />
    </div>
  </section>;
}

export default function Feira({ screen, stallId, productId, publicData, reference, reservation, accountEnabled, registered, management }) {
  const catalog = screen === 'catalogo' || screen === 'barracas';
  const vendor = ['feirante', 'nova-barraca', 'produtos-feirante', 'novo-produto', 'perfil-feirante', 'reservas-feirante'].includes(screen);
  const organizer = [
    'organizador', 'perfil-organizador', 'gestao-feirantes', 'gestao-organizadores',
    'novo-organizador', 'auditoria', 'gestao-datas', 'gestao-categorias', 'detalhes-feirante', 'detalhes-organizador'
  ].includes(screen);
  return <>
    <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
    <header className={`site-header shell${screen === 'catalogo' ? ' over-catalog' : ''}`}>
      <div className="header-inner">
        <Link className="brand" href="/"><BrandLockup /></Link>
        <nav aria-label="Navegação principal">
          <Link href="/" aria-current={screen === 'catalogo' ? 'page' : undefined}>Catálogo</Link>
          <Link href="/barracas" aria-current={screen === 'barracas' || screen === 'barraca' ? 'page' : undefined}>Barracas</Link>
        </nav>
        <Link className="button secondary compact" href="/entrar" aria-current={screen === 'entrar' ? 'page' : undefined}><LogIn size={16} aria-hidden="true" /> Entrar</Link>
      </div>
    </header>
    <main id="conteudo">
      {catalog ? <Catalog {...publicData} stallsOnly={screen === 'barracas'} />
        : screen === 'barraca' ? <StallDetails {...publicData} stallId={stallId} />
          : screen === 'produto' ? <ProductDetails {...publicData} productId={productId} />
          : screen === 'reserva' ? <ReservationTracking reference={reference} result={reservation} />
          : vendor ? <VendorWorkspace screen={screen} management={management} />
            : organizer ? <OrganizerWorkspace screen={screen} management={management} /> : <AccountAccess screen={screen} accountEnabled={accountEnabled} registered={registered} />}
    </main>
    <footer className="site-footer">
      <div className="shell footer-inner"><Link className="brand footer-brand" href="/"><BrandLockup /></Link></div>
    </footer>
  </>;
}
