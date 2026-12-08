'use client';

import { useActionState } from 'react';
import { reviewStall } from './acoes-gestao';

export default function StallReview({ stalls }) {
  const [result, action, pending] = useActionState(reviewStall, null);
  return <form className="panel-form vendor-empty" action={action} aria-busy={pending}>
    <h2>Revisar solicitação</h2>
    <label className="field">Barraca pendente
      <select name="barraca" required disabled={pending || !stalls.length}>
        <option value="">Selecione a barraca</option>
        {stalls.map((stall) => <option key={stall.barracaId} value={stall.barracaId}>{stall.nome}</option>)}
      </select>
    </label>
    <label className="field">Motivo da rejeição
      <textarea name="motivo" rows={3} maxLength={300} disabled={!stalls.length || pending} />
    </label>
    <div className="actions">
      <button className="button primary" type="submit" name="status" value="APROVADA" disabled={!stalls.length || pending}>Aprovar barraca</button>
      <button className="button danger" type="submit" name="status" value="REJEITADA" disabled={!stalls.length || pending}>Rejeitar barraca</button>
    </div>
    {result?.error && <p className="form-error" role="alert">{result.error}</p>}
    {result?.success && <p role="status">{result.success}</p>}
  </form>;
}
