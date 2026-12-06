'use client';

import { cloneElement, useId, useState } from 'react';
import { CalendarDays, Plus, Store, Tags } from 'lucide-react';
import { Empty } from './catalogo';
import { findName, formatDate, money, replaceItem, searchKey, statuses } from './dados';

export function Status({ value }) {
  return <span className={`status ${value}`}>{statuses[value] ?? value}</span>;
}

export function Field({ label, children, ...props }) {
  const id = useId();
  return <div className="field">
    <label htmlFor={id}>{label}</label>
    {children ? cloneElement(children, { id }) : <input id={id} {...props} />}
  </div>;
}

function FormActions({ onCancel, action = 'Salvar' }) {
  return <div className="actions">
    <button type="submit" className="button primary">{action}</button>
    {onCancel && <button type="button" className="button secondary" onClick={onCancel}>Cancelar</button>}
  </div>;
}

function CategorySelect({ categories, value, required, id }) {
  return <select id={id} name="category" defaultValue={value ?? ''} required={required}>
    <option value="">{required ? 'Selecione uma categoria' : 'Sem categoria'}</option>
    {categories.filter((item) => item.active || item.id === value).map((item) =>
      <option key={item.id} value={item.id} disabled={!item.active}>{item.name}{item.active ? '' : ' (inativa)'}</option>
    )}
  </select>;
}

