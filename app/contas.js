import Link from 'next/link';

export function AccountFields({ vendor = false, create = false }) {
  return <section className="panel-form account-panel" aria-labelledby="account-fields-title">
    <h2 id="account-fields-title">{create ? 'Dados da nova conta' : 'Dados da conta'}</h2>
    <p className="empty" id="account-fields-status">{create
      ? 'O cadastro de organizadores será liberado quando a área da organização estiver conectada à API.'
      : 'Entre na sua conta para carregar e editar seus dados. A autenticação ainda está indisponível.'}</p>
    <fieldset className="form-grid account-fields" disabled aria-describedby="account-fields-status">
      <label className="field">Nome completo<input name="nome" autoComplete="name" /></label>
      <label className="field">E-mail<input type="email" name="email" autoComplete="email" /></label>
      {vendor && <label className="field">Telefone<input type="tel" name="telefone" autoComplete="tel" /></label>}
      {create && <label className="field">Senha inicial<input type="password" name="senha" autoComplete="new-password" /></label>}
    </fieldset>
    <div className="actions">
      <button className="button primary" type="button" disabled>{create ? 'Criar organizador' : 'Salvar alterações'}</button>
      {create && <Link className="button secondary" href="/organizador/organizadores">Cancelar</Link>}
    </div>
  </section>;
}

export function AccountDirectory({ vendors }) {
  return <section className="panel-form account-panel" aria-labelledby="directory-title">
    <h2 id="directory-title">{vendors ? 'Feirantes cadastrados' : 'Organizadores cadastrados'}</h2>
    <p className="empty" id="directory-status">A lista de contas estará disponível após a integração do login do organizador.</p>
    <label className="field">Buscar por nome ou e-mail
      <input type="search" disabled aria-describedby="directory-status" />
    </label>
    <Link className="text-link" href={vendors ? '/organizador/feirantes/detalhes' : '/organizador/organizadores/detalhes'}>Consultar detalhes da conta</Link>
  </section>;
}

export function AccountDetails({ vendor }) {
  return <section className="panel-form account-panel" aria-labelledby="account-details-title">
    <h2 id="account-details-title">Dados cadastrais</h2>
    <p className="empty" id="account-details-status">O login do organizador é necessário para consultar dados de contas. A autenticação ainda está indisponível.</p>
    <fieldset className="form-grid account-fields" disabled aria-describedby="account-details-status">
      <label className="field">{vendor ? 'Feirante' : 'Organizador'}
        <select><option>Nenhuma conta carregada</option></select>
      </label>
      <label className="field">Nome completo<input readOnly /></label>
      <label className="field">E-mail<input type="email" readOnly /></label>
      {vendor && <label className="field">Telefone<input type="tel" readOnly /></label>}
    </fieldset>
    {vendor && <details className="audit-details">
      <summary>Barracas vinculadas</summary>
      <p className="muted">As barracas serão exibidas aqui após a seleção de um feirante.</p>
    </details>}
  </section>;
}

export function AuditHistory() {
  return <section className="panel-form account-panel" aria-labelledby="audit-title">
    <h2 id="audit-title">Histórico de alterações</h2>
    <p className="empty" id="audit-status">O histórico ficará disponível quando a consulta à auditoria estiver conectada à API.</p>
    <details className="audit-details">
      <summary>Dados de cada alteração</summary>
      <p className="muted">Ao abrir um registro, você poderá comparar os dados anteriores com os dados novos.</p>
    </details>
  </section>;
}
