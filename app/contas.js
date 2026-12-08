'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { saveAccount } from './acoes-gestao';

export function AccountFields({ vendor = false, create = false, management }) {
  const [result, action, pending] = useActionState(saveAccount.bind(null, create ? 'create' : vendor ? 'vendor' : 'organizer'), null);
  const account = management?.account;
  const available = Boolean(management && !management.error && (create || account));
  return <form className="panel-form account-panel" action={action} aria-busy={pending}>
    <h2>{create ? 'Dados da nova conta' : 'Dados da conta'}</h2>
    {!available && <p className="empty">{management?.error ?? 'Não foi possível carregar os dados da conta.'}</p>}
    <fieldset className="form-grid account-fields" disabled={!available || pending}>
      <label className="field">Nome completo<input name="nome" autoComplete="name" defaultValue={account?.nome} required /></label>
      <label className="field">E-mail<input type="email" name="email" autoComplete="email" defaultValue={account?.email} required /></label>
      {vendor && <label className="field">Telefone<input type="tel" name="telefone" autoComplete="tel" defaultValue={account?.telefone} required /></label>}
      <label className="field">{create ? 'Senha inicial' : 'Nova senha (opcional)'}
        <input type="password" name="senha" autoComplete="new-password" required={create} />
      </label>
    </fieldset>
    <div className="actions">
      <button className="button primary" disabled={!available || pending}>{pending ? 'Salvando…' : create ? 'Criar organizador' : 'Salvar alterações'}</button>
      {create && <Link className="button secondary" href="/organizador/organizadores">Cancelar</Link>}
    </div>
    {result?.error && <p role="alert" className="form-error">{result.error}</p>}
    {result?.success && <p role="status">{result.success}</p>}
  </form>;
}

export function AccountDirectory({ vendors, management }) {
  const [search, setSearch] = useState('');
  const { rows = [], page = 1, error } = management ?? {};
  const query = search.trim().toLocaleLowerCase('pt-BR');
  const visible = rows.filter(({ nome, email }) => [nome, email].some((field) => field.toLocaleLowerCase('pt-BR').includes(query)));
  const path = vendors ? '/organizador/feirantes' : '/organizador/organizadores';
  return <section className="panel-form account-panel">
    <h2>{vendors ? 'Feirantes cadastrados' : 'Organizadores cadastrados'}</h2>
    <label className="field">Buscar por nome ou e-mail nesta página
      <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} disabled={!rows.length} />
    </label>
    {visible.length ? <div className="listing">{visible.map((account) => {
      const id = vendors ? account.userId : account.organizadorId;
      return <article className="management-row" key={id}>
        <div><h3>{account.nome}</h3><p>{account.email}</p></div>
        <Link className="text-link" href={`${path}/detalhes?id=${encodeURIComponent(id)}`}>Ver detalhes <span className="sr-only">de {account.nome}</span></Link>
      </article>;
    })}</div> : <p className="empty">{error ?? 'Nenhuma conta encontrada.'}</p>}
    {(page > 1 || rows.length === 50) && <nav className="actions" aria-label="Páginas de contas">
      {page > 1 && <Link className="button secondary" href={`${path}?pagina=${page - 1}`}>Anterior</Link>}
      {rows.length === 50 && page < 10000 && <Link className="button secondary" href={`${path}?pagina=${page + 1}`}>Próxima</Link>}
    </nav>}
  </section>;
}

export function AccountDetails({ vendor, management }) {
  const { account, stalls = [], error } = management ?? {};
  return <section className="panel-form account-panel">
    <h2>Dados cadastrais</h2>
    {account ? <>
      <dl className="record-details">
        <dt>Nome completo</dt><dd>{account.nome}</dd>
        <dt>E-mail</dt><dd>{account.email}</dd>
        {vendor && <><dt>Telefone</dt><dd>{account.telefone}</dd></>}
      </dl>
      {vendor && <details className="audit-details">
        <summary>Barracas vinculadas</summary>
        {stalls.length ? <ul>{stalls.map((stall) => <li key={stall.barracaId}>{stall.nome}</li>)}</ul>
          : <p>Nenhuma barraca vinculada.</p>}
      </details>}
    </> : <p className="empty">{error ?? 'Selecione uma conta no diretório.'}</p>}
  </section>;
}

export function AuditHistory({ management }) {
  const { rows = [], error, page = 1 } = management ?? {};
  return <section className="panel-form account-panel" aria-labelledby="audit-title">
    <h2 id="audit-title">Histórico de alterações</h2>
    {rows.length ? rows.map((row) => <details className="audit-details" key={row.id}>
      <summary>{row.acao} · {row.entidade}</summary>
      <dl className="record-details">
        <dt>Referência</dt><dd>{row.entidadeId}</dd>
        <dt>Autor</dt><dd>{row.autor}</dd>
        <dt>Dados anteriores</dt><dd style={{ overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' }}>{row.dadosAnteriores || 'Sem dados anteriores'}</dd>
        <dt>Dados novos</dt><dd style={{ overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' }}>{row.dadosNovos || 'Sem dados novos'}</dd>
      </dl>
    </details>) : <p className="empty">{error ?? 'Nenhuma alteração nesta página.'}</p>}
    <nav className="actions" aria-label="Páginas da auditoria">
      {page > 1 && <Link className="button secondary" href={`/organizador/auditoria?pagina=${page - 1}`}>Anterior</Link>}
      {rows.length === 50 && page < 10000 && <Link className="button secondary" href={`/organizador/auditoria?pagina=${page + 1}`}>Próxima</Link>}
    </nav>
  </section>;
}