function RecordForm({ kind, data, record, stall, user, onSave, onCancel }) {
  const [error, setError] = useState('');
  const productForm = kind === 'produto';
  function submit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    values.name = values.name.trim();
    if (!values.name) return setError('Informe um nome.');
    if (values.photo && !/^https?:\/\//i.test(values.photo)) return setError('Use uma URL de foto que comece com http:// ou https://.');
    const id = record?.id ?? crypto.randomUUID();
    if (productForm) {
      const stock = Number(values.stock);
      const price = Number(values.price);
      if (!Number.isInteger(stock) || stock < 0 || !Number.isFinite(price) || price <= 0) {
        return setError('Informe um preço maior que zero e um estoque inteiro a partir de zero.');
      }
      if (!record && data.products.filter((item) => item.stall === stall.id && item.active).length >= 50) {
        return setError('Esta barraca já tem 50 produtos ativos.');
      }
      onSave('products', { ...record, ...values, id, stall: stall.id, price, stock, active: record?.active ?? true });
      return;
    }
    const category = values.category || record?.category;
    const edition = record?.edition ?? values.edition;
    if (!record && data.stalls.filter((item) => item.owner === user.id && item.edition === edition).length >= 3) {
      return setError('Você já tem três barracas nesta edição.');
    }
    const changedCategory = !record || record.category !== category;
    onSave('stalls', {
      ...record, ...values, id, owner: user.id, edition, category,
      status: changedCategory ? 'pendente' : record.status,
      reason: changedCategory ? '' : record.reason
    });
  }

  return <form className="panel-form" onSubmit={submit}>
    <h3>{record ? 'Editar' : 'Cadastrar'} {kind}</h3>
    <div className="form-grid">
      <Field label="Nome" name="name" defaultValue={record?.name} maxLength={100} autoFocus required />
      {!productForm && !record && <Field label="Edição da feira">
        <select name="edition" required defaultValue=""><option value="">Selecione uma edição</option>
          {data.editions.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </Field>}
      <Field label={productForm ? 'Categoria (opcional)' : 'Categoria'}><CategorySelect categories={data.categories} value={record?.category} required={!productForm} /></Field>
      {productForm && <>
        <Field label="Preço (R$)" name="price" type="number" min="0.01" step="0.01" defaultValue={record?.price} required />
        <Field label="Estoque" name="stock" type="number" min="0" step="1" defaultValue={record?.stock} required />
      </>}
      <Field label="URL da foto (opcional)" name="photo" type="url" defaultValue={record?.photo} />
      <Field label="Descrição (opcional)"><textarea name="description" defaultValue={record?.description} rows={3} maxLength={500} /></Field>
    </div>
    {error && <p role="alert" className="form-error">{error}</p>}
    <FormActions onCancel={onCancel} action={record ? 'Salvar alterações' : `Cadastrar ${kind}`} />
  </form>;
}

export function VendorPanel({ data, update, user, announce }) {
  const [selection, setSelection] = useState('');
  const [editor, setEditor] = useState(null);
  const [removing, setRemoving] = useState(false);
  const stalls = data.stalls.filter((item) => item.owner === user.id);
  const stall = stalls.find((item) => item.id === selection) ?? stalls[0];
  const products = stall ? data.products.filter((item) => item.stall === stall.id) : [];

  function save(collection, item) {
    update((current) => ({ ...current, [collection]: replaceItem(current[collection], item) }));
    if (collection === 'stalls') setSelection(item.id);
    setEditor(null);
    announce(collection === 'stalls' ? 'Barraca salva.' : 'Produto salvo.');
  }

  function removeStall() {
    update((current) => ({
      ...current,
      stalls: current.stalls.filter((item) => item.id !== stall.id),
      products: current.products.filter((item) => item.stall !== stall.id)
    }));
    setRemoving(false);
    announce('Barraca removida.');
  }

  function toggleProduct(item) {
    if (!item.active && products.filter((product) => product.active).length >= 50) {
      announce('Esta barraca já tem 50 produtos ativos.');
      return;
    }
    update((current) => ({ ...current, products: replaceItem(current.products, { ...item, active: !item.active }) }));
    announce(item.active ? 'Produto desativado.' : 'Produto reativado.');
  }

  return <section className="shell screen">
    <div className="section-heading">
      <div><h1>Minhas barracas</h1><p>Gerencie seus produtos e acompanhe a aprovação.</p></div>
      <button className="button primary" onClick={() => { setEditor({ kind: 'barraca' }); setRemoving(false); }}><Plus size={17} /> Nova barraca</button>
    </div>
    <div className="workspace-grid">
      <aside aria-label="Suas barracas" className="workspace-nav">
        {stalls.map((item) => <button key={item.id} type="button" aria-pressed={stall?.id === item.id}
          onClick={() => { setSelection(item.id); setEditor(null); setRemoving(false); }}>
          <Store size={17} aria-hidden="true" /><span><strong>{item.name}</strong><small>{findName(data.editions, item.edition)}</small></span>
        </button>)}
      </aside>
      <div>
        {editor?.kind === 'barraca' && <RecordForm key={editor.record?.id ?? 'new-stall'} kind="barraca" record={editor.record} data={data} user={user} onSave={save} onCancel={() => setEditor(null)} />}
        {stall ? <>
          <div className="workspace-heading">
            <div><Status value={stall.status} /><h2>{stall.name}</h2><p>{stall.description}</p></div>
            <div className="actions">
              <button className="button secondary compact" onClick={() => { setEditor({ kind: 'barraca', record: stall }); setRemoving(false); }}>Editar barraca</button>
              <button className="button danger compact" onClick={() => { setRemoving(true); setEditor(null); }}>Remover</button>
            </div>
          </div>
          {stall.reason && <p className="inline-note">Motivo da rejeição: {stall.reason}</p>}
          {removing && <div className="panel-form">
            <h3>Remover {stall.name}?</h3>
            <p>A barraca e seus produtos serão removidos do catálogo.</p>
            <div className="actions"><button className="button danger" onClick={removeStall}>Confirmar remoção</button><button className="button secondary" onClick={() => setRemoving(false)}>Cancelar</button></div>
          </div>}
          <div className="workspace-heading">
            <h3>Produtos</h3>
            <button className="button primary compact" onClick={() => { setEditor({ kind: 'produto' }); setRemoving(false); }}><Plus size={16} /> Novo produto</button>
          </div>
          {editor?.kind === 'produto' && <RecordForm key={editor.record?.id ?? 'new-product'} kind="produto" record={editor.record} stall={stall} data={data} user={user} onSave={save} onCancel={() => setEditor(null)} />}
          {products.length ? <div className="listing">{products.map((item) => <article className="management-row" key={item.id}>
            <div><h4>{item.name}</h4><p>{money.format(item.price)} · {item.stock} em estoque · {item.active ? 'Ativo' : 'Inativo'}</p></div>
            <div className="actions">
              <button className="button secondary compact" onClick={() => { setEditor({ kind: 'produto', record: item }); setRemoving(false); }}>Editar <span className="sr-only">{item.name}</span></button>
              <button className="button secondary compact" onClick={() => toggleProduct(item)}>{item.active ? 'Desativar' : 'Reativar'} <span className="sr-only">{item.name}</span></button>
            </div>
          </article>)}</div> : <Empty>Cadastre o primeiro produto desta barraca.</Empty>}
        </> : !editor && <Empty>Você ainda não tem barracas. Use “Nova barraca” para cadastrar a primeira.</Empty>}
      </div>
    </div>
  </section>;
}

function Moderation({ data, update, announce }) {
  const [filter, setFilter] = useState('pendente');
  const [rejection, setRejection] = useState(null);
  const [error, setError] = useState('');
  const [removal, setRemoval] = useState(null);
  const stalls = data.stalls.filter((stall) => !filter || stall.status === filter);

  function decide(stall, status, reason = '') {
    update((current) => ({ ...current, stalls: replaceItem(current.stalls, { ...stall, status, reason }) }));
    setRejection(null);
    announce(status === 'aprovada' ? 'Barraca aprovada e visível no catálogo.' : 'Barraca rejeitada.');
  }

  function remove(stall) {
    update((current) => ({
      ...current,
      stalls: current.stalls.filter((item) => item.id !== stall.id),
      products: current.products.filter((item) => item.stall !== stall.id)
    }));
    setRemoval(null);
    announce('Barraca removida.');
  }

  return <>
    <label className="field status-filter">Status da barraca
      <select value={filter} onChange={(event) => { setFilter(event.target.value); setRejection(null); setRemoval(null); }}>
        <option value="">Todos</option>
        {Object.entries(statuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select>
    </label>
    {stalls.length ? <div className="listing">{stalls.map((stall) => <article className="moderation-row" key={stall.id}>
      <div className="management-row">
        <div><Status value={stall.status} /><h3>{stall.name}</h3><p>{findName(data.editions, stall.edition)} · {findName(data.categories, stall.category)}</p>{stall.reason && <p>Motivo: {stall.reason}</p>}</div>
        <div className="actions">
          {stall.status !== 'aprovada' && <button className="button primary compact" onClick={() => decide(stall, 'aprovada')}>Aprovar <span className="sr-only">{stall.name}</span></button>}
          {stall.status !== 'rejeitada' && <button className="button secondary compact" onClick={() => { setError(''); setRejection(stall.id); setRemoval(null); }}>Rejeitar <span className="sr-only">{stall.name}</span></button>}
          <button className="button danger compact" onClick={() => { setRemoval(stall.id); setRejection(null); }}>Remover <span className="sr-only">{stall.name}</span></button>
        </div>
      </div>
      {rejection === stall.id && <form className="panel-form" onSubmit={(event) => {
        event.preventDefault();
        const reason = new FormData(event.currentTarget).get('reason').trim();
        if (!reason) return setError('Informe o motivo da rejeição.');
        decide(stall, 'rejeitada', reason);
      }}>
        <Field label="Motivo da rejeição"><textarea name="reason" rows={3} autoFocus required maxLength={300} /></Field>
        {error && <p role="alert" className="form-error">{error}</p>}
        <FormActions action="Confirmar rejeição" onCancel={() => setRejection(null)} />
      </form>}
      {removal === stall.id && <div className="panel-form">
        <p>Remover {stall.name} e seus produtos do catálogo?</p>
        <div className="actions"><button className="button danger" onClick={() => remove(stall)}>Confirmar remoção</button><button className="button secondary" onClick={() => setRemoval(null)}>Cancelar</button></div>
      </div>}
    </article>)}</div> : <Empty>Nenhuma barraca com esse status.</Empty>}
  </>;
}

function Collections({ data, update, announce, editionMode }) {
  const collection = editionMode ? 'editions' : 'categories';
  const noun = editionMode ? 'edição' : 'categoria';
  const [record, setRecord] = useState(null);
  const [error, setError] = useState('');

  function submit(event) {
    event.preventDefault();
    const { name, date } = Object.fromEntries(new FormData(event.currentTarget));
    if (!name.trim()) return setError('Informe um nome.');
    if (data[collection].some((item) => item.id !== record.id && searchKey(item.name) === searchKey(name.trim()))) {
      return setError(`Já existe uma ${noun} com esse nome.`);
    }
    const item = { ...record, id: record.id ?? crypto.randomUUID(), name: name.trim(), ...(editionMode ? { date } : { active: record.active ?? true }) };
    update((current) => ({ ...current, [collection]: replaceItem(current[collection], item) }));
    setRecord(null);
    announce(editionMode ? 'Edição salva.' : 'Categoria salva.');
  }

  return <>
    <div className="workspace-heading"><h2>{editionMode ? 'Edições da Feira' : 'Categorias'}</h2><button className="button primary compact" onClick={() => { setError(''); setRecord({}); }}><Plus size={17} /> Nova {noun}</button></div>
    {record && <form key={record.id ?? 'new'} className="panel-form" onSubmit={submit}>
      <h3>{record.id ? 'Editar' : 'Cadastrar'} {noun}</h3>
      <div className="form-grid">
        <Field label="Nome" name="name" defaultValue={record.name} autoFocus required maxLength={100} />
        {editionMode && <Field label="Data" name="date" type="date" defaultValue={record.date} required />}
      </div>
      {error && <p role="alert" className="form-error">{error}</p>}
      <FormActions onCancel={() => setRecord(null)} />
    </form>}
    <div className="listing">{data[collection].map((item) => <article className="management-row" key={item.id}>
      <div><h3>{item.name}</h3><p>{editionMode ? formatDate(item.date) : item.active ? 'Ativa' : 'Inativa'}</p></div>
      {editionMode
        ? <button className="button secondary compact" onClick={() => { setError(''); setRecord(item); }}>Editar <span className="sr-only">{item.name}</span></button>
        : <button className="button secondary compact" onClick={() => {
          update((current) => ({ ...current, categories: replaceItem(current.categories, { ...item, active: !item.active }) }));
          announce(item.active ? 'Categoria desativada.' : 'Categoria reativada.');
        }}>{item.active ? 'Desativar' : 'Reativar'} <span className="sr-only">{item.name}</span></button>}
    </article>)}</div>
  </>;
}

export function AdminPanel(props) {
  const [tab, setTab] = useState('barracas');
  return <section className="shell screen">
    <h1>Painel da organização</h1>
    <p>Revise solicitações e mantenha as edições e categorias da feira atualizadas.</p>
    <div className="workspace-grid">
      <nav className="workspace-nav" aria-label="Seções do painel">
        {[['barracas', 'Barracas', Store], ['edicoes', 'Edições', CalendarDays], ['categorias', 'Categorias', Tags]].map(([id, label, Icon]) =>
          <button key={id} aria-pressed={tab === id} onClick={() => setTab(id)}><Icon size={17} /> <span>{label}</span></button>
        )}
      </nav>
      <div>{tab === 'barracas' ? <Moderation {...props} /> : <Collections {...props} key={tab} editionMode={tab === 'edicoes'} />}</div>
    </div>
  </section>;
}
