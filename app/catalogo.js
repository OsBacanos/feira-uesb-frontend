'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, CalendarDays, Search, ShoppingBasket, SlidersHorizontal, Store } from 'lucide-react';
import { useRef, useState, useTransition } from 'react';
import { findName, formatDate, money, publicCatalog } from './dados';

const emptyFilters = { search: '', category: '', stall: '', min: '', max: '' };
const pageSize = 10;

export function Empty({ children }) {
  return <p className="empty">{children}</p>;
}

function ProductList({ products, stalls }) {
  return <div className="product-grid">
    {products.map((product) => (
      <article className="product-card" key={product.id}>
        <div className="product-card-media">
          {product.photo ? <img src={product.photo} alt={product.name} loading="lazy" />
            : product.imageTile ? <div className={`sample-photo sample-${product.imageTile}`} role="img" aria-label={`Imagem de ${product.name}`} />
              : <div className={`product-mark ${product.category}`} aria-hidden="true"><ShoppingBasket size={30} /></div>}
        </div>
        <div className="product-card-body">
          <h3>{product.name}</h3>
          <p><Link className="text-link" href={`/barraca/${encodeURIComponent(product.stall)}`}>{findName(stalls, product.stall)}</Link></p>
          {product.description && <p className="muted">{product.description}</p>}
          <div className="product-price">
            <strong>{money.format(product.price)}</strong>
            {Number.isFinite(product.stock) && <span className={`availability ${product.stock > 0 ? '' : 'unavailable'}`}>{product.stock > 0 ? 'Disponível' : 'Esgotado'}</span>}
          </div>
        </div>
      </article>
    ))}
  </div>;
}

function StallList({ stalls, data }) {
  return <div className="listing">
    {stalls.map((stall) => <article className="product-row" key={stall.id}>
      {stall.photo ? <img className="item-photo" src={stall.photo} alt={stall.name} loading="lazy" />
        : <div className={`product-mark ${stall.category}`} aria-hidden="true"><Store size={21} /></div>}
      <div className="product-info">
        <p className="category-label">{findName(data.categories, stall.category)}</p>
        <h3>{stall.name}</h3>
        <p>{stall.description}</p>
      </div>
      <Link className="button secondary compact" href={`/barraca/${encodeURIComponent(stall.id)}`}>Ver barraca <ArrowRight size={16} /></Link>
    </article>)}
  </div>;
}

