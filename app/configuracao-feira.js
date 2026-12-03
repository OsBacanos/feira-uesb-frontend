function ConfigurationPanel({ title, children }) {
  return <section className="panel-form account-panel">
    <h2>{title}</h2>
    {children}
  </section>;
}

export function FairDateManagement() {
  return <div className="organizer-review">
    <ConfigurationPanel title="Datas cadastradas">
      <p className="empty" id="fair-dates-status">A lista de datas ainda está indisponível.</p>
      <label className="field">Data para editar
        <select disabled aria-describedby="fair-dates-status"><option>Nenhuma data carregada</option></select>
      </label>
      <label className="field">Nova data de realização
        <input name="dataRealizacao" type="date" disabled />
      </label>
      <button className="button secondary" type="button" disabled>Salvar alteração</button>
    </ConfigurationPanel>
    <ConfigurationPanel title="Cadastrar data">
      <label className="field">Data de realização
        <input name="dataRealizacao" type="date" />
      </label>
      <button className="button primary" type="button" disabled aria-describedby="fair-date-create-status">Cadastrar data</button>
      <p className="muted" id="fair-date-create-status">O cadastro será liberado após a integração com a API.</p>
    </ConfigurationPanel>
  </div>;
}

export function CategoryManagement() {
  return <div className="organizer-review">
    <ConfigurationPanel title="Categorias cadastradas">
      <p className="empty" id="fair-categories-status">A lista de categorias ainda está indisponível.</p>
      <label className="field">Categoria para gerenciar
        <select disabled aria-describedby="fair-categories-status"><option>Nenhuma categoria carregada</option></select>
      </label>
      <div className="actions">
        <button className="button secondary" type="button" disabled>Ativar categoria</button>
        <button className="button secondary" type="button" disabled>Desativar categoria</button>
      </div>
    </ConfigurationPanel>
    <ConfigurationPanel title="Cadastrar categoria">
      <p className="muted">As categorias são compartilhadas entre barracas e produtos.</p>
      <label className="field">Nome da categoria
        <input name="nome" type="text" maxLength={100} />
      </label>
      <button className="button primary" type="button" disabled aria-describedby="fair-category-create-status">Cadastrar categoria</button>
      <p className="muted" id="fair-category-create-status">O cadastro será liberado após a integração com a API.</p>
    </ConfigurationPanel>
  </div>;
}
