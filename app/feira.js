import Link from 'next/link';
import { ArrowLeft, LogIn } from 'lucide-react';
import { Catalog, StallDetails } from './catalogo';

function BrandLockup() {
  return <>
    <img className="brand-mark" src="/marca-feira-uesb.svg" alt="" width="48" height="48" />
    <span className="brand-wordmark">Feira <strong>UESB</strong></span>
  </>;
}

function AccountAccess({ screen }) {
  const title = {
    entrar: 'Entrar na feira',
    cadastro: 'Cadastro de feirante',
    feirante: 'Área do feirante',
    organizador: 'Área da organização'
  }[screen];

  return <section className="shell access-layout">
    <div className="access-picture">
      <div className="brand access-brand"><BrandLockup /></div>
    </div>
    <div className="access-content">
      <h1>{title}</h1>
      <p>O acesso às contas está indisponível no momento.</p>
      <div className="access-form">
        <Link className="button secondary" href="/"><ArrowLeft size={17} /> Voltar ao catálogo</Link>
      </div>
    </div>
  </section>;
}

export default function Feira({ screen, stallId, publicData }) {
  const catalog = screen === 'catalogo' || screen === 'barracas';
  return <>
    <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
    <header className={`site-header shell${screen === 'catalogo' ? ' over-catalog' : ''}`}>
      <div className="header-inner">
        <Link className="brand" href="/"><BrandLockup /></Link>
        <nav aria-label="Navegação principal">
          <Link href="/" aria-current={screen === 'catalogo' ? 'page' : undefined}>Catálogo</Link>
          <Link href="/barracas" aria-current={screen === 'barracas' || screen === 'barraca' ? 'page' : undefined}>Barracas</Link>
        </nav>
        <Link className="button secondary compact" href="/entrar"><LogIn size={16} aria-hidden="true" /> Entrar</Link>
      </div>
    </header>
    <main id="conteudo">
      {catalog ? <Catalog {...publicData} stallsOnly={screen === 'barracas'} />
        : screen === 'barraca' ? <StallDetails {...publicData} stallId={stallId} />
          : <AccountAccess screen={screen} />}
    </main>
    <footer className="site-footer">
      <div className="shell footer-inner"><Link className="brand footer-brand" href="/"><BrandLockup /></Link></div>
    </footer>
  </>;
}