export function Catalog({ data, selectedId, unavailable, isShowcase, stallsOnly }) {
  const router = useRouter();
  const [switching, startSwitch] = useTransition();
  const [filters, setFilters] = useState(emptyFilters);
  const [expanded, setExpanded] = useState(false);
  const [page, setPage] = useState(1);
  const resultsHeading = useRef(null);
  const selected = data.editions.find((item) => item.id === selectedId);
  const canBrowse = Boolean(selected || isShowcase);
  const { stalls, products } = publicCatalog(data, { ...filters, edition: selected?.id });
  const activeCategories = data.categories.filter((item) => item.active);
  const visible = stallsOnly ? stalls : products;
  const lastPage = Math.max(1, Math.ceil(visible.length / pageSize));
  const currentPage = Math.min(lastPage, page);
  const paginated = visible.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const invalidRange = filters.min !== '' && filters.max !== '' && Number(filters.min) > Number(filters.max);

  function setFilter(key, value) {
    setFilters((previous) => ({ ...previous, [key]: value }));
    setPage(1);
  }

  const editionControl = <div className="edition-control">
    <CalendarDays size={19} aria-hidden="true" />
    <label htmlFor="edition">Data da feira</label>
    <select id="edition" value={selected?.id ?? ''} disabled={!selected || switching} onChange={(event) => {
      const query = new URLSearchParams({ edicao: event.target.value });
      setFilter('stall', '');
      startSwitch(() => router.push(`${stallsOnly ? '/barracas' : '/'}?${query}`, { scroll: false }));
    }}>
      {!selected && <option value="">Sem datas disponíveis</option>}
      {data.editions.map((item) => <option key={item.id} value={item.id}>{formatDate(item.date)}</option>)}
    </select>
  </div>;

  return <>
    {!stallsOnly && <section className="catalog-intro shell" aria-labelledby="hero-title">
      <div className="hero">
        <div className="hero-copy">
          <h1 id="hero-title">Encontre seu <em>achado da feira.</em></h1>
          <p>Veja o que os feirantes da UESB têm hoje.</p>
        </div>
        <div className="hero-photo" aria-hidden="true" />
        <form className="catalog-search" role="search" aria-label="Busca no catálogo" onSubmit={(event) => {
          event.preventDefault();
          resultsHeading.current?.focus();
        }}>
          {editionControl}
          <label className="search-control">
            <Search size={20} aria-hidden="true" />
            <span>Buscar produto ou barraca</span>
            <input type="search" placeholder="Produto ou barraca" disabled={!canBrowse} value={filters.search} onChange={(event) => setFilter('search', event.target.value)} />
          </label>
          <button type="submit" className="button primary catalog-results-link">Ver produtos <ArrowRight size={17} aria-hidden="true" /></button>
        </form>
      </div>
    </section>}
    <section className="shell catalog-section" id="catalogo" aria-labelledby="catalog-title" aria-busy={switching || undefined}>
      <div className="section-heading">
        <div>
          {stallsOnly
            ? <h1 id="catalog-title">Barracas da feira</h1>
            : <h2 id="catalog-title" ref={resultsHeading} tabIndex={-1}>{isShowcase ? 'Vitrine de produtos' : 'O que tem na feira'}</h2>}
          {isShowcase && !stallsOnly && <p>Preços de referência, sem disponibilidade confirmada por data.</p>}
          {stallsOnly && selected && <p>Conheça quem participa hoje.</p>}
        </div>
        {stallsOnly && editionControl}
      </div>
      {!stallsOnly && canBrowse && <>
        <div className="catalog-tools">
          <div className="filter-chips" aria-label="Categorias">
            {[{ id: '', name: 'Todos os produtos' }, ...activeCategories].map((item) =>
              <button type="button" key={item.id} aria-pressed={filters.category === item.id} onClick={() => setFilter('category', item.id)}>{item.name}</button>
            )}
          </div>
          <button type="button" className="button secondary" aria-expanded={expanded} aria-controls="more-filters" onClick={() => setExpanded(!expanded)}><SlidersHorizontal size={17} /> Filtros</button>
        </div>
        <fieldset className="extra-filters" id="more-filters" hidden={!expanded}>
          <legend>Refinar resultados</legend>
          <label>Barraca<select value={filters.stall} onChange={(event) => setFilter('stall', event.target.value)}><option value="">Todas</option>{stalls.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
          <label>Preço mínimo (R$)<input type="number" min="0" step="0.01" value={filters.min} onChange={(event) => setFilter('min', event.target.value)} /></label>
          <label>Preço máximo (R$)<input type="number" min="0" step="0.01" value={filters.max} onChange={(event) => setFilter('max', event.target.value)} /></label>
          <button className="button secondary compact" type="button" onClick={() => { setFilters(emptyFilters); setPage(1); }}>Limpar filtros</button>
        </fieldset>
      </>}
      {canBrowse && <p className="results-count" aria-live="polite">
        {invalidRange ? 'O preço mínimo deve ser menor ou igual ao máximo.' : `${visible.length} ${stallsOnly ? (visible.length === 1 ? 'barraca' : 'barracas') : (visible.length === 1 ? 'produto' : 'produtos')}`}
        {selected && !invalidRange && <> · {formatDate(selected.date)}</>}
      </p>}
      {unavailable ? <Empty>O catálogo está indisponível no momento.</Empty>
        : !canBrowse ? <Empty>Nenhuma data da feira está publicada.</Empty>
        : invalidRange ? null : paginated.length
        ? stallsOnly
          ? <StallList stalls={paginated} data={data} />
          : <ProductList products={paginated} stalls={stalls} />
        : <Empty>{stallsOnly ? 'Nenhuma barraca publicada para esta data.' : 'Nenhum produto encontrado com esses filtros.'}</Empty>}
      {lastPage > 1 && <nav className="pagination" aria-label="Páginas do catálogo">
        <button className="button secondary compact" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>Anterior</button>
        <span>Página {currentPage} de {lastPage}</span>
        <button className="button secondary compact" disabled={currentPage === lastPage} onClick={() => setPage(currentPage + 1)}>Próxima</button>
      </nav>}
    </section>
  </>;
}

export function StallDetails({ data, stallId, unavailable }) {
  const stall = data.stalls.find((item) => item.id === stallId && item.status === 'aprovada');
  const products = stall ? data.products.filter((item) => item.stall === stall.id && item.active) : [];
  const stallDate = data.editions.find(({ id }) => id === stall?.edition)?.date;
  const stallCategory = findName(data.categories, stall?.category);
  return <section className="shell screen">
    <Link className="back-link" href="/barracas"><ArrowLeft size={16} /> Todas as barracas</Link>
    <h1>{stall?.name ?? 'Barraca indisponível'}</h1>
    {stall ? <>
      <p>{stall.description}</p>
      <p className="muted">{[stallCategory, stallDate && formatDate(stallDate)].filter(Boolean).join(' · ')}</p>
      {stall.photo && <img className="stall-photo" src={stall.photo} alt={stall.name} />}
      <h2 className="spaced-heading">Produtos</h2>
      {products.length ? <ProductList products={products} stalls={[stall]} /> : <Empty>Esta barraca ainda não tem produtos ativos.</Empty>}
    </> : <Empty>{unavailable ? 'Não foi possível consultar esta barraca agora.' : 'Esta barraca não está disponível no catálogo público.'}</Empty>}
  </section>;
}
