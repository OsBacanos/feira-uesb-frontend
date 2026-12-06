'use client';

import Link from 'next/link';
import { ArrowLeft, ClipboardList, Package, Plus, Store, UserRound } from 'lucide-react';
import { Field } from './paineis';
import { AccountFields } from './contas';
import { VendorReservations } from './reservas';

const home = '/feirante';
const newStall = '/feirante/nova-barraca';
const products = '/feirante/produtos';
const newProduct = '/feirante/produtos/novo';

function VendorForm({ product }) {
  return <form className="panel-form vendor-form" method="post" aria-describedby="vendor-form-status" onSubmit={(event) => event.preventDefault()}>
    <div className="form-grid">
      <Field label={product ? 'Nome do produto' : 'Nome da barraca'} name="nome" maxLength={100} required />
      {product ? <Field label="Barraca">
        <select name="barraca_id" disabled><option>Nenhuma barraca carregada</option></select>
      </Field> : <Field label="Data da Feira">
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
      <Link className="button secondary" href={product ? products : home}>Cancelar</Link>
    </div>
  </form>;
}

function ProductManagement() {
  return <div className="product-management">
    <section className="panel-form vendor-empty" aria-labelledby="vendor-products-title">
      <h2 id="vendor-products-title">Catálogo da barraca</h2>
      <div className="form-grid">
        <Field label="Barraca">
          <select disabled><option>Nenhuma barraca disponível</option></select>
        </Field>
        <Field label="Visibilidade">
          <select disabled>
            <option>Todos os produtos</option>
            <option>Ativos</option>
            <option>Inativos</option>
          </select>
        </Field>
      </div>
      <p className="empty">A lista de produtos ficará disponível após a integração com a conta do feirante.</p>
    </section>
    <section className="panel-form vendor-empty" aria-labelledby="edit-product-title">
      <h2 id="edit-product-title">Editar produto</h2>
      <p className="muted" id="edit-product-status">Selecione um produto da lista para editar.</p>
      <fieldset className="form-grid product-edit-fields" disabled aria-describedby="edit-product-status">
        <div className="vendor-form-description"><Field label="Nome do produto" /></div>
        <Field label="Preço (R$)" type="number" min="0.01" step="0.01" />
        <Field label="Estoque" type="number" min="0" step="1" />
        <label className="product-visibility vendor-form-description"><input type="checkbox" /> Exibir no catálogo</label>
        <div className="vendor-form-description"><button type="button" className="button primary">Salvar alterações</button></div>
      </fieldset>
    </section>
  </div>;
}

export function VendorWorkspace({ screen }) {
  const listing = screen === 'feirante';
  const managingProducts = screen === 'produtos-feirante';
  const creatingProduct = screen === 'novo-produto';
  const profile = screen === 'perfil-feirante';
  const reservations = screen === 'reservas-feirante';
  const title = {
    feirante: 'Minhas barracas',
    'nova-barraca': 'Nova barraca',
    'produtos-feirante': 'Produtos da barraca',
    'novo-produto': 'Novo produto',
    'perfil-feirante': 'Meu perfil',
    'reservas-feirante': 'Reservas da barraca'
  }[screen];
  const back = creatingProduct ? { href: products, text: 'Voltar para produtos' }
    : listing ? { href: '/', text: 'Voltar ao catálogo' }
      : { href: home, text: 'Voltar para minhas barracas' };

  return <section className="shell screen vendor-screen" aria-labelledby="vendor-title">
    <div className="section-heading">
      <div>
        <Link className="access-back text-link" href={back.href}>
          <ArrowLeft size={17} aria-hidden="true" /> {back.text}
        </Link>
        <h1 id="vendor-title">{title}</h1>
      </div>
      {listing && <Link href={newStall} className="button primary"><Plus size={18} aria-hidden="true" /> Nova barraca</Link>}
      {managingProducts && <Link href={newProduct} className="button primary"><Plus size={18} aria-hidden="true" /> Novo produto</Link>}
    </div>
    <div className="workspace-grid">
      <nav className="workspace-nav vendor-nav" aria-label="Área do feirante">
        <Link href={home} aria-current={listing ? 'page' : undefined}><Store size={18} aria-hidden="true" /> Minhas barracas</Link>
        <Link href={products} aria-current={managingProducts ? 'page' : creatingProduct ? 'location' : undefined}><Package size={18} aria-hidden="true" /> Produtos</Link>
        <Link href="/feirante/reservas" aria-current={reservations ? 'page' : undefined}><ClipboardList size={18} aria-hidden="true" /> Reservas</Link>
        <Link href="/feirante/perfil" aria-current={profile ? 'page' : undefined}><UserRound size={18} aria-hidden="true" /> Meu perfil</Link>
      </nav>
      {listing ? <div className="panel-form vendor-empty">
        <h2>Barracas indisponíveis</h2>
        <p className="muted">A lista e os status de aprovação aparecem após a integração do login do feirante.</p>
      </div> : profile ? <AccountFields vendor /> : reservations ? <VendorReservations /> : managingProducts ? <ProductManagement /> : <VendorForm key={screen} product={creatingProduct} />}
    </div>
  </section>;
}
