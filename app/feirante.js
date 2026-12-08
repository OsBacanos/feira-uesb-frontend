'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { ArrowLeft, ClipboardList, Package, Plus, Store, UserRound } from 'lucide-react';
import { Field, Status } from './paineis';
import { useRouter } from 'next/navigation';
import { formatDate, money } from './dados';
import { deleteVendorStall, saveVendorRecord, updateVendorProduct } from './acoes-gestao';
import { AccountFields } from './contas';
import { VendorReservations } from './reservas';

const home = '/feirante';
const newStall = '/feirante/nova-barraca';
const products = '/feirante/produtos';
const newProduct = '/feirante/produtos/novo';

function VendorForm({ product, management }) {
  const [result, action, pending] = useActionState(saveVendorRecord.bind(null, product), null);
  const { stalls = [], categories = [], dates = [], error } = management ?? {};
  const available = product ? stalls.length > 0 : dates.length > 0 && categories.length > 0;
  return <form className="panel-form vendor-form" action={action} aria-busy={pending}>
    <div className="form-grid">
      <Field label={product ? 'Nome do produto' : 'Nome da barraca'} name="nome" maxLength={100} required />
      {product ? <Field label="Barraca">
        <select name="barraca_id" disabled={!stalls.length} required><option value="">Selecione uma barraca</option>{stalls.map((item) => <option key={item.barracaId} value={item.barracaId}>{item.nome}</option>)}</select>
      </Field> : <Field label="Data da Feira">
        <select name="edicao_id" disabled={!dates.length} required><option value="">Selecione uma data</option>{dates.map((item) => {
          const date = Array.isArray(item.dataRealizacao) ? item.dataRealizacao.map((n, i) => String(n).padStart(i ? 2 : 4, '0')).join('-') : item.dataRealizacao;
          return <option key={item.edicaoFeiraId} value={item.edicaoFeiraId}>{formatDate(date)}</option>;
        })}</select>
      </Field>}
      <Field label={product ? 'Categoria (opcional)' : 'Categoria'}>
        <select name="categoria_id" disabled={!categories.length} required={!product}><option value="">{product ? 'Sem categoria' : 'Selecione uma categoria'}</option>{categories.map((item) => <option key={item.categoriaId} value={item.categoriaId}>{item.nome}</option>)}</select>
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
    {result?.error && <p className="form-error" role="alert">{result.error}</p>}
    {!available && <p className="muted">{error ?? (!management ? 'A API da Feira ainda não está configurada.' : product ? 'Cadastre uma barraca antes de adicionar produtos.' : 'O organizador precisa cadastrar uma data e uma categoria ativa.')}</p>}
    <div className="actions">
      <button className="button primary" type="submit" disabled={!available || pending}>{pending ? 'Salvando…' : product ? 'Cadastrar produto' : 'Solicitar barraca'}</button>
      <Link className="button secondary" href={product ? products : home}>Cancelar</Link>
    </div>
  </form>;
}

function ProductEditor({ product, categories }) {
  const [result, action, pending] = useActionState(updateVendorProduct, null);
  return <section className="panel-form vendor-empty">
    <h2>Editar produto</h2>
    <form action={action} className="vendor-form">
      <input type="hidden" name="produto" value={product.produtoId} />
      <div className="form-grid">
        <Field label="Nome do produto"><input name="nome" required maxLength={100} defaultValue={product.nome} /></Field>
        <Field label="Categoria"><select name="categoria_id" defaultValue={product.categoriaId ?? ''}>
          <option value="">Sem categoria</option>
          {!categories.some((item) => item.categoriaId === product.categoriaId) && product.categoriaId &&
            <option value={product.categoriaId}>Categoria atual (inativa)</option>}
          {categories.map((item) => <option key={item.categoriaId} value={item.categoriaId}>{item.nome}</option>)}
        </select></Field>
        <Field label="Preço (R$)"><input type="number" name="preco" min="0" step="0.01" required defaultValue={product.preco} /></Field>
        <Field label="Estoque"><input type="number" name="estoque" min="0" step="1" required defaultValue={product.estoque} /></Field>
        <Field label="Link da foto"><input name="foto" defaultValue={product.fotoUrl ?? ''} /></Field>
        <Field label="Descrição"><textarea name="descricao" rows={3} defaultValue={product.descricao ?? ''} /></Field>
      </div>
      <div className="actions">
        <button className="button primary" name="operation" value="save" disabled={pending}>Salvar alterações</button>
        <button className="button secondary" name="operation" value={product.ativo ? 'hide' : 'show'} formNoValidate disabled={pending}>
          {product.ativo ? 'Ocultar produto' : 'Exibir produto'}
        </button>
      </div>
      {result?.error && <p className="form-error" role="alert">{result.error}</p>}
      {result?.success && <p role="status">{result.success}</p>}
    </form>
  </section>;
}

