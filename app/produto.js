'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ShoppingBasket } from 'lucide-react';
import { money } from './dados';

export function ProductImage({ product, eager = false }) {
  return <div className="product-card-media">
    {product.photo ? <img src={product.photo} alt={product.name} loading={eager ? 'eager' : 'lazy'} />
      : product.imageTile ? <div className={`sample-photo sample-${product.imageTile}`} role="img" aria-label={`Imagem de ${product.name}`} />
        : <div className={`product-mark ${product.category}`} aria-hidden="true"><ShoppingBasket size={30} /></div>}
  </div>;
}

function Reservation({ product }) {
  const [quantity, setQuantity] = useState('1');
  const soldOut = product.stock === 0;
  const max = Number.isInteger(product.stock) && product.stock > 0 ? product.stock : undefined;
  const units = Number(quantity);
  const valid = Number.isInteger(units) && units >= 1 && (!max || units <= max);

  return <section className="panel-form product-reservation" aria-labelledby="reserve-title">
    <h2 id="reserve-title">Reserva para retirada</h2>
    <label className="field reservation-quantity">Quantidade
      <input type="number" min="1" max={max} step="1" value={quantity} disabled={soldOut} onChange={(event) => setQuantity(event.target.value)} />
    </label>
    {!soldOut && valid && <p className="reservation-total">Total estimado <strong>{money.format(product.price * units)}</strong></p>}
    <button className="button primary" type="button" disabled aria-describedby="reservation-status">Reservar produto</button>
    <p className="muted" id="reservation-status">{soldOut
      ? 'Produto esgotado.'
      : 'As reservas ainda estão indisponíveis. O código de retirada será gerado após a confirmação da reserva.'}</p>
    <p><Link className="text-link" href="/reserva">Acompanhar uma reserva</Link></p>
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
        <Reservation key={product.id} product={product} />
      </div>
    </div> : <>
      <h1 id="product-title">Produto indisponível</h1>
      <p className="empty">{unavailable ? 'Não foi possível consultar este produto agora.' : 'Este produto não está disponível no catálogo público.'}</p>
    </>}
  </section>;
}
