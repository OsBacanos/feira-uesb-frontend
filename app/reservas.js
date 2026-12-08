'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { money } from './dados';
import { manageReservation } from './acoes-gestao';
import { reservationStatuses } from './reserva-status';

const pickupDate = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Bahia'
});

export function ReservationTracking({ reference, result }) {
  const reservation = result?.reservation;
  const expiry = reservation?.expiresAt ? new Date(reservation.expiresAt) : null;
  return <section className="shell screen" aria-labelledby="tracking-title">
    <Link className="access-back text-link" href="/"><ArrowLeft size={17} aria-hidden="true" /> Voltar ao catálogo</Link>
    <div className="section-heading"><h1 id="tracking-title">Acompanhar reserva</h1></div>
    <div className="organizer-review">
      <form method="get" action="/reserva" className="panel-form account-panel">
        <label className="field">Identificador da reserva
          <input name="id" defaultValue={reference} required maxLength={120} autoCapitalize="none" spellCheck={false} />
        </label>
        <button type="submit" className="button primary">Consultar reserva</button>
      </form>
      <section className="panel-form account-panel" aria-labelledby="tracking-details">
        <h2 id="tracking-details">Detalhes da retirada</h2>
        {reservation ? <dl className="record-details">
          <dt>Status</dt><dd>{reservation.status.replaceAll('_', ' ')}</dd>
          <dt>Prazo da reserva</dt><dd>{expiry && Number.isFinite(expiry.getTime()) ? pickupDate.format(expiry) : 'Ainda não informado'}</dd>
        </dl> : <p className="empty">{result?.message ?? 'Informe o identificador para consultar o status e o prazo da reserva.'}</p>}
      </section>
    </div>
  </section>;
}

const reservationsPath = '/feirante/reservas';

export function VendorReservations({ data }) {
  const [selectedId, setSelectedId] = useState('');
  const { rows = [], status = '', product = '', page = 1, hasNext = false, error } = data ?? {};
  const selected = rows.find((row) => row.reservaId === selectedId);
  function pageHref(number) {
    const query = new URLSearchParams({ pagina: String(number) });
    if (status) query.set('status', status);
    if (product) query.set('produto', product);
    return `${reservationsPath}?${query}`;
  }

  return <div className="organizer-review">
    <section className="panel-form account-panel" aria-labelledby="vendor-reservations-list">
      <h2 id="vendor-reservations-list">Reservas recebidas</h2>
      <form action={reservationsPath} method="get" className="form-grid">
        <label className="field">Status
          <select name="status" defaultValue={status} disabled={!data}>
            <option value="">Todos os status</option>
            {Object.entries(reservationStatuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        <label className="field">ID do produto
          <input name="produto" defaultValue={product} maxLength={36} placeholder="Todos os produtos" disabled={!data} />
        </label>
        <div className="actions vendor-form-description">
          <button className="button secondary compact" type="submit" disabled={!data}>Filtrar</button>
          {(status || product) && <Link className="text-link" href={reservationsPath}>Limpar filtros</Link>}
        </div>
      </form>
      {rows.length ? <div className="listing">{rows.map((row) => <article className="management-row" key={row.reservaId}>
        <div><h3>Reserva {row.reservaId.slice(0, 8)}</h3>
          <p>{reservationStatuses[row.status]} · {row.quantidade} un. · {money.format(row.valor)}</p>
        </div>
        <button type="button" className="button secondary compact" aria-pressed={row.reservaId === selectedId} onClick={() => setSelectedId(row.reservaId)}>
          Ver reserva<span className="sr-only"> {row.reservaId.slice(0, 8)}</span>
        </button>
      </article>)}</div> : <p className="empty">{error ?? (data ? 'Nenhuma reserva encontrada.' : 'A API da Feira ainda não está configurada.')}</p>}
      {(page > 1 || hasNext) && <nav className="pagination" aria-label="Páginas de reservas">
        {page > 1 && <Link className="button secondary compact" href={pageHref(page - 1)}>Anterior</Link>}
        <span>Página {page}</span>
        {hasNext && <Link className="button secondary compact" href={pageHref(page + 1)}>Próxima</Link>}
      </nav>}
    </section>
    <section className="panel-form account-panel" aria-labelledby="vendor-pickup-title">
      <h2 id="vendor-pickup-title">Registrar retirada</h2>
      {selected ? <ReservationActions key={selected.reservaId} reservation={selected} />
        : <p className="muted">Selecione uma reserva na lista para ver os detalhes e as ações disponíveis.</p>}
    </section>
  </div>;
}

function ReservationActions({ reservation }) {
  const [result, action, pending] = useActionState(manageReservation, null);
  return <>
    <dl className="record-details">
      <dt>Reserva</dt><dd>{reservation.reservaId}</dd>
      <dt>Produto</dt><dd>{reservation.produtoId}</dd>
      <dt>Status</dt><dd>{reservationStatuses[reservation.status]}</dd>
      <dt>Quantidade</dt><dd>{reservation.quantidade}</dd>
      <dt>Total</dt><dd>{money.format(reservation.valor)}</dd>
    </dl>
    {reservation.status === 'PAGA' && <form className="reservation-action" action={action}>
      <input type="hidden" name="reserva" value={reservation.reservaId} />
      <input type="hidden" name="operacao" value="retirar" />
      <label className="field">Código de retirada<input name="codigo" required maxLength={120} autoComplete="off" /></label>
      <button className="button primary" disabled={pending}>Confirmar retirada</button>
    </form>}
    {reservation.status === 'PENDENTE' && <form className="reservation-action" action={action}>
      <input type="hidden" name="reserva" value={reservation.reservaId} />
      <input type="hidden" name="operacao" value="pagamento-presencial" />
      <label className="product-visibility"><input type="checkbox" name="confirmar" required /> Recebi o pagamento integral na barraca</label>
      <button className="button primary" disabled={pending}>Registrar pagamento presencial</button>
    </form>}
    {reservation.status === 'PENDENTE' && <form className="reservation-action" action={action}>
      <input type="hidden" name="reserva" value={reservation.reservaId} />
      <input type="hidden" name="operacao" value="cancelar" />
      <p className="muted">A retirada fica disponível após a confirmação do pagamento.</p>
      <label className="product-visibility"><input type="checkbox" name="confirmar" required /> Confirmo o cancelamento desta reserva</label>
      <button className="button danger" disabled={pending}>Cancelar reserva</button>
    </form>}
    {result?.error && <p className="form-error" role="alert">{result.error}</p>}
    {result?.success && <p role="status">{result.success}</p>}
  </>;
}