function ProductManagement({ management }) {
  const router = useRouter();
  const [visibility, setVisibility] = useState('all');
  const [selected, setSelected] = useState('');
  const { stalls = [], categories = [], stall, products: rows = [], error } = management ?? {};
  const visible = rows.filter((item) => visibility === 'all' || item.ativo === (visibility === 'active'));
  const product = visible.find((item) => item.produtoId === selected);
  return <div className="product-management">
    <section className="panel-form vendor-empty" aria-labelledby="vendor-products-title">
      <h2 id="vendor-products-title">Catálogo da barraca</h2>
      <div className="form-grid">
        <Field label="Barraca">
          <select value={stall?.barracaId ?? ''} disabled={!stalls.length} onChange={(event) => {
            setSelected('');
            router.push(`${products}?barraca=${encodeURIComponent(event.target.value)}`);
          }}>
            {!stalls.length && <option value="">Nenhuma barraca disponível</option>}
            {stalls.map((item) => <option key={item.barracaId} value={item.barracaId}>{item.nome}</option>)}
          </select>
        </Field>
        <Field label="Visibilidade">
          <select value={visibility} onChange={(event) => setVisibility(event.target.value)} disabled={!rows.length}>
            <option value="all">Todos os produtos</option>
            <option value="active">Ativos</option>
            <option value="inactive">Inativos</option>
          </select>
        </Field>
      </div>
      {visible.length ? <div className="listing">{visible.map((item) => <article className="management-row" key={item.produtoId}>
        <div><h3>{item.nome}</h3><p>{money.format(item.preco)} · Estoque {item.estoque} · {item.ativo ? 'Ativo' : 'Inativo'}</p></div>
        <button type="button" className="button secondary compact" aria-pressed={selected === item.produtoId}
          onClick={() => setSelected(item.produtoId)}>Editar <span className="sr-only">{item.nome}</span></button>
      </article>)}</div> : <p className="empty">{error ?? (!stall ? 'Cadastre uma barraca para gerenciar seus produtos.' : 'Nenhum produto encontrado.')}</p>}
    </section>
    {product && <ProductEditor key={product.produtoId} product={product} categories={categories} />}
  </div>;
}

function StallListing({ management }) {
  const [result, action, pending] = useActionState(deleteVendorStall, null);
  return <div className="panel-form vendor-empty">
    <h2>Suas barracas</h2>
    {result?.error && <p className="form-error" role="alert">{result.error}</p>}
    {result?.success && <p role="status">{result.success}</p>}
    {management?.stalls?.length ? <div className="listing">{management.stalls.map((item) => <article className="management-row" key={item.barracaId}>
      <div><h3>{item.nome}</h3><Status value={item.status.toLowerCase()} />{item.motivoRejeicao && <p>{item.motivoRejeicao}</p>}</div>
      <form action={action} onSubmit={(event) => {
        if (!window.confirm(`Remover a barraca "${item.nome}"? Os produtos vinculados também serão inativados.`)) {
          event.preventDefault();
        }
      }}>
        <input type="hidden" name="barraca" value={item.barracaId} />
        <button type="submit" className="button danger compact" disabled={pending}>
          Remover <span className="sr-only">{item.nome}</span>
        </button>
      </form>
    </article>)}</div> : <p className="muted">{management?.error ?? (management ? 'Você ainda não cadastrou nenhuma barraca.' : 'A lista estará disponível com a API configurada.')}</p>}
  </div>;
}

export function VendorWorkspace({ screen, management }) {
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
      {listing ? <StallListing management={management} /> : profile ? <AccountFields vendor management={management} /> : reservations ? <VendorReservations key={JSON.stringify([management?.status, management?.product, management?.page])} data={management} /> : managingProducts ? <ProductManagement management={management} /> : <VendorForm key={screen} product={creatingProduct} management={management} />}
    </div>
  </section>;
}
