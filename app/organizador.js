import Link from 'next/link';
import { ArrowLeft, CalendarDays, ClipboardList, History, Plus, Shield, Tags, UserRound, Users } from 'lucide-react';
import { statuses } from './dados';
import { AccountDetails, AccountDirectory, AccountFields, AuditHistory } from './contas';
import { CategoryManagement, FairDateManagement } from './configuracao-feira';
import StallReview from './revisao-barraca';

const navigation = [
  ['organizador', '/organizador', 'Solicitações', ClipboardList],
  ['gestao-datas', '/organizador/datas', 'Datas da Feira', CalendarDays],
  ['gestao-categorias', '/organizador/categorias', 'Categorias', Tags],
  ['gestao-feirantes', '/organizador/feirantes', 'Feirantes', Users],
  ['gestao-organizadores', '/organizador/organizadores', 'Organizadores', Shield],
  ['auditoria', '/organizador/auditoria', 'Auditoria', History],
  ['perfil-organizador', '/organizador/perfil', 'Meu perfil', UserRound]
];

export default function OrganizerWorkspace({ screen, management }) {
  const creating = screen === 'novo-organizador';
  const parent = screen === 'detalhes-feirante' ? 'gestao-feirantes'
    : creating || screen === 'detalhes-organizador' ? 'gestao-organizadores' : undefined;
  const parentLink = navigation.find(([key]) => key === parent);
  const titles = {
    organizador: 'Solicitações de barracas',
    'perfil-organizador': 'Meu perfil',
    'gestao-feirantes': 'Gestão de feirantes',
    'gestao-organizadores': 'Gestão de organizadores',
    'detalhes-feirante': 'Detalhes do feirante',
    'detalhes-organizador': 'Detalhes do organizador',
    'novo-organizador': 'Novo organizador',
    auditoria: 'Auditoria',
    'gestao-datas': 'Datas da Feira',
    'gestao-categorias': 'Categorias'
  };
  const content = {
    organizador: management ? <LiveRequests management={management} /> : <StallRequests />,
    'perfil-organizador': <AccountFields management={management} />,
    'gestao-feirantes': <AccountDirectory vendors management={management} />,
    'gestao-organizadores': <AccountDirectory management={management} />,
    'detalhes-feirante': <AccountDetails vendor management={management} />,
    'detalhes-organizador': <AccountDetails management={management} />,
    'novo-organizador': <AccountFields create management={management} />,
    auditoria: <AuditHistory management={management} />,
    'gestao-datas': <FairDateManagement management={management} />,
    'gestao-categorias': <CategoryManagement management={management} />
  };

  return <section className="shell screen" aria-labelledby="organizer-title">
    <div className="section-heading">
      <div>
        <Link className="access-back text-link" href={parentLink?.[1] ?? '/'}>
          <ArrowLeft size={17} aria-hidden="true" /> {parentLink ? `Voltar para ${parentLink[2].toLowerCase()}` : 'Voltar ao catálogo'}
        </Link>
        <h1 id="organizer-title">{titles[screen]}</h1>
        {screen === 'organizador' && <p>Revise os pedidos de participação na feira.</p>}
      </div>
      {screen === 'gestao-organizadores' && <Link className="button primary" href="/organizador/organizadores/novo"><Plus size={18} aria-hidden="true" /> Novo organizador</Link>}
    </div>
    <div className="workspace-grid">
      <nav className="workspace-nav" aria-label="Área da organização">
        {navigation.map(([key, href, label, Icon]) => <Link key={key} href={href} aria-current={key === screen ? 'page' : key === parent ? 'location' : undefined}>
          <Icon size={18} aria-hidden="true" /> {label}
        </Link>)}
      </nav>
      {content[screen]}
    </div>
  </section>;
}

function LiveRequests({ management }) {
  const { stalls = [], error } = management;
  return <div className="organizer-review">
    <section className="panel-form vendor-empty">
      <h2>Fila de solicitações</h2>
      {stalls.length ? <div className="listing">{stalls.map((stall) => <article key={stall.barracaId} className="management-row">
        <div><h3>{stall.nome}</h3>{stall.descricao && <p>{stall.descricao}</p>}</div>
      </article>)}</div> : <p className="empty">{error ?? 'Nenhuma barraca pendente de aprovação.'}</p>}
    </section>
    <StallReview stalls={stalls} />
  </div>;
}

function StallRequests() {
  return <div className="organizer-review">
      <section className="panel-form vendor-empty" aria-labelledby="requests-title">
        <h2 id="requests-title">Fila de solicitações</h2>
        <label className="field status-filter">
          Status da barraca
          <select defaultValue="pendente" disabled aria-describedby="requests-status">
            <option value="">Todos</option>
            {Object.entries(statuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <p className="empty" id="requests-status">As solicitações estarão disponíveis quando a área da organização estiver conectada à API.</p>
      </section>
      <section className="panel-form vendor-empty" aria-labelledby="review-title">
        <h2 id="review-title">Revisar solicitação</h2>
        <p className="muted" id="review-status">Selecione uma barraca na fila para decidir.</p>
        <label className="field">
          Motivo da rejeição
          <textarea name="motivo_rejeicao" rows={3} disabled aria-describedby="review-status" />
        </label>
        <div className="actions" aria-describedby="review-status">
          <button className="button primary" type="button" disabled>Aprovar barraca</button>
          <button className="button danger" type="button" disabled>Rejeitar barraca</button>
        </div>
      </section>
  </div>;
}
