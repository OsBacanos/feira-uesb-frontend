export const statuses = {
  pendente: 'Pendente',
  aprovada: 'Aprovada',
  rejeitada: 'Rejeitada'
};

export const emptyCatalog = { editions: [], categories: [], stalls: [], products: [] };

const feiraClock = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bahia', year: 'numeric', month: '2-digit', day: '2-digit' });

export function selectEdition(editions, requested, now = new Date()) {
  const parts = Object.fromEntries(feiraClock.formatToParts(now).map(({ type, value }) => [type, value]));
  const today = `${parts.year}-${parts.month}-${parts.day}`;
  return editions.find((edition) => edition.id === requested)
    ?? editions.find((edition) => edition.date >= today)
    ?? editions.at(-1);
}

export const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const dateFormat = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const formatDate = (date) => dateFormat.format(new Date(date));
export const findName = (items, id) => items.find((item) => item.id === id)?.name ?? '';
export const replaceItem = (items, item) => items.some(({ id }) => id === item.id)
  ? items.map((current) => current.id === item.id ? item : current)
  : [...items, item];

export function searchKey(value) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR');
}

export function publicCatalog(data, { edition, search, category, stall, min, max }) {
  const stalls = data.stalls.filter((item) => item.edition === edition && item.status === 'aprovada');
  const stallsById = new Map(stalls.map((item) => [item.id, item]));
  const term = searchKey(search.trim());
  const products = data.products.filter((item) =>
    item.active && stallsById.has(item.stall) &&
    (!category || item.category === category) &&
    (!stall || item.stall === stall) &&
    (!term || searchKey(item.name + ' ' + stallsById.get(item.stall).name).includes(term)) &&
    (!min || item.price >= Number(min)) &&
    (!max || item.price <= Number(max))
  );
  return { stalls, products };
}
