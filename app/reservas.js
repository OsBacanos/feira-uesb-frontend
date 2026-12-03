import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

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
          <dt>Código de retirada</dt><dd>{reservation.pickupCode || 'Ainda não disponível'}</dd>
        </dl> : <p className="empty">{result?.message ?? 'Informe o identificador para consultar o status, o prazo e o código de retirada.'}</p>}
      </section>
    </div>
  </section>;
}

export function VendorReservations() {
  return <div className="organizer-review">
    <section className="panel-form account-panel" aria-labelledby="vendor-reservations-list">
      <h2 id="vendor-reservations-list">Reservas recebidas</h2>
      <p className="empty" id="vendor-reservations-status">A lista estará disponível quando o login do feirante e as reservas estiverem conectados à API.</p>
      <div className="form-grid">
        <label className="field">Status
          <select disabled aria-describedby="vendor-reservations-status"><option>Todos os status</option></select>
        </label>
        <label className="field">Produto
          <select disabled aria-describedby="vendor-reservations-status"><option>Todos os produtos</option></select>
        </label>
      </div>
    </section>
    <section className="panel-form account-panel" aria-labelledby="vendor-pickup-title">
      <h2 id="vendor-pickup-title">Registrar retirada</h2>
      <p className="muted" id="vendor-pickup-status">Selecione uma reserva para conferir os detalhes e validar o código de retirada.</p>
      <label className="field">Código de retirada
        <input name="codigo_retirada" disabled aria-describedby="vendor-pickup-status" />
      </label>
      <div className="actions">
        <button className="button primary" type="button" disabled>Confirmar retirada</button>
        <button className="button danger" type="button" disabled>Cancelar reserva</button>
      </div>
    </section>
  </div>;
}
