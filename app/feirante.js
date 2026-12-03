'use client';

import Link from 'next/link';
import { ArrowLeft, Package, Plus, Store } from 'lucide-react';
import { Field } from './paineis';

const home = '/feirante';
const newStall = '/feirante/nova-barraca';
const products = '/feirante/produtos';

function VendorForm({ product }) {
  return <form className="panel-form vendor-form" method="post" aria-describedby="vendor-form-status" onSubmit={(event) => event.preventDefault()}>
    <div className="form-grid">
      <Field label={product ? 'Nome do produto' : 'Nome da barraca'} name="nome" maxLength={100} required />
      {product ? <Field label="Barraca">
        <select name="barraca_id" disabled><option>Nenhuma barraca carregada</option></select>
      </Field> : <Field label="Data da feira">
        <select name="edicao_id" disabled><option>Nenhuma data carregada</option></select>
      </Field>}
      <Field label={product ? 'Categoria (opcional)' : 'Categoria'}>
        <select name="categoria_id" disabled><option>Nenhuma categoria carregada</option></select>
      </Field>
      <Field label="Link da foto (opcional)" name="foto" type="url" />
      {product && <>
        <Field label="Preço (R$)" name="preco" type="number" min="0.01" step="0.01" required />
        <Field label="Estoque" name="estoque" type="number" min="0" step="1" required />
      </>}
      <div className="vendor-form-description">
        <Field label="Descrição (opcional)"><textarea name="descricao" rows={3} maxLength={500} /></Field>
      </div>
    </div>
    <p id="vendor-form-status" className="muted">O envio estará disponível quando a área do feirante estiver conectada à API.</p>
    <div className="actions">
      <button className="button primary" type="submit" disabled>{product ? 'Cadastrar produto' : 'Solicitar barraca'}</button>
      <Link className="button secondary" href={home}>Cancelar</Link>
    </div>
  </form>;
}

export function VendorWorkspace({ screen }) {
  const product = screen === 'produtos-feirante';
  const listing = screen === 'feirante';
  const title = listing ? 'Minhas barracas' : product ? 'Produtos da barraca' : 'Nova barraca';

  return <section className="shell screen vendor-screen" aria-labelledby="vendor-title">
    <div className="section-heading">
      <div>
        <Link className="access-back text-link" href={listing ? '/' : home}>
          <ArrowLeft size={17} aria-hidden="true" /> {listing ? 'Voltar ao catálogo' : 'Voltar para minhas barracas'}
        </Link>
        <h1 id="vendor-title">{title}</h1>
      </div>
      {listing && <Link href={newStall} className="button primary"><Plus size={18} aria-hidden="true" /> Nova barraca</Link>}
    </div>
    <div className="workspace-grid">
      <nav className="workspace-nav vendor-nav" aria-label="Área do feirante">
        <Link href={home} aria-current={listing ? 'page' : undefined}><Store size={18} aria-hidden="true" /> Minhas barracas</Link>
        <Link href={products} aria-current={product ? 'page' : undefined}><Package size={18} aria-hidden="true" /> Produtos</Link>
      </nav>
      {listing ? <div className="panel-form vendor-empty">
        <h2>Barracas indisponíveis</h2>
        <p className="muted">A lista e os status de aprovação aparecem após a integração do login do feirante.</p>
      </div> : <VendorForm key={screen} product={product} />}
    </div>
  </section>;
}
