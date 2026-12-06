import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getPublicData } from '../app/api-publica.js';
import { publicCatalog } from '../app/dados.js';
import { signupFieldError } from '../app/validacao-cadastro.js';

test('DTOs do backend chegam aos filtros e detalhes do catálogo público', async (t) => {
  const stall = { barracaId: 'b1', edicaoId: 'e2', categoriaId: 'c1', nome: 'Da Colher', status: 'APROVADA' };
  const product = { produtoId: 'p1', barracaId: 'b1', categoriaId: 'c1', nome: 'Geleia', preco: 18, estoque: 0, ativo: true };
  const responses = {
    '/edicoes-feira': [
      { edicaoFeiraId: 'e1', dataRealizacao: '2026-12-03' },
      { edicaoFeiraId: 'e2', dataRealizacao: '2026-12-05' },
      { edicaoFeiraId: 'e3', dataRealizacao: [2026, 12, 12] },
      { edicaoFeiraId: 'invalida', dataRealizacao: '2026-02-31' }
    ],
    '/categorias': [{ categoriaId: 'c1', nome: 'Alimentos', ativa: true }],
    '/edicoes-feira/e2/barracas': [stall, { ...stall, barracaId: 'b2', status: 'PENDENTE' }],
    '/barracas/b1/produtos': [product, { ...product, produtoId: 'p2', ativo: false }, { ...product, produtoId: 'p3', barracaId: 'b2' }],
    '/barracas/b1': stall,
    '/barracas/b2': { ...stall, barracaId: 'b2', status: 'PENDENTE' },
    '/produtos/p1': product,
    '/produtos/p2': { ...product, produtoId: 'p2', ativo: false },
    '/produtos/p3': { ...product, produtoId: 'p3', barracaId: 'b2' }
  };
  const oldUrl = process.env.FEIRA_API_URL;
  process.env.FEIRA_API_URL = 'https://backend.example';
  t.after(() => {
    if (oldUrl === undefined) delete process.env.FEIRA_API_URL;
    else process.env.FEIRA_API_URL = oldUrl;
  });
  const base = 'https://backend.example/api/v1';
  t.mock.method(globalThis, 'fetch', async (url) => {
    assert(url.startsWith(base + '/'));
    const path = url.slice(base.length);
    return Object.hasOwn(responses, path) ? Response.json(responses[path]) : new Response(null, { status: 404 });
  });

  const catalog = await getPublicData({ requestedEdition: 'e2' });
  assert.equal(catalog.selectedId, 'e2');
  assert.deepEqual(catalog.data.editions.map(({ date }) => date), ['2026-12-03', '2026-12-05', '2026-12-12']);
  assert.deepEqual(catalog.data.categories, [{ id: 'c1', name: 'Alimentos', active: true }]);
  assert.deepEqual(catalog.data.stalls.map(({ id }) => id), ['b1']);
  const filtered = publicCatalog(catalog.data, { edition: 'e2', category: 'c1', search: 'geleia' });
  assert.deepEqual(filtered.products.map(({ id, stock }) => [id, stock]), [['p1', 0]]);

  assert.equal((await getPublicData({ stallId: 'b1' })).data.products[0].id, 'p1');
  assert.equal((await getPublicData({ productId: 'p1' })).data.stalls[0].id, 'b1');
  for (const productId of ['p2', 'p3', 'ausente']) {
    assert.deepEqual((await getPublicData({ productId })).data.products, []);
  }
  delete process.env.FEIRA_API_URL;
  assert.equal((await getPublicData({})).isShowcase, true);
});

test('cadastro valida os campos e a regra de senha do serviço', () => {
  assert(signupFieldError('nome', '   '));
  assert(signupFieldError('telefone', ''));
  assert(signupFieldError('email', 'pessoa@uesb'));
  assert.equal(signupFieldError('email', ' pessoa@example.org '), '');
  for (const value of ['senhaabcd!', 'Senha1234', 'Abc!', 'Senha123 ', 'A'.repeat(128) + '!']) {
    assert(signupFieldError('senha', value));
  }
  assert.equal(signupFieldError('senha', 'Árvore12!'), '');
});
