'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CircleCheck, Smartphone } from 'lucide-react';
import { money } from '../dados';
import styles from './simulacao.module.css';

export default function CheckoutDemo({ amount }) {
  const [confirmed, setConfirmed] = useState(false);
  return <main className={`shell screen ${styles.checkout}`}>
    <Link className="back-link" href="/#catalogo"><ArrowLeft size={17} aria-hidden="true" /> Voltar ao catálogo</Link>
    <h1>Checkout demonstrativo</h1>
    <div className={styles.grid}>
      <section className={styles.summary} aria-labelledby="summary-title">
        <h2 id="summary-title">Resumo da compra</h2>
        <p>Total da simulação</p>
        <strong>{money.format(amount)}</strong>
      </section>
      <section className={`panel-form ${styles.payment}`} aria-labelledby="payment-title">
        <h2 id="payment-title">Pagamento por Pix</h2>
        <p>Simulação sem cobrança real. A confirmação é apenas visual e não altera o status da reserva.</p>
        <div className={styles.method}>
          {confirmed ? <CircleCheck aria-hidden="true" /> : <Smartphone aria-hidden="true" />}
          <div aria-live="polite">
            <strong>{confirmed ? 'Pagamento simulado com sucesso' : 'Pix demonstrativo'}</strong>
            <p>{confirmed ? 'Simulação concluída.' : 'Você pode simular a confirmação aqui mesmo.'}</p>
          </div>
        </div>
        {confirmed
          ? <button className="button secondary" onClick={() => setConfirmed(false)}>Simular novamente</button>
          : <button className="button primary" onClick={() => setConfirmed(true)}>Simular confirmação</button>}
      </section>
    </div>
  </main>;
}
