'use client';

import { useActionState, useState } from 'react';
import { deleteCategory, saveFairConfiguration } from './acoes-gestao';

function ConfigurationForm({ title, kind, children, label, disabled }) {
  const [result, action, pending] = useActionState(saveFairConfiguration.bind(null, kind), null);
  return <form className="panel-form account-panel" action={action} aria-busy={pending}>
    <h2>{title}</h2>
    {children}
    <button className="button primary" disabled={disabled || pending}>{pending ? 'Salvando…' : label}</button>
    {result?.error && <p className="form-error" role="alert">{result.error}</p>}
    {result?.success && <p role="status">{result.success}</p>}
  </form>;
}

function dateValue(value) {
  return Array.isArray(value) ? value.map((part, index) => String(part).padStart(index ? 2 : 4, '0')).join('-') : value;
}

export function FairDateManagement({ management }) {
  const [selection, setSelection] = useState('');
  const { rows = [], error } = management ?? {};
  const selected = rows.find((row) => row.edicaoFeiraId === selection);
  return <div className="organizer-review">
    <ConfigurationForm title="Datas cadastradas" kind="date" label="Salvar alteração" disabled={!selected}>
      {error && <p className="empty">{error}</p>}
      <label className="field">Data para editar
        <select name="id" required value={selection} onChange={(event) => setSelection(event.target.value)} disabled={!rows.length}>
          <option value="">{rows.length ? 'Selecione uma data' : 'Nenhuma data cadastrada'}</option>
          {rows.map((row) => <option key={row.edicaoFeiraId} value={row.edicaoFeiraId}>{dateValue(row.dataRealizacao).split('-').reverse().join('/')}</option>)}
        </select>
      </label>
      <label className="field">Nova data de realização
        <input key={selected?.edicaoFeiraId} name="dataRealizacao" type="date" defaultValue={dateValue(selected?.dataRealizacao)} disabled={!selected} required />
      </label>
    </ConfigurationForm>
    <ConfigurationForm title="Cadastrar data" kind="date" label="Cadastrar data" disabled={!management || !!error}>
      <label className="field">Data de realização<input name="dataRealizacao" type="date" required /></label>
    </ConfigurationForm>
  </div>;
}

export function CategoryManagement({ management }) {
  const [selection, setSelection] = useState('');
  const [deletion, deleteAction, deleting] = useActionState(deleteCategory, null);
  const { rows = [], error } = management ?? {};
  const selected = rows.find((row) => row.categoriaId === selection);
  return <div className="organizer-review">
    <ConfigurationForm title="Categorias cadastradas" kind="category" label={selected?.ativa ? 'Desativar categoria' : 'Ativar categoria'} disabled={!selected}>
      {error && <p className="empty">{error}</p>}
      <label className="field">Categoria para gerenciar
        <select name="id" required value={selected?.categoriaId ?? ''} onChange={(event) => setSelection(event.target.value)} disabled={!rows.length}>
          <option value="">{rows.length ? 'Selecione uma categoria' : 'Nenhuma categoria cadastrada'}</option>
          {rows.map((row) => <option key={row.categoriaId} value={row.categoriaId}>{row.nome} · {row.ativa ? 'Ativa' : 'Inativa'}</option>)}
        </select>
      </label>
      <input type="hidden" name="ativa" value={String(!selected?.ativa)} />
    </ConfigurationForm>
    <ConfigurationForm title="Cadastrar categoria" kind="category" label="Cadastrar categoria" disabled={!management || !!error}>
      <label className="field">Nome da categoria<input name="nome" maxLength={100} required /></label>
    </ConfigurationForm>
    <form className="panel-form account-panel" action={deleteAction} aria-busy={deleting}>
      <h2>Excluir categoria</h2>
      <p>Somente categorias sem barracas ou produtos vinculados podem ser excluídas.</p>
      <input type="hidden" name="id" value={selected?.categoriaId ?? ''} />
      {selected && <label className="product-visibility" key={selected.categoriaId}>
        <input type="checkbox" name="confirmar" required /> Confirmo a exclusão de {selected.nome}
      </label>}
      <button className="button danger" disabled={!selected || deleting}>{deleting ? 'Excluindo…' : 'Excluir categoria'}</button>
      {deletion?.error && <p className="form-error" role="alert">{deletion.error}</p>}
      {deletion?.success && <p role="status">{deletion.success}</p>}
    </form>
  </div>;
}
