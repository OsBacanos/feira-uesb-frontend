'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, CalendarDays, Search, SlidersHorizontal, Store } from 'lucide-react';
import { ProductImage } from './produto';
import { useRef, useState, useTransition } from 'react';
import { findName, formatDate, money, publicCatalog } from './dados';

const emptyFilters = { search: '', category: '', stall: '', min: '', max: '' };
const productsPerPage = 12;
const stallsPerPage = 10;

export function Empty({ children }) {
  return <p className="empty">{children}</p>;
}

function paginate(items, page, pageSize) {
  const last = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(last, page);
  const start = (current - 1) * pageSize;
  return { items: items.slice(start, start + pageSize), current, last };
}

function Pagination({ current, last, onPageChange, label }) {
  if (last <= 1) return null;
  return <nav className="pagination" aria-label={label}>
    <button className="button secondary compact" disabled={current === 1} onClick={() => onPageChange(current - 1)}>Anterior</button>
    <span aria-live="polite">Página {current} de {last}</span>
    <button className="button secondary compact" disabled={current === last} onClick={() => onPageChange(current + 1)}>Próxima</button>
  </nav>;
}

function ProductList({ products, stalls }) {
  return <div className="product-grid">
    {products.map((product) => (
      <article className="product-card" key={product.id}>
        <ProductImage product={product} />
        <div className="product-card-body">
          <h3><Link href={`/produto/${encodeURIComponent(product.id)}`}>{product.name}</Link></h3>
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
  const [draft, setDraft] = useState(emptyFilters);
  const [filterError, setFilterError] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [page, setPage] = useState(1);
  const resultsHeading = useRef(null);
  const selected = data.editions.find((item) => item.id === selectedId);
  const canBrowse = Boolean(selected || isShowcase);
  const editionStalls = data.stalls.filter((item) => item.status === 'aprovada' && item.edition === selected?.id);
  const { stalls, products } = publicCatalog(data, { ...filters, edition: selected?.id });
  const activeCategories = data.categories.filter((item) => item.active);
  const categoryOptions = [{ id: '', name: 'Todos os Produtos' }, ...activeCategories];
  const visible = stallsOnly ? stalls : products;
  const pagination = paginate(visible, page, stallsOnly ? stallsPerPage : productsPerPage);
  const hasRefinements = Boolean(draft.stall || draft.min !== '' || draft.max !== '');

  function editFilter(key, value) {
    setDraft((previous) => ({ ...previous, [key]: value }));
    setFilterError('');
  }

  function applyFilters(event, fromHero = false) {
    event.preventDefault();
    if (Number(draft.min) < 0 || Number(draft.max) < 0) {
      setExpanded(true);
      setFilterError('Informe preços a partir de zero.');
      return;
    }
    if (draft.min !== '' && draft.max !== '' && Number(draft.min) > Number(draft.max)) {
      setExpanded(true);
      setFilterError('O preço mínimo deve ser menor ou igual ao máximo.');
      return;
    }
    const { search, stall, min, max } = draft;
    setFilters((previous) => ({ ...previous, search: search.trim(), stall, min, max }));
    setFilterError('');
    setPage(1);
    if (fromHero) resultsHeading.current?.focus();
  }

  function setFilter(key, value) {
    setFilters((previous) => ({ ...previous, [key]: value }));
    setPage(1);
  }

  function categoryButton(item) {
    return <button className="category-chip" type="button" key={item.id} aria-pressed={filters.category === item.id} onClick={() => setFilter('category', item.id)}>{item.name}</button>;
  }

  const editionControl = <div className="edition-control">
    <CalendarDays size={19} aria-hidden="true" />
    <label htmlFor="edition">Data da Feira</label>
    <select id="edition" value={selected?.id ?? ''} disabled={!selected || switching} onChange={(event) => {
      const query = new URLSearchParams({ edicao: event.target.value });
      setFilter('stall', '');
      editFilter('stall', '');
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
        <form className="catalog-search" role="search" aria-label="Busca no catálogo" onSubmit={(event) => applyFilters(event, true)}>
          {editionControl}
          <label className="search-control">
            <Search size={20} aria-hidden="true" />
            <span>Buscar produto ou barraca</span>
            <input type="search" placeholder="Produto ou barraca" disabled={!canBrowse} value={draft.search} onChange={(event) => editFilter('search', event.target.value)} />
          </label>
          <button type="submit" className="button primary catalog-results-link">Ver produtos <ArrowRight size={17} aria-hidden="true" /></button>
        </form>
      </div>
    </section>}
    <section className="shell catalog-section" id="catalogo" aria-labelledby="catalog-title" aria-busy={switching || undefined}>
      <div className="section-heading">
        <div>
          {stallsOnly
            ? <h1 id="catalog-title" ref={resultsHeading} tabIndex={-1}>Barracas da Feira</h1>
            : <h2 id="catalog-title" ref={resultsHeading} tabIndex={-1}>{isShowcase ? 'Vitrine de Produtos' : 'O que tem na Feira'}</h2>}
          {isShowcase && !stallsOnly && <p>Preços de referência, sem disponibilidade confirmada por data.</p>}
          {stallsOnly && selected && <p>Conheça quem participa hoje.</p>}
        </div>
        {stallsOnly && editionControl}
      </div>
      {!stallsOnly && canBrowse && <>
        <div className="catalog-tools" role="group" aria-label="Categorias e filtros">
          {categoryOptions.slice(0, -1).map(categoryButton)}
          <div className="catalog-tools-end">
            {categoryButton(categoryOptions.at(-1))}
            <button type="button" className="button secondary catalog-filter-toggle" aria-expanded={expanded} aria-controls="more-filters" onClick={() => setExpanded(!expanded)}><SlidersHorizontal size={17} aria-hidden="true" /> Filtros</button>
          </div>
        </div>
        <form id="more-filters" hidden={!expanded} onSubmit={(event) => {
          if (hasRefinements) applyFilters(event);
          else event.preventDefault();
        }}>
          <fieldset className="extra-filters">
            <legend>Refinar Resultados</legend>
            <label>Barraca<select value={draft.stall} onChange={(event) => editFilter('stall', event.target.value)}><option value="">Todas</option>{editionStalls.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
            <label>Preço mínimo (R$)<input type="number" min="0" step="0.01" value={draft.min} onChange={(event) => editFilter('min', event.target.value)} /></label>
            <label>Preço máximo (R$)<input type="number" min="0" step="0.01" value={draft.max} onChange={(event) => editFilter('max', event.target.value)} /></label>
            <div className="extra-filter-actions">
              <button className="button secondary compact" type="button" onClick={() => { setDraft(emptyFilters); setFilters(emptyFilters); setFilterError(''); setPage(1); }}>Limpar filtros</button>
              <button className="button primary compact" type="submit" disabled={!hasRefinements}>Buscar</button>
            </div>
            {filterError && <p className="form-error" role="alert">{filterError}</p>}
          </fieldset>
        </form>
      </>}
      {canBrowse && <p className="results-count" aria-live="polite">
        {`${visible.length} ${stallsOnly ? (visible.length === 1 ? 'barraca' : 'barracas') : (visible.length === 1 ? 'produto' : 'produtos')}`}
        {selected && <> · {formatDate(selected.date)}</>}
      </p>}
      {unavailable ? <Empty>O catálogo está indisponível no momento.</Empty>
        : !canBrowse ? <Empty>Nenhuma data da feira está publicada.</Empty>
        : pagination.items.length
        ? stallsOnly
          ? <StallList stalls={pagination.items} data={data} />
          : <ProductList products={pagination.items} stalls={stalls} />
        : <Empty>{stallsOnly ? 'Nenhuma barraca publicada para esta data.' : 'Nenhum produto encontrado com esses filtros.'}</Empty>}
      <Pagination current={pagination.current} last={pagination.last} onPageChange={(nextPage) => {
        setPage(nextPage);
        resultsHeading.current?.focus();
      }} label="Páginas do catálogo" />
    </section>
  </>;
}

export function StallDetails({ data, stallId, unavailable }) {
  const productsHeading = useRef(null);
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
      <h2 className="spaced-heading" ref={productsHeading} tabIndex={-1}>Produtos</h2>
      {products.length ? <StallProducts key={stall.id} products={products} stall={stall} heading={productsHeading} /> : <Empty>Esta barraca ainda não tem produtos ativos.</Empty>}
    </> : <Empty>{unavailable ? 'Não foi possível consultar esta barraca agora.' : 'Esta barraca não está disponível no catálogo público.'}</Empty>}
  </section>;
}

function StallProducts({ products, stall, heading }) {
  const [page, setPage] = useState(1);
  const { items, current, last } = paginate(products, page, productsPerPage);
  return <>
    <ProductList products={items} stalls={[stall]} />
    <Pagination current={current} last={last} onPageChange={(nextPage) => {
      setPage(nextPage);
      heading.current?.focus();
    }} label="Páginas dos produtos da barraca" />
  </>;
}
