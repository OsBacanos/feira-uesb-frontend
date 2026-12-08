'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ShoppingBasket } from 'lucide-react';
import { money } from './dados';
import { createReservation, openPixTest } from './acoes-reserva';

const deadlineFormat = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Bahia'
});

export function ProductImage({ product, eager = false }) {
  return <div className="product-card-media">
    {product.photo ? <img src={product.photo} alt={product.name} loading={eager ? 'eager' : 'lazy'} />
      : product.imageTile ? <div className={`sample-photo sample-${product.imageTile}`} role="img" aria-label={`Imagem de ${product.name}`} />
        : <div className={`product-mark ${product.category}`} aria-hidden="true"><ShoppingBasket size={30} /></div>}
  </div>;
}

function PixTest({ receipt }) {
  const [result, action, pending] = useActionState(openPixTest.bind(null, receipt.id, receipt.pickupCode), null);
  return <form action={action} className="reservation-action">
    <button className="button secondary" aria-describedby="pix-demo-note" disabled={pending}>{pending ? 'Abrindo pagamento…' : 'Pagar com Pix'}</button>
    <p className="muted" id="pix-demo-note">Simulação sem cobrança real.</p>
    {result?.error && <p className="form-error" role="alert">{result.error}</p>}
  </form>;
}

function Reservation({ product, enabled }) {
  const [quantity, setQuantity] = useState('1');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [result, action, pending] = useActionState(createReservation.bind(null, product.id), null);
  const limit = product.reservableQuantity;
  const unavailable = (limit ?? product.stock) === 0;
  const max = limit ?? (Number.isInteger(product.stock) ? product.stock : undefined);
  const units = Number(quantity);
  const valid = Number.isInteger(units) && units >= 1 && (max === undefined || units <= max);
  const receipt = result?.receipt;
  const expiry = receipt?.expiresAt ? new Date(receipt.expiresAt) : null;

  return <section className="panel-form product-reservation" aria-labelledby="reserve-title">
    <h2 id="reserve-title">Reserva para retirada</h2>
    {receipt ? <div role="status">
      <h3>Reserva criada. Pagamento pendente.</h3>
      <dl className="record-details">
        <dt>Identificador</dt><dd>{receipt.id}</dd>
        {receipt.pickupCode && <><dt>Código de retirada</dt><dd>{receipt.pickupCode}</dd></>}
        {Number.isFinite(receipt.total) && <><dt>Total</dt><dd>{money.format(receipt.total)}</dd></>}
        {expiry && Number.isFinite(expiry.getTime()) && <><dt>Prazo</dt><dd>{deadlineFormat.format(expiry)}</dd></>}
      </dl>
      <p className="muted">Guarde o identificador e o código. Pague na barraca e apresente o código para retirar o produto.</p>
      <Link className="text-link" href={`/reserva?id=${encodeURIComponent(receipt.id)}`}>Acompanhar reserva</Link>
      {receipt.pixTest && receipt.pickupCode && <PixTest receipt={receipt} />}
    </div> : enabled && unavailable ? <p className="empty" role="status">
      {product.stock === 0 ? 'Produto esgotado.' : 'O limite de reservas deste produto foi atingido.'}{' '}
      Consulte a barraca sobre a disponibilidade.
    </p> : <form className="reservation-action" action={action} aria-busy={pending} aria-describedby="reservation-status">
      <label className="field reservation-quantity">Quantidade
        <input name="quantidade" type="number" min="1" max={max} step="1" required value={quantity} onChange={(event) => setQuantity(event.target.value)} />
      </label>
      {enabled && <div className="form-grid">
        <label className="field">Nome completo<input name="nome" autoComplete="name" maxLength={120} required value={name} onChange={(event) => setName(event.target.value)} /></label>
        <label className="field">E-mail<input name="email" type="email" autoComplete="email" maxLength={254} required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
      </div>}
      {valid && <p className="reservation-total">Total estimado <strong>{money.format(product.price * units)}</strong></p>}
      <p className="muted" id="reservation-status">{enabled
        ? <>{limit !== undefined && <>Disponível para reserva: {limit} {limit === 1 ? 'unidade' : 'unidades'}.{' '}</>}Reserve sem criar conta e pague na barraca.</>
        : 'Este produto da vitrine ainda não está disponível para reserva.'}</p>
      <button className="button primary" type="submit" disabled={!enabled || !valid || pending}>{pending ? 'Reservando…' : 'Reservar produto'}</button>
      {result?.error && <p className="form-error" role="alert">{result.error}</p>}
    </form>}
  </section>;
}

export function ProductDetails({ data, productId, unavailable, isShowcase }) {
  const product = data.products.find((item) => item.id === productId && item.active);
  const stall = data.stalls.find((item) => item.id === product?.stall);

  return <section className="shell screen" aria-labelledby="product-title">
    <Link className="back-link" href="/#catalogo"><ArrowLeft size={16} aria-hidden="true" /> Voltar ao catálogo</Link>
    {product ? <div className="product-detail">
      <div className="product-detail-photo"><ProductImage product={product} eager /></div>
      <div className="product-detail-content">
        <h1 id="product-title">{product.name}</h1>
        {stall && <Link className="text-link" href={`/barraca/${encodeURIComponent(stall.id)}`}>{stall.name}</Link>}
        {product.description && <p>{product.description}</p>}
        <p className="product-price"><strong>{money.format(product.price)}</strong>{isShowcase && <span className="muted">Preço de referência</span>}</p>
        <Reservation key={product.id} product={product} enabled={!isShowcase} />
      </div>
    </div> : <>
      <h1 id="product-title">Produto indisponível</h1>
      <p className="empty">{unavailable ? 'Não foi possível consultar este produto agora.' : 'Este produto não está disponível no catálogo público.'}</p>
    </>}
  </section>;
}
